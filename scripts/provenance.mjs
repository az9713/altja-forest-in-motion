import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const root = fileURLToPath(new URL("../", import.meta.url)),
  check = process.argv.includes("--check");
const excluded = new Set([
  ".git",
  "node_modules",
  "dist",
  "README.txt",
  "HANDOFF.md",
  "transcript.txt",
]);
async function walk(dir = "") {
  const out = [];
  for (const item of await fs.readdir(path.join(root, dir), {
    withFileTypes: true,
  })) {
    if (
      excluded.has(item.name) ||
      item.name.startsWith(".env") ||
      item.name.startsWith("altja-wildlife-v2-observations")
    )
      continue;
    const rel = (dir ? dir + "/" : "") + item.name;
    if (rel === "artifacts/provenance.json" || rel === "artifacts/qa") continue;
    if (item.isDirectory()) out.push(...(await walk(rel)));
    else out.push(rel);
  }
  return out.sort();
}
const files = {};
for (const name of await walk()) {
  const data = await fs.readFile(path.join(root, name));
  files[name] = {
    bytes: data.length,
    sha256: createHash("sha256").update(data).digest("hex"),
  };
}
const file = path.join(root, "artifacts/provenance.json");
if (check) {
  const old = JSON.parse(await fs.readFile(file, "utf8"));
  if (JSON.stringify(old.files) !== JSON.stringify(files))
    throw new Error(
      "Provenance differs. Review changes, then run npm run provenance.",
    );
  console.log("Verified " + Object.keys(files).length + " provenance hashes.");
} else {
  await fs.writeFile(
    file,
    JSON.stringify({ format: 1, algorithm: "SHA-256", files }, null, 2) + "\n",
  );
  console.log(
    "Recorded " + Object.keys(files).length + " portable provenance hashes.",
  );
}
