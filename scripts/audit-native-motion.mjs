import fs from "node:fs/promises";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import * as THREE from "three";
globalThis.ProgressEvent ||= class {
  constructor(type, init) {
    Object.assign(this, { type }, init);
  }
};
export async function loadRig(slug) {
  const b = await fs.readFile(`public/assets/wildlife/${slug}.glb`);
  const size = b.readUInt32LE(12),
    json = JSON.parse(b.toString("utf8", 20, 20 + size).trim());
  json.buffers[0].uri =
    "data:application/octet-stream;base64," +
    b.subarray(28 + size).toString("base64");
  // Geometry, skeleton and animation remain native. Omit unneeded textures in
  // this headless numerical audit; browser capture uses the untouched GLBs.
  for (const mesh of json.meshes)
    for (const p of mesh.primitives) delete p.material;
  return new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(JSON.stringify(json), "");
}
if (process.argv[1]?.endsWith("audit-native-motion.mjs")) {
  const report = {
    method:
      "Native GLB rig and clips decoded without textures for headless sampling; no rendered/anatomical certificate.",
    assets: [],
  };
  for (const slug of ["roe-deer", "red-fox"]) {
    const g = await loadRig(slug),
      root = g.scene,
      mixer = new THREE.AnimationMixer(root),
      feet = ["front_hoof_L", "front_hoof_R", "hind_hoof_L", "hind_hoof_R"];
    root.updateMatrixWorld(true);
    const p = new THREE.Vector3();
    const nativeHead = root
      .getObjectByName("head")
      .getWorldPosition(p)
      .toArray();
    const clips = [];
    for (const clip of g.animations) {
      mixer.stopAllAction();
      const a = mixer.clipAction(clip).play();
      const samples = [];
      for (let i = 0; i <= 24; i++) {
        mixer.setTime((i / 24) * clip.duration);
        root.updateMatrixWorld(true);
        samples.push(
          feet.map((n) =>
            root
              .getObjectByName(n)
              .getWorldPosition(new THREE.Vector3())
              .toArray(),
          ),
        );
      }
      clips.push({
        name: clip.name,
        duration: clip.duration,
        feetMin: feet.map((n, k) =>
          samples
            .map((s) => s[k][1])
            .reduce((a, b) => Math.min(a, b), Infinity),
        ),
        samples,
      });
      a.stop();
    }
    report.assets.push({ slug, nativeHead, clips });
  }
  await fs.writeFile(
    "artifacts/wildlife-v2/native-motion.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      report.assets.map((a) => ({
        slug: a.slug,
        nativeHead: a.nativeHead,
        clips: a.clips.map((c) => ({
          name: c.name,
          duration: c.duration,
          feetMin: c.feetMin,
        })),
      })),
      null,
      2,
    ),
  );
}
