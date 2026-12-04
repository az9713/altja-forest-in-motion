import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { marked } from "marked";
import katex from "katex";

const record = JSON.parse(
  await fs.readFile("docs/wildlife/reflections-record.json", "utf8"),
);
const bytes = await fs.readFile(record.source);
const original = bytes.toString("utf8");
assert.equal(
  bytes.length,
  record.bytes,
  "Captured reflection byte length changed",
);
assert.equal(
  createHash("sha256").update(bytes).digest("hex"),
  record.sha256,
  "The verbatim response must not be rewritten",
);
const plan = await fs.readFile(
  "docs/wildlife/IMPLEMENTATION-PLAN-V2.md",
  "utf8",
);
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const render = (source) => {
  const math = source.replace(/\\\[([\s\S]*?)\\\]/g, (_, tex) =>
    katex.renderToString(tex.trim(), {
      displayMode: true,
      throwOnError: true,
      strict: "error",
      output: "htmlAndMathml",
    }),
  );
  return marked
    .parse(math, { gfm: true, async: false })
    .replaceAll("<th>", '<th scope="col">')
    .replace(
      /<table>([\s\S]*?)<\/table>/g,
      '<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable table"><table>$1</table></div>',
    );
};
let css = await fs.readFile("node_modules/katex/dist/katex.min.css", "utf8");
css = css.replace(/,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("[^"]+"\)/g, "");
for (const url of new Set(
  [...css.matchAll(/url\((fonts\/[^)]+\.woff2)\)/g)].map((m) => m[1]),
))
  css = css.replaceAll(
    `url(${url})`,
    `url(data:font/woff2;base64,${(await fs.readFile("node_modules/katex/dist/" + url)).toString("base64")})`,
  );
css += `
*{box-sizing:border-box}html{color-scheme:dark}body{margin:0;background:#101713;color:#e8eee5;font:17px/1.8 system-ui,sans-serif}header,main,footer{max-width:1160px;margin:auto;padding:35px 32px}header{padding-top:64px;padding-bottom:24px}h1,h2,h3{font-family:Georgia,serif;font-weight:400;line-height:1.25}h1{font-size:clamp(36px,6vw,64px);max-width:22ch;margin:14px 0 24px}h2{font-size:32px;margin-top:40px}h3{font-size:25px;margin-top:36px}p,li{color:#bdc9ba}p{max-width:84ch}strong{color:#edf3e9}a{color:#d4dfb5;text-underline-offset:4px}nav,.tablist,.actions{display:flex;gap:14px;flex-wrap:wrap}.eyebrow{font-size:12px;letter-spacing:2px;color:#b7c89c}.lead{font-size:21px;max-width:72ch}.notice{background:#243022;border-left:3px solid #c9b57c;padding:16px 20px}.tablist{border-bottom:1px solid #4b5c47;padding-bottom:16px;margin-bottom:30px}button{font:inherit;cursor:pointer;border:1px solid #52634c;background:#182119;color:#dfebd5;padding:10px 18px;border-radius:5px}button[aria-selected="true"]{background:#c8d6aa;color:#172017;border-color:#c8d6aa}button:focus-visible,a:focus-visible,.table-scroll:focus-visible,summary:focus-visible{outline:2px solid #f0dfac;outline-offset:4px}[hidden]{display:none!important}.table-scroll,.katex-display{max-width:100%;overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px;min-width:640px;margin:18px 0}th,td{padding:12px 14px;text-align:left;vertical-align:top;border-bottom:1px solid #40513b}th{color:#e2edcf}td{color:#bdc9ba}blockquote{margin:24px 0;padding:12px 24px;border-left:3px solid #a9bd83;background:#172219}code{overflow-wrap:anywhere;font-size:.9em}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#0b110d;border:1px solid #344538;padding:20px;font:13px/1.7 ui-monospace,monospace}details{border:1px solid #40513b;padding:16px;margin-top:35px}summary{cursor:pointer;color:#d4dfb5}.hash{font:12px/1.7 ui-monospace,monospace;overflow-wrap:anywhere;color:#abbda0}.panel-meta{font-size:14px;color:#adbe9e}.panel-meta a{margin-right:16px}article{padding-top:4px}.actions{align-items:center;margin:20px 0}.status{font-size:14px;color:#c8d6aa}footer{font-size:13px;color:#a9b69f;border-top:1px solid #40513b;margin-top:50px}.katex{font-size:1.05em}@media(max-width:650px){body{font-size:16px}header,main,footer{padding:24px 18px}header{padding-top:36px}h1{font-size:38px}h2{font-size:28px}.lead{font-size:19px}.tablist{gap:10px}button{font-size:15px;padding:9px 12px}blockquote{padding:10px 15px}pre{padding:12px}.notice{padding:14px}.katex-display{font-size:13px}}
`;
const serialized = JSON.stringify(original).replaceAll("<", "\\u003c");
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101713"><title>Altja wildlife — verbatim reflections and implementation plan</title><style>${css}</style></head><body>
<header><p class="eyebrow">ALTJA · REFLECTIONS AND IMPLEMENTATION PLAN · 3 DECEMBER 2026</p><h1>Make failure change the next action.</h1><p class="lead">The previous response preserved verbatim, followed by a concrete plan for connecting the wildlife prompt, rubric and creation workflow.</p><nav aria-label="Project"><a href="./DEVELOPMENT-JOURNEY-3.html#why-uninteresting">Failure postmortem</a><a href="./wildlife-brief-and-rubric.html">Historical prompt & rubric</a><a href="./index.html">3D world</a><a href="https://github.com/az9713/altja-forest-in-motion#readme">Repository & films</a></nav><p class="notice"><strong>V2 implementation is active.</strong> The proposal below is retained as the original plan. Read the <a href="./wildlife-brief-and-rubric-v2.html">executable protocol</a>, <a href="./wildlife-v2-review.html">captured motion studies and current verdict</a>, and <a href="./DEVELOPMENT-JOURNEY-4.html">implementation journey</a>. Historical v1 grades and films are preserved.</p></header>
<main><div class="tablist" role="tablist" aria-label="Reflections and plan"><button id="tab-reflections" role="tab" aria-selected="true" aria-controls="reflections" tabindex="0">Verbatim reflections</button><button id="tab-implementation" role="tab" aria-selected="false" aria-controls="implementation" tabindex="-1">Implementation plan</button></div>
<section id="reflections" role="tabpanel" aria-labelledby="tab-reflections"><p class="panel-meta">Exact preceding assistant final response. Presentation adds HTML formatting and typeset mathematics; the unmodified Markdown is preserved below and embedded in this standalone file.</p><article>${render(original)}</article><details><summary>Verbatim Markdown, copy and integrity record</summary><p class="hash">UTF-8 · ${record.bytes} bytes · SHA-256 ${record.sha256}</p><div class="actions"><button id="copy-source">Copy exact response</button><button id="download-source">Download original Markdown</button><span id="copy-status" class="status" role="status" aria-live="polite"></span></div><pre id="verbatim-source">${escape(original)}</pre></details></section>
<section id="implementation" role="tabpanel" aria-labelledby="tab-implementation"><p class="panel-meta">Original implementation proposal, separate from the verbatim response. Its executed v2 continuation is linked above.</p><article>${render(plan)}</article></section></main>
<footer>Verbatim response captured from the chat record; no other chat content or identifiers are included. The original plan is retained alongside its executed continuation. Original project explanation and code: ISC. Historical artifacts and evidence remain available through the repository.</footer>
<script id="captured-reflections" type="application/json">${serialized}</script>
<script>
const names=['reflections','implementation'];
function activate(name,focus=false){for(const id of names){const selected=id===name,tab=document.getElementById('tab-'+id);tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;document.getElementById(id).hidden=!selected;if(selected&&focus)tab.focus();}}
for(const [index,name]of names.entries()){const tab=document.getElementById('tab-'+name);tab.addEventListener('click',()=>{history.replaceState(null,'','#'+name);activate(name);});tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight'||event.key==='ArrowLeft')next=names[(index+1)%names.length];if(event.key==='Home')next=names[0];if(event.key==='End')next=names.at(-1);if(next){event.preventDefault();history.replaceState(null,'','#'+next);activate(next,true);}});}
function restoreTab(){activate(location.hash==='#implementation'?'implementation':'reflections');}
addEventListener('hashchange',restoreTab);restoreTab();
const original=JSON.parse(document.getElementById('captured-reflections').textContent),status=document.getElementById('copy-status');
document.getElementById('copy-source').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(original);status.textContent='Exact response copied.';}catch{const range=document.createRange();range.selectNodeContents(document.getElementById('verbatim-source'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Text selected; use your copy command.';}});
document.getElementById('download-source').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([original],{type:'text/markdown;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='altja-wildlife-reflections-verbatim.md';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
</script></body></html>`;
assert.equal(JSON.parse(serialized), original, "Embedded response changed");
assert.equal((html.match(/role="tabpanel"/g) || []).length, 2);
assert(!/C:[\\/]+Users[\\/]/i.test(html), "No local user path in public HTML");
await fs.writeFile("public/wildlife-reflections-and-plan.html", html);
console.log(
  `Reflections: exact ${record.bytes}-byte response verified; two-tab HTML built.`,
);
