# Summit 2026 static archive

This branch is the 2026 site frozen as plain static files, served at
`https://summit.nextflow.io/2026/*` (proxied from the `nextflow-summit-2026`
Netlify project by `public/_redirects` on `master`).

**The deployed files are the archive. Do not rebuild this branch to "fix" it.**
A rebuild reads whatever is published in the Sanity `summit` dataset at that
moment, which now belongs to Summit 2027.

## What makes it static

- `astro.config.mjs`: `output: "static"`, no Netlify adapter. No functions, no
  edge middleware, no `/preview` route.
- `scripts/archive-sanity-assets.mjs` runs after `astro build`. It copies every
  Sanity image and PDF into `dist/2026/sanity-assets/`, rewrites all
  `cdn.sanity.io` URLs to that folder, and fails the build if a Sanity URL or a
  file is left over. Images wider than 2400px are scaled down.
- `src/data/sanity-image.js`: `urlFor()` returns the local copy, so the browser
  never requests anything from Sanity (speaker cards build their 600x600 crop
  in the browser; the script ships that crop for every image).
- The downloaded files are never committed (public repo); they only exist in the
  deploy.

## Netlify (`nextflow-summit-2026`)

- Builds stopped, no build hooks, published deploy locked.
- The site has no Sanity environment variables.
- Deployed by uploading `dist/` with the Netlify CLI, not by a Netlify build.

## If the archive ever needs restoring

1. Republish the locked deploy recorded in the `archive/summit-2026-static` tag
   message (Netlify → Deploys → that deploy → Publish deploy).
2. Only if that deploy is gone: restore the private `summit` dataset export taken
   on 2026-12-17 into a temporary dataset, point `astro.config.mjs` and
   `src/data/sanity-image.js` at it, build with `npm run build`, and upload `dist/`.
