import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import katex from "katex";
import sharp from "sharp";
const root = fileURLToPath(new URL("../", import.meta.url)),
  read = (p) => fs.readFile(path.join(root, p), "utf8");
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
let content = await read("docs/journey-content.html"),
  mathCount = 0;
content = content.replace(
  /<math-(block|inline)>([\s\S]*?)<\/math-\1>/g,
  (_, type, tex) => {
    mathCount++;
    return katex.renderToString(tex.trim(), {
      displayMode: type === "block",
      throwOnError: true,
      strict: "error",
      output: "htmlAndMathml",
    });
  },
);
let mathCSS = await read("node_modules/katex/dist/katex.min.css");
const fontURLs = [
  ...new Set(
    [...mathCSS.matchAll(/url\((fonts\/[^)]+\.woff2)\)/g)].map((m) => m[1]),
  ),
];
mathCSS = mathCSS.replace(
  /,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("[^"]+"\)/g,
  "",
);
for (const url of fontURLs) {
  const data = await fs.readFile(
    path.join(root, "node_modules/katex/dist", url),
  );
  mathCSS = mathCSS.replaceAll(
    "url(" + url + ")",
    "url(data:font/woff2;base64," + data.toString("base64") + ")",
  );
}
const manifest = JSON.parse(await read("artifacts/asset-manifest.json"));
let gallery = "";
for (const name of Object.keys(manifest.textures)) {
  const thumbnail = await sharp(
    path.join(root, "public/assets", name + ".webp"),
  )
    .resize(256, 256)
    .webp({ quality: 76 })
    .toBuffer();
  gallery +=
    '<figure><img loading="lazy" width="256" height="256" alt="' +
    escape(name) +
    ' generated material" src="data:image/webp;base64,' +
    thumbnail.toString("base64") +
    '"><figcaption><strong>' +
    escape(name) +
    "</strong><span>1254² original · 2048² delivery</span></figcaption></figure>";
}
content = content.replace("{{TEXTURE_GALLERY}}", gallery);
const sourceFiles = [
  "src/math.js",
  "src/world.js",
  "src/water.js",
  "src/atmosphere.js",
  "src/audio.js",
  "src/preview-export.js",
  "src/main.js",
  "src/style.css",
  "index.html",
  "scripts/prepare-assets.mjs",
  "vite.config.js",
];
let appendix = "";
for (const file of sourceFiles) {
  const source = await read(file),
    sha = createHash("sha256").update(source).digest("hex");
  appendix +=
    '<details class="source"><summary>' +
    escape(file) +
    " <span>" +
    source.split("\n").length +
    ' lines</span></summary><p class="hash">SHA-256 ' +
    sha +
    "</p><pre><code>" +
    escape(source) +
    "</code></pre></details>";
}
content = content.replace("{{SOURCE_APPENDIX}}", appendix);
content = content.replace(
  "{{PROMPTS}}",
  '<pre class="prompts">' +
    escape(await read("artifacts/generation-prompts.md")) +
    "</pre>",
);
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0c1411"><meta name="description" content="The candid development journey, mathematical models, imagegen provenance, and procedural sound behind Altja Forest in Motion."><title>From a still photograph to a living forest — Development Journey</title><style>' +
  mathCSS +
  "\n" +
  (await read("docs/journey.css")) +
  "</style></head><body>" +
  content +
  "<script>" +
  (await read("docs/journey.js")) +
  "</script></body></html>";
await fs.writeFile(path.join(root, "DEVELOPMENT-JOURNEY.html"), html);
console.log(
  "Built DEVELOPMENT-JOURNEY.html: " +
    mathCount +
    " equations, " +
    sourceFiles.length +
    " embedded source files, " +
    (Buffer.byteLength(html) / 1024).toFixed(0) +
    " KiB.",
);
