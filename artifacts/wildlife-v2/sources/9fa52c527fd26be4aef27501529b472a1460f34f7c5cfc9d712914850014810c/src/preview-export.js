import { createRiverSource } from "./audio.js";
import { createWildlifeAudio } from "./wildlife-audio.js";
import { rng } from "./math.js";
import * as THREE from "three";
import {
  previewCameraPose,
  positionPreviewListener,
} from "./preview-camera.js";

// Available only on a temporary ?capture=1 page. Times are explicit so browser
// background requestAnimationFrame throttling cannot slow the exported movie.
export function createPreviewExport({
  renderer,
  composer,
  camera,
  controls,
  world,
  water,
  air,
  wildlife,
}) {
  return {
    frame(
      seconds,
      duration = 12,
      { width = 1280, height = 720, position, target, season = 12 } = {},
    ) {
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      composer.setPixelRatio(1);
      composer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      controls.enableDamping = false;
      const pose = previewCameraPose(seconds, duration);
      camera.position.set(...pose.position);
      controls.target.set(...pose.target);
      if (position) camera.position.set(...position);
      if (target) controls.target.set(...target);
      controls.update();
      world.windUniform.value = seconds;
      water.material.uniforms.time.value = seconds;
      air.time.value = seconds;
      wildlife?.update(seconds, season);
      wildlife?.setCamera(camera);
      renderer.info.reset();
      composer.render();
      renderer.getContext().finish();
      return renderer.domElement.toDataURL("image/jpeg", 0.94);
    },
    async audio(seconds = 12) {
      const rate = 48000,
        samples = Math.round(rate * seconds);
      const ctx = new OfflineAudioContext(2, samples, rate);
      const { source, gain } = createRiverSource(ctx, rng(71293));
      gain.connect(ctx.destination);
      gain.gain.setTargetAtTime(0.55, 0, 0.25);
      gain.gain.setTargetAtTime(0, seconds - 0.5, 0.1);
      source.start();
      const wildlifeSound = createWildlifeAudio(ctx, ctx.destination);
      const listener = new THREE.PerspectiveCamera();
      for (let time = 0; time <= seconds; time += 0.125)
        wildlifeSound.set(time, 0, time, {
          camera: positionPreviewListener(listener, time, seconds),
          ramp: true,
          fade: Math.min(1, time, seconds - time),
        });
      const buffer = await ctx.startRendering();
      const bytes = new Uint8Array(44 + samples * 4);
      const view = new DataView(bytes.buffer);
      const text = (offset, s) => {
        for (let i = 0; i < s.length; i++) bytes[offset + i] = s.charCodeAt(i);
      };
      text(0, "RIFF");
      view.setUint32(4, bytes.length - 8, true);
      text(8, "WAVE");
      text(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 2, true);
      view.setUint32(24, rate, true);
      view.setUint32(28, rate * 4, true);
      view.setUint16(32, 4, true);
      view.setUint16(34, 16, true);
      text(36, "data");
      view.setUint32(40, samples * 4, true);
      const left = buffer.getChannelData(0),
        right = buffer.getChannelData(1);
      for (let i = 0; i < samples; i++) {
        view.setInt16(
          44 + i * 4,
          Math.round(Math.max(-1, Math.min(1, left[i])) * 32767),
          true,
        );
        view.setInt16(
          46 + i * 4,
          Math.round(Math.max(-1, Math.min(1, right[i])) * 32767),
          true,
        );
      }
      let binary = "";
      for (let i = 0; i < bytes.length; i += 32768)
        binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
      return btoa(binary);
    },
  };
}
