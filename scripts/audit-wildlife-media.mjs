import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const report = {
  scope: "Encoded files; not perceptual audio/realism certification",
  films: {},
};
for (const [name, duration, frames] of [
  ["forest-preview", 12, 288],
  ["forest-four-seasons", 40, 960],
]) {
  const file = `public/media/${name}.mp4`;
  const probe = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-count_frames",
      "-show_streams",
      "-show_format",
      "-of",
      "json",
      file,
    ],
    { encoding: "utf8" },
  );
  assert.equal(probe.status, 0, probe.stderr);
  const data = JSON.parse(probe.stdout),
    v = data.streams.find((s) => s.codec_type === "video"),
    a = data.streams.find((s) => s.codec_type === "audio");
  assert.equal(v.width, 1920);
  assert.equal(v.height, 1080);
  assert.equal(v.r_frame_rate, "24/1");
  assert.equal(+v.nb_read_frames, frames);
  assert.equal(v.pix_fmt, "yuv420p");
  assert.equal(v.codec_name, "h264");
  assert.equal(v.color_space, "bt709");
  assert.equal(a.codec_name, "aac");
  assert.equal(a.channels, 2);
  assert.equal(+a.sample_rate, 48000);
  assert.equal(+data.format.duration, duration);
  const decode = spawnSync(
    "ffmpeg",
    ["-v", "error", "-i", file, "-f", "null", "-"],
    { encoding: "utf8" },
  );
  assert.equal(decode.status, 0, decode.stderr);
  const levels = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-i",
      file,
      "-vn",
      "-af",
      "volumedetect",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" },
  );
  assert.equal(levels.status, 0);
  const bytes = await fs.readFile(file);
  report.films[name] = {
    file,
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    duration,
    width: v.width,
    height: v.height,
    fps: v.r_frame_rate,
    frames: +v.nb_read_frames,
    videoCodec: v.codec_name,
    pixelFormat: v.pix_fmt,
    colorSpace: v.color_space,
    audioCodec: a.codec_name,
    audioRate: +a.sample_rate,
    channels: a.channels,
    meanDb: +levels.stderr.match(/mean_volume: ([-\d.]+)/)[1],
    peakDb: +levels.stderr.match(/max_volume: ([-\d.]+)/)[1],
    fullDecode: true,
  };
  console.log(
    `${name}: ${duration}s, ${frames} decoded frames, stereo48kHz; no decode errors.`,
  );
}
const destination =
  process.argv[2] || "artifacts/wildlife/m03/media-audit.json";
await fs.writeFile(destination, JSON.stringify(report, null, 2));
