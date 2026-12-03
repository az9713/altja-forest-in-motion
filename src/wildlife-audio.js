import { rng } from "./math.js";
import { WILDLIFE, browsingWeight } from "./wildlife-state.js";

// Quiet illustrative vegetation rustles, not animal calls or field recordings.
// A shared deterministic noise recipe works in AudioContext and OfflineAudioContext.
export function createWildlifeAudio(ctx, destination) {
  const random = rng(40913);
  const voices = WILDLIFE.map((actor) => {
    const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < samples.length; i++) {
      previous = 0.72 * previous + 0.28 * (2 * random() - 1);
      samples[i] = previous;
    }
    // Match a one-second seam with a complementary raised-cosine crossfade.
    for (let i = 0; i < ctx.sampleRate; i++) {
      const w = 0.5 - 0.5 * Math.cos((Math.PI * i) / ctx.sampleRate);
      const j = samples.length - ctx.sampleRate + i;
      samples[j] = (1 - w) * samples[j] + w * samples[i];
    }
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.loopStart = 1;
    source.loopEnd = 5;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = actor.species === "deer" ? 1350 : 1900;
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const pan = ctx.createStereoPanner();
    source.connect(filter).connect(gain).connect(pan).connect(destination);
    source.start();
    return { actor, source, gain, pan };
  });
  function set(
    time,
    winter,
    audioTime,
    { camera, enabled = true, ramp = false, fade = 1 } = {},
  ) {
    for (const v of voices) {
      const a = v.actor;
      let distance = 15,
        lateral = a.x / 12;
      if (camera) {
        const dx = a.x - camera.position.x,
          dz = a.z - camera.position.z;
        distance = Math.hypot(dx, dz);
        // Camera's local +X is the listener's right vector.
        const e = camera.matrixWorld.elements;
        lateral = (dx * e[0] + dz * e[2]) / Math.max(1, distance);
      }
      const amplitude = enabled
        ? (0.075 * fade * (0.04 + browsingWeight(time, winter, a) ** 2)) /
          (1 + (distance / 5) ** 2)
        : 0;
      const pan = Math.max(-0.9, Math.min(0.9, lateral));
      if (ramp) {
        v.gain.gain.linearRampToValueAtTime(amplitude, audioTime);
        v.pan.pan.linearRampToValueAtTime(pan, audioTime);
      } else {
        v.gain.gain.setTargetAtTime(amplitude, audioTime, 0.15);
        v.pan.pan.setTargetAtTime(pan, audioTime, 0.15);
      }
    }
  }
  return { voices, set };
}
