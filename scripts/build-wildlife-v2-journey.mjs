import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import katex from "katex";
import { marked } from "marked";
import { candidateGates } from "./lib/wildlife-v2-policy.mjs";
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const c = JSON.parse(
    await fs.readFile("docs/wildlife/v2/contract.json", "utf8"),
  ),
  ledger = JSON.parse(
    await fs.readFile("artifacts/wildlife-v2/ledger.json", "utf8"),
  );
const css = (
  await fs.readFile("public/wildlife-reflections-and-plan.html", "utf8")
).match(/<style>([\s\S]*?)<\/style>/)[1];
let source = await fs.readFile("docs/wildlife/v2/journey.md", "utf8"),
  equations = 0;
source = source.replace(/\\\[([\s\S]*?)\\\]/g, (_, tex) => {
  equations++;
  return katex.renderToString(tex.trim(), {
    displayMode: true,
    throwOnError: true,
    strict: "error",
    output: "htmlAndMathml",
  });
});
const article = marked
  .parse(source, { gfm: true, async: false })
  .replaceAll("<th>", '<th scope="col">')
  .replace(
    /<table>([\s\S]*?)<\/table>/g,
    '<div class="table-scroll" tabindex="0" role="region" aria-label="Development evidence table"><table>$1</table></div>',
  );
let rows = "";
for (const r of ledger.candidates || []) {
  const a = r.artifacts.find((a) => a.kind === "preview");
  if (!a) continue;
  const audit = JSON.parse(
    await fs.readFile(
      "artifacts/wildlife-v2/" + r.id + "/motion-audit.json",
      "utf8",
    ),
  );
  const active = Object.values(audit.actors).filter(
    (x) => x.rootTravelMeters > 0.1,
  );
  const gates = candidateGates(c, ledger, r.id, "preview");
  const assessments = ledger.reviews
    .filter((x) => x.candidateId === r.id)
    .flatMap((x) => x.artifacts.filter((a) => a.kind === "preview"));
  const grade = (key, facet) => {
    const values = assessments
      .map((a) => (facet ? a.grades[key]?.facets?.[facet] : a.grades[key]))
      .filter((v) => v?.state === "scored");
    return values.length ? Math.min(...values.map((v) => v.value)) : "U";
  };
  const marks = [
    grade("credibility"),
    grade("continuity", "visual"),
    grade("engagement"),
  ].join(" / ");
  rows +=
    "<tr><td><a href='./media/wildlife-v2/" +
    esc(r.id) +
    ".mp4'>" +
    esc(r.id) +
    "</a></td><td>" +
    esc(r.methodId) +
    "</td><td>" +
    esc(marks) +
    "</td><td>" +
    active.map((x) => x.rootTravelMeters.toFixed(3)).join("/") +
    "</td><td>" +
    Math.max(...active.map((x) => x.maxStanceSlipMeters)).toFixed(4) +
    "</td><td>" +
    esc(
      Object.entries(gates)
        .map(([k, v]) => k + ":" + v)
        .join("; "),
    ) +
    "</td></tr>";
}
let appendix = "";
for (const file of [
  "src/wildlife-v2-motion.js",
  "src/wildlife-v2-contacts.js",
  "scripts/lib/wildlife-v2-policy.mjs",
  "scripts/lib/wildlife-v2-store.mjs",
  "scripts/lib/audit-wildlife-v2-trace.mjs",
  "src/capture-session.js",
  "scripts/encode-wildlife-v2.mjs",
]) {
  const bytes = await fs.readFile(file);
  appendix +=
    "<details><summary>" +
    esc(file) +
    "</summary><p class='hash'>SHA-256 " +
    createHash("sha256").update(bytes).digest("hex") +
    "</p><pre><code>" +
    esc(bytes.toString("utf8")) +
    "</code></pre></details>";
}
const gallery =
  '<section><h2>A controlled rendering experiment</h2><p>The same C03-c pose at7seconds, camera and scene. Shell-on is a diagnostic override; shell-off is the delivered v2 configuration. Click either image for its original resolution. This demonstrates the white-strip defect, not a photorealism or support certificate.</p><div class="evidence-pair">' +
  [
    ["on", "Optional shells enabled: thin white strips across the fox"],
    ["off", "Optional shells disabled: native textured skin retained"],
  ]
    .map(
      ([key, caption]) =>
        '<figure><a href="./media/wildlife-v2/diagnostics/c03-c-shells-' +
        key +
        '.jpg"><img loading="lazy" src="./media/wildlife-v2/diagnostics/c03-c-shells-' +
        key +
        '.jpg" alt="' +
        caption +
        '"></a><figcaption>' +
        caption +
        "</figcaption></figure>",
    )
    .join("") +
  "</div></section>";
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Altja wildlife v2 — Development Journey 4</title><style>' +
  css +
  ".evidence-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr));gap:18px}.evidence-pair figure{margin:0}.evidence-pair img{display:block;width:100%;height:auto}.evidence-pair figcaption{font-size:14px;color:#bdc9ba}.study-clips{display:grid;gap:24px;margin:24px 0}.study-clips figure{margin:0;min-width:0}.study-clips video{display:block;width:100%;aspect-ratio:16/9;background:#070b08;border:1px solid #42513c}.study-clips figcaption{margin-bottom:10px}#three-clip-feedback-study{scroll-margin-top:24px}" +
  '</style></head><body><header><p class="eyebrow">ALTJA · DEVELOPMENT JOURNEY 4 · 3 DECEMBER 2026</p><h1>From pose loops to evaluated encounters.</h1><p class="notice"><strong>Recorded run verdict: ' +
  esc(ledger.status) +
  '.</strong> The current evidence table below states what was actually assessed. No v2 full-film acceptance is implied.</p><nav><a href="#three-clip-feedback-study">Your three-clip feedback study</a><a href="./wildlife-v2-review.html">Play the latest concept studies</a><a href="./wildlife-brief-and-rubric-v2.html">V2 prompt and rubric</a><a href="./wildlife-reflections-and-plan.html">Verbatim reflections</a><a href="./DEVELOPMENT-JOURNEY-3.html#loop-outcome">Historical M11 result</a></nav></header><main><section><h2>Current candidate evidence</h2><div class="table-scroll"><table><thead><tr><th>Candidate</th><th>Method</th><th>Credibility / visual continuity / human engagement</th><th>Travel (m)</th><th>Max sampled stance slip (m)</th><th>Scoped gates</th></tr></thead><tbody>' +
  rows +
  '</tbody></table></div><p>Grades concern only the named candidate; U means unassessed. Visual continuity3 is not a combined audiovisual grade. Support metrics changed from geometric-only to intended-stance-qualified in C03-b; historical slip values are not directly comparable. Numerical measurements cannot replace visual or human judgment. Older failures are retained. Code, snapshots and reviews are in <a href="https://github.com/az9713/altja-forest-in-motion/tree/main/artifacts/wildlife-v2">artifact evidence</a> and <a href="https://github.com/az9713/altja-forest-in-motion/tree/main/docs/wildlife/v2/reviews">review records</a>.</p></section>' +
  gallery +
  "<article>" +
  article +
  "</article><section><h2>Auditable current source</h2><p>Generated from the current checkout. Each candidate also retains its own frozen source fingerprint and archive; this appendix does not replace historical snapshots.</p>" +
  appendix +
  "</section></main><footer>Original photo Margus Opp CC BY-SA4 · Native wildlife tevy CC0 · Code and explanation ISC · No paid generation used.</footer></body></html>";
await fs.writeFile("public/DEVELOPMENT-JOURNEY-4.html", html);
console.log(
  "V2 journey: " +
    equations +
    " equations, 7 embedded source files, actual candidate evidence.",
);
