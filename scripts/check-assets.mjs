import sharp from "sharp";
import fs from "node:fs/promises";
const assets = ["bark", "moss", "fern", "leaves", "wood", "spruce"];
let bytes = 0;
for (const name of assets) {
  const file = `public/assets/${name}.webp`,
    meta = await sharp(file).metadata();
  if (meta.width !== 2048 || meta.height !== 2048)
    throw new Error(`${name}: texture is not 2048 × 2048`);
  if (["fern", "leaves", "spruce"].includes(name) && !meta.hasAlpha)
    throw new Error(`${name}: missing transparency`);
  bytes += (await fs.stat(file)).size;
  console.log(`${name}: 2048 × 2048${meta.hasAlpha ? ", alpha" : ""}`);
}
console.log(
  `6 assets verified; ${(bytes / 1024 / 1024).toFixed(2)} MiB total.`,
);
