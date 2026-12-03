(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    mix = (a, b, t) => a + (b - a) * t,
    fract = (x) => x - Math.floor(x);
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash(x, z) {
    let a = fract(x * 123.34),
      b = fract(z * 456.21),
      d = a * (a + 45.32) + b * (b + 45.32);
    a += d;
    b += d;
    return fract(a * b);
  }
  function noise(x, z) {
    const a = Math.floor(x),
      b = Math.floor(z),
      u = smooth(0, 1, fract(x)),
      v = smooth(0, 1, fract(z));
    return mix(
      mix(hash(a, b), hash(a + 1, b), u),
      mix(hash(a, b + 1), hash(a + 1, b + 1), u),
      v,
    );
  }
  function fb(x, z) {
    return (
      0.55 * noise(x, z) +
      0.27 * noise(x * 2.03, z * 2.03) +
      0.13 * noise(x * 4.01, z * 4.01) +
      0.05 * noise(x * 8.13, z * 8.13)
    );
  }
  const center = (z) => 1.5 * Math.sin(z * 0.085) + 0.45 * Math.sin(z * 0.18),
    width = (z) => 5.3 + 0.8 * Math.sin(z * 0.12);
  function ground(x, z) {
    return (
      -0.62 +
      0.72 * clamp(Math.abs(x - center(z)) - width(z), 0, 2.7) +
      0.16 * Math.sin(0.61 * x + 0.18 * z) +
      0.12 * Math.sin(0.65 * z)
    );
  }
  const fresnel = (angle) =>
    0.02 + 0.98 * Math.pow(1 - Math.cos((angle * Math.PI) / 180), 5);
  function foam(x, z, t) {
    const qx = x * 2.8 + Math.sin(z * 0.4) * 0.35,
      qz = z * 0.65 - t * 1.65,
      w = fb(qx + fb(qx * 0.6 + t * 0.07, qz * 0.6 + t * 0.07) * 2, qz),
      fil = Math.pow(
        smooth(
          0.25,
          0.8,
          fb(x * 12 + fb(qx * 0.7, qz * 0.7) * 4, z * 0.8 - t * 2),
        ),
        1.4,
      ),
      fine = fb(x * 43 + Math.sin(z * 2 - t * 3) * 0.8, z * 2.1 - t * 4),
      rim = Math.exp(-Math.pow((Math.hypot(x, z) - 1.07) * 8, 2)),
      wake =
        Math.exp(-Math.pow(x * 1.8 + Math.sin(z * 3 - t * 2) * 0.12, 2)) *
        smooth(0.1, 0.9, z) *
        (1 - smooth(1, 5, z));
    return (
      clamp(
        (0.43 * rim + 0.8 * wake) * (0.25 + w * 0.9) + Math.pow(w, 6) * 0.15,
        0,
        0.9,
      ) *
      (0.17 + fil * 0.7 + fine * 0.24)
    );
  }
  function setup(id) {
    const c = $(id),
      r = c.getBoundingClientRect(),
      d = Math.min(devicePixelRatio || 1, 2);
    c.width = Math.round(r.width * d);
    c.height = Math.round(r.height * d);
    const ctx = c.getContext("2d");
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.fillStyle = "#0e1812";
    ctx.fillRect(0, 0, r.width, r.height);
    ctx.font = "11px system-ui";
    return { c, ctx, w: r.width, h: r.height };
  }
  function axes(ctx, w, h, xLabel, yLabel) {
    ctx.strokeStyle = "#304336";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(45, 20);
    ctx.lineTo(45, h - 35);
    ctx.lineTo(w - 15, h - 35);
    ctx.stroke();
    ctx.fillStyle = "#9eb19e";
    ctx.fillText(yLabel, 10, 14);
    ctx.fillText(xLabel, Math.max(50, w - 105), h - 10);
  }
  function terrainPlot() {
    const { ctx, w, h } = setup("#terrain-plot"),
      z = +$("#terrain-z").value,
      X = (x) => 45 + ((x + 15) / 30) * (w - 65),
      Y = (y) => h - 35 - ((y + 1) / 3) * (h - 60);
    $("#terrain-value").textContent =
      "z = " + z.toFixed(1) + " · center = " + center(z).toFixed(2);
    axes(ctx, w, h, "x / scene units", "height");
    ctx.beginPath();
    ctx.moveTo(X(-15), h - 35);
    for (let i = 0; i <= 300; i++) {
      const x = -15 + i * 0.1;
      ctx.lineTo(X(x), Y(ground(x, z)));
    }
    ctx.lineTo(X(15), h - 35);
    ctx.closePath();
    ctx.fillStyle = "#304b2c";
    ctx.fill();
    ctx.strokeStyle = "#b2cc8a";
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) {
      const x = -15 + i * 0.1;
      if (i) ctx.lineTo(X(x), Y(ground(x, z)));
      else ctx.moveTo(X(x), Y(ground(x, z)));
    }
    ctx.stroke();
    ctx.strokeStyle = "#92c9ce";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(X(-15), Y(0.015));
    ctx.lineTo(X(15), Y(0.015));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#a7d4d5";
    ctx.fillText("water y = 0.015", 55, Y(0.015) - 8);
    ctx.fillStyle = "#9eb19e";
    for (const x of [-15, -10, -5, 0, 5, 10, 15])
      ctx.fillText(String(x), X(x) - 6, h - 20);
  }
  function fresnelPlot() {
    const { ctx, w, h } = setup("#fresnel-plot"),
      a = +$("#fresnel-angle").value,
      X = (x) => 45 + (x / 90) * (w - 65),
      Y = (y) => h - 35 - y * (h - 60);
    $("#fresnel-value").textContent =
      a.toFixed(1) +
      "° → " +
      (100 * fresnel(a)).toFixed(2) +
      "% reflectance weight";
    axes(ctx, w, h, "angle / degrees", "F");
    ctx.strokeStyle = "#526448";
    ctx.setLineDash([3, 4]);
    for (const y of [0.25, 0.5, 0.75, 1]) {
      ctx.beginPath();
      ctx.moveTo(45, Y(y));
      ctx.lineTo(w - 15, Y(y));
      ctx.stroke();
      ctx.fillStyle = "#91a48e";
      ctx.fillText(String(y), 10, Y(y) + 3);
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = "#bdd898";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const x = i / 2;
      if (i) ctx.lineTo(X(x), Y(fresnel(x)));
      else ctx.moveTo(X(x), Y(fresnel(x)));
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(X(a), Y(fresnel(a)), 4, 0, Math.PI * 2);
    ctx.fillStyle = "#edf3d7";
    ctx.fill();
    ctx.fillStyle = "#9eb19e";
    for (const x of [0, 30, 60, 90]) ctx.fillText(String(x), X(x) - 5, h - 20);
  }
  function foamPlot() {
    const { c, ctx, w, h } = setup("#foam-plot"),
      t = +$("#foam-time").value,
      nx = 140,
      ny = 170,
      off = document.createElement("canvas");
    off.width = nx;
    off.height = ny;
    const oc = off.getContext("2d"),
      im = oc.createImageData(nx, ny);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const x = -3 + (i / (nx - 1)) * 6,
          z = -2 + (j / (ny - 1)) * 8,
          f = foam(x, z, t),
          k = (j * nx + i) * 4;
        const rock = Math.hypot(x, z) < 0.96;
        for (let ch = 0; ch < 3; ch++)
          im.data[k + ch] = rock
            ? [47, 68, 37][ch]
            : mix([12, 33, 28][ch], [220, 232, 215][ch], clamp(f * 1.9, 0, 1));
        im.data[k + 3] = 255;
      }
    oc.putImageData(im, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, w, h);
    ctx.fillStyle = "#e0e8d9";
    ctx.fillText("upstream  z = −2", 12, 20);
    ctx.fillText("downstream  z = +6", 12, h - 12);
    $("#foam-value").textContent =
      "τ = " + t.toFixed(2) + " · brighter = more foam";
  }
  let offline = null,
    audioState = null;
  function stopAudio() {
    if (!audioState) return;
    const { ctx, source, gain } = audioState;
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    setTimeout(() => {
      try {
        source.stop();
        ctx.close();
      } catch {}
    }, 500);
    audioState = null;
    $("#audio-play").textContent = "Play generated river";
    $("#audio-play").setAttribute("aria-pressed", "false");
  }
  function audioPlot() {
    const { ctx, w, h } = setup("#audio-plot"),
      white = +$("#audio-white").value,
      hp = +$("#audio-highpass").value,
      lp = +$("#audio-lowpass").value;
    $("#audio-white-value").textContent = white.toFixed(2);
    $("#audio-hp-value").textContent = hp + " Hz";
    $("#audio-lp-value").textContent = lp + " Hz";
    try {
      if (!offline)
        offline = new (
          window.OfflineAudioContext || window.webkitOfflineAudioContext
        )(2, 1, 48000);
      const low = offline.createBiquadFilter(),
        high = offline.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = lp;
      high.type = "highpass";
      high.frequency.value = hp;
      const n = 300,
        freq = new Float32Array(n),
        lm = new Float32Array(n),
        hm = new Float32Array(n),
        phase = new Float32Array(n);
      for (let i = 0; i < n; i++) freq[i] = 20 * Math.pow(1000, i / (n - 1));
      low.getFrequencyResponse(freq, lm, phase);
      high.getFrequencyResponse(freq, hm, phase);
      const a = 1 / 1.02,
        b = 0.02 / 1.02,
        raw = [];
      for (const f of freq)
        raw.push(
          ((12.25 * b * b) /
            (1 + a * a - 2 * a * Math.cos((2 * Math.PI * f) / 48000)) +
            white * white) /
            3,
        );
      const max = Math.max(...raw),
        X = (i) => 45 + (i / (n - 1)) * (w - 65),
        Y = (db) => h - 35 - clamp((db + 72) / 72, 0, 1) * (h - 60);
      axes(ctx, w, h, "frequency / Hz", "relative dB");
      ctx.fillStyle = "#9eb19e";
      for (const f of [20, 100, 1000, 10000])
        ctx.fillText(
          f >= 1000 ? f / 1000 + "k" : String(f),
          45 + (Math.log(f / 20) / Math.log(1000)) * (w - 65) - 8,
          h - 20,
        );
      for (const db of [-60, -40, -20, 0])
        ctx.fillText(String(db), 12, Y(db) + 3);
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? "#b6d18d" : "#597167";
        ctx.lineWidth = pass ? 2 : 1;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const pow = raw[i] * (pass ? lm[i] * lm[i] * hm[i] * hm[i] : 1),
            db = 10 * Math.log10(Math.max(pow / max, 1e-10));
          if (i) ctx.lineTo(X(i), Y(db));
          else ctx.moveTo(X(i), Y(db));
        }
        ctx.stroke();
      }
      ctx.fillStyle = "#b6d18d";
      ctx.fillText("filtered mix", 55, 30);
      ctx.fillStyle = "#7a9385";
      ctx.fillText("unfiltered mix", 55, 47);
    } catch {
      ctx.fillStyle = "#d8e1cb";
      ctx.fillText(
        "Web Audio frequency response is unavailable in this browser.",
        20,
        60,
      );
    }
  }
  async function playAudio() {
    if (audioState) {
      stopAudio();
      $("#audio-status").textContent = "Playback stopped.";
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext,
        ctx = new Ctx();
      await ctx.resume();
      const fs = ctx.sampleRate,
        N = fs * 8,
        buffer = ctx.createBuffer(2, N, fs),
        white = +$("#audio-white").value;
      for (let ch = 0; ch < 2; ch++) {
        const x = buffer.getChannelData(ch);
        let b = 0;
        for (let i = 0; i < N; i++) {
          b = (b + (Math.random() * 2 - 1) * 0.02) / 1.02;
          x[i] = b * 3.5 + (Math.random() * 2 - 1) * white;
        }
        for (let i = 0; i < fs; i++) {
          const u = i / fs;
          x[N - fs + i] = x[N - fs + i] * (1 - u) + x[i] * u;
        }
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = 1;
      source.loopEnd = 8;
      const low = ctx.createBiquadFilter(),
        high = ctx.createBiquadFilter(),
        gain = ctx.createGain();
      low.type = "lowpass";
      low.frequency.value = +$("#audio-lowpass").value;
      high.type = "highpass";
      high.frequency.value = +$("#audio-highpass").value;
      gain.gain.value = 0;
      source.connect(low).connect(high).connect(gain).connect(ctx.destination);
      source.start();
      gain.gain.setTargetAtTime(0.55, ctx.currentTime, 0.25);
      audioState = { ctx, source, gain };
      $("#audio-play").textContent = "Stop generated river";
      $("#audio-play").setAttribute("aria-pressed", "true");
      $("#audio-status").textContent =
        "Playing a newly synthesized stereo buffer at " +
        fs +
        " Hz. Its random waveform differs from the scene; the default recipe is identical.";
    } catch (e) {
      $("#audio-status").textContent = "Audio could not start: " + e.message;
    }
  }
  $("#audio-play").addEventListener("click", playAudio);
  for (const id of ["#audio-white", "#audio-highpass", "#audio-lowpass"])
    $(id).addEventListener("input", () => {
      stopAudio();
      audioPlot();
      $("#audio-status").textContent =
        "Parameters changed. Press Play to hear a newly generated buffer.";
    });
  $("#terrain-z").addEventListener("input", terrainPlot);
  $("#fresnel-angle").addEventListener("input", fresnelPlot);
  $("#foam-time").addEventListener("input", foamPlot);
  $("#print").addEventListener("click", () => window.print());
  let resizePending = false;
  function redraw() {
    terrainPlot();
    fresnelPlot();
    foamPlot();
    audioPlot();
  }
  window.addEventListener("resize", () => {
    if (!resizePending) {
      resizePending = true;
      requestAnimationFrame(() => {
        resizePending = false;
        redraw();
      });
    }
  });
  window.addEventListener("pagehide", stopAudio);
  window.addEventListener(
    "scroll",
    () => {
      const total = document.documentElement.scrollHeight - innerHeight;
      $("#reading-progress").style.width =
        (total ? (scrollY / total) * 100 : 0) + "%";
    },
    { passive: true },
  );
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            document
              .querySelectorAll("aside a")
              .forEach((a) =>
                a.classList.toggle(
                  "active",
                  a.getAttribute("href") === "#" + entry.target.id,
                ),
              );
          }
      },
      { rootMargin: "-5% 0px -70% 0px" },
    );
    document
      .querySelectorAll("main>section")
      .forEach((s) => observer.observe(s));
  }
  window.__JOURNEY_CHECKS__ = Object.freeze({
    ground,
    center,
    width,
    fresnel,
    noise,
    fb,
    foam,
    get audioPlaying() {
      return !!audioState;
    },
  });
  redraw();
})();
