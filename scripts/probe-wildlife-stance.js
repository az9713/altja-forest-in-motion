// Developer-only probe: import on an initialized capture page, then call with
// window.__ALTJA__. Numerical support checks do not certify natural anatomy.
export function probeWildlifeStance(api) {
  const actors = {};
  for (const a of api.wildlife.actors)
    actors[a.name] = {
      joint: 0,
      minSole: Infinity,
      maxSole: -Infinity,
      maxDegrees: 0,
      commonThreeSumSquaredDegrees: 0,
      commonThreeCount: 0,
    };
  const timings = [];
  for (let i = 0; i <= 400; i++) {
    const t = i / 10,
      start = performance.now();
    api.wildlife.update(t, t);
    timings.push(performance.now() - start);
    for (const a of api.wildlife.actors) {
      const m = actors[a.name];
      for (const f of a.stance.diagnostics()) {
        m.joint = Math.max(m.joint, f.targetError);
        m.minSole = Math.min(m.minSole, f.minSoleHeight);
        m.maxSole = Math.max(m.maxSole, f.maxSoleHeight);
      }
      for (const f of a.stance.feet)
        f.links.forEach((b, j) => {
          const native = a.authoredPose
            .find((p) => p.bone === b)
            .quaternion.clone()
            .normalize();
          const degrees = (native.angleTo(b.quaternion) * 180) / Math.PI;
          m.maxDegrees = Math.max(m.maxDegrees, degrees);
          if (j < 3) {
            m.commonThreeSumSquaredDegrees += degrees * degrees;
            m.commonThreeCount++;
          }
        });
    }
  }
  for (const m of Object.values(actors))
    m.commonThreeRmsDegrees = Math.sqrt(
      m.commonThreeSumSquaredDegrees / m.commonThreeCount,
    );
  timings.sort((a, b) => a - b);
  return {
    method:
      "401 times,0..40s at0.1s; authored quaternion normalization; RMS over common three distal links per foot, including baseline; maximum spans every corrected link",
    samples: 401,
    actors,
    cpuMilliseconds: {
      median: timings[200],
      p95: timings[380],
      max: timings.at(-1),
    },
    limits:
      "Sampled kinematic support and authored-pose deviation; no force, balance, collision, anatomical-range or perceptual certificate. CPU timings are a short uncontrolled desktop sample, not a frame-rate benchmark.",
  };
}
