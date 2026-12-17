import react from "@astrojs/react";
import tailwind from "@astrojs/tailwind";
import { sanityIntegration } from "@sanity/astro";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import glsl from "vite-plugin-glsl";
import icon from "astro-icon";

const host = "https://summit.nextflow.io";

export default defineConfig({
  site: host,
  build: {
    // Scripts and styles load from the 2026 Netlify site so pages work when proxied
    // at summit.nextflow.io/2026. Override only for a reviewable draft deploy, e.g.
    // ASSETS_PREFIX=https://<alias>--nextflow-summit-2026.netlify.app npm run build
    assetsPrefix: process.env.ASSETS_PREFIX || 'https://nextflow-summit-2026.netlify.app'
  },
  integrations: [
    react(),
    tailwind(),
    sanityIntegration({
      projectId: "o2y1bt2g",
      dataset: "summit",
      useCdn: false,
    }),
    icon(),
    sitemap({
      // Keep the unlisted "I'm Attending" avatar page out of the sitemap.
      filter: (page) =>
        page !== `${host}/2025/` &&
        page !== `${host}/attending/` &&
        page !== `${host}/attending`,
    }),
  ],
  vite: {
    plugins: [glsl()],
  },
  // Static 2026 archive: plain HTML only, no Netlify functions. Do not rebuild
  // this branch; see ARCHIVE.md.
  output: "static",
});
