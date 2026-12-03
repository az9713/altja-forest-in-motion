export class RiverAudio {
  async toggle() {
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      const length = ctx.sampleRate * 8,
        buffer = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const samples = buffer.getChannelData(channel);
        let brown = 0;
        for (let i = 0; i < length; i++) {
          brown = (brown + (Math.random() * 2 - 1) * 0.02) / 1.02;
          samples[i] = brown * 3.5 + (Math.random() * 2 - 1) * 0.16;
        } // Crossfade the loop boundary.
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
      this.gain = ctx.createGain();
      this.gain.gain.value = 0;
      source
        .connect(low)
        .connect(high)
        .connect(this.gain)
        .connect(ctx.destination);
      source.start();
    }
    await this.ctx.resume();
    this.on = !this.on;
    this.gain.gain.setTargetAtTime(
      this.on ? 0.55 : 0,
      this.ctx.currentTime,
      0.25,
    );
    return this.on;
  }
}
