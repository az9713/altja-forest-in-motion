import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { captureMiddleware } from "./capture-middleware.mjs";
import {
  sourceSnapshot,
  loadRun,
  saveLedger,
  appendReview,
  sha,
  verifyRunBytes,
  registerEncoded,
} from "./lib/wildlife-v2-store.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
await fs.mkdir(path.join(root, "artifacts/qa"), { recursive: true });
const dir = await fs.mkdtemp(path.join(root, "artifacts/qa/v2-store-test-"));
const snapshot = await sourceSnapshot(root);
for (const file of Object.keys(snapshot.files)) {
  const out = path.join(dir, file);
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.copyFile(path.join(root, file), out);
}
const c = JSON.parse(
  await fs.readFile(path.join(dir, "docs/wildlife/v2/contract.json"), "utf8"),
);
c.budget.startedAt = new Date().toISOString();
await fs.writeFile(
  path.join(dir, "docs/wildlife/v2/contract.json"),
  JSON.stringify(c),
);
await fs.mkdir(path.join(dir, "artifacts/wildlife-v2"), { recursive: true });
await saveLedger(dir, {
  version: 2,
  status: "active",
  captures: [],
  reviews: [],
  events: [],
});
const middleware = captureMiddleware(dir),
  server = http.createServer((req, res) =>
    middleware(req, res, () => {
      res.writeHead(404);
      res.end();
    }),
  );
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + server.address().port;
const post = (body) =>
  fetch(base + "/__altja_capture", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Altja-Capture": "1",
      Origin: base,
      Referer: base + "/?wildlife=v2",
    },
    body: JSON.stringify(body),
  });
try {
  assert.equal(
    (await post({ run: "unreserved", kind: "frame", index: 0, bytes: "/9g=" }))
      .status,
    400,
    "Unreserved frame rejected",
  );
  assert.equal(
    (await post({ run: "fixture", kind: "begin", film: "summer" })).status,
    400,
    "Missing v2 metadata rejected",
  );
  const request = {
    run: "fixture",
    kind: "begin",
    film: "summer",
    protocol: {
      version: 2,
      conceptId: "C01",
      methodId: "fixture",
      stage: "preview",
      duration: 8,
      film: "summer",
    },
  };
  const starts = await Promise.all([post(request), post(request)]);
  assert.deepEqual(
    starts.map((r) => r.status).sort(),
    [200, 400],
    "Concurrent admissions serialize",
  );
  const begin = starts.find((r) => r.status === 200);
  assert.equal(begin.status, 200);
  const identity = await begin.json();
  const manifestBefore = await fs.readFile(
    path.join(dir, "artifacts/qa/wildlife-capture/fixture/manifest.json"),
  );
  const legacy = await fetch(base + "/__altja_capture", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Altja-Capture": "1",
      Origin: base,
      Referer: base + "/",
    },
    body: JSON.stringify({ run: "fixture", kind: "begin", film: "summer" }),
  });
  assert.equal(legacy.status, 400, "Legacy begin cannot overwrite V2");
  assert.deepEqual(
    await fs.readFile(
      path.join(dir, "artifacts/qa/wildlife-capture/fixture/manifest.json"),
    ),
    manifestBefore,
  );

  assert.match(identity.sourceHash, /^[a-f0-9]{64}$/);
  assert.equal(
    (
      await post({
        run: "fixture",
        kind: "begin",
        protocol: {
          version: 2,
          conceptId: "C01",
          methodId: "fixture",
          stage: "preview",
          duration: 8,
        },
      })
    ).status,
    400,
    "Duplicate reservation rejected",
  );
  assert.equal(
    (
      await post({
        run: "fixture",
        kind: "manifest",
        manifest: { protocol: { version: 2 }, state: "complete" },
      })
    ).status,
    400,
    "Forged manifest rejected",
  );
  const active = await loadRun(dir);
  active.ledger.captures[0].state = "complete";
  await saveLedger(dir, active.ledger);
  assert.equal(
    (await post({ run: "fixture", kind: "frame", index: 0, bytes: "/9g=" }))
      .status,
    400,
    "Completed capture cannot be overwritten",
  );
  active.ledger.captures[0].state = "rendering";
  await saveLedger(dir, active.ledger);
  await fs.appendFile(
    path.join(dir, "src/wildlife-v2-motion.js"),
    "\n// deliberate fixture mutation",
  );
  assert.equal(
    (
      await post({
        run: "fixture",
        kind: "manifest",
        manifest: { protocol: { version: 2 }, state: "complete" },
      })
    ).status,
    400,
    "Source mutation rejected",
  );
  const { ledger } = await loadRun(dir);
  assert.equal(ledger.captures[0].state, "rendering");
  const bytes = Buffer.from("synthetic artifact bytes, not video"),
    file = "fixture-media.bin";
  await fs.writeFile(path.join(dir, file), bytes);
  ledger.candidates = [
    {
      id: "fixture",
      state: "complete",
      sourceHash: identity.sourceHash,
      artifacts: [
        { kind: "preview", state: "complete", path: file, sha256: sha(bytes) },
      ],
    },
  ];
  await saveLedger(dir, ledger);
  // A completion reloads the ledger under the same lock; it cannot erase a
  // review written after the encoder's initial read (the old stale-save bug).
  await fs.copyFile(
    path.join(
      dir,
      "artifacts/wildlife-v2/sources",
      identity.sourceHash,
      "src/wildlife-v2-motion.js",
    ),
    path.join(dir, "src/wildlife-v2-motion.js"),
  );
  const pending = await loadRun(dir);
  pending.ledger.captures[0].state = "captured";
  pending.ledger.candidates = [];
  pending.ledger.reviews.push({ fixtureOnly: true });
  await saveLedger(dir, pending.ledger);
  await registerEncoded(dir, "fixture", {
    kind: "preview",
    path: file,
    state: "complete",
    sha256: sha(bytes),
    bytes: bytes.length,
  });
  const completed = await loadRun(dir);
  assert.equal(
    completed.ledger.reviews.length,
    1,
    "Encoding preserves newer reviews",
  );
  assert.equal(completed.ledger.captures[0].state, "complete");
  completed.ledger.reviews = [];
  await saveLedger(dir, completed.ledger);
  const review = {
    candidateId: "fixture",
    sourceHash: identity.sourceHash,
    at: new Date().toISOString(),
    scope: "SYNTHETIC STORE TEST",
    viewingConditions: "none",
    reviewer: { type: "model", id: "synthetic" },
    findings: [],
    artifacts: [
      {
        kind: "preview",
        sha256: sha(bytes),
        grades: Object.fromEntries(
          c.dimensions.map((d) => [
            d.id,
            {
              state: d.artifacts.includes("preview")
                ? "unassessed"
                : "not_applicable",
            },
          ]),
        ),
        gates: Object.fromEntries(
          c.gates.map((g) => [
            g.id,
            {
              state: g.artifacts.includes("preview")
                ? "unassessed"
                : "not_applicable",
            },
          ]),
        ),
      },
    ],
  };
  await appendReview(dir, review);
  await verifyRunBytes(dir, ledger);
  const archive = path.join(
      dir,
      "artifacts/wildlife-v2/sources",
      identity.sourceHash,
      "src/wildlife-v2-motion.js",
    ),
    saved = await fs.readFile(archive);
  await fs.appendFile(archive, "tampered");
  await assert.rejects(
    () => verifyRunBytes(dir, ledger),
    /Frozen source changed/,
  );
  await fs.writeFile(archive, saved);
  await fs.appendFile(path.join(dir, file), "changed");
  await assert.rejects(
    () => verifyRunBytes(dir, ledger),
    /Registered artifact changed/,
  );
  await assert.rejects(
    () => appendReview(dir, review),
    /bytes differ/,
    "Tampered bytes rejected",
  );
  console.log(
    "V2 local HTTP reservation, frozen-source check and actual artifact-byte admission verified in isolated ignored fixtures.",
  );
} finally {
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
}
