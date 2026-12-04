import * as THREE from "three";
import { terrainY } from "./math.js";
import { CONTACT_PROFILES } from "./wildlife-v2-contacts.js";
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
      a: [-9.2, -2],
      b: [-8.8, -0.2],
      exit: [-8.4, 1],
      start: 0.2,
      end: 3.1,
      browse: 3.4,
      returnAt: 10,
      returnEnd: 13,
    },
    fox: {
      a: [8.1, -1.4],
      b: [9, -1.4],
      exit: [9.3, -2.2],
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
  const t = Math.max(0, Math.min(18, seconds)),
    forward = leg(t, p.start, p.end, p.a, p.b),
    length = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]);
  let result = forward,
    phase = t < p.start ? "notice" : t < p.end ? "approach" : "inspect";
  if (t >= p.returnAt) {
    result = leg(t, p.returnAt, p.returnEnd, p.b, p.exit || p.a);
    result.distance += length;
    phase = t < p.returnEnd ? "depart" : "rest";
  }
  const turn = smooth((t - (p.returnAt - 1.6)) / 1.6);
  const endPoint = p.exit || p.a;
  const exitYaw = Math.atan2(endPoint[0] - p.b[0], endPoint[1] - p.b[1]);
  const turnAngle = Math.atan2(
    Math.sin(exitYaw - forward.yaw),
    Math.cos(exitYaw - forward.yaw),
  );
  result.yaw = forward.yaw + turnAngle * turn;
  const derivative = (time, start, length) => {
    const u = (time - start) / length;
    return u > 0 && u < 1 ? (6 * u * (1 - u)) / length : 0;
  };
  const angularSpeed =
    Math.abs(turnAngle) * derivative(t, p.returnAt - 1.6, 1.6);
  result.gaitDistance = result.distance + 0.55 * Math.abs(turnAngle) * turn;
  result.walkWeight = smooth((result.speed + 0.55 * angularSpeed) / 0.35);
  result.browse =
    (1 - result.walkWeight) *
    smooth((t - p.browse) / 0.6) *
    (1 - smooth((t - (p.returnAt - 1.6)) / 0.5));
  return { ...result, phase, t, species };
}
export const motionRootY = (state) =>
  terrainY(state.x, state.z) + (state.species === "deer" ? -0.035 : -0.02);
export function createEncounterMotion(
  actors,
  models,
  concept = "C01",
  { bodyTilt = 1 } = {},
) {
  if (!CONCEPTS[concept]) throw Error("Unknown wildlife concept");
  const p = new THREE.Vector3(),
    n = new THREE.Vector3(),
    forward = new THREE.Vector3(),
    right = new THREE.Vector3(),
    up = new THREE.Vector3(0, 1, 0),
    bodyUp = new THREE.Vector3(),
    flat = new THREE.Quaternion(),
    q = new THREE.Quaternion(),
    normalRotation = new THREE.Quaternion(),
    basis = new THREE.Matrix4();
  const normalAt = (x, z, e = 0.4) =>
    n
      .set(
        -(terrainY(x + e, z) - terrainY(x - e, z)) / (2 * e),
        1,
        -(terrainY(x, z + e) - terrainY(x, z - e)) / (2 * e),
      )
      .normalize();
  const matrixAt = (state) => {
    const normal = normalAt(state.x, state.z).clone();
    forward.set(Math.sin(state.yaw), 0, Math.cos(state.yaw));
    forward.addScaledVector(normal, -forward.dot(normal)).normalize();
    right.crossVectors(normal, forward).normalize();
    basis.makeBasis(right, normal, forward);
    q.setFromRotationMatrix(basis);
    flat.setFromAxisAngle(up, state.yaw);
    // Gravity limits torso lean; reachable routes carry the remaining burden.
    const angle = flat.angleTo(q);
    flat.slerp(
      q,
      Math.min(bodyTilt, angle > 0 ? (12 * Math.PI) / 180 / angle : 1),
    );
    return new THREE.Matrix4().compose(
      new THREE.Vector3(state.x, motionRootY(state), state.z),
      flat,
      new THREE.Vector3(1, 1, 1),
    );
  };
  for (let i = 0; i < actors.length; i++) {
    const a = actors[i],
      clip = models[i].animations.find((c) => c.name === "walk");
    if (!clip) throw Error("Native walk clip missing");
    a.walk = a.mixer.clipAction(clip).play();
    a.walk.setEffectiveWeight(0);
    a.motion = { phase: "rest", distance: 0, speed: 0 };
    a.touchdowns = new Map();
    const inverse = a.object.matrixWorld.clone().invert();
    a.restFeet = a.stance.feet.map((f) =>
      f.bone.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverse),
    );
    a.touchdown = (clock, k, current) => {
      const plan = CONCEPTS[concept][a.species];
      const beforeTurn = current.t < plan.returnAt - 1.6;
      const key = (beforeTurn ? "pre:" : "post:") + k + ":" + clock.toFixed(9);
      if (a.touchdowns.has(key)) return a.touchdowns.get(key);
      const target = clock * CONTACT_PROFILES[a.species].authorSpeed;
      let lo = 0,
        hi = beforeTurn ? plan.end : 18;
      for (let j = 0; j < 32; j++) {
        const mid = (lo + hi) / 2;
        if (encounterState(mid, concept, a.species).gaitDistance < target)
          lo = mid;
        else hi = mid;
      }
      const state = encounterState((lo + hi) / 2, concept, a.species);
      if (target < 0) {
        state.x = plan.a[0] + Math.sin(state.yaw) * target;
        state.z = plan.a[1] + Math.cos(state.yaw) * target;
      }
      const anchor = new THREE.Vector3(
        ...CONTACT_PROFILES[a.species].feet[k].local,
      ).applyMatrix4(matrixAt(state));
      a.touchdowns.set(key, anchor);
      return anchor;
    };
  }
  function update(seconds, season, winter) {
    for (const a of actors) {
      const state = encounterState(seconds, concept, a.species),
        walk = state?.walkWeight || 0,
        browse = state?.browse || 0,
        profile = CONTACT_PROFILES[a.species];
      a.browseWeight = browse;
      for (const pose of a.authoredPose)
        pose.bone.quaternion.copy(pose.quaternion);
      a.idle.setEffectiveWeight((1 - walk) * (1 - browse));
      a.browse.setEffectiveWeight((1 - walk) * browse);
      a.walk.setEffectiveWeight(walk);
      a.idle.time = (seconds * a.rate) % a.idle.getClip().duration;
      a.browse.time = (seconds * a.rate) % a.browse.getClip().duration;
      const clock = (state?.gaitDistance || 0) / profile.authorSpeed;
      a.walk.time = clock % profile.duration;
      a.mixer.update(0);
      for (const pose of a.authoredPose)
        pose.quaternion.copy(pose.bone.quaternion);
      if (state) {
        matrixAt(state).decompose(
          a.object.position,
          a.object.quaternion,
          a.object.scale,
        );
        a.motion = state;
      }
      a.object.updateMatrixWorld(true);
      a.mesh.skeleton.update();
      bodyUp.copy(up).applyQuaternion(a.object.quaternion);
      for (let k = 0; k < a.stance.feet.length; k++) {
        const f = a.stance.feet[k],
          contact = profile.feet[k];
        f.bone.getWorldPosition(p);
        let lift = 0,
          intendedStance = true;
        if (state) {
          let cycle = Math.floor(clock / profile.duration),
            phase = clock / profile.duration - cycle;
          if (phase < contact.start) {
            phase += 1;
            cycle--;
          }
          const startClock = (cycle + contact.start) * profile.duration;
          const anchor = a.touchdown(startClock, k, state);
          if (phase <= contact.end) f.target.copy(anchor);
          else {
            intendedStance = false;
            const u = (phase - contact.end) / (1 + contact.start - contact.end),
              next = a.touchdown(startClock + profile.duration, k, state);
            f.target.copy(anchor).lerp(next, smooth(u));
            lift =
              (a.species === "deer" ? 0.075 : 0.045) *
              Math.sin(Math.PI * u) ** 2 *
              walk;
          }
          const plan = CONCEPTS[concept][a.species];
          const settling =
            state.t >= plan.end - 0.35 && state.t < plan.returnAt - 1.6;
          if (settling) {
            // Sequential finite steps into a reachable idle footprint. Each has
            // a zero-velocity endpoint; no indefinitely hovering rest foot.
            const u = clamp((state.t - (plan.end - 0.35) - k * 0.1) / 0.5);
            const rest = a.restFeet[k].clone().applyMatrix4(matrixAt(state));
            f.target.lerp(rest, smooth(u));
            intendedStance = u === 1 || (u === 0 && intendedStance);
            lift =
              (a.species === "deer" ? 0.045 : 0.03) *
              Math.sin(Math.PI * u) ** 2;
          }
        } else f.target.copy(p);
        f.intendedStance = intendedStance;
        f.target.y = terrainY(f.target.x, f.target.z) + f.offset + lift;
        f.desiredSoleLift = lift;
        f.bone.getWorldQuaternion(f.restRotation);
        const normal = normalAt(f.target.x, f.target.z, 0.01).clone();
        normalRotation.setFromUnitVectors(bodyUp, normal);
        if (lift < 0.008)
          f.restRotation.premultiply(normalRotation).normalize();
      }
      a.stance.solve();
      let correction = false;
      for (const f of a.stance.feet) {
        let min = Infinity;
        for (const i of f.soleIndices) {
          a.mesh.getVertexPosition(i, p).applyMatrix4(a.mesh.matrixWorld);
          min = Math.min(min, p.y - terrainY(p.x, p.z));
        }
        if (Math.abs(min - f.desiredSoleLift) > 0.001) {
          f.target.y += f.desiredSoleLift - min;
          correction = true;
        }
      }
      if (correction) {
        for (const pose of a.authoredPose)
          pose.bone.quaternion.copy(pose.quaternion);
        a.object.updateMatrixWorld(true);
        a.mesh.skeleton.update();
        a.stance.solve();
      }
    }
  }
  return { concept, update, method: "level-bank-settle-ik", bodyTilt };
}
