import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { auditTrace } from "./lib/audit-wildlife-v2-trace.mjs";
import {
  loadRun,
  saveLedger,
  sourceSnapshot,
  sha,
} from "./lib/wildlife-v2-store.mjs";
const root = fileURLToPath(new URL("../", import.meta.url)),
  run = process.argv[process.argv.indexOf("--run") + 1];
if (!/^[a-z0-9-]{1,48}$/.test(run || ""))
  throw Error("--run requires reserved capture id");
const { ledger } = await loadRun(root),
  r = ledger.captures.find((x) => x.id === run);
if (r?.state !== "captured") throw Error("Capture has not completed");
if ((await sourceSnapshot(root)).sourceHash !== r.sourceHash)
  throw Error("Source changed before encoding");
const dir = path.join(root, "artifacts/qa/wildlife-capture", run),
  manifest = JSON.parse(
    await fs.readFile(path.join(dir, "manifest.json"), "utf8"),
  );
if (
  manifest.protocol?.sourceHash !== r.sourceHash ||
  manifest.run !== run ||
  manifest.state !== "complete" ||
  manifest.frames !== manifest.duration * 24
)
  throw Error("Manifest identity/count mismatch");
const motionAudit = auditTrace(manifest);
for (let i = 0; i < manifest.frames; i++)
  if (
    (
      await fs.stat(
        path.join(dir, "frame-" + String(i).padStart(6, "0") + ".jpg"),
      )
    ).size < 1000
  )
    throw Error("Invalid frame " + i);
const rel = "public/media/wildlife-v2/" + run + ".mp4",
  out = path.join(root, rel);
await fs.mkdir(path.dirname(out), { recursive: true });
const args = [
  "-v",
  "error",
  "-y",
  "-framerate",
  "24",
  "-i",
  path.join(dir, "frame-%06d.jpg"),
];
if (r.stage === "full") args.push("-i", path.join(dir, "ambience.wav"));
args.push(
  "-vf",
  "scale=in_range=pc:out_range=tv:out_color_matrix=bt709",
  "-c:v",
  "libx264",
  "-preset",
  "medium",
  "-crf",
  "20",
  "-pix_fmt",
  "yuv420p",
  "-color_range",
  "tv",
  "-colorspace",
  "bt709",
  "-color_trc",
  "bt709",
  "-color_primaries",
  "bt709",
);
if (r.stage === "preview") args.push("-an");
else args.push("-c:a", "aac", "-b:a", "160k");
args.push(
  "-movflags",
  "+faststart+write_colr",
  "-t",
  String(manifest.duration),
  out,
);
execFileSync("ffmpeg", args, { stdio: "inherit" });
execFileSync("ffmpeg", ["-v", "error", "-i", out, "-f", "null", "-"], {
  stdio: "inherit",
});
const probe = JSON.parse(
  execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-count_frames",
      "-show_streams",
      "-show_format",
      "-of",
      "json",
      out,
    ],
    { encoding: "utf8" },
  ),
);
const v = probe.streams.find((s) => s.codec_type === "video");
if (
  +v.nb_read_frames !== manifest.frames ||
  Math.abs(+probe.format.duration - manifest.duration) > 0.05
)
  throw Error("Encoded frame/duration mismatch");
const bytes = await fs.readFile(out),
  artifact = {
    kind: r.stage === "preview" ? "preview" : r.film,
    path: rel,
    state: "complete",
    sha256: sha(bytes),
    bytes: bytes.length,
  };
const candidateId = r.stage === "preview" ? run : r.pairId;
let candidate = (ledger.candidates ||= []).find((x) => x.id === candidateId);
if (!candidate) {
  candidate = {
    id: candidateId,
    conceptId: r.conceptId,
    methodId: r.methodId,
    sourceHash: r.sourceHash,
    sourceFiles: r.files,
    state: "complete",
    artifacts: [],
  };
  ledger.candidates.push(candidate);
}
if (
  candidate.sourceHash !== r.sourceHash ||
  candidate.artifacts.some((a) => a.kind === artifact.kind)
)
  throw Error("Candidate source or artifact collision");
candidate.artifacts.push(artifact);
r.state = "complete";
r.encodedAt = new Date().toISOString();
r.output = rel;
r.sha256 = artifact.sha256;
const proof = path.join(root, "artifacts/wildlife-v2", run);
await fs.mkdir(proof, { recursive: true });
await fs.writeFile(
  path.join(proof, "capture.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
await fs.writeFile(
  path.join(proof, "media.json"),
  JSON.stringify(
    { artifact, streams: probe.streams, duration: probe.format.duration },
    null,
    2,
  ) + "\n",
);
await fs.writeFile(
  path.join(proof, "motion-audit.json"),
  JSON.stringify(motionAudit, null, 2) + "\n",
);
await fs.copyFile(
  path.join(dir, "frame-000120.jpg"),
  path.join(root, "public/media/wildlife-v2", run + ".jpg"),
);
await saveLedger(root, ledger);
console.log(
  JSON.stringify({
    run,
    candidateId,
    sourceHash: r.sourceHash,
    artifact,
    frames: manifest.frames,
  }),
);
