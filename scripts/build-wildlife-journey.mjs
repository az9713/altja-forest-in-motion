import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import katex from "katex";
import sharp from "sharp";
const read = (p) => fs.readFile(p, "utf8"),
  escape = (s) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
let html = await read("docs/wildlife/journey.html"),
  count = 0;
html = html.replace(/<math-block>([\s\S]*?)<\/math-block>/g, (_, tex) => {
  count++;
  return katex.renderToString(tex.trim(), {
    displayMode: true,
    throwOnError: true,
    strict: "error",
    output: "htmlAndMathml",
  });
});
const files = [
  "src/wildlife-state.js",
  "src/wildlife-actors.js",
  "src/wildlife-rig.js",
  "src/wildlife-audio.js",
  "src/math.js",
  "src/water.js",
  "src/world.js",
  "src/foliage-geometry.js",
  "src/seasons.js",
  "src/snow-geometry.js",
  "src/audio.js",
  "src/preview-export.js",
  "src/preview-camera.js",
  "src/capture-session.js",
  "scripts/capture-middleware.mjs",
  "scripts/encode-wildlife.ps1",
  "scripts/check-wildlife.mjs",
  "scripts/probe-wildlife-stance.js",
  "scripts/check-preview-camera.mjs",
  "scripts/check-movie-audio.mjs",
  "artifacts/wildlife/m05/source/placement-audit.js",
  "scripts/experiments/wildlife-body-support.js",
];
let appendix = "";
for (const file of files) {
  const source = await read(file);
  appendix += `<details><summary>${escape(file)}</summary><p class="hash">SHA-256 ${createHash("sha256").update(source).digest("hex")}</p><pre><code>${escape(source)}</code></pre></details>`;
}
// Use a callback: replacement strings interpret dollar sequences in source.
html = html.replace("{{SOURCE_APPENDIX}}", () => appendix);
const galleryItems = [
  [
    "artifacts/wildlife/m10/snow-before.jpg",
    "M09 at35 seconds: generic snow domes above the rocks and exposed green moss strands.",
  ],
  [
    "artifacts/wildlife/m10/snow-after.jpg",
    "M10 at the identical viewpoint/time: snow copies the actual rock surfaces and moss strands disappear under winter cover.",
  ],
  [
    "artifacts/wildlife/m09/foliage-before.jpg",
    "M08, summer at five seconds: planar canopy sprays and the previous fern cross-section.",
  ],
  [
    "artifacts/wildlife/m09/foliage-after.jpg",
    "M09, identical viewpoint and time: curved sprays, folded fern section and matching animated shadow geometry.",
  ],
  [
    "artifacts/wildlife/m08/doe-before.jpg",
    "Frozen M07: the doe at time10 s, field of view35°, before bounded shoulder participation.",
  ],
  [
    "artifacts/wildlife/m08/doe-after.jpg",
    "M08 at the same camera, field of view and time: bounded corrections, still visibly synthetic anatomy and coating.",
  ],
  [
    "artifacts/wildlife/m07/water-before.jpg",
    "M06 water, summer at five seconds: long parallel foam filaments.",
  ],
  [
    "artifacts/wildlife/m07/water-after.jpg",
    "M07, identical camera and time: shorter patches, broader wakes and retained clear reflections.",
  ],
  [
    "artifacts/wildlife/m03/summer.jpg",
    "M03: the original wide-film staging at five seconds.",
  ],
  [
    "artifacts/wildlife/m05/summer.jpg",
    "M05: the same camera/time, with revised bank openings and placement.",
  ],
  [
    "artifacts/wildlife/m05/doe-close.jpg",
    "M05 off-path doe view: support improves; the forelimb pose remains visibly awkward.",
  ],
  [
    "artifacts/wildlife/m05/fox-close.jpg",
    "M05 off-path fox view: clear of the former timber bound; smooth synthetic anatomy remains.",
  ],
];
let gallery = '<div class="evidence-gallery">';
for (const [file, caption] of galleryItems) {
  const image = await sharp(file)
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();
  gallery += `<figure><img loading="lazy" alt="${escape(caption)}" src="data:image/webp;base64,${image.toString("base64")}"><figcaption>${escape(caption)}</figcaption></figure>`;
}
gallery += "</div>";
html = html.replace("{{WILDLIFE_GALLERY}}", () => gallery);
const ledger = JSON.parse(await read("artifacts/wildlife-quality-ledger.json"));
const finalReview = JSON.parse(await read(ledger.termination.review));
if (
  JSON.stringify(finalReview.aggregateScores) !==
    JSON.stringify(ledger.termination.currentScores) ||
  finalReview.milestone !== ledger.termination.milestone ||
  finalReview.qualityAcceptancePassed !== false ||
  !finalReview.plateauStopConditionMet ||
  ledger.termination.reason !== "five-iteration-plateau" ||
  ledger.plateauCount !== 5
)
  throw Error(
    "Update the wildlife outcome narrative to match the final review",
  );
const finalGradeRows = [
  [
    "Sensory fidelity",
    "Visual fidelity is 2/4. Auditory fidelity was not perceptually assessed, so the combined dimension remains U.",
  ],
  [
    "Physical / ecological credibility",
    "Fixed-support idle/browse poses, simplified anatomy and authored seasonal behavior leave noticeable compromises. Contact tests do not establish lifelike behavior.",
  ],
  [
    "Continuity / identity",
    "Visual continuity is 3/4. Audible continuity was not assessed, so the combined dimension remains U. Keeping animals stationary does not establish rich behavior.",
  ],
  [
    "Artistic fitness",
    "Wildlife is small and peripheral, encounters are limited, and the two animals remain at fixed bank positions throughout the seasons.",
  ],
  [
    "Operational fitness",
    "The reviewed desktop players, downloads and live controls work; broad browser, GPU and physical-phone coverage remains incomplete.",
  ],
  [
    "Explanatory integrity",
    "Source, equations, provenance and limitations were documented. No independent full export or unfamiliar-reader transfer study established 4/4.",
  ],
];
const plateauIterations = ledger.completeIterations.slice(-ledger.plateauCount);
html = html.replace(
  "{{FINAL_QUALITY_OUTCOME}}",
  () =>
    `<div class="scroll" tabindex="0" role="region" aria-label="Final rubric grades"><table id="final-grades"><caption>M11 grades when the loop stopped; historical review, not a new assessment</caption><thead><tr><th scope="col">Dimension</th><th scope="col">Grade at stop</th><th scope="col">Evidence and limitation</th></tr></thead><tbody>${finalGradeRows.map(([label, reason], i) => `<tr><th scope="row">${escape(label)}</th><td>${finalReview.aggregateScores[i] === "U" ? "U (unassessed)" : finalReview.aggregateScores[i] + "/4"}</td><td>${escape(reason)}</td></tr>`).join("")}</tbody></table></div>
  <p>Scale: 0 = missing or unusable; 1 = major defects; 2 = functional with noticeable compromises; 3 = convincing with minor defects; 4 = exceptional under the agreed inspection conditions. U means insufficient assessment, not zero or a pass. The scores are ordinal and are not averaged. Both films and the live world had the same six-axis vector; documentation's applicable operational and explanatory grades were each 3/4.</p>
  <div class="scroll" tabindex="0" role="region" aria-label="Five counted refinements"><table id="plateau-evidence"><caption>The five successive refinements that triggered the stopping rule</caption><thead><tr><th scope="col">Iteration</th><th scope="col">Attempt</th><th scope="col">New best assessed grade?</th><th scope="col">Plateau count</th></tr></thead><tbody>${plateauIterations.map((m) => `<tr><th scope="row">${escape(m.id)}</th><td>${escape(m.attempt)}</td><td>No</td><td>${m.plateauCount}/5</td></tr>`).join("")}</tbody></table></div>
  <p>Evidence: <a href="https://github.com/az9713/altja-forest-in-motion/blob/main/${ledger.termination.review}">final M11 review</a> · <a href="https://github.com/az9713/altja-forest-in-motion/blob/main/artifacts/wildlife-quality-ledger.json">quality ledger</a> · <a href="./wildlife-brief-and-rubric.html#rubric">six-axis rubric</a>. Reviewed runtime source: <code>${escape(finalReview.sourceCommit)}</code>. This documentation update does not change or regrade the videos.</p>`,
);
html = html.replace(
  "{{QUALITY_TABLE}}",
  `<div class="scroll"><table><caption>Milestone evidence at document build time; full records in docs/wildlife/reviews/</caption><thead><tr><th>Milestone</th><th>Sensory</th><th>Credibility</th><th>Continuity</th><th>Artistic</th><th>Operational</th><th>Explanation</th></tr></thead><tbody>${ledger.milestones.map((m) => `<tr><td>${m.id}${m.completeCandidate ? "" : " (prototype)"}</td>${m.scores.map((x) => `<td>${x ?? "U"}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p>Plateau count: ${ledger.plateauCount}. Scores are not averaged. U blocks a quality pass.</p>`,
);
let css = await read("node_modules/katex/dist/katex.min.css");
css = css.replace(/,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("[^"]+"\)/g, "");
for (const url of new Set(
  [...css.matchAll(/url\((fonts\/[^)]+\.woff2)\)/g)].map((m) => m[1]),
))
  css = css.replaceAll(
    `url(${url})`,
    `url(data:font/woff2;base64,${(await fs.readFile("node_modules/katex/dist/" + url)).toString("base64")})`,
  );
css += `*{box-sizing:border-box}html{color-scheme:dark;scroll-behavior:smooth}body{margin:0;background:#101713;color:#e8eee5;font:17px/1.8 system-ui,sans-serif}header,main,footer{max-width:1100px;margin:auto;padding:40px 30px}header{padding-top:80px;border-bottom:1px solid #435244}h1,h2,h3{font-family:Georgia,serif;line-height:1.25;font-weight:400}h1{font-size:clamp(40px,7vw,76px);margin:15px 0}h2{font-size:34px;margin:15px 0 30px}h3{font-size:25px;margin-top:40px}p,li{color:#b8c6b8}p{max-width:84ch}strong{color:#edf2e8}a{color:#d0deaf;text-underline-offset:4px}a:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid #eff3b4;outline-offset:5px}nav,.flow{display:flex;gap:18px;flex-wrap:wrap}.flow span{border:1px solid #435244;padding:10px;border-radius:7px;font-size:14px}section{padding:35px 0;border-bottom:1px solid #344538}.eyebrow{letter-spacing:2px;font-size:12px}.lead{font-size:22px}blockquote{font:26px/1.5 Georgia,serif;border-left:3px solid #c5d39b;padding-left:24px;margin-left:0}table{width:100%;border-collapse:collapse;font-size:14px}th,td{padding:12px;text-align:left;border-bottom:1px solid #435244;vertical-align:top}caption{color:#a5b5a5;text-align:left;padding:12px}pre{background:#0b110d;padding:20px;overflow:auto;border:1px solid #344538;font-size:13px;line-height:1.6}code{overflow-wrap:anywhere}details{margin:15px 0;border:1px solid #344538;padding:16px}summary{cursor:pointer;color:#cfddbc}.hash{font-size:12px;overflow-wrap:anywhere}.katex-display,.scroll{overflow:auto;padding:12px 0}.katex{font-size:1.05em}.lab{background:#1c2a20;border:1px solid #4d634e;border-radius:12px;padding:24px}.lab h3{margin-top:0}label{display:grid;grid-template-columns:160px 1fr 70px;align-items:center;gap:14px;margin:15px 0}input{width:100%;accent-color:#c9d79e}svg{width:100%;max-height:210px}footer{font-size:12px;color:#a7b6a3}@media(max-width:650px){body{font-size:16px}header,main,footer{padding:25px 18px}h2{font-size:28px}label{grid-template-columns:1fr;gap:3px}table{min-width:540px}section{overflow:hidden}.katex-display{font-size:13px}nav{gap:12px}pre{padding:12px}}`;
css +=
  ".evidence-gallery{display:grid;grid-template-columns:1fr 1fr;gap:20px}figure{margin:0}figure img{display:block;width:100%;height:auto;border:1px solid #435244}figcaption{font-size:13px;color:#afbfac;padding:10px 0}@media(max-width:750px){.evidence-gallery{grid-template-columns:1fr}}";
css +=
  ".outcome-notice{padding:18px 22px;background:#253023;border-left:3px solid #c9b57c;font-size:16px}#loop-outcome{scroll-margin-top:24px}#final-grades td:nth-child(2){white-space:nowrap}.scroll:focus-visible{outline:2px solid #eff3b4;outline-offset:3px}";
const output = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101713"><title>Altja wildlife — Development Journey 3</title><style>${css}</style></head><body>${html}</body></html>`;
if (
  (output.match(/<footer>/g) || []).length !== 1 ||
  (output.match(/<details>/g) || []).length !== files.length ||
  /\{\{[A-Z_]+\}\}/.test(output)
)
  throw Error("Wildlife journey structure or source insertion is invalid");
await fs.writeFile("public/DEVELOPMENT-JOURNEY-3.html", output);
console.log(
  `Wildlife journey: ${count} equations, ${files.length} embedded files, ${(Buffer.byteLength(output) / 1024).toFixed(0)} KiB.`,
);
