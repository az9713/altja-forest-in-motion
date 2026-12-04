import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { groundY } from "./math.js";
import {
  makeRoeDoe,
  createStance,
  coatMaterial,
  createFuzz,
} from "./wildlife-rig.js";
import { seasonWeights } from "./seasons.js";
import { WILDLIFE, browsingWeight } from "./wildlife-state.js";

export async function createWildlife(scene, renderer) {
  const ktx2 = new KTX2Loader()
    .setTranscoderPath(import.meta.env.BASE_URL + "assets/basis/")
    .detectSupport(renderer);
  const loader = new GLTFLoader()
    .setKTX2Loader(ktx2)
    .setMeshoptDecoder(MeshoptDecoder);
  const models = await Promise.all(
    ["roe-deer", "red-fox"].map((name) =>
      loader.loadAsync(
        import.meta.env.BASE_URL + "assets/wildlife/" + name + ".glb",
      ),
    ),
  );
  const winter = { value: 0 };
  const settings = WILDLIFE;
  // A small permanent opening makes each encounter visible. No tree, rock or
  // timber is moved; all seasons share this identical planting layout.
  let thinnedInstances = 0;
  const matrix = new THREE.Matrix4();
  scene.traverse((mesh) => {
    const url = mesh.material?.map?.image?.src || "";
    if (!mesh.isInstancedMesh || !/(fern|leaves)\.webp/.test(url)) return;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      const x = matrix.elements[12],
        y = matrix.elements[13],
        z = matrix.elements[14];
      if (y > 3.5) continue;
      const near = settings.some((s) => (x - s.x) ** 2 + (z - s.z) ** 2 < 2.6);
      const foreground =
        (x > -8.2 && x < -4.7 && z > 0.5 && z < 6) ||
        (x > 5.6 && x < 9.2 && z > -1.5 && z < 4.5);
      if (near || foreground) {
        matrix.scale(new THREE.Vector3().setScalar(near ? 0.06 : 0.18));
        mesh.setMatrixAt(i, matrix);
        thinnedInstances++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  const actors = models.map((gltf, index) => {
    const s = settings[index],
      object = gltf.scene;
    object.name = "Altja_" + s.name;
    // A slight crouch leaves reach for the stance solver on sloping banks.
    object.position.set(s.x, groundY(s.x, s.z) - 0.035, s.z);
    object.rotation.y = s.yaw;
    let mesh;
    object.traverse((o) => {
      if (!o.isMesh) return;
      mesh = o;
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      coatMaterial(o.material, winter, s.species);
    });
    scene.add(object);
    const mixer = new THREE.AnimationMixer(object),
      idleClip = gltf.animations.find((c) => c.name === "idle");
    const browseClip = gltf.animations.find((c) => c.name === "graze").clone();
    if (s.species === "fox") {
      browseClip.name = "sniff";
      browseClip.tracks = browseClip.tracks.filter(
        (track) => !track.name.includes("jaw"),
      );
    }
    const idle = mixer.clipAction(idleClip).play(),
      browse = mixer.clipAction(browseClip).play();
    idle.setEffectiveWeight(1);
    browse.setEffectiveWeight(0);
    mixer.setTime(0);
    object.updateMatrixWorld(true);
    mesh.skeleton.update();
    const anatomy =
      s.species === "deer"
        ? makeRoeDoe(object, mesh)
        : { sex: "unspecified adult", removedTriangles: 0 };
    // PropertyMixer may skip writes when its two authored buffers match.
    // Restore our last uncorrected pose before mixing, so additive gaze/IK
    // cannot accumulate when time is repeated (including visual pause).
    const authoredPose = mesh.skeleton.bones.map((bone) => ({
      bone,
      quaternion: bone.quaternion.clone(),
    }));
    const stance = createStance(object, mesh, s.species),
      head = object.getObjectByName("head"),
      fuzz = createFuzz(mesh, winter, s.species);
    return {
      ...s,
      object,
      mesh,
      mixer,
      idle,
      browse,
      stance,
      head,
      fuzz,
      anatomy,
      authoredPose,
      browseWeight: 0,
    };
  });
  const headRotation = new THREE.Quaternion(),
    axis = new THREE.Vector3(0, 1, 0);
  const query = new URLSearchParams(location.search);
  const encounter =
    query.get("wildlife") === "v2"
      ? (await import("./wildlife-v2-motion.js")).createEncounterMotion(
          actors,
          models,
          query.get("concept") || "C03",
        )
      : null;
  let encounterOrigin = 0;
  function update(seconds, season = 12) {
    winter.value = seasonWeights(season)[3];
    if (encounter) {
      encounter.update(
        Math.max(0, seconds - encounterOrigin),
        season,
        winter.value,
      );
      return;
    }
    for (const actor of actors) {
      actor.browseWeight = browsingWeight(seconds, winter.value, actor);
      actor.idle.setEffectiveWeight(1 - actor.browseWeight);
      actor.browse.setEffectiveWeight(actor.browseWeight);
      for (const pose of actor.authoredPose)
        pose.bone.quaternion.copy(pose.quaternion);
      actor.mixer.setTime(seconds * actor.rate);
      for (const pose of actor.authoredPose)
        pose.quaternion.copy(pose.bone.quaternion);
      headRotation.setFromAxisAngle(
        axis,
        0.045 *
          Math.sin(seconds * 0.31 + actor.phase) *
          (1 - actor.browseWeight),
      );
      actor.head.quaternion.multiply(headRotation);
      actor.object.updateMatrixWorld(true);
      actor.stance.solve();
    }
  }
  update(0);
  function diagnostics() {
    return {
      thinnedInstances,
      protocol: encounter ? "v2-prototype" : "v1",
      concept: encounter?.concept || null,
      method: encounter?.method || null,
      seasonWinter: winter.value,
      actors: actors.map((a) => ({
        name: a.name,
        species: a.species,
        anchor: a.object.position.toArray(),
        yaw: a.object.rotation.y,
        anatomy: a.anatomy,
        browseWeight: a.browseWeight,
        motion: a.motion || null,
        feet: a.stance.diagnostics(),
        triangles: a.mesh.geometry.index.count / 3,
      })),
    };
  }
  function setCamera(camera) {
    for (const a of actors) {
      // Moving v2 poses exposed stretched shell triangles in matched A/B views.
      // Keep the textured native skin and strand shader; disable the unstable
      // optional shell geometry until its deformation is corrected.
      const near =
        !encounter && camera.position.distanceTo(a.object.position) < 9;
      for (const shell of a.fuzz) shell.visible = near;
    }
  }
  return {
    actors,
    get winter() {
      return winter.value;
    },
    deer: actors[0].object,
    fox: actors[1].object,
    update,
    setCamera,
    diagnostics,
    restartEncounter: encounter
      ? (seconds) => {
          encounterOrigin = seconds;
        }
      : null,
  };
}
