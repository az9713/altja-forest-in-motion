import fs from "node:fs/promises";
import { candidateGates } from "./lib/wildlife-v2-policy.mjs";
const c = JSON.parse(
    await fs.readFile("docs/wildlife/v2/contract.json", "utf8"),
  ),
  ledger = JSON.parse(
    await fs.readFile("artifacts/wildlife-v2/ledger.json", "utf8"),
  );
const css = (
  await fs.readFile("public/wildlife-reflections-and-plan.html", "utf8")
).match(/<style>([\s\S]*?)<\/style>/)[1];
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const latest = new Map();
for (const r of ledger.candidates || [])
  if (r.state === "complete" && r.artifacts.some((a) => a.kind === "preview"))
    latest.set(r.conceptId, r);
const clips = ["C03", "C01", "C02"]
  .map((id) => latest.get(id))
  .filter(Boolean)
  .map((r, i) => ({
    label: "Clip " + String.fromCharCode(65 + i),
    candidate: r,
    artifact: r.artifacts.find((a) => a.kind === "preview"),
  }));
const players = clips
  .map(
    (x) =>
      '<section class="clip" id="' +
      esc(x.candidate.id) +
      '"><h2>' +
      x.label +
      '</h2><video controls playsinline preload="metadata" data-candidate="' +
      esc(x.candidate.id) +
      '" poster="./media/wildlife-v2/' +
      esc(x.candidate.id) +
      '.jpg"><source type="video/mp4" src="./media/wildlife-v2/' +
      esc(x.candidate.id) +
      '.mp4"></video><p><a href="./media/wildlife-v2/' +
      esc(x.candidate.id) +
      '.mp4" download>Download this motion study</a></p></section>',
  )
  .join("");
const evidence = clips
  .map(
    (x) =>
      "<h3>" +
      x.label +
      " — " +
      esc(x.candidate.id) +
      "</h3><p>" +
      esc(c.concepts.find((y) => y.id === x.candidate.conceptId).name) +
      '</p><p class="hash">Source ' +
      esc(x.candidate.sourceHash) +
      "<br>Video " +
      esc(x.artifact.sha256) +
      "</p><p>" +
      Object.entries(candidateGates(c, ledger, x.candidate.id, "preview"))
        .map(([k, v]) => esc(k) + ": <strong>" + esc(v) + "</strong>")
        .join(" · ") +
      "</p><p>" +
      ((ledger.conceptDecisions || []).some(
        (d) => d.conceptId === x.candidate.conceptId && d.state === "rejected",
      )
        ? "Rejected for this run. Historical video retained."
        : '<a href="./index.html?wildlife=v2&amp;concept=C03">Explore the current C03 implementation in 3D</a>. Live code can differ from archived captures; each video retains its frozen source hash.') +
      "</p>",
  )
  .join("");
const history = (ledger.candidates || [])
  .filter((r) => r.state === "complete")
  .map(
    (r) =>
      '<li><a href="./media/wildlife-v2/' +
      esc(r.id) +
      '.mp4">' +
      esc(r.id) +
      "</a> — " +
      esc(r.methodId) +
      "</li>",
  )
  .join("");
const data = JSON.stringify(
  clips.map((x) => ({
    label: x.label,
    candidateId: x.candidate.id,
    sha256: x.artifact.sha256,
    sourceHash: x.candidate.sourceHash,
  })),
).replaceAll("<", "\\u003c");
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Altja wildlife v2 — concept motion studies</title><style>' +
  css +
  'video{display:block;width:100%;aspect-ratio:16/9;background:#070b08;border:1px solid #42513c}.clip{border-top:1px solid #42513c;margin-top:35px;padding-top:10px}form{background:#182219;padding:22px;border:1px solid #42513c}label{display:block;margin:18px 0}input,textarea,select{display:block;width:100%;padding:10px;margin-top:7px;background:#0b120c;color:#e7efdf;border:1px solid #56654a;font:inherit}input[type=checkbox]{display:inline;width:auto}button{margin:8px 8px 8px 0}#feedback-status{color:#d0deaf}small{color:#b8c6b0}</style></head><body><header><p class="eyebrow">ALTJA · WILDLIFE V2 · MOTION STUDIES</p><h1>Watch the encounters.</h1><p class="lead">Silent eight-second prototypes in the same forest and original camera path. Watch the clips before opening the intended-action notes.</p><p class="notice"><strong>Run status: ' +
  esc(ledger.status) +
  '.</strong> These are concept studies, not accepted replacement films. Human engagement and audio quality have not been certified. The original summer and four-season films remain available in the README. Six previews were captured; C03 used its initial plus two revisions. This run stopped unresolved with weak model-reviewed staging and missing human/support evidence.</p><nav><a href="./wildlife-brief-and-rubric-v2.html">V2 protocol</a><a href="./DEVELOPMENT-JOURNEY-4.html">V2 development journey</a><a href="https://github.com/az9713/altja-forest-in-motion#readme">Original films & source</a></nav></header><main>' +
  players +
  '<section><h2>Describe what you saw</h2><p>Each viewer can watch all clips and record their own observations. The feedback stays on this page until downloaded; it is not sent anywhere. Use an anonymous participant code, not a real name.</p><form id="feedback"><label>Participant code<input name="viewer" required value="viewer-01" maxlength="40"></label><label>Clip<select name="clip">' +
  clips
    .map(
      (x) =>
        '<option value="' + esc(x.candidate.id) + '">' + x.label + "</option>",
    )
    .join("") +
  '</select></label><label>Where did you first notice an animal?<textarea name="location" required rows="2"></textarea></label><label>What did it do, and what changed?<textarea name="action" required rows="3"></textarea></label><label>Would you keep watching?<select name="interest"><option>Yes</option><option>Unsure</option><option>No</option></select></label><label><input type="checkbox" name="unfamiliar"> I had not read the intended actions or diagnostic notes before watching.</label><button type="submit">Add observation</button><button type="button" id="download">Download observations</button><p id="feedback-status" role="status" aria-live="polite">No observations recorded.</p><small>This form does not assign rubric grades or pass a gate. A later review must check the actual responses, identities/conditions and candidate hashes. A small pilot is project guidance, not a population study.</small></form></section><details id="diagnostics"><summary>Intended actions, current gates and production evidence</summary>' +
  evidence +
  "<h3>All completed versions, including rejected attempts</h3><ul>" +
  history +
  '</ul><p>The same root-path, source and camera identities are checked at registration. Numerical foot support is only sampled kinematic evidence. Native model anatomy, occlusion and interest require separate visual judgment. The human pilot requires three unfamiliar viewers, as declared before production. Silent studies leave listening quality unassessed.</p></details></main><footer>Native animals tevy CC0 · Original scene/photo attribution retained · No paid generation used · Source and evidence in artifacts/wildlife-v2 and docs/wildlife/v2.</footer><script id="clips" type="application/json">' +
  data +
  '</script><script>const clips=JSON.parse(document.querySelector("#clips").textContent),responses=[];let revealed=false;document.querySelector("#diagnostics").addEventListener("toggle",e=>{if(e.target.open)revealed=true;});for(const v of document.querySelectorAll("video"))v.addEventListener("ended",()=>v.dataset.watched="yes");const form=document.querySelector("#feedback"),status=document.querySelector("#feedback-status");form.addEventListener("submit",event=>{event.preventDefault();const d=new FormData(form),clip=clips.find(c=>c.candidateId===d.get("clip")),video=[...document.querySelectorAll("video")].find(v=>v.dataset.candidate===clip.candidateId);responses.push({...clip,participantCode:d.get("viewer"),location:d.get("location"),action:d.get("action"),interest:d.get("interest"),unfamiliar:d.has("unfamiliar")&&!revealed,notesOpened:revealed,playbackReachedEnd:video?.dataset.watched==="yes",at:new Date().toISOString()});status.textContent=responses.length+" observation(s) recorded locally. Download to retain them.";});document.querySelector("#download").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({version:2,protocol:"altja-wildlife-v2",responses},null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="altja-wildlife-v2-observations.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});</script></body></html>';
await fs.writeFile("public/wildlife-v2-review.html", html);
console.log(
  "V2 motion review page: " +
    clips.length +
    " latest concepts; prior candidates retained.",
);
