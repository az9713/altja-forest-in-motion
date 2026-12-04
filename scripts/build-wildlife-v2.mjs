import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import { validateContract } from "./lib/wildlife-v2-policy.mjs";
const c = validateContract(
  JSON.parse(await fs.readFile("docs/wildlife/v2/contract.json", "utf8")),
);
const ledger = JSON.parse(
  await fs.readFile("artifacts/wildlife-v2/ledger.json", "utf8"),
);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const base = await fs.readFile(
  "public/wildlife-reflections-and-plan.html",
  "utf8",
);
const css = base.match(/<style>([\s\S]*?)<\/style>/)[1];
const schema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "Altja wildlife v2 review",
  type: "object",
  required: [
    "candidateId",
    "sourceHash",
    "at",
    "reviewer",
    "scope",
    "viewingConditions",
    "artifacts",
    "findings",
  ],
  properties: {
    candidateId: { type: "string", minLength: 1 },
    sourceHash: { type: "string", pattern: "^[a-f0-9]{64}$" },
    at: { type: "string", format: "date-time" },
    reviewer: {
      type: "object",
      required: ["id", "type"],
      properties: {
        id: { type: "string" },
        type: { enum: ["model", "human", "tool"] },
      },
    },
    scope: { type: "string" },
    viewingConditions: { type: "string" },
    artifacts: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        required: ["kind", "sha256", "grades", "gates"],
        properties: {
          kind: { enum: ["preview", "summer", "seasons", "live", "docs"] },
          sha256: { type: "string", pattern: "^[a-f0-9]{64}$" },
          grades: {
            type: "object",
            required: c.dimensions.map((d) => d.id),
            properties: Object.fromEntries(
              c.dimensions.map((d) => [d.id, { $ref: "#/$defs/grade" }]),
            ),
          },
          gates: {
            type: "object",
            required: c.gates.map((g) => g.id),
            properties: Object.fromEntries(
              c.gates.map((g) => [g.id, { $ref: "#/$defs/gate" }]),
            ),
          },
        },
      },
    },
    findings: {
      type: "array",
      items: {
        type: "object",
        required: [
          "blockerId",
          "methodId",
          "failure",
          "hypothesis",
          "change",
          "prediction",
          "test",
          "result",
          "nextAction",
          "resolved",
        ],
      },
    },
  },
  $defs: {
    grade: {
      type: "object",
      required: ["state"],
      properties: {
        state: { enum: c.evidenceRules.states },
        value: { type: "integer", minimum: 0, maximum: 4 },
        evidence: { type: "array", items: { type: "string" } },
      },
      allOf: [
        {
          if: { properties: { state: { const: "scored" } } },
          then: {
            required: ["value", "evidence"],
            properties: { evidence: { minItems: 1 } },
          },
        },
      ],
    },
    gate: {
      type: "object",
      required: ["state"],
      properties: {
        state: { enum: c.evidenceRules.gateStates },
        evidence: { type: "array", items: { type: "string" } },
        measurements: { type: "object" },
      },
      allOf: [
        {
          if: { properties: { state: { enum: ["pass", "fail"] } } },
          then: {
            required: ["evidence"],
            properties: { evidence: { minItems: 1 } },
          },
        },
      ],
    },
  },
};
await fs.writeFile(
  "docs/wildlife/v2/review.schema.json",
  JSON.stringify(schema, null, 2) + "\n",
);
const table = (heads, rows) =>
  `<div class="table-scroll" tabindex="0" role="region" aria-label="Protocol table"><table><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Altja wildlife — prompt, rubric and workflow v2</title><style>${css}</style></head><body><header><p class="eyebrow">ALTJA · EXECUTABLE PROTOCOL V2</p><h1>Prove an encounter before polishing it.</h1><p class="notice"><strong>Run verdict: ${esc(ledger.status)}.</strong> This is a new version, not a regrade of M11. Missing human or auditory evidence remains unassessed.</p><nav><a href="./wildlife-brief-and-rubric.html">Historical v1</a><a href="./wildlife-reflections-and-plan.html">Verbatim reflections & plan</a><a href="./wildlife-v2-review.html">Concept videos & current evidence</a><a href="./index.html?wildlife=v2&concept=C03">V2 exploratory world</a></nav></header><main><section><h2>1. Active six-step ambitious prompt</h2><ol>${c.prompt.map((p) => `<li>${esc(p)}</li>`).join("")}</ol></section><section><h2>2. Scoped encounter gates</h2>${table(
  ["Gate", "Applies to", "Required judge/evidence"],
  c.gates.map((g) => [
    g.name,
    g.artifacts.join(", "),
    g.reviewer + ": " + g.evidence,
  ]),
)}<p>A short preview cannot pass the seasonal-film gate. Model readability is provisional. The human pilot requires ${c.evidenceRules.pilot.minimumUnfamiliarViewers} unfamiliar viewers: ${esc(c.evidenceRules.pilot.readabilityPass)}</p><ol>${c.evidenceRules.pilot.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol></section><section><h2>Physical screening guards</h2>${table(
  ["Measurement", "Declared bound"],
  Object.entries(c.evidenceRules.physicalGuards).map(([k, v]) => [k, v]),
)}<p>Positive sole clearance is checked during intended stance. A foot that floats above the ground cannot pass merely because penetration is small. These are sampled kinematic guards, not balance, contact-force or anatomy certificates.</p></section><section><h2>3. Six project dimensions, artifact-specific grades</h2>${c.dimensions
  .map(
    (d) =>
      `<h3>${esc(d.name)}</h3><p>Applicable artifacts: ${esc(d.artifacts.join(", "))}. ${d.facets.length ? "Visual and auditory facets must each be assessed before a combined grade." : ""}</p>${table(
        ["Grade", "Anchor"],
        d.anchors.map((a, i) => [i, a]),
      )}`,
  )
  .join(
    "",
  )}<p>U means unassessed, not a pass or zero. Not applicable is a separate state. Documentation cannot raise a film's engagement grade. ${esc(c.evidenceRules.acceptance)}</p></section><section><h2>4. Budget and escalation</h2>${table(
  ["Constraint", "Limit"],
  Object.entries(c.budget).map(([k, v]) => [k, v]),
)}<p>Maximum nine short previews: three concepts with one initial attempt plus two revisions each. Maximum twelve full-film exports: one baseline pair and five revised pairs. Invalid captures consume reservations. Two failed attempts on the same blocker/method require a documented different method. Method changes and unrelated improvements never replenish total budgets.</p><p>Outcomes: active, accepted, stopped_unresolved, awaiting_evidence. A capture, deployment or clean CI is not quality acceptance.</p></section><section><h2>5. Experiments and evidence</h2><p>Failure → hypothesis → change → predicted observable effect → test → result → next action. Every review binds candidate, source and artifact hashes, viewing conditions, reviewer type, grades, gates and corrective findings. Tool passes for motion also require measured travel/support; a model cannot certify human engagement or listening.</p>${table(
  ["Concept", "Hypothesis", "Distinct approach"],
  c.concepts.map((x) => [x.id + " — " + x.name, x.hypothesis, x.difference]),
)}<p>Policy implementation: scripts/lib/wildlife-v2-policy.mjs; checks and negative controls: scripts/check-wildlife-v2.mjs. The JSON review schema is generated from this contract.</p></section><section><h2>6. Source references and limits</h2><ul>${c.references.map((r) => `<li><a href="${esc(r.url)}">${esc(r.url)}</a>: ${esc(r.use)}</li>`).join("")}</ul><p>Vendor in-place speeds are animation authoring guidance, not validated animal biomechanics. Action timing is a deterministic artistic interpretation. No animal AI, force-based gait, ecological year simulation or perceptual success is inferred from these tools.</p><p class="hash">Contract SHA-256 ${createHash(
  "sha256",
)
  .update(await fs.readFile("docs/wildlife/v2/contract.json"))
  .digest(
    "hex",
  )}</p></section></main><footer>Versioned wildlife v2 · Code and explanation ISC · Native wildlife tevy CC0 · Historical original image attribution retained in the project.</footer></body></html>`;
await fs.writeFile("public/wildlife-brief-and-rubric-v2.html", html);
console.log(
  "V2 prompt, rubric, scoped gates, schema and budgets generated from contract.",
);
