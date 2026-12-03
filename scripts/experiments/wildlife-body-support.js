// Rejected M06 experiment: not imported by the live scene or either film.
import * as THREE from "three";
import { terrainY } from "../../src/math.js";

// Initial kinematic support fit, not a dynamics/balance solver. The parent
// scene has identity transform in this application. Fit height corrections
// at four anatomical sole patches, then retain a small reach margin for IK.
export function fitBodySupport(
  object,
  mesh,
  { settle = 0.012, iterations = 3 } = {},
) {
  object.updateMatrixWorld(true);
  mesh.skeleton.update();
  const inverse = object.matrixWorld.clone().invert();
  const g = mesh.geometry,
    channels = ["getX", "getY", "getZ", "getW"];
  const p = new THREE.Vector3();
  const soles = [
    "front_hoof_L",
    "front_hoof_R",
    "hind_hoof_L",
    "hind_hoof_R",
  ].map((name) => {
    const id = mesh.skeleton.bones.indexOf(object.getObjectByName(name)),
      samples = [];
    for (let i = 0; i < g.attributes.skinIndex.count; i++) {
      let weight = 0;
      for (const get of channels)
        if (g.attributes.skinIndex[get](i) === id)
          weight += g.attributes.skinWeight[get](i);
      if (weight > 0.5) {
        mesh
          .getVertexPosition(i, p)
          .applyMatrix4(mesh.matrixWorld)
          .applyMatrix4(inverse);
        samples.push({ i, y: p.y });
      }
    }
    if (!samples.length) throw Error(`Support fit missing sole ${name}`);
    const min = Math.min(...samples.map((v) => v.y));
    return {
      name,
      indices: samples.filter((v) => v.y < min + 0.006).map((v) => v.i),
    };
  });
  const steps = [];
  for (let iteration = 0; iteration < iterations; iteration++) {
    const contacts = soles.map((sole) => {
      let x = 0,
        z = 0,
        y = Infinity;
      for (const i of sole.indices) {
        mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld);
        x += p.x;
        z += p.z;
        y = Math.min(y, p.y);
      }
      x /= sole.indices.length;
      z /= sole.indices.length;
      return {
        x: x - object.position.x,
        z: z - object.position.z,
        d: terrainY(x, z) - y,
      };
    });
    const mean = (key) =>
      contacts.reduce((sum, v) => sum + v[key], 0) / contacts.length;
    const mx = mean("x"),
      mz = mean("z"),
      md = mean("d");
    let xx = 0,
      zz = 0,
      xz = 0,
      xd = 0,
      zd = 0;
    for (const v of contacts) {
      const x = v.x - mx,
        z = v.z - mz,
        d = v.d - md;
      xx += x * x;
      zz += z * z;
      xz += x * z;
      xd += x * d;
      zd += z * d;
    }
    const determinant = xx * zz - xz * xz;
    if (determinant < 1e-12) throw Error("Degenerate four-foot support plane");
    let a = (xd * zz - zd * xz) / determinant,
      b = (zd * xx - xd * xz) / determinant;
    const slope = Math.hypot(a, b),
      limit = Math.tan((12 * Math.PI) / 180);
    if (slope > limit) {
      a *= limit / slope;
      b *= limit / slope;
    }
    const height = md - a * mx - b * mz;
    const normal = new THREE.Vector3(-a, 1, -b).normalize();
    const correction = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      normal,
    );
    object.quaternion.premultiply(correction);
    object.position.y += height;
    object.updateMatrixWorld(true);
    mesh.skeleton.update();
    steps.push({ a, b, height });
  }
  object.position.y -= settle;
  object.updateMatrixWorld(true);
  mesh.skeleton.update();
  return {
    settle,
    steps,
    position: object.position.toArray(),
    quaternion: object.quaternion.toArray(),
  };
}
