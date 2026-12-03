import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const commit='d63145cb6b48c187e973f7168210c94734b8b7f3';
const frozen=p=>execFileSync('git',['show',commit+':'+p],{maxBuffer:8*1024*1024});
const sha=b=>createHash('sha256').update(b).digest('hex');
const base='https://az9713.github.io/altja-forest-in-motion/';
const html=frozen('public/DEVELOPMENT-JOURNEY-3.html').toString();
const embedded=[...html.matchAll(/<details><summary>([^<]+)<\/summary><p class="hash">SHA-256 ([a-f0-9]+)<\/p><pre><code>([\s\S]*?)<\/code><\/pre><\/details>/g)].map(m=>{
 const content=m[3].replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&');
 const expected=sha(frozen(m[1]));
 assert.equal(sha(content),m[2]);assert.equal(expected,m[2]);return{file:m[1],sha256:expected,matching:true};
});
assert.equal(embedded.length,15);
const publicDoc=Buffer.from(await(await fetch(base+'DEVELOPMENT-JOURNEY-3.html?v=wildlife-5')).arrayBuffer());
assert.equal(sha(publicDoc),sha(Buffer.from(html)));
const audit=JSON.parse(frozen('artifacts/wildlife/m08/media-audit.json'));
const films=await Promise.all(Object.values(audit.films).map(async f=>{
 const url=base+f.file.replace('public/','')+'?v=wildlife-5';
 const r=await fetch(url),h=createHash('sha256');let bytes=0;
 for await(const chunk of r.body){h.update(chunk);bytes+=chunk.length;}
 const hash=h.digest('hex');assert.equal(hash,f.sha256);assert.equal(bytes,f.bytes);
 const range=await fetch(url,{headers:{Range:'bytes=0-1023'}});assert.equal(range.status,206);
 return{url,sha256:hash,bytes,rangeStatus:range.status,rangeBytes:(await range.arrayBuffer()).byteLength};
}));
const result={checked:new Date().toISOString(),reviewer:'/root/review_m08',commit,sourceExcerpts:embedded,publishedDocument:{sha256:sha(publicDoc),matchesFrozen:true,equations:(html.match(/class="katex-display"/g)||[]).length,footers:(html.match(/<footer>/g)||[]).length},films};
await fs.writeFile('artifacts/wildlife/m08/review-integrity.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
