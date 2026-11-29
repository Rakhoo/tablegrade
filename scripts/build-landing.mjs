// Builds the static landing site into dist-landing: React renders the pages to HTML once
// (landing/src/pages.tsx), then Vite bundles their stylesheet, script and images.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { build, createServer } from "vite";

const root = "landing";

const server = await createServer({
  root,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false },
  esbuild: { jsx: "automatic" },
});
try {
  const { renderPages } = await server.ssrLoadModule("/src/pages.tsx");
  for (const { file, html } of renderPages()) {
    const path = join(root, file);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, html);
  }
} finally {
  await server.close();
}

await build({ configFile: "vite.landing.config.ts" });
