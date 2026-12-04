import * as THREE from "three";
import { terrainY } from "./math.js";
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
const leg = (t, start, end, a, b) => {
  const u = clamp((t - start) / (end - start)),
    s = smooth(u),
    length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return {
    x: a[0] + (b[0] - a[0]) * s,
    z: a[1] + (b[1] - a[1]) * s,
    distance: length * s,
    speed: u > 0 && u < 1 ? (length * 6 * u * (1 - u)) / (end - start) : 0,
    yaw: Math.atan2(b[0] - a[0], b[1] - a[1]),
  };
};
export const CONCEPTS = {
  C01: {
    deer: {
      a: [-7, 0],
      b: [-6.4, 3],
      start: 0.4,
      end: 4.6,
      browse: 5,
      returnAt: 10,
      returnEnd: 15,
    },
    fox: null,
  },
  C02: {
    deer: null,
    fox: {
      a: [8.1, -1],
      b: [7.5, 1],
      start: 0.3,
      end: 3.2,
      browse: 3.5,
      returnAt: 6,
      returnEnd: 9.1,
    },
  },
  C03: {
    deer: {
      a: [-6.8, 2.8],
      b: [-6.5, 0.4],
      start: 0.2,
      end: 3.1,
      browse: 3.4,
      returnAt: 10,
      returnEnd: 13,
    },
    fox: {
      a: [8, -1],
      b: [7.3, 0.8],
      start: 3.4,
      end: 6.2,
      browse: 6.4,
      returnAt: 11,
      returnEnd: 14,
    },
  },
};
// Distance drives native clip time using the pinned author's 1.2/1m/s recipes.
export function encounterState(seconds, concept, species) {
  const p = CONCEPTS[concept]?.[species];
  if (!p) return null;
  const t = ((seconds % 18) + 18) % 18,
    forward = leg(t, p.start, p.end, p.a, p.b),
    length = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]);
  let result = forward,
    phase = t < p.start ? "notice" : t < p.end ? "approach" : "inspect";
  if (t >= p.returnAt) {
    result = leg(t, p.returnAt, p.returnEnd, p.b, p.a);
    result.distance += length;
    phase = t < p.returnEnd ? "depart" : "rest";
  }
  const turn = smooth((t - (p.returnAt - 1.6)) / 1.6),
    reset = smooth((t - (p.returnEnd + 0.4)) / (18 - p.returnEnd - 0.4));
  result.yaw = forward.yaw + Math.PI * turn + Math.PI * reset;
  result.walkWeight = smooth(result.speed / 0.35);
  result.browse =
    (1 - result.walkWeight) *
    smooth((t - p.browse) / 0.6) *
    (1 - smooth((t - (p.returnAt - 1.6)) / 0.5));
  return { ...result, phase, t };
}
export function createEncounterMotion(actors, models, concept = "C01") {
  if (!CONCEPTS[concept]) throw Error("Unknown wildlife concept");
  for (let i = 0; i < actors.length; i++) {
    const a = actors[i],
      clip = models[i].animations.find((c) => c.name === "walk");
    if (!clip) throw Error("Native walk clip missing");
    a.walk = a.mixer.clipAction(clip).play();
    a.walk.setEffectiveWeight(0);
    a.motion = { phase: "rest", distance: 0, speed: 0 };
    a.rootInverse = new THREE.Matrix4();
    for (const f of a.stance.feet) {
      const p = f.bone
        .getWorldPosition(new THREE.Vector3())
        .applyMatrix4(a.object.matrixWorld.clone().invert());
      f.nativeRestJointY = p.y;
    }
  }
  const p = new THREE.Vector3(),
    local = new THREE.Vector3(),
    normal = new THREE.Vector3(),
    rotation = new THREE.Quaternion(),
    up = new THREE.Vector3(0, 1, 0);
  function update(seconds, season, winter) {
    for (const a of actors) {
      const state = encounterState(seconds, concept, a.species),
        walk = state?.walkWeight || 0,
        browse = state?.browse || 0;
      a.browseWeight = browse;
      for (const pose of a.authoredPose)
        pose.bone.quaternion.copy(pose.quaternion);
      a.idle.setEffectiveWeight((1 - walk) * (1 - browse));
      a.browse.setEffectiveWeight((1 - walk) * browse);
      a.walk.setEffectiveWeight(walk);
      a.idle.time = (seconds * a.rate) % a.idle.getClip().duration;
      a.browse.time = (seconds * a.rate) % a.browse.getClip().duration;
      a.walk.time =
        ((state?.distance || 0) / (a.species === "deer" ? 1.2 : 1)) %
        a.walk.getClip().duration;
      a.mixer.update(0);
      for (const pose of a.authoredPose)
        pose.quaternion.copy(pose.bone.quaternion);
      if (state) {
        a.object.position.set(
          state.x,
          terrainY(state.x, state.z) - 0.035,
          state.z,
        );
        a.object.rotation.y = state.yaw;
        a.motion = state;
      }
      a.object.updateMatrixWorld(true);
      a.mesh.skeleton.update();
      a.rootInverse.copy(a.object.matrixWorld).invert();
      // Swing targets move. Native stance velocity approximately cancels root
      // travel; none of the hoof targets stays anchored for the entire visit.
      for (const f of a.stance.feet) {
        f.bone.getWorldPosition(p);
        local.copy(p).applyMatrix4(a.rootInverse);
        const lift = Math.max(0, local.y - f.nativeRestJointY - 0.003) * walk;
        f.target.copy(p);
        f.target.y = terrainY(p.x, p.z) + f.offset + lift;
        const e = 0.004;
        normal
          .set(
            -(terrainY(p.x + e, p.z) - terrainY(p.x - e, p.z)) / (2 * e),
            1,
            -(terrainY(p.x, p.z + e) - terrainY(p.x, p.z - e)) / (2 * e),
          )
          .normalize();
        f.bone.getWorldQuaternion(f.restRotation);
        rotation.setFromUnitVectors(up, normal);
        if (lift < 0.008) f.restRotation.premultiply(rotation).normalize();
      }
      a.stance.solve();
      let correction = false;
      for (const f of a.stance.feet) {
        let min = Infinity;
        for (const i of f.soleIndices) {
          a.mesh.getVertexPosition(i, p).applyMatrix4(a.mesh.matrixWorld);
          min = Math.min(min, p.y - terrainY(p.x, p.z));
        }
        if (min < -0.001) {
          f.target.y -= min;
          correction = true;
        }
      }
      if (correction) a.stance.solve();
    }
  }
  return { concept, update };
}
