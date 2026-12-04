import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  authorizeRender,
  reviewErrors,
  registration,
} from "./wildlife-v2-policy.mjs";
export const sha = (b) => createHash("sha256").update(b).digest("hex");
export async function loadRun(root) {
  return {
    contract: JSON.parse(
      await fs.readFile(
        path.join(root, "docs/wildlife/v2/contract.json"),
        "utf8",
      ),
    ),
    ledger: JSON.parse(
      await fs.readFile(
        path.join(root, "artifacts/wildlife-v2/ledger.json"),
        "utf8",
      ),
    ),
  };
}
export async function saveLedger(root, ledger) {
  await fs.writeFile(
    path.join(root, "artifacts/wildlife-v2/ledger.json"),
    JSON.stringify(ledger, null, 2) + "\n",
  );
}
export async function sourceSnapshot(root) {
  const files = {};
  const entries = await fs.readdir(path.join(root, "src"));
  const names = entries
    .filter((x) => /\.(js|css)$/.test(x))
    .map((x) => "src/" + x);
  names.push(
    "docs/wildlife/v2/contract.json",
    "index.html",
    "vite.config.js",
    "package.json",
    "package-lock.json",
    "scripts/capture-middleware.mjs",
    "scripts/lib/wildlife-v2-store.mjs",
    "scripts/lib/wildlife-v2-policy.mjs",
    "scripts/lib/audit-wildlife-v2-trace.mjs",
    "scripts/encode-wildlife-v2.mjs",
    "public/assets/wildlife/roe-deer.glb",
    "public/assets/wildlife/red-fox.glb",
  );
  for (const file of names.sort())
    files[file] = sha(await fs.readFile(path.join(root, file)));
  return { sourceHash: sha(JSON.stringify(files)), files };
}
// Cross-process, fail-closed admission. Holding the lock covers read, policy,
// fingerprint and write; a concurrent caller cannot lose a reservation.
export async function withLedgerLock(root, operation) {
  const lockPath = path.join(root, "artifacts/wildlife-v2/.ledger.lock");
  let lock;
  try {
    lock = await fs.open(lockPath, "wx");
  } catch (e) {
    if (e.code === "EEXIST") throw Error("Ledger transaction already active");
    throw e;
  }
  try {
    return await operation();
  } finally {
    await lock.close();
    await fs.unlink(lockPath);
  }
}
export async function reserveCapture(root, request) {
  return withLedgerLock(root, async () => {
    const { contract, ledger } = await loadRun(root);
    authorizeRender(contract, ledger, request);
    const snapshot = await sourceSnapshot(root);
    const record = {
      ...request,
      ...snapshot,
      state: "rendering",
      reservedAt: new Date().toISOString(),
    };
    ledger.captures.push(record);
    await saveLedger(root, ledger);
    const base = path.join(
      root,
      "artifacts/wildlife-v2/sources",
      snapshot.sourceHash,
    );
    for (const file of Object.keys(snapshot.files).filter(
      (f) => !f.startsWith("public/"),
    )) {
      const out = path.join(base, file);
      await fs.mkdir(path.dirname(out), { recursive: true });
      await fs.copyFile(path.join(root, file), out);
    }
    return record;
  });
}
export async function markCapture(root, id, state, error) {
  return withLedgerLock(root, async () => {
    const { ledger } = await loadRun(root),
      r = ledger.captures.find((c) => c.id === id);
    if (!r) throw Error("V2 capture was not reserved");
    if (r.state !== "rendering" || !["captured", "failed"].includes(state))
      throw Error(
        "Capture transition requires an active rendering reservation",
      );
    if (
      state === "captured" &&
      (await sourceSnapshot(root)).sourceHash !== r.sourceHash
    )
      throw Error("Source changed during capture");
    r.state = state;
    if (error) r.error = String(error);
    r.updatedAt = new Date().toISOString();
    await saveLedger(root, ledger);
    return r;
  });
}
export async function appendReview(root, review) {
  return withLedgerLock(root, async () => {
    const { contract, ledger } = await loadRun(root),
      errors = reviewErrors(contract, review, ledger);
    if (errors.length) throw Error(errors.join("; "));
    const registered = registration(ledger, review.candidateId);
    for (const a of review.artifacts) {
      const actual = registered.artifacts.find((x) => x.kind === a.kind);
      if (sha(await fs.readFile(path.join(root, actual.path))) !== a.sha256)
        throw Error("Review artifact bytes differ");
    }
    ledger.reviews.push(review);
    await saveLedger(root, ledger);
  });
}

export async function verifyRunBytes(root, ledger) {
  for (const r of ledger.candidates || [])
    for (const a of r.artifacts || []) {
      if (sha(await fs.readFile(path.join(root, a.path))) !== a.sha256)
        throw Error("Registered artifact changed: " + a.path);
    }
  for (const r of ledger.captures || [])
    for (const [file, digest] of Object.entries(r.files || {})) {
      const archived = file.startsWith("public/")
        ? file
        : "artifacts/wildlife-v2/sources/" + r.sourceHash + "/" + file;
      if (sha(await fs.readFile(path.join(root, archived))) !== digest)
        throw Error("Frozen source changed: " + archived);
    }
}

export async function mutateLedger(root, change) {
  return withLedgerLock(root, async () => {
    const state = await loadRun(root);
    const result = await change(state);
    await saveLedger(root, state.ledger);
    return result;
  });
}
export async function registerEncoded(root, run, artifact) {
  return mutateLedger(root, async ({ ledger }) => {
    const r = ledger.captures.find((x) => x.id === run);
    if (r?.state !== "captured")
      throw Error("Capture is not awaiting encoding");
    if ((await sourceSnapshot(root)).sourceHash !== r.sourceHash)
      throw Error("Source changed during encoding");
    if (
      sha(await fs.readFile(path.join(root, artifact.path))) !== artifact.sha256
    )
      throw Error("Encoded bytes differ");
    const id = r.stage === "preview" ? run : r.pairId;
    let candidate = (ledger.candidates ||= []).find((x) => x.id === id);
    if (!candidate) {
      candidate = {
        id,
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
    Object.assign(r, {
      state: "complete",
      encodedAt: new Date().toISOString(),
      output: artifact.path,
      sha256: artifact.sha256,
    });
    return id;
  });
}
