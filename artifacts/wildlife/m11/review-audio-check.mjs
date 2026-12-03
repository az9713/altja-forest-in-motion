import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const videoHash = (file) =>
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      file,
      "-map",
      "0:v:0",
      "-c",
      "copy",
      "-f",
      "hash",
      "-hash",
      "sha256",
      "-",
    ],
    { encoding: "utf8" },
  ).trim();
const expected = JSON.parse(
  await fs.readFile("artifacts/wildlife/m10/media-audit.json", "utf8"),
);
const report = {
  auditoryPerceptionAssessed: false,
  scope:
    "Video packet identity and PCM signal difference, not timbre/balance or perceptual continuity certification",
  films: {},
};
for (const [film, slug, seconds] of [
  ["summer", "forest-preview", 12],
  ["seasons", "forest-four-seasons", 40],
]) {
  const before = `artifacts/qa/wildlife-audio/m10-${film}.mp4`,
    after = `public/media/${slug}.mp4`;
  const oldBytes = await fs.readFile(before);
  assert.equal(
    sha(oldBytes),
    expected.films[slug].sha256,
    "Baseline MP4 must match frozen M10",
  );
  const oldVideo = videoHash(before),
    newVideo = videoHash(after);
  assert.equal(
    newVideo,
    oldVideo,
    "No video packet may change during soundtrack replacement",
  );
  const oldWav = await fs.readFile(
    `artifacts/qa/wildlife-capture/m10-${film}/ambience.wav`,
  );
  const newWav = await fs.readFile(
    `artifacts/qa/wildlife-audio/m11-${film}.wav`,
  );
  for (const wav of [oldWav, newWav]) {
    assert.equal(wav.toString("ascii", 0, 4), "RIFF");
    assert.equal(wav.readUInt16LE(20), 1);
    assert.equal(wav.readUInt16LE(22), 2);
    assert.equal(wav.readUInt32LE(24), 48000);
    assert.equal(wav.readUInt16LE(34), 16);
    assert.equal(wav.toString("ascii", 36, 40), "data");
    assert.equal(wav.length, 44 + seconds * 48000 * 4);
  }
  const sum = [0, 0],
    peak = [0, 0];
  let changed = 0;
  const frames = seconds * 48000;
  for (let i = 0; i < frames; i++)
    for (let c = 0; c < 2; c++) {
      const at = 44 + i * 4 + c * 2,
        x = oldWav.readInt16LE(at),
        y = newWav.readInt16LE(at),
        delta = (y - x) / 32768;
      if (x !== y) changed++;
      sum[c] += delta * delta;
      peak[c] = Math.max(peak[c], Math.abs(delta));
    }
  assert(
    changed > 0,
    "Updated spatial parameters must change actual PCM samples",
  );
  report.films[film] = {
    seconds,
    baselineMp4Sha256: sha(oldBytes),
    videoPacketsSha256: newVideo,
    videoPacketsIdentical: true,
    oldWavSha256: sha(oldWav),
    newWavSha256: sha(newWav),
    changedSamples: changed,
    totalSamples: frames * 2,
    rmsDifference: sum.map((v) => Math.sqrt(v / frames)),
    peakAbsoluteDifference: peak,
  };
}
await fs.writeFile(
  "artifacts/wildlife/m11/review-audio-replacement.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
