import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const dir = path.resolve(process.argv[2] || "artifacts/qa/seasons/frames");
const frames = [];
for (let n = 0; n < 960; n += 8) {
  frames.push(
    ...(await Promise.all(
      Array.from({ length: Math.min(8, 960 - n) }, (_, j) =>
        sharp(path.join(dir, `frame-${String(n + j).padStart(6, "0")}.jpg`))
          .resize(96, 54)
          .greyscale()
          .raw()
          .toBuffer(),
      ),
    )),
  );
}
const differences = frames
  .slice(1)
  .map(
    (b, i) =>
      b.reduce((sum, x, j) => sum + Math.abs(x - frames[i][j]), 0) / b.length,
  );
const sorted = [...differences].sort((a, b) => a - b);
const report = {
  method:
    "Adjacent grayscale mean absolute difference, 96x54, 8-bit values; this is supporting evidence, not perceptual certification",
  frames: frames.length,
  median: sorted[Math.floor(sorted.length / 2)],
  maximum: sorted.at(-1),
  maximumAtFrame: differences.indexOf(sorted.at(-1)) + 1,
  boundaries: Object.fromEntries(
    [6, 10, 16, 20, 26, 31].map((t) => [`${t}s`, differences[t * 24 - 1]]),
  ),
};
await fs.writeFile(
  path.resolve("artifacts/qa/seasons/frame-differences.json"),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
