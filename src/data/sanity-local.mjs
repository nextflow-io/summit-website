// Static 2026 archive: every Sanity file is served from this site, never from
// cdn.sanity.io. scripts/archive-sanity-assets.mjs downloads the files into
// dist/2026/sanity-assets/ after the build and rewrites any Sanity URL left in
// the output. This module holds the URL <-> file name mapping, so the browser
// code (urlFor) and the post-build script agree on the names.

export const SANITY_ASSET_DIR = "/2026/sanity-assets/";

// https://cdn.sanity.io/images/o2y1bt2g/summit/<hash>-<W>x<H>.<ext>?<params>
// https://cdn.sanity.io/files/o2y1bt2g/summit/<hash>.<ext>?<params>
export const SANITY_CDN_URL =
  /https:\/\/cdn\.sanity\.io\/(images|files)\/o2y1bt2g\/summit\/([A-Za-z0-9]+(?:-\d+x\d+)?)\.([A-Za-z0-9]+)(?:\?((?:[A-Za-z0-9=,.%_-]|&amp;|&|\\u0026)*))?/g;

function parseQuery(query) {
  if (!query) return [];
  return query
    .replace(/&amp;|\\u0026/g, "&")
    .split("&")
    .filter(Boolean)
    .map((pair) => {
      const i = pair.indexOf("=");
      return i === -1 ? [pair, ""] : [pair.slice(0, i), decodeURIComponent(pair.slice(i + 1))];
    })
    .filter(([key]) => key !== "dl")
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

// <hash>-<W>x<H>.<ext>, or <hash>-<W>x<H>__h-600__w-600.<ext> for a transformed
// variant (keys sorted, so one transform always maps to one file).
export function localName(base, ext, query) {
  const params = parseQuery(query);
  const suffix = params.map(([k, v]) => `__${k}-${v}`).join("");
  return `${base}${suffix}.${ext}`;
}

// Inverse of localName: the cdn.sanity.io URL to download a local file from.
export function cdnUrlFor(name) {
  const m = /^([A-Za-z0-9]+(?:-\d+x\d+)?)((?:__[A-Za-z]+-[^_]*)*)\.([A-Za-z0-9]+)$/.exec(name);
  if (!m) return null;
  const [, base, suffix, ext] = m;
  const kind = /-\d+x\d+$/.test(base) ? "images" : "files";
  const query = suffix
    .split("__")
    .filter(Boolean)
    .map((p) => {
      const i = p.indexOf("-");
      return `${p.slice(0, i)}=${encodeURIComponent(p.slice(i + 1))}`;
    })
    .join("&");
  return `https://cdn.sanity.io/${kind}/o2y1bt2g/summit/${base}.${ext}${query ? `?${query}` : ""}`;
}

export function localizeSanityUrl(url) {
  if (typeof url !== "string") return url;
  return url.replace(SANITY_CDN_URL, (_m, _kind, base, ext, query) =>
    SANITY_ASSET_DIR + localName(base, ext, query),
  );
}
