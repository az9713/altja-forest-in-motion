import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2),
  force = args.includes("--force");
const sourceDir = path.resolve(
  args.find((a) => !a.startsWith("--")) ||
    path.join(root, "artifacts/generated-originals"),
);
const manifest = JSON.parse(
  await fs.readFile(path.join(root, "artifacts/asset-manifest.json"), "utf8"),
);
for (const [name, entry] of Object.entries(manifest.textures)) {
  let input = path.join(sourceDir, name + ".png");
  if (!(await fs.stat(input).catch(() => null)))
    input = path.join(sourceDir, entry.source);
  const meta = await sharp(input).metadata(),
    output = path.join(root, entry.deliveryPath);
  if (
    meta.width !== entry.generatedWidth ||
    meta.height !== entry.generatedHeight
  )
    throw new Error(name + ": original dimensions changed");
  if (force || !(await fs.stat(output).catch(() => null))) {
    const c = entry.conversion;
    await sharp(input)
      .resize(2048, 2048, { fit: "fill", kernel: c.kernel })
      .webp({
        quality: c.quality,
        alphaQuality: c.alphaQuality,
        effort: c.effort,
      })
      .toFile(output);
  }
  console.log(
    name +
      ": " +
      meta.width +
      " × " +
      meta.height +
      " original → 2048 × 2048 delivery",
  );
}
console.log(
  "Preserved historical metadata. Run npm run provenance after intentional asset changes.",
);
