import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

/** Absolute path of a file in the repository. */
const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Icons the landing site shares with the app, copied from its `public/`. */
const APP_ICONS = ["favicon.svg", "apple-touch-icon.png"];

/** Adds the app icons to the build, so both sites keep one copy of them. */
const appIcons = (): Plugin => ({
  name: "app-icons",
  async generateBundle() {
    for (const fileName of APP_ICONS)
      this.emitFile({
        type: "asset",
        fileName,
        source: await readFile(at(`public/${fileName}`)),
      });
  },
});

/**
 * The static landing site (notenfeder.de). `npm run build:landing` first renders the pages
 * into `landing/` (scripts/build-landing.mjs), then this config bundles them.
 */
export default defineConfig({
  root: at("landing"),
  plugins: [tailwindcss(), appIcons()],
  build: {
    outDir: at("dist-landing"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        home: at("landing/index.html"),
        impressum: at("landing/impressum/index.html"),
        datenschutz: at("landing/datenschutz/index.html"),
        nutzungsbedingungen: at("landing/nutzungsbedingungen/index.html"),
      },
    },
  },
});
