// Shared recipe for live playback and offline preview export.
import { createWildlifeAudio } from "./wildlife-audio.js";
export function createRiverSource(ctx, random = Math.random) {
  const length = ctx.sampleRate * 8;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    let brown = 0;
    for (let i = 0; i < length; i++) {
      brown = (brown + (random() * 2 - 1) * 0.02) / 1.02;
      samples[i] = brown * 3.5 + (random() * 2 - 1) * 0.16;
    }
    for (let i = 0; i < ctx.sampleRate; i++) {
      const t = i / ctx.sampleRate;
      samples[length - ctx.sampleRate + i] =
        samples[length - ctx.sampleRate + i] * (1 - t) + samples[i] * t;
    }
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = 1;
  source.loopEnd = 8;
  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 4100;
  const high = ctx.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = 160;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.connect(low).connect(high).connect(gain);
  return { source, gain, low };
}
export class RiverAudio {
  async toggle() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      const graph = createRiverSource(this.ctx);
      this.gain = graph.gain;
      this.low = graph.low;
      this.gain.connect(this.ctx.destination);
      this.wildlife = createWildlifeAudio(this.ctx, this.ctx.destination);
      graph.source.start();
    }
    await this.ctx.resume();
    this.on = !this.on;
    this.setSeason(this.weights || [0, 1, 0, 0], true);
    return this.on;
  }
  setWildlife(seconds, winter, camera, paused) {
    if (!this.ctx) return;
    this.wildlife.set(seconds, winter, this.ctx.currentTime, {
      camera,
      enabled: this.on && !paused,
    });
  }
  setSeason(weights, force = false) {
    this.weights = weights;
    if (!this.ctx) return;
    const level =
      0.69 * weights[0] +
      0.55 * weights[1] +
      0.48 * weights[2] +
      0.3 * weights[3];
    if (!force && Math.abs(level - (this.level ?? -1)) < 0.001) return;
    this.level = level;
    this.gain.gain.setTargetAtTime(
      this.on ? level : 0,
      this.ctx.currentTime,
      0.25,
    );
    this.low.frequency.setTargetAtTime(
      4100 - 2300 * weights[3],
      this.ctx.currentTime,
      0.25,
    );
  }
}
