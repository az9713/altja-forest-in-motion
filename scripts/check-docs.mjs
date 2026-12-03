import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { rng, groundY, riverCenter, riverWidth, segment } from "../src/math.js";
import { Matrix4, Euler, Quaternion, Vector3 } from "three";
const root = fileURLToPath(new URL("../", import.meta.url));
const docRoot = process.argv.includes("--built")
  ? path.join(root, "dist")
  : root;
const html = await fs.readFile(
  path.join(docRoot, "DEVELOPMENT-JOURNEY.html"),
  "utf8",
);
assert(
  !/<math-(?:block|inline)>|\{\{[A-Z_]+\}\}/.test(html),
  "Unrendered placeholders",
);
assert.equal((html.match(/<h2>/g) || []).length, 8, "Eight skill sections");
assert.equal(
  (html.match(/<canvas /g) || []).length,
  4,
  "Four interactive labs",
);
assert.equal(
  (html.match(/class="source"/g) || []).length,
  11,
  "Eleven source files",
);
assert((html.match(/class="katex"/g) || []).length >= 25, "Equations rendered");
assert(!/C:[\\/]+Users[\\/]/i.test(html), "No home path in public HTML");
for (const match of html.matchAll(/(?:href|src)="(\.\/[^"#]+)(?:#[^"]*)?"/g)) {
  const rel = decodeURIComponent(match[1].slice(2));
  // Vite serves public/* at the URL root; production must resolve in dist.
  const linkedFile =
    (await fs.stat(path.join(docRoot, rel)).catch(() => null)) ||
    (docRoot === root &&
      (await fs.stat(path.join(root, "public", rel)).catch(() => null)));
  assert(
    linkedFile,
    "Missing document link: " + rel,
  );
}
const photo = await fs.readFile(path.join(root, "Altja_jõgi_Lahemaal.jpg"));
assert.equal(
  createHash("sha1").update(photo).digest("hex"),
  "d5edaef9f3efec31ccd607b122df2ad717bd7a9e",
  "Reference identity",
);
const a = rng(19223),
  b = rng(19223);
for (let i = 0; i < 1000; i++) {
  const x = a();
  assert(x >= 0 && x < 1);
  assert.equal(x, b());
}
for (let z = -100; z <= 20; z += 0.5) {
  const c = riverCenter(z),
    w = riverWidth(z);
  assert(w > 0);
  assert(groundY(c, z) < 0.015, "Riverbed below water");
  assert(
    groundY(c + w + 3, z) > 0.015 && groundY(c - w - 3, z) > 0.015,
    "Outer banks above water",
  );
}
for (const [A, B] of [
  [
    [1, 2, 3],
    [4, 7, -2],
  ],
  [
    [-10, 8.5, -4],
    [0.4, -0.08, 2.5],
  ],
  [
    [0, 0, 0],
    [0, 5, 0],
  ],
]) {
  const items = [];
  segment(A, B, 0.6, 0.4, items);
  const i = items[0];
  const q = new Quaternion().setFromEuler(new Euler(...i.r));
  const m = new Matrix4().compose(new Vector3(...i.p), q, new Vector3(...i.s));
  assert(
    new Vector3(0, -0.5, 0).applyMatrix4(m).distanceTo(new Vector3(...A)) <
      1e-9,
  );
  assert(
    new Vector3(0, 0.5, 0).applyMatrix4(m).distanceTo(new Vector3(...B)) < 1e-9,
  );
}
const particles = await fs.readFile(
  path.join(root, "src/atmosphere.js"),
  "utf8",
);
assert(!particles.includes("smoothstep(.5,.08"), "Particle edges ordered");
console.log(
  "Document, links, photo identity, seeded placement, terrain constraints, transforms, and particle edge ordering verified.",
);
