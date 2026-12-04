import { verifyRunBytes } from "./lib/wildlife-v2-store.mjs";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  validateContract,
  authorizeRender,
  reviewErrors,
  acceptance,
  nextAction,
  measurementGate,
  blockers,
} from "./lib/wildlife-v2-policy.mjs";
const c = validateContract(
  JSON.parse(await fs.readFile("docs/wildlife/v2/contract.json", "utf8")),
);
const ledger = JSON.parse(
  await fs.readFile("artifacts/wildlife-v2/ledger.json", "utf8"),
);
const baseline = JSON.parse(await fs.readFile(c.preserve.baseline, "utf8"));
for (const [file, record] of Object.entries(baseline.files))
  assert.equal(
    createHash("sha256")
      .update(await fs.readFile(file))
      .digest("hex"),
    record.sha256,
    `Preserved v1 ${file}`,
  );
for (const r of ledger.reviews)
  assert.deepEqual(
    reviewErrors(c, r, ledger),
    [],
    `Invalid review ${r.candidateId}`,
  );
await verifyRunBytes(process.cwd(), ledger);
const fresh = () => ({
  version: 2,
  status: "active",
  captures: [],
  reviews: [],
});
const now = Date.parse(c.budget.startedAt) + 1000;
const request = {
  id: "fixture-c01",
  conceptId: "C01",
  methodId: "path-a",
  stage: "preview",
  duration: 8,
};
assert(authorizeRender(c, fresh(), request, now));
assert.throws(
  () => authorizeRender(c, fresh(), request, now + 181 * 60000),
  /budget exhausted/,
);
const saturated = fresh();
saturated.reviews = [
  {
    candidateId: "failed-budget-fixture",
    findings: [
      { blockerId: "readability", methodId: "path-a", resolved: false },
    ],
  },
];
for (let i = 0; i < 3; i++)
  saturated.captures.push({ ...request, id: `fixture-${i}`, state: "failed" });
assert.throws(
  () =>
    authorizeRender(
      c,
      saturated,
      { ...request, blockerId: "readability" },
      now,
    ),
  /revision budget/,
);
assert.throws(
  () =>
    authorizeRender(
      c,
      fresh(),
      { ...request, stage: "full", duration: 12, film: "summer" },
      now,
    ),
  /selected concept/,
);
const blocked = fresh();
blocked.reviews = [1, 2].map((n) => ({
  candidateId: "failure-" + n,
  findings: [{ blockerId: "readability", methodId: "path-a", resolved: false }],
}));
assert.equal(blockers(blocked)[0].failures, 2);
blocked.reviews.push({ ...blocked.reviews[0] });
assert.equal(
  blockers(blocked)[0].failures,
  2,
  "Duplicate reviewers do not add attempts",
);
assert.throws(
  () => authorizeRender(c, blocked, { ...request, blockerId: "snow" }, now),
  /different method/,
);
assert.throws(
  () =>
    authorizeRender(c, blocked, { ...request, blockerId: "readability" }, now),
  /different method/,
);
blocked.reviews.push({
  findings: [{ blockerId: "snow", methodId: "snow-a", resolved: true }],
});
assert.throws(
  () =>
    authorizeRender(c, blocked, { ...request, blockerId: "readability" }, now),
  /different method/,
);
assert.throws(
  () =>
    authorizeRender(
      c,
      blocked,
      { ...request, methodId: "path-b", blockerId: "readability" },
      now,
    ),
  /evidence/,
);
assert(
  authorizeRender(
    c,
    blocked,
    {
      ...request,
      methodId: "path-b",
      blockerId: "readability",
      methodChange: {
        description: "Move route through a visible gap",
        addresses: "readability",
        evidence: "fixture-route-comparison",
      },
    },
    now,
  ),
);
assert(
  !measurementGate("locomotion", {
    rootTravelMeters: 0,
    completeAction: true,
    hasWalkClip: true,
  }),
  "Frozen actors rejected",
);
assert(
  !measurementGate("coupling", {
    maxStanceSlipMeters: 0.2,
    maxSolePenetrationMeters: 0,
  }),
  "Sliding rejected",
);
assert(
  !measurementGate("continuity", {
    landmarksUnchanged: true,
    deterministicSeeking: true,
    identityContinuous: false,
  }),
  "Identity break rejected",
);
assert(!acceptance(c, fresh(), "unknown"));
const fake = {
  candidateId: "fixture",
  sourceHash: "a".repeat(64),
  at: new Date(now).toISOString(),
  reviewer: { type: "model", id: "fixture-only" },
  scope: "synthetic policy fixture",
  viewingConditions: "none",
  artifacts: [
    {
      kind: "preview",
      sha256: "b".repeat(64),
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
  findings: [],
};
assert.deepEqual(reviewErrors(c, fake), []);
fake.artifacts[0].gates.readability = {
  state: "pass",
  evidence: ["synthetic"],
  measurements: {},
};
assert(
  reviewErrors(c, fake).includes("readability pilot evidence missing"),
  "Occluded/undiscovered action cannot be certified by model",
);
fake.artifacts[0].gates.readability.state = "unassessed";
fake.artifacts[0].grades.engagement = {
  state: "scored",
  value: 4,
  evidence: ["synthetic"],
};
assert(reviewErrors(c, fake).includes("model cannot certify human engagement"));
fake.artifacts[0].grades.engagement = { state: "unassessed" };
fake.artifacts[0].gates.seasonal = {
  state: "pass",
  situations: 1,
  evidence: ["same poses four times"],
};
assert(
  reviewErrors(c, fake).some((x) => x.includes("applicability")),
  "Summer preview cannot pass seasonal film gate",
);
assert.equal(nextAction(c, fresh(), now + 181 * 60000), "stopped_unresolved");
const three = fresh();
three.captures = c.concepts.map((x) => ({
  ...request,
  conceptId: x.id,
  state: "complete",
}));
assert.equal(nextAction(c, three, now), "awaiting_evidence");
console.log(
  "V2 baseline, budget, shortcut rejection, human-evidence boundary and blocker escalation checks passed.",
);

const capped = structuredClone(three);
capped.captures.push(
  {
    ...request,
    id: "c03-b",
    conceptId: "C03",
    stage: "preview",
    state: "complete",
  },
  {
    ...request,
    id: "c03-c",
    conceptId: "C03",
    stage: "preview",
    state: "complete",
  },
);
capped.conceptDecisions = [
  { conceptId: "C01", state: "rejected" },
  { conceptId: "C02", state: "rejected" },
];
capped.reviews = [
  {
    candidateId: "c03-c",
    conceptId: "C03",
    artifacts: [],
    findings: [{ blockerId: "staging", methodId: "method", resolved: false }],
  },
];
assert.equal(
  nextAction(c, capped, now),
  "stopped_unresolved",
  "Observed staging failure plus exhausted concept cap cannot look like evidence-only waiting",
);
