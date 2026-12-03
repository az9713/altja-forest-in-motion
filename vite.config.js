import { defineConfig } from "vite";
import { resolve } from "node:path";
import fs from "node:fs/promises";
export default defineConfig({
  base: "./",
  plugins: [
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
        ])
          await fs.copyFile(resolve(name), resolve("dist", name));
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
});
