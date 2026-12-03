import * as THREE from "three";
import { groundY } from "./math.js";

// Adapt the pinned buck into a doe by removing its two disconnected antler
// components. Connectivity, not a screen mask, preserves the head and ears.
export function makeRoeDoe(actor, mesh) {
  actor.updateMatrixWorld(true);
  mesh.skeleton.update();
  const g = mesh.geometry,
    n = g.attributes.position.count,
    parents = Array.from({ length: n }, (_, i) => i);
  const root = (i) => {
    while (parents[i] !== i) {
      parents[i] = parents[parents[i]];
      i = parents[i];
    }
    return i;
  };
  const join = (a, b) => {
    parents[root(a)] = root(b);
  };
  const p = new THREE.Vector3(),
    inv = actor.matrixWorld.clone().invert(),
    positions = [],
    weld = new Map();
  for (let i = 0; i < n; i++) {
    mesh
      .getVertexPosition(i, p)
      .applyMatrix4(mesh.matrixWorld)
      .applyMatrix4(inv);
    positions.push(p.toArray());
    const key = positions[i].map((v) => Math.round(v * 10000)).join(",");
    if (weld.has(key)) join(i, weld.get(key));
    else weld.set(key, i);
  }
  const index = g.index;
  for (let i = 0; i < index.count; i += 3) {
    join(index.getX(i), index.getX(i + 1));
    join(index.getX(i + 1), index.getX(i + 2));
  }
  const groups = new Map();
  for (let i = 0; i < n; i++) {
    const id = root(i);
    if (!groups.has(id))
      groups.set(id, { count: 0, minY: Infinity, maxY: -Infinity });
    const part = groups.get(id);
    part.count++;
    part.minY = Math.min(part.minY, positions[i][1]);
    part.maxY = Math.max(part.maxY, positions[i][1]);
  }
  const antlers = new Set(
    [...groups]
      .filter(([, p]) => p.count < 1500 && p.minY > 0.9 && p.maxY > 1.18)
      .map(([id]) => id),
  );
  if (antlers.size !== 2)
    throw Error("Pinned deer anatomy changed: expected two separate antlers.");
  const retained = [];
  for (let i = 0; i < index.count; i += 3)
    if (!antlers.has(root(index.getX(i))))
      retained.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
  const removedTriangles = (index.count - retained.length) / 3;
  g.setIndex(retained);
  return {
    removedTriangles,
    components: groups.size,
    sex: "adult doe adaptation",
  };
}

// Small bounded CCD corrections follow the authored pose. Fixed world-space
// targets support a stationary browsing/sniffing animal; this is kinematic IK,
// not a simulated muscle/force system.
export function createStance(actor, mesh) {
  actor.updateMatrixWorld(true);
  mesh.skeleton.update();
  const names = ["front_hoof_L", "front_hoof_R", "hind_hoof_L", "hind_hoof_R"];
  const p = new THREE.Vector3(),
    qParent = new THREE.Quaternion(),
    delta = new THREE.Quaternion();
  const origin = new THREE.Vector3(),
    end = new THREE.Vector3(),
    a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    axis = new THREE.Vector3();
  const indices = mesh.geometry.attributes.skinIndex,
    weights = mesh.geometry.attributes.skinWeight;
  const channels = ["getX", "getY", "getZ", "getW"];
  const feet = names.map((name) => {
    const bone = actor.getObjectByName(name),
      id = mesh.skeleton.bones.indexOf(bone);
    if (!bone || id < 0) throw Error(`Rig missing ${name}`);
    const vertices = [];
    for (let i = 0; i < indices.count; i++) {
      let w = 0;
      for (const get of channels)
        if (indices[get](i) === id) w += weights[get](i);
      if (w > 0.5) vertices.push(i);
    }
    if (!vertices.length) throw Error(`No sole vertices for ${name}`);
    const samples = vertices.map((i) => {
      mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld);
      return { i, y: p.y, height: p.y - groundY(p.x, p.z) };
    });
    const minY = Math.min(...samples.map((v) => v.y)),
      soleIndices = samples.filter((v) => v.y < minY + 0.006).map((v) => v.i);
    const joint = bone.getWorldPosition(new THREE.Vector3()),
      offset = joint.y - minY,
      target = joint.clone();
    const restSoleClearance = Math.min(
      ...samples.filter((v) => soleIndices.includes(v.i)).map((v) => v.height),
    );
    target.y -= restSoleClearance;
    const restRotation = bone.getWorldQuaternion(new THREE.Quaternion()),
      links = [];
    let parent = bone.parent;
    for (let j = 0; j < 3 && parent?.isBone; j++, parent = parent.parent)
      links.push(parent);
    return { name, bone, links, target, offset, soleIndices, restRotation };
  });
  function solve() {
    for (const f of feet) {
      for (let iteration = 0; iteration < 24; iteration++) {
        f.bone.getWorldPosition(end);
        if (end.distanceToSquared(f.target) < 1e-9) break;
        for (const link of f.links) {
          link.getWorldPosition(origin);
          f.bone.getWorldPosition(end);
          a.copy(end).sub(origin).normalize();
          b.copy(f.target).sub(origin).normalize();
          const angle = Math.min(
            0.12,
            Math.acos(THREE.MathUtils.clamp(a.dot(b), -1, 1)),
          );
          axis.crossVectors(a, b);
          if (axis.lengthSq() < 1e-12 || angle < 1e-7) continue;
          link.parent.getWorldQuaternion(qParent).invert();
          axis.normalize().applyQuaternion(qParent);
          delta.setFromAxisAngle(axis, angle);
          link.quaternion.premultiply(delta);
          link.updateMatrixWorld(true);
        }
      }
      f.bone.parent.getWorldQuaternion(qParent).invert();
      f.bone.quaternion.copy(qParent).multiply(f.restRotation);
      f.bone.updateMatrixWorld(true);
    }
    mesh.skeleton.update();
  }
  function diagnostics() {
    return feet.map((f) => {
      const position = f.bone.getWorldPosition(p).clone();
      const distances = f.soleIndices.map((i) => {
        mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld);
        return p.y - groundY(p.x, p.z);
      });
      return {
        name: f.name,
        joint: position.toArray(),
        target: f.target.toArray(),
        targetError: position.distanceTo(f.target),
        soleOffset: f.offset,
        soleSamples: distances.length,
        minSoleHeight: Math.min(...distances),
        maxSoleHeight: Math.max(...distances),
      };
    });
  }
  return { solve, diagnostics, feet };
}

export function coatMaterial(material, winter, species) {
  material.roughness = 0.88;
  material.envMapIntensity = 0.7;
  if (material.isMeshPhysicalMaterial) {
    material.sheen = 0.32;
    material.sheenColor.set(0x9e7955);
    material.sheenRoughness = 0.85;
  }
  const old = material.onBeforeCompile;
  material.onBeforeCompile = (shader) => {
    old.call(material, shader);
    shader.uniforms.wildlifeWinter = winter;
    shader.fragmentShader =
      "uniform float wildlifeWinter;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      float coatLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      float warmCoat=smoothstep(.015,.15,diffuseColor.r-diffuseColor.b);
      vec3 winterCoat=vec3(coatLuma)*vec3(.92,.94,.96);
      diffuseColor.rgb=mix(diffuseColor.rgb,winterCoat,wildlifeWinter*warmCoat*${species === "deer" ? ".7" : ".18"});
    `,
    );
  };
  material.customProgramCacheKey = () => `wildlife-coat-${species}`;
  material.needsUpdate = true;
}
