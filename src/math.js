import * as THREE from "three";
export function rng(seed = 173) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const riverCenter = (z) =>
  Math.sin(z * 0.085) * 1.5 + Math.sin(z * 0.18) * 0.45;
export const riverWidth = (z) => 5.3 + Math.sin(z * 0.12) * 0.8;
export function groundY(x, z) {
  const d = Math.abs(x - riverCenter(z)) - riverWidth(z);
  return (
    -0.62 +
    Math.max(0, Math.min(d, 2.7)) * 0.72 +
    Math.sin(x * 0.61 + z * 0.18) * 0.16 +
    Math.sin(z * 0.65) * 0.12
  );
}
// Height of the actual two-triangle cells in world.js's 220 x 240 terrain.
// Interpolating the analytic function directly misses the mesh by millimetres
// on curved parts of the bank. World placement still uses groundY.
export function terrainY(x, z) {
  const u = Math.max(0, Math.min(220 - 1e-8, ((x + 75) / 150) * 220)),
    v = Math.max(0, Math.min(240 - 1e-8, ((z + 120) / 160) * 240)),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    x0 = (i * 150) / 220 - 75,
    z0 = (j * 160) / 240 - 120,
    x1 = x0 + 150 / 220,
    z1 = z0 + 160 / 240,
    h00 = groundY(x0, z0),
    h10 = groundY(x1, z0),
    h01 = groundY(x0, z1),
    h11 = groundY(x1, z1);
  return a + b <= 1
    ? h00 + a * (h10 - h00) + b * (h01 - h00)
    : h11 + (1 - a) * (h01 - h11) + (1 - b) * (h10 - h11);
}
export function instances(scene, geo, mat, items, { shadow = true } = {}) {
  const mesh = new THREE.InstancedMesh(geo, mat, items.length);
  const dummy = new THREE.Object3D();
  items.forEach((i, n) => {
    dummy.position.set(...i.p);
    dummy.rotation.set(...(i.r || [0, 0, 0]));
    dummy.scale.set(...(i.s || [1, 1, 1]));
    dummy.updateMatrix();
    mesh.setMatrixAt(n, dummy.matrix);
    if (i.c) mesh.setColorAt(n, new THREE.Color(i.c));
  });
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  return mesh;
}
export function segment(a, b, r1, r2, items) {
  const p1 = new THREE.Vector3(...a),
    p2 = new THREE.Vector3(...b);
  const d = p2.clone().sub(p1);
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    d.clone().normalize(),
  );
  const e = new THREE.Euler().setFromQuaternion(q);
  items.push({
    p: p1.add(p2).multiplyScalar(0.5).toArray(),
    r: [e.x, e.y, e.z],
    s: [r1, d.length(), r2],
  });
}
