import assert from "node:assert/strict";
import defaultContract from "../../docs/wildlife/v2/contract.json" with { type: "json" };
const hash = (v) => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
const finiteTime = (v) => Number.isFinite(Date.parse(v));
const positive = (v) => Number.isFinite(v) && v >= 0;
export function measurementGate(id, m = {}, c = defaultContract) {
  const limits = c.evidenceRules.physicalGuards;
  if (id === "locomotion")
    return (
      positive(m.rootTravelMeters) &&
      m.rootTravelMeters >= limits.minimumTravelMeters &&
      m.completeAction === true &&
      m.hasWalkClip === true
    );
  if (id === "coupling")
    return (
      positive(m.maxStanceSlipMeters) &&
      m.maxStanceSlipMeters <= limits.maxStanceSlipMeters &&
      positive(m.maxSolePenetrationMeters) &&
      m.maxSolePenetrationMeters <= limits.maxSolePenetrationMeters &&
      positive(m.maxIntendedStanceClearanceMeters) &&
      m.maxIntendedStanceClearanceMeters <=
        limits.maxIntendedStanceClearanceMeters
    );
  if (id === "continuity")
    return (
      m.landmarksUnchanged === true &&
      m.deterministicSeeking === true &&
      m.identityContinuous === true
    );
  if (id === "delivery")
    return m.hashesMatch === true && m.playersWork === true;
  return false;
}
export function validateContract(c) {
  assert.equal(c.version, 2);
  assert.equal(c.dimensions.length, 6);
  assert.equal(c.prompt.length, 6);
  assert.equal(new Set(c.concepts.map((x) => x.id)).size, c.budget.maxConcepts);
  for (const d of c.dimensions) assert.equal(d.anchors.length, 5);
  assert(finiteTime(c.budget.startedAt));
  for (const key of [
    "wallMinutes",
    "maxPreviews",
    "maxFullPairs",
    "failuresBeforeMethodChange",
  ])
    assert(
      Number.isInteger(c.budget[key]) && c.budget[key] > 0,
      "Invalid budget " + key,
    );
  assert.equal(
    c.budget.maxPreviews,
    c.budget.maxConcepts * (1 + c.budget.maxRevisionsPerConcept),
  );
  assert.equal(c.budget.maxFullPairs, 1 + c.budget.maxFullRevisions);
  assert.equal(c.budget.paidSpendUSD, 0);
  return c;
}
export function registration(ledger, id) {
  const found = (ledger.candidates || []).find(
    (x) => x.id === id && x.state === "complete",
  );
  if (
    !found ||
    !Array.isArray(found.artifacts) ||
    new Set(found.artifacts.map((a) => a.kind)).size !== found.artifacts.length
  )
    return null;
  return found;
}
export function reviewErrors(c, r, ledger) {
  const errors = [],
    add = (ok, why) => {
      if (!ok) errors.push(why);
    };
  add(
    typeof r.candidateId === "string" && !!r.candidateId,
    "candidate identity missing",
  );
  add(hash(r.sourceHash), "source hash missing");
  add(
    ["model", "human", "tool"].includes(r.reviewer?.type) &&
      typeof r.reviewer?.id === "string",
    "reviewer identity missing",
  );
  add(
    !!r.scope && !!r.viewingConditions && finiteTime(r.at),
    "scope, conditions or time missing",
  );
  add(
    Array.isArray(r.artifacts) && r.artifacts.length > 0,
    "artifact evidence missing",
  );
  const reg = ledger ? registration(ledger, r.candidateId) : null;
  if (ledger) {
    add(!!reg, "complete candidate registration missing");
    add(
      reg?.sourceHash === r.sourceHash,
      "review source differs from registered source",
    );
  }
  for (const a of r.artifacts || []) {
    add(
      ["preview", "summer", "seasons", "live", "docs"].includes(a.kind),
      "unknown artifact",
    );
    add(hash(a.sha256), "artifact hash missing");
    if (ledger)
      add(
        reg?.artifacts?.some(
          (x) =>
            x.kind === a.kind &&
            x.sha256 === a.sha256 &&
            x.state === "complete",
        ),
        "review artifact differs from registered bytes",
      );
    for (const d of c.dimensions) {
      const v = a.grades?.[d.id],
        applicable = d.artifacts.includes(a.kind);
      add(
        !!v && c.evidenceRules.states.includes(v.state),
        "grade state missing " + d.id,
      );
      if (!v) continue;
      add(
        applicable
          ? v.state !== "not_applicable"
          : v.state === "not_applicable",
        "grade applicability " + d.id,
      );
      if (v.state === "scored") {
        add(
          Number.isInteger(v.value) && v.value >= 0 && v.value <= 4,
          "invalid ordinal grade",
        );
        add(v.evidence?.length > 0, "grade evidence missing");
        if (d.id === "engagement")
          add(
            r.reviewer.type === "human" &&
              r.humanAssessment?.unprompted === true,
            "model cannot certify human engagement",
          );
        for (const facet of d.facets) {
          const f = v.facets?.[facet];
          add(
            f?.state === "scored" &&
              Number.isInteger(f.value) &&
              f.value >= 0 &&
              f.value <= 4 &&
              f.evidence?.length > 0,
            "facet grade/evidence missing",
          );
          if (f?.state === "scored")
            add(v.value <= f.value, "parent grade exceeds facet");
          if (facet === "auditory")
            add(
              r.reviewer.type === "human" &&
                r.humanAssessment?.listened === true,
              "audio not perceptually auditioned",
            );
        }
      }
    }
    for (const g of c.gates) {
      const v = a.gates?.[g.id],
        applicable = g.artifacts.includes(a.kind);
      add(
        !!v && c.evidenceRules.gateStates.includes(v.state),
        "gate state missing " + g.id,
      );
      if (!v) continue;
      add(
        applicable
          ? v.state !== "not_applicable"
          : v.state === "not_applicable",
        "gate applicability " + g.id,
      );
      if (["pass", "fail"].includes(v.state))
        add(v.evidence?.length > 0, "gate evidence missing");
      if (v.state !== "pass") continue;
      if (g.reviewer === "human")
        add(
          r.reviewer.type === "human" &&
            r.humanAssessment?.unfamiliarViewers >=
              c.evidenceRules.pilot.minimumUnfamiliarViewers &&
            r.humanAssessment?.unprompted === true,
          "readability pilot evidence missing",
        );
      if (r.reviewer.type === "tool" && g.reviewer.includes("tool"))
        add(
          measurementGate(g.id, v.measurements, c),
          "tool gate measurements reject " + g.id,
        );
      if (g.reviewer === "model_and_reference")
        add(
          r.references?.length > 0 && v.situations >= 4,
          "seasonal references/situations missing",
        );
    }
  }
  add(Array.isArray(r.findings), "findings missing");
  for (const f of r.findings || []) {
    for (const key of [
      "blockerId",
      "methodId",
      "failure",
      "hypothesis",
      "change",
      "prediction",
      "test",
      "result",
      "nextAction",
    ])
      add(typeof f[key] === "string" && !!f[key], "finding lacks " + key);
    add(typeof f.resolved === "boolean", "finding resolution missing");
  }
  return errors;
}
export function blockers(ledger) {
  // One failed candidate is one attempt, regardless of number of reviewers.
  const attempts = new Map();
  for (const r of ledger.reviews)
    for (const f of r.findings || []) {
      const assessments = (r.artifacts || [])
        .map((a) => a.gates?.[f.blockerId]?.state)
        .filter(Boolean);
      if (
        !f.resolved &&
        assessments.length &&
        assessments.every((s) => s === "unassessed" || s === "not_applicable")
      )
        continue;
      const key = [
        r.conceptId || "global",
        r.candidateId || r.id || "legacy",
        f.blockerId,
        f.methodId,
      ].join("/");
      const a = attempts.get(key) || {
        blockerId: f.blockerId,
        methodId: f.methodId,
        conceptId: r.conceptId,
        failed: false,
      };
      a.failed ||= !f.resolved;
      attempts.set(key, a);
    }
  const states = new Map();
  for (const a of attempts.values()) {
    if (!a.failed)
      for (const value of states.values())
        if (value.blockerId === a.blockerId && value.conceptId === a.conceptId)
          value.failures = 0;
    const key =
      (a.conceptId || "global") + "/" + a.blockerId + "/" + a.methodId;
    const old = states.get(key) || {
      blockerId: a.blockerId,
      methodId: a.methodId,
      conceptId: a.conceptId,
      failures: 0,
    };
    old.failures = a.failed ? old.failures + 1 : 0;
    states.set(key, old);
  }
  return [...states.values()];
}
export function candidateGates(c, ledger, candidateId, kind) {
  const reviews = ledger.reviews.filter(
    (r) => r.candidateId === candidateId && !reviewErrors(c, r, ledger).length,
  );
  const states = {};
  for (const g of c.gates.filter((g) => g.artifacts.includes(kind))) {
    const votes = reviews.flatMap((r) =>
      r.artifacts
        .filter((a) => a.kind === kind)
        .map((a) => ({ ...a.gates[g.id], role: r.reviewer.type })),
    );
    const roles =
      g.reviewer === "tool_and_model"
        ? ["tool", "model"]
        : g.reviewer === "model_and_reference"
          ? ["model"]
          : [g.reviewer];
    states[g.id] = votes.some((v) => v.state === "fail")
      ? "fail"
      : roles.every((role) =>
            votes.some((v) => v.role === role && v.state === "pass"),
          )
        ? "pass"
        : "unassessed";
  }
  return states;
}
export function authorizeRender(c, ledger, request, now = Date.now()) {
  validateContract(c);
  assert.equal(ledger.status, "active", "Run is not active");
  assert(
    now >= Date.parse(c.budget.startedAt) &&
      now < Date.parse(c.budget.startedAt) + c.budget.wallMinutes * 60000,
    "Resource budget exhausted",
  );
  assert(
    !ledger.captures.some(
      (x) => x.state === "rendering" || x.state === "captured",
    ),
    "One capture at a time",
  );
  assert(/^[a-z0-9-]{1,48}$/.test(request.id), "Invalid candidate id");
  assert(
    !ledger.captures.some((x) => x.id === request.id),
    "Candidate ids cannot be reused",
  );
  assert(
    c.concepts.some((x) => x.id === request.conceptId),
    "Unknown concept",
  );
  assert(
    !(ledger.conceptDecisions || []).some(
      (d) => d.conceptId === request.conceptId && d.state === "rejected",
    ),
    "Concept was rejected for this run",
  );
  assert(
    typeof request.methodId === "string" && !!request.methodId,
    "Method identity missing",
  );
  const active = blockers(ledger).filter(
    (b) =>
      b.failures > 0 && (!b.conceptId || b.conceptId === request.conceptId),
  );
  if (ledger.captures.some((x) => x.conceptId === request.conceptId)) {
    assert(request.blockerId, "A revision must name its current blocker");
    assert(
      active.some((b) => b.blockerId === request.blockerId),
      "Revision target is not an active blocker",
    );
  }
  const escalations = active.filter(
    (b) => b.failures >= c.budget.failuresBeforeMethodChange,
  );
  assert(
    !escalations.some((b) => b.methodId === request.methodId),
    "Two failures require a different method",
  );
  if (escalations.length) {
    const addresses = [request.methodChange?.addresses].flat();
    assert(
      request.methodChange?.description &&
        request.methodChange?.evidence &&
        escalations.every((b) => addresses.includes(b.blockerId)),
      "Method change needs blocker-linked evidence",
    );
  }
  const previews = ledger.captures.filter((x) => x.stage === "preview");
  if (request.stage === "preview") {
    assert(previews.length < c.budget.maxPreviews, "Preview budget exhausted");
    assert(
      previews.filter((x) => x.conceptId === request.conceptId).length <
        1 + c.budget.maxRevisionsPerConcept,
      "Concept revision budget exhausted",
    );
    assert(
      request.duration >= 5 && request.duration <= 8,
      "Preview duration must be 5–8 seconds",
    );
  } else {
    assert.equal(request.stage, "full", "Unknown stage");
    const selected = ledger.selection,
      reg = selected && registration(ledger, selected.candidateId);
    assert(
      selected?.conceptId === request.conceptId && reg,
      "No completed selected concept",
    );
    assert(
      Object.values(
        candidateGates(c, ledger, selected.candidateId, "preview"),
      ).every((x) => x === "pass"),
      "Preview gates have not passed",
    );
    assert(
      ["summer", "seasons"].includes(request.film),
      "Unknown complete film",
    );
    assert.equal(request.duration, request.film === "summer" ? 12 : 40);
    assert(
      typeof request.pairId === "string" &&
        request.id === request.pairId + "-" + request.film,
      "Complete pair identity missing",
    );
    const full = ledger.captures.filter((x) => x.stage === "full"),
      pairs = new Set(full.map((x) => x.pairId));
    assert(
      full.length < c.budget.maxFullPairs * 2,
      "Full-film budget exhausted",
    );
    assert(
      pairs.has(request.pairId) || pairs.size < c.budget.maxFullPairs,
      "Full-pair budget exhausted",
    );
  }
  return true;
}
export function acceptance(c, ledger, candidateId) {
  const reg = registration(ledger, candidateId);
  if (!reg || !hash(reg.sourceHash)) return false;
  const reviews = ledger.reviews.filter((r) => r.candidateId === candidateId);
  if (!reviews.length || reviews.some((r) => reviewErrors(c, r, ledger).length))
    return false;
  for (const kind of ["summer", "seasons", "live", "docs"]) {
    const evidence = reviews.flatMap((r) =>
      r.artifacts.filter((a) => a.kind === kind),
    );
    if (
      !reg.artifacts.some((a) => a.kind === kind && a.state === "complete") ||
      !evidence.length
    )
      return false;
    for (const d of c.dimensions.filter((d) => d.artifacts.includes(kind))) {
      const grades = evidence
        .map((a) => a.grades[d.id])
        .filter((v) => v.state === "scored");
      if (!grades.length || grades.some((v) => v.value !== 4)) return false;
    }
    if (
      !Object.values(candidateGates(c, ledger, candidateId, kind)).every(
        (x) => x === "pass",
      )
    )
      return false;
  }
  return true;
}
export function nextAction(c, ledger, now = Date.now()) {
  if (ledger.currentCandidate && acceptance(c, ledger, ledger.currentCandidate))
    return "accepted";
  if (now >= Date.parse(c.budget.startedAt) + c.budget.wallMinutes * 60000)
    return "stopped_unresolved";
  const previews = ledger.captures.filter((x) => x.stage === "preview");
  if (previews.length >= c.budget.maxPreviews && !ledger.selection)
    return "stopped_unresolved";
  if (
    ledger.captures.filter((x) => x.stage === "full").length >=
    c.budget.maxFullPairs * 2
  )
    return "stopped_unresolved";
  if (ledger.captures.some((x) => ["rendering", "captured"].includes(x.state)))
    return "active";
  const latest = new Map();
  for (const p of previews.filter((x) => x.state === "complete"))
    latest.set(p.conceptId, p);
  const completed = [...latest.values()];
  const active = completed.filter(
    (p) =>
      !(ledger.conceptDecisions || []).some(
        (d) => d.conceptId === p.conceptId && d.state === "rejected",
      ),
  );
  if (
    c.concepts.every((x) => completed.some((p) => p.conceptId === x.id)) &&
    !ledger.selection
  ) {
    if (!active.length) return "stopped_unresolved";
    const observed = blockers(ledger).filter((b) => b.failures > 0);
    const hasFailure = (p) =>
      Object.values(candidateGates(c, ledger, p.id, "preview")).includes(
        "fail",
      ) || observed.some((b) => !b.conceptId || b.conceptId === p.conceptId);
    const actionable = active.some(
      (p) =>
        hasFailure(p) &&
        previews.filter((x) => x.conceptId === p.conceptId).length <
          1 + c.budget.maxRevisionsPerConcept,
    );
    const failed = active.some(hasFailure);
    return actionable
      ? "active"
      : failed
        ? "stopped_unresolved"
        : "awaiting_evidence";
  }
  return "active";
}
