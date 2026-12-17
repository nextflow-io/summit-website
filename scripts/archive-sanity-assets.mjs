// Static 2026 archive, post-build step (runs after `astro build`).
//
// 1. Rewrites every cdn.sanity.io file URL in dist/ to /2026/sanity-assets/<name>
//    (share images get the absolute https://summit.nextflow.io URL).
// 2. Downloads each referenced file once into dist/2026/sanity-assets/. Images
//    wider than MAX_WIDTH are scaled down, keeping their format.
// 3. Fails the build if any Sanity URL is left or any local file is missing.
//
// Downloads are cached in .cache/sanity-assets/ (gitignored); the files are never
// committed, because the repo is public.
import { mkdir, readdir, readFile, writeFile, stat, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import {
  SANITY_ASSET_DIR,
  SANITY_CDN_URL,
  cdnUrlFor,
  localName,
  localizeSanityUrl,
} from "../src/data/sanity-local.mjs";
import { urlFor } from "../src/data/sanity-image.js";

const DIST = path.resolve("dist");
const OUT = path.join(DIST, SANITY_ASSET_DIR);
const CACHE = path.resolve(".cache/sanity-assets");
const SITE = "https://summit.nextflow.io";
const MAX_WIDTH = 2400;
const TEXT_EXT = new Set([".html", ".js", ".mjs", ".json", ".xml", ".txt", ".css", ".webmanifest", ".map"]);
// Speaker and poster cards render in the browser and ask for a 600x600 crop of
// the photo (SpeakerCard: urlFor(image).width(600).height(600)). That name is
// never in the HTML, so build it with the site's own urlFor for every image.
const speakerVariant = (base, ext) =>
  decodeURIComponent(
    urlFor(`image-${base}-${ext}`).width(600).height(600).url().slice(SANITY_ASSET_DIR.length),
  );

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full === path.resolve(OUT)) continue;
      yield* walk(full);
    } else if (TEXT_EXT.has(path.extname(entry.name))) {
      yield full;
    }
  }
}

const files = [];
for await (const f of walk(DIST)) files.push(f);

// 1. Rewrite.
let rewritten = 0;
for (const file of files) {
  const before = await readFile(file, "utf8");
  let after = localizeSanityUrl(before);
  if (file.endsWith(".html")) {
    // Social share images must be absolute URLs.
    after = after.replace(
      /(<meta[^>]+content=")(\/2026\/sanity-assets\/)/g,
      `$1${SITE}$2`,
    );
  }
  if (after !== before) {
    await writeFile(file, after);
    rewritten++;
  }
}

// 2. Collect every file the site needs.
const needed = new Set();
// Sanity asset hashes are 40 hex characters (this skips the library's own examples).
const ASSET_REF = /\b(image|file)-([a-f0-9]{40})(?:-(\d+x\d+))?-([a-z0-9]{2,5})\b/g;
for (const file of files) {
  const text = await readFile(file, "utf8");
  for (const m of text.matchAll(/\/2026\/sanity-assets\/([A-Za-z0-9_.,%=-]+)/g)) {
    needed.add(m[1]);
  }
  // Asset references in serialized island props, turned into URLs in the browser.
  for (const m of text.matchAll(ASSET_REF)) {
    const [, kind, hash, dims, ext] = m;
    if (kind === "image" && !dims) continue;
    const base = kind === "image" ? `${hash}-${dims}` : hash;
    needed.add(localName(base, ext));
  }
}

for (const name of [...needed]) {
  const m = /^([a-f0-9]{40}-\d+x\d+)\.(jpe?g|png|webp)$/.exec(name);
  if (m) needed.add(speakerVariant(m[1], m[2]));
}

// 3. Download (cached), resize originals, copy into dist.
await mkdir(OUT, { recursive: true });
await mkdir(CACHE, { recursive: true });

async function fetchWithRetry(url, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      if (i >= tries) throw new Error(`${url}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1000 * i));
    }
  }
}

async function prepare(name) {
  const url = cdnUrlFor(name);
  if (!url) throw new Error(`Cannot map ${name} back to a Sanity URL`);
  const cached = path.join(CACHE, name);
  if (!existsSync(cached)) {
    let body = await fetchWithRetry(url);
    const ext = path.extname(name).toLowerCase();
    const isOriginal = !name.includes("__");
    if (isOriginal && [".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
      const { width } = await sharp(body).metadata();
      if (width > MAX_WIDTH) {
        const img = sharp(body).rotate().resize({ width: MAX_WIDTH });
        body =
          ext === ".png"
            ? await img.png({ compressionLevel: 9 }).toBuffer()
            : ext === ".webp"
              ? await img.webp({ quality: 85 }).toBuffer()
              : await img.jpeg({ quality: 85, mozjpeg: true }).toBuffer();
      }
    }
    await writeFile(cached, body);
  }
  await copyFile(cached, path.join(OUT, name));
}

const queue = [...needed];
const failures = [];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (queue.length) {
      const name = queue.shift();
      try {
        await prepare(name);
      } catch (err) {
        failures.push(err.message);
      }
    }
  }),
);

// 4. Verify: no Sanity URL left, every local file present.
const problems = [...failures];
// Any URL that would make a browser request a Sanity file or the project's API.
const LEFTOVER = /cdn\.sanity\.io\/(?:images|files)\/o2y1bt2g|o2y1bt2g\.api(?:cdn)?\.sanity\.io/;
for (const file of files) {
  const text = await readFile(file, "utf8");
  const hit = LEFTOVER.exec(text);
  if (hit) {
    problems.push(`${path.relative(DIST, file)} still contains ${hit[0]}`);
  }
}
for (const name of needed) {
  if (!existsSync(path.join(OUT, name))) problems.push(`missing ${SANITY_ASSET_DIR}${name}`);
}

let bytes = 0;
for (const name of needed) {
  if (existsSync(path.join(OUT, name))) bytes += (await stat(path.join(OUT, name))).size;
}
console.log(
  `[archive-sanity-assets] ${rewritten} files rewritten, ${needed.size} assets, ` +
    `${(bytes / 1e6).toFixed(1)} MB in ${SANITY_ASSET_DIR}`,
);
if (problems.length) {
  console.error(`[archive-sanity-assets] ${problems.length} problem(s):\n  ` + problems.join("\n  "));
  process.exit(1);
}
