import fs from "node:fs/promises";
import * as THREE from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { loadRig } from "./audit-native-motion.mjs";
import { makeRoeDoe, createStance } from "../src/wildlife-rig.js";
import { WILDLIFE } from "../src/wildlife-state.js";
import { groundY } from "../src/math.js";
import { createEncounterMotion } from "../src/wildlife-v2-motion.js";
import { positionPreviewListener } from "../src/preview-camera.js";
import { auditTrace } from "./lib/audit-wildlife-v2-trace.mjs";
const concept = process.argv[2] || "C01";
const models = await Promise.all(["roe-deer", "red-fox"].map(loadRig)),
  reports = [];
for (const bodyTilt of process.argv.includes("--one") ? [1] : [0.3, 0.65, 1]) {
  const actors = models.map((g, i) => {
    const s = WILDLIFE[i],
      object = clone(g.scene);
    let mesh;
    object.traverse((o) => {
      if (o.isSkinnedMesh) {
        mesh = o;
        o.geometry = o.geometry.clone();
      }
    });
    object.position.set(s.x, groundY(s.x, s.z) - 0.035, s.z);
    object.rotation.y = s.yaw;
    const mixer = new THREE.AnimationMixer(object),
      idle = mixer
        .clipAction(g.animations.find((c) => c.name === "idle"))
        .play(),
      browse = mixer
        .clipAction(g.animations.find((c) => c.name === "graze"))
        .play();
    browse.setEffectiveWeight(0);
    mixer.setTime(0);
    object.updateMatrixWorld(true);
    mesh.skeleton.update();
    if (i === 0) makeRoeDoe(object, mesh);
    const authoredPose = mesh.skeleton.bones.map((bone) => ({
        bone,
        quaternion: bone.quaternion.clone(),
      })),
      stance = createStance(object, mesh, s.species);
    return { ...s, object, mesh, mixer, idle, browse, authoredPose, stance };
  });
  const motion = createEncounterMotion(actors, models, concept, { bodyTilt }),
    camera = new THREE.PerspectiveCamera(),
    trace = [];
  for (let i = 0; i < 192; i++) {
    const time = i / 24;
    motion.update(time, 12, 0);
    positionPreviewListener(camera, time, 12);
    trace.push({
      time,
      camera: camera.matrixWorld.elements.slice(),
      actors: actors.map((a) => ({
        name: a.name,
        species: a.species,
        root: a.object.position.toArray(),
        motion: a.motion,
        walkWeight: a.walk.getEffectiveWeight(),
        feet: a.stance
          .diagnostics()
          .map((f, k) => ({
            name: f.name,
            joint: f.joint,
            min: f.minSoleHeight,
            max: f.maxSoleHeight,
            error: f.targetError,
                    intendedStance: a.stance.feet[k].intendedStance,
                    desiredLift: a.stance.feet[k].desiredSoleLift,
          })),
      })),
    });
  }
  const report = auditTrace({
    frames: 192,
    fps: 24,
    duration: 8,
    protocol: { stage: "preview", conceptId: concept },
    trace,
  });
  motion.update(2, 12, 0);
  const state = () =>
    actors
      .flatMap((a) =>
        a.mesh.skeleton.bones.flatMap((b) => b.quaternion.toArray()),
      )
      .map((x) => Math.fround(x));
  const before = state();
  let repeatedStable = true;
  for (let i = 0; i < 20; i++) {
    motion.update(2, 12, 0);
    if (JSON.stringify(state()) !== JSON.stringify(before))
      repeatedStable = false;
  }
  motion.update(7,12,0);motion.update(2,12,0);
  const seekStable=JSON.stringify(state())===JSON.stringify(before);
  reports.push({ bodyTilt, report, repeatedStable, seekStable });
  console.log(
    JSON.stringify({ bodyTilt, actors: report.actors, repeatedStable, seekStable }),
  );
}
await fs.writeFile(
  "artifacts/wildlife-v2/level-bank-probe-" + concept + ".json",
  JSON.stringify(
    {
      method:
        "192 native-rig samples per variant, no rendering or perceptual certificate",
      reports,
    },
    null,
    2,
  ) + "\n",
);
