import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { groundY } from "./math.js";

// Milestone 01: a single native, skinned animal in the existing forest.
// Animation time is explicit for identical live and offline poses.
export async function createWildlife(scene, renderer) {
  const ktx2 = new KTX2Loader()
    .setTranscoderPath(`${import.meta.env.BASE_URL}assets/basis/`)
    .detectSupport(renderer);
  const loader = new GLTFLoader()
    .setKTX2Loader(ktx2)
    .setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(
    `${import.meta.env.BASE_URL}assets/wildlife/roe-deer.glb`,
  );
  const deer = gltf.scene;
  deer.name = "Altja_roe_deer";
  const anchor = new THREE.Vector3(-8.25, groundY(-8.25, 0), 0);
  deer.position.copy(anchor);
  deer.rotation.y = 1.35;
  // A permanent small opening and shorter foreground understory make the
  // encounter legible. Trees, rocks and timber are never moved, and the same
  // planting layout persists through every season and off-path viewpoint.
  const matrix = new THREE.Matrix4(),
    shorter = new THREE.Vector3(0.32, 0.32, 0.32);
  let thinnedInstances = 0;
  scene.traverse((mesh) => {
    const url = mesh.material?.map?.image?.src || "";
    if (!mesh.isInstancedMesh || !/(fern|leaves)\.webp/.test(url)) return;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      const [x, y, z] = [
        matrix.elements[12],
        matrix.elements[13],
        matrix.elements[14],
      ];
      if (y >= 3.5) continue;
      const opening = (x + 8.25) ** 2 + z * z < 4;
      const foreground = x > -7.5 && x < -4.7 && z > 0.5 && z < 5.5;
      if (opening || foreground) {
        matrix.scale(shorter);
        mesh.setMatrixAt(i, matrix);
        thinnedInstances++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  deer.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    object.frustumCulled = false;
    object.material.roughness = 0.96;
    object.material.envMapIntensity = 0.7;
  });
  scene.add(deer);
  const mixer = new THREE.AnimationMixer(deer);
  const idle = gltf.animations.find((clip) => clip.name === "idle");
  if (!idle) throw Error("The licensed deer asset has no idle animation.");
  mixer.clipAction(idle).play();
  const footNames = [
    "front_hoof_L",
    "front_hoof_R",
    "hind_hoof_L",
    "hind_hoof_R",
  ];
  const feet = footNames.map((name) => deer.getObjectByName(name));
  const point = new THREE.Vector3();
  function update(seconds) {
    mixer.setTime(seconds);
    deer.updateMatrixWorld(true);
  }
  update(0);
  function diagnostics() {
    return {
      thinnedInstances,
      anchor: anchor.toArray(),
      feet: feet.map((bone, i) => {
        bone.getWorldPosition(point);
        return {
          name: footNames[i],
          position: point.toArray(),
          terrainY: groundY(point.x, point.z),
          heightError: point.y - groundY(point.x, point.z),
        };
      }),
      box: new THREE.Box3().setFromObject(deer).getSize(point).toArray(),
      clips: gltf.animations.map((c) => ({
        name: c.name,
        duration: c.duration,
      })),
    };
  }
  return { deer, mixer, update, diagnostics };
}
