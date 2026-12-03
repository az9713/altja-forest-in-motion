import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import * as THREE from "three";
import { WILDLIFE, browsingWeight } from "../src/wildlife-state.js";
import { groundY, terrainY, rng } from "../src/math.js";
for (const actor of WILDLIFE) {
  assert(groundY(actor.x, actor.z) > 0.9, "Animal on upper bank");
  for (let i = 0; i <= 40000; i++) {
    const t = i / 1000,
      w = browsingWeight(t, 0.4, actor);
    assert(w >= 0 && w <= 1, "Bounded pose blend");
    assert.equal(w, browsingWeight(t, 0.4, actor), "Deterministic pose weight");
    if (i)
      assert(
        Math.abs(w - browsingWeight(t - 0.001, 0.4, actor)) < 0.0004,
        "Continuous behavior envelope",
      );
  }
}
// Independent intersection with the rendered triangle topology, not another
// algebraic restatement of the interpolant.
const geometry = new THREE.PlaneGeometry(150, 160, 220, 240);
geometry.rotateX(-Math.PI / 2);
const p = geometry.attributes.position;
for (let i = 0; i < p.count; i++) {
  const x = p.getX(i),
    z = p.getZ(i) - 40;
  p.setXYZ(i, x, groundY(x, z), z);
}
const mesh = new THREE.Mesh(
  geometry,
  new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
);
mesh.updateMatrixWorld();
const ray = new THREE.Raycaster(),
  random = rng(1742);
for (let i = 0; i < 60; i++) {
  const x = -10 + 20 * random(),
    z = -8 + 15 * random();
  ray.set(new THREE.Vector3(x, 10, z), new THREE.Vector3(0, -1, 0));
  const hit = ray.intersectObject(mesh)[0];
  assert(
    hit && Math.abs(hit.point.y - terrainY(x, z)) < 2e-6,
    "Stance height matches actual terrain triangles",
  );
}
for (const slug of ["roe-deer", "red-fox"]) {
  const meta = JSON.parse(
    await fs.readFile(`docs/wildlife/sources/${slug}-v1.json`, "utf8"),
  );
  const bytes = await fs.readFile(`public/assets/wildlife/${slug}.glb`);
  const hashes = JSON.stringify(meta);
  assert(
    hashes.includes(createHash("sha256").update(bytes).digest("hex")),
    `${slug} matches preserved vendor SHA-256`,
  );
  assert.equal(bytes.toString("utf8", 0, 4), "glTF");
  const json = JSON.parse(
    bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)).trim(),
  );
  assert.match(json.asset.copyright, /CC0/);
  assert(json.skins[0].joints.length >= 29);
  assert(json.animations.some((a) => a.name === "idle"));
  assert(json.animations.some((a) => a.name === "graze"));
  const binStart = 20 + bytes.readUInt32LE(12) + 8;
  const sizes = json.images.map((image) => {
    const view = json.bufferViews[image.bufferView];
    const at = binStart + (view.byteOffset || 0);
    return [bytes.readUInt32LE(at + 20), bytes.readUInt32LE(at + 24)];
  });
  const mat = json.materials[0],
    sizeOf = (slot) => {
      const texture = json.textures[slot.index];
      return sizes[
        texture.extensions?.KHR_texture_basisu?.source ?? texture.source
      ];
    };
  assert.deepEqual(
    sizeOf(mat.pbrMetallicRoughness.baseColorTexture),
    [2048, 2048],
  );
  assert.deepEqual(sizeOf(mat.normalTexture), [1024, 1024]);
  assert.deepEqual(
    sizeOf(mat.pbrMetallicRoughness.metallicRoughnessTexture),
    [512, 512],
  );
  console.log(`${slug}: native rig and 2K/1K/512 maps, vendor hash verified.`);
}
console.log(
  "Wildlife weights, native assets and independent terrain-contact height checked.",
);
