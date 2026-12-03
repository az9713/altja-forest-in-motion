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
