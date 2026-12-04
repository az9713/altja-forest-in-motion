import assert from "node:assert/strict";
import * as THREE from "three";
import { encounterState, motionRootY } from "../../src/wildlife-v2-motion.js";
import { WILDLIFE } from "../../src/wildlife-state.js";
import { groundY } from "../../src/math.js";
import { positionPreviewListener } from "../../src/preview-camera.js";
export function auditTrace(manifest) {
  assert.equal(
    manifest.trace?.length,
    manifest.frames,
    "Complete motion trace required",
  );
  const report = {
    cameraMaximumError: 0,
    actors: {},
    limits:
      "Sampled joints/sole bands and distance-driven clip traces, not force, anatomy, full-collision, perceptual or ecological certification.",
  };
  const camera = new THREE.PerspectiveCamera();
  for (let i = 0; i < manifest.trace.length; i++) {
    const sample = manifest.trace[i],
      time = i / manifest.fps;
    assert(Math.abs(time - sample.time) < 1e-9);
    positionPreviewListener(
      camera,
      time,
      manifest.protocol.stage === "preview" ? 12 : manifest.duration,
    );
    for (let k = 0; k < 16; k++)
      report.cameraMaximumError = Math.max(
        report.cameraMaximumError,
        Math.abs(camera.matrixWorld.elements[k] - sample.camera[k]),
      );
    for (const a of sample.actors) {
      const state = encounterState(
          time,
          manifest.protocol.conceptId,
          a.species,
        ),
        original = WILDLIFE.find((x) => x.species === a.species);
      const x = state?.x ?? original.x,
        z = state?.z ?? original.z;
      const y = state
        ? motionRootY(state)
        : groundY(original.x, original.z) - 0.035;
      assert(
        Math.hypot(x - a.root[0], y - a.root[1], z - a.root[2]) < 1e-7,
        "Runtime root differs from frozen concept source",
      );
      const stats = (report.actors[a.name] ||= {
        rootTravelMeters: 0,
        maxStanceSlipMeters: 0,
        maxSolePenetrationMeters: 0,
        maxTargetError: 0,
        maxIntendedStanceClearanceMeters: 0,
        phases: [],
        hasWalkClip: false,
        last: null,
        contacts: {},
        previousFeet: {},
        maxFootFrameJumpMeters: 0,
      });
      if (stats.last)
        stats.rootTravelMeters += Math.hypot(
          a.root[0] - stats.last[0],
          a.root[2] - stats.last[2],
        );
      stats.last = a.root;
      if (!stats.phases.includes(a.motion.phase))
        stats.phases.push(a.motion.phase);
      stats.hasWalkClip ||= a.walkWeight > 0.5;
      for (const f of a.feet) {
        const prior = stats.previousFeet[f.name];
        if (prior) {
          const jump = Math.hypot(...f.joint.map((x, i) => x - prior[i]));
          if (jump > stats.maxFootFrameJumpMeters) {
            stats.maxFootFrameJumpMeters = jump;
            stats.maxFootFrameJumpAt = { time, foot: f.name };
          }
        }
        stats.previousFeet[f.name] = f.joint;
        stats.maxSolePenetrationMeters = Math.max(
          stats.maxSolePenetrationMeters,
          -f.min,
        );
        stats.maxTargetError = Math.max(stats.maxTargetError, f.error);
        if (
          f.intendedStance === true ||
          (f.intendedStance === undefined && a.walkWeight === 0)
        )
          if (f.min > stats.maxIntendedStanceClearanceMeters) {
            stats.maxIntendedStanceClearanceMeters = f.min;
            stats.maximumStanceClearanceAt = {
              time,
              foot: f.name,
              error: f.error,
              desiredLift: f.desiredLift,
              phase: a.motion.phase,
            };
          }
        const contact =
          f.intendedStance !== false && f.min < 0.008 && f.max < 0.035;
        if (contact) {
          const start = stats.contacts[f.name] || f.joint;
          stats.contacts[f.name] = start;
          const slip = Math.hypot(f.joint[0] - start[0], f.joint[2] - start[2]);
          if (slip > stats.maxStanceSlipMeters) {
            stats.maxStanceSlipMeters = slip;
            stats.maximumSlipAt = { time, foot: f.name, phase: a.motion.phase };
          }
        } else delete stats.contacts[f.name];
      }
    }
  }
  assert(report.cameraMaximumError < 1e-7, "Original camera path changed");
  for (const a of Object.values(report.actors)) {
    a.completeAction =
      a.phases.includes("approach") && a.phases.includes("inspect");
    delete a.last;
    delete a.contacts;
    delete a.previousFeet;
  }
  return report;
}
