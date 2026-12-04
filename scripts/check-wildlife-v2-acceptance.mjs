import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {
  acceptance,
  reviewErrors,
  candidateGates,
  blockers,
  measurementGate,
} from "./lib/wildlife-v2-policy.mjs";
const c = JSON.parse(
  await fs.readFile("docs/wildlife/v2/contract.json", "utf8"),
);
const copy = (x) => structuredClone(x),
  sha = "a".repeat(64),
  id = "synthetic-positive-fixture";
const kinds = ["summer", "seasons", "live", "docs"];
const artifacts = kinds.map((kind, i) => ({
  kind,
  sha256: String(i + 1).repeat(64),
  state: "complete",
  path: "synthetic fixture only",
}));
const ledger = {
  status: "active",
  captures: [],
  candidates: [{ id, state: "complete", sourceHash: sha, artifacts }],
  reviews: [],
};
const measurements = {
  locomotion: { rootTravelMeters: 2, completeAction: true, hasWalkClip: true },
  coupling: { maxStanceSlipMeters: 0.01, maxSolePenetrationMeters: 0.002, maxIntendedStanceClearanceMeters:.003 },
  continuity: {
    landmarksUnchanged: true,
    deterministicSeeking: true,
    identityContinuous: true,
  },
  delivery: { hashesMatch: true, playersWork: true },
};
for (const role of ["human", "model", "tool"]) {
  const r = {
    candidateId: id,
    sourceHash: sha,
    at: "2026-12-04T03:00:00Z",
    scope: "SYNTHETIC POLICY TEST, NOT AN ACTUAL REVIEW",
    viewingConditions: "synthetic",
    reviewer: { type: role, id: "synthetic-" + role },
    humanAssessment: { unprompted: true, unfamiliarViewers: 3, listened: true },
    references: ["synthetic-reference"],
    findings: [],
    artifacts: [],
  };
  for (const a of artifacts) {
    const grades = Object.fromEntries(
      c.dimensions.map((d) => [
        d.id,
        !d.artifacts.includes(a.kind)
          ? { state: "not_applicable" }
          : role !== "human"
            ? { state: "unassessed" }
            : {
                state: "scored",
                value: 4,
                evidence: ["synthetic"],
                facets: Object.fromEntries(
                  d.facets.map((f) => [
                    f,
                    { state: "scored", value: 4, evidence: ["synthetic"] },
                  ]),
                ),
              },
      ]),
    );
    const gates = Object.fromEntries(
      c.gates.map((g) => [
        g.id,
        !g.artifacts.includes(a.kind)
          ? { state: "not_applicable" }
          : {
              state: (
                g.reviewer === "human"
                  ? role === "human"
                  : g.reviewer === "tool"
                    ? role === "tool"
                    : g.reviewer === "model_and_reference"
                      ? role === "model"
                      : ["tool", "model"].includes(role)
              )
                ? "pass"
                : "unassessed",
              evidence: ["synthetic"],
              measurements: measurements[g.id],
              situations: 4,
            },
      ]),
    );
    r.artifacts.push({ ...a, grades, gates });
  }
  assert.deepEqual(reviewErrors(c, r, ledger), []);
  ledger.reviews.push(r);
}
assert(
  acceptance(c, ledger, id),
  "A valid fully evidenced current candidate can pass",
);
const lowFacet = copy(ledger);
const unknownAttempts={reviews:[1,2].map(i=>({candidateId:"u"+i,conceptId:"C01",artifacts:[{gates:{readability:{state:"unassessed"}}}],findings:[{blockerId:"readability",methodId:"same",resolved:false}]}))};
assert.equal(blockers(unknownAttempts).length,0,"Missing human evidence is not a failed method experiment");
assert(!measurementGate("coupling",{maxStanceSlipMeters:.001,maxSolePenetrationMeters:.001,maxIntendedStanceClearanceMeters:.04}),"Floating intended support is rejected even when slip/penetration pass");
const duplicateKind = copy(ledger);
duplicateKind.candidates[0].artifacts.push({
  ...artifacts[0],
  sha256: "f".repeat(64),
});
assert(
  !acceptance(c, duplicateKind, id),
  "Duplicate artifact kinds cannot mix hashes",
);
const separate = {
  reviews: [
    {
      candidateId: "a",
      conceptId: "C01",
      findings: [{ blockerId: "readability", methodId: "m", resolved: false }],
    },
    {
      candidateId: "b",
      conceptId: "C02",
      findings: [{ blockerId: "readability", methodId: "m", resolved: false }],
    },
    {
      candidateId: "c",
      conceptId: "C01",
      findings: [{ blockerId: "readability", methodId: "new", resolved: true }],
    },
  ],
};
assert.equal(blockers(separate).find((b) => b.conceptId === "C02").failures, 1);
assert(
  blockers(separate)
    .filter((b) => b.conceptId === "C01")
    .every((b) => b.failures === 0),
);
lowFacet.reviews[0].artifacts[0].grades.sensory.facets.auditory.value = 0;
assert(!acceptance(c, lowFacet, id), "Parent4 cannot conceal facet0");
const absentFacetEvidence = copy(ledger);
absentFacetEvidence.reviews[0].artifacts[0].grades.sensory.facets.auditory.evidence =
  [];
assert(!acceptance(c, absentFacetEvidence, id));
const unregistered = copy(ledger);
unregistered.candidates = [];
assert(!acceptance(c, unregistered, id), "No unrendered acceptance");
const stale = copy(ledger);
stale.reviews[1].artifacts[0].sha256 = "f".repeat(64);
assert(!acceptance(c, stale, id), "Stale artifact rejected");
const mixed = copy(ledger);
mixed.reviews[1].sourceHash = "f".repeat(64);
assert(!acceptance(c, mixed, id), "Mixed sources rejected");
const resolved = {
  reviews: [
    {
      candidateId: "a",
      findings: [{ blockerId: "readability", methodId: "a", resolved: false }],
    },
    {
      candidateId: "b",
      findings: [{ blockerId: "readability", methodId: "b", resolved: true }],
    },
  ],
};
assert(
  blockers(resolved).every((b) => b.failures === 0),
  "Cross-method resolution clears blocker",
);
assert(
  !measurementGate("locomotion", {
    rootTravelMeters: Infinity,
    completeAction: true,
    hasWalkClip: true,
  }),
);
assert(
  !measurementGate("coupling", {
    maxStanceSlipMeters: -1,
    maxSolePenetrationMeters: -1,
  }),
);
console.log(
  "V2 positive acceptance and independent-review regression fixtures passed; synthetic records never enter the real ledger.",
);
