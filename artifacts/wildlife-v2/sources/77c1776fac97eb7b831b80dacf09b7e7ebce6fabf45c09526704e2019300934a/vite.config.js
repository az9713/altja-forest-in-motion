import { defineConfig } from "vite";
import { resolve } from "node:path";
import fs from "node:fs/promises";
import { captureMiddleware } from "./scripts/capture-middleware.mjs";
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [
    ...(mode === "capture"
      ? [
          {
            name: "local-frame-capture",
            configureServer(server) {
              server.middlewares.use(captureMiddleware(process.cwd()));
            },
          },
        ]
      : []),
    {
      name: "copy-review-evidence",
      async closeBundle() {
        const out = resolve("dist/artifacts");
        await fs.mkdir(out, { recursive: true });
        for (const name of [
          "forest-desktop.jpg",
          "forest-mobile.jpg",
          "forest-chrome.jpg",
        ])
          await fs.copyFile(resolve("artifacts", name), resolve(out, name));
        for (const name of [
          "ATTRIBUTION.md",
          "LICENSE",
          "THIRD_PARTY_NOTICES.md",
          ".gitattributes",
        ])
          await fs.copyFile(resolve(name), resolve("dist", name));
        await fs.mkdir(resolve("dist/docs/wildlife"), { recursive: true });
        await fs.cp(
          resolve("docs/wildlife/reviews"),
          resolve("dist/docs/wildlife/reviews"),
          { recursive: true },
        );
        await fs.copyFile(
          resolve("docs/wildlife/SOURCES.md"),
          resolve("dist/docs/wildlife/SOURCES.md"),
        );
        await fs.copyFile(
          resolve("artifacts/wildlife-quality-ledger.json"),
          resolve(out, "wildlife-quality-ledger.json"),
        );
        await fs.mkdir(resolve("dist/licenses"), { recursive: true });
        await fs.copyFile(
          resolve("node_modules/three/LICENSE"),
          resolve("dist/licenses/three-LICENSE"),
        );
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: {
        scene: resolve("index.html"),
        journey: resolve("DEVELOPMENT-JOURNEY.html"),
      },
    },
  },
}));
