import * as THREE from "three";
import { terrainY } from "./math.js";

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
export function createStance(actor, mesh, species) {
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
    const inverseActor = actor.matrixWorld.clone().invert();
    const samples = vertices.map((i) => {
      mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld);
      return {
        i,
        nativeY: p.clone().applyMatrix4(inverseActor).y,
        y: p.y,
        height: p.y - terrainY(p.x, p.z),
      };
    });
    const minNativeY = Math.min(...samples.map((v) => v.nativeY)),
      soleIndices = samples
        .filter((v) => v.nativeY < minNativeY + 0.006)
        .map((v) => v.i);
    const joint = bone.getWorldPosition(new THREE.Vector3()),
      target = joint.clone();
    // Select the anatomical sole before tilting it; selecting lowest world-Y
    // vertices after tilting would hide an elevated toe from diagnostics.
    const epsilon = 0.001;
    const terrainNormal = new THREE.Vector3(
      -(
        terrainY(joint.x + epsilon, joint.z) -
        terrainY(joint.x - epsilon, joint.z)
      ) /
        (2 * epsilon),
      1,
      -(
        terrainY(joint.x, joint.z + epsilon) -
        terrainY(joint.x, joint.z - epsilon)
      ) /
        (2 * epsilon),
    ).normalize();
    const bodyUp = new THREE.Vector3(0, 1, 0).applyQuaternion(
      actor.getWorldQuaternion(new THREE.Quaternion()),
    );
    const restRotation = new THREE.Quaternion()
      .setFromUnitVectors(bodyUp, terrainNormal)
      .multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    bone.parent.getWorldQuaternion(qParent).invert();
    bone.quaternion.copy(qParent).multiply(restRotation);
    bone.updateMatrixWorld(true);
    mesh.skeleton.update();
    let restSoleClearance = Infinity,
      rotatedMinY = Infinity;
    for (const i of soleIndices) {
      mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld);
      restSoleClearance = Math.min(restSoleClearance, p.y - terrainY(p.x, p.z));
      rotatedMinY = Math.min(rotatedMinY, p.y);
    }
    const offset = joint.y - rotatedMinY,
      links = [];
    target.y -= restSoleClearance;
    let parent = bone.parent;
    const linkCount = species === "deer" && name.startsWith("front") ? 4 : 3;
    for (
      let j = 0;
      j < linkCount && parent?.isBone;
      j++, parent = parent.parent
    )
      links.push(parent);
    return {
      name,
      bone,
      links,
      target,
      offset,
      soleIndices,
      restRotation,
      terrainNormal,
      // Authored-pose trust regions, not measured anatomical joint ranges.
      limits: (species === "deer" ? [20, 65, 55, 50] : [15, 50, 35]).map(
        (degrees) => THREE.MathUtils.degToRad(degrees),
      ),
    };
  });
  const uncorrected = new Map(
    feet.flatMap((f) => f.links.map((bone) => [bone, new THREE.Quaternion()])),
  );
  function solve() {
    for (const [bone, quaternion] of uncorrected)
      quaternion.copy(bone.quaternion).normalize();
    for (const f of feet) {
      const passes = species === "deer" ? 160 : 80;
      for (let iteration = 0; iteration < passes; iteration++) {
        f.bone.getWorldPosition(end);
        if (end.distanceToSquared(f.target) < 1e-10) break;
        for (let j = 0; j < f.links.length; j++) {
          const link = f.links[j];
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
          link.quaternion.premultiply(delta).normalize();
          const native = uncorrected.get(link),
            distance = native.angleTo(link.quaternion);
          if (distance > f.limits[j])
            link.quaternion.copy(
              delta.copy(native).slerp(link.quaternion, f.limits[j] / distance),
            );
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
        return p.y - terrainY(p.x, p.z);
      });
      return {
        name: f.name,
        joint: position.toArray(),
        target: f.target.toArray(),
        targetError: position.distanceTo(f.target),
        soleOffset: f.offset,
        terrainNormal: f.terrainNormal.toArray(),
        correctionLimitsDegrees: f.limits.map(THREE.MathUtils.radToDeg),
        correctedLinks: f.links.map((bone) => bone.name),
        soleSamples: distances.length,
        minSoleHeight: Math.min(...distances),
        maxSoleHeight: Math.max(...distances),
      };
    });
  }
  return { solve, diagnostics, feet };
}

export function coatMaterial(material, winter, species, shell = 0) {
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
    shader.uniforms.furShell = { value: shell };
    shader.fragmentShader =
      "uniform float wildlifeWinter; uniform float furShell;\n" +
      shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      float coatLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      float warmCoat=smoothstep(.015,.15,diffuseColor.r-diffuseColor.b);
      vec3 winterCoat=vec3(coatLuma)*vec3(.92,.94,.96);
      diffuseColor.rgb=mix(diffuseColor.rgb,winterCoat,wildlifeWinter*warmCoat*${species === "deer" ? ".7" : ".18"});
      // UV-locked strands disappear smoothly below pixel resolution. They do
      // not swim through the fur when the animal or camera moves.
      vec2 fiberUV=vMapUv*vec2(920.,185.);
      vec2 footprint=fwidth(fiberUV);
      float resolved=exp(-2.*dot(footprint,footprint));
      float strand=sin(fiberUV.x*6.283185+sin(fiberUV.y*6.283185)*1.3);
      float coatMask=smoothstep(.025,.09,coatLuma);
      diffuseColor.rgb*=1.+.13*strand*resolved*coatMask;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(coatLuma),${species === "fox" ? ".16" : ".04"}*warmCoat);
      if(furShell>0.) {
        float hair=fract(sin(dot(floor(vMapUv*vec2(1800.,900.)),vec2(12.9898,78.233)))*43758.5453);
        if(coatMask<.2 || hair<.82+.035*furShell || resolved<.15) discard;
      }
    `,
    );
  };
  material.customProgramCacheKey = () => `wildlife-coat-${species}-${shell}`;
  material.needsUpdate = true;
}

// Four short skinned shells improve close silhouettes; no fur simulation is
// claimed. The same skeleton drives every layer. Distant shells are culled.
export function createFuzz(mesh, winter, species) {
  const layers = [];
  for (let layer = 1; layer <= 4; layer++) {
    const geometry = mesh.geometry.clone(),
      p = geometry.attributes.position,
      n = geometry.attributes.normal;
    const length = layer * (species === "fox" ? 0.0012 : 0.0007);
    for (let i = 0; i < p.count; i++)
      p.setXYZ(
        i,
        p.getX(i) + n.getX(i) * length,
        p.getY(i) + n.getY(i) * length,
        p.getZ(i) + n.getZ(i) * length,
      );
    const material = mesh.material.clone();
    coatMaterial(material, winter, species, layer);
    const shell = new THREE.SkinnedMesh(geometry, material);
    shell.name = `${species}_fur_${layer}`;
    shell.position.copy(mesh.position);
    shell.quaternion.copy(mesh.quaternion);
    shell.scale.copy(mesh.scale);
    shell.bind(mesh.skeleton, mesh.bindMatrix);
    shell.frustumCulled = false;
    shell.receiveShadow = true;
    mesh.parent.add(shell);
    layers.push(shell);
  }
  return layers;
}
