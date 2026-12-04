// Explicit frame time is independent of requestAnimationFrame wall time.
// The write endpoint exists only in Vite capture mode, bound to localhost.
export function installCapture(api) {
  let running = false;
  const status = { state: "idle", saved: 0 };
  const save = async (data) => {
    const response = await fetch("/__altja_capture", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Altja-Capture": "1" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw Error(await response.text());
    return response.json();
  };
  const capture = {
    status,
    async start({
      run,
      film = "summer",
      duration = film === "seasons" ? 40 : 12,
      fps = 24,
      width = 1920,
      height = 1080,
      methodId = "level-bank-settle-ik",
      blockerId,
      methodChange,
      stage = "preview",
      pairId,
    } = {}) {
      if (running) throw Error("A capture is already running");
      if (
        !/^[a-z0-9-]{1,48}$/.test(run) ||
        !["summer", "seasons"].includes(film) ||
        fps !== 24 ||
        duration <= 0 ||
        duration > 60 ||
        width > 2560 ||
        height > 1440
      )
        throw Error("Invalid capture settings");
      running = true;
      Object.assign(status, { state: "rendering", run, saved: 0, error: null });
      const count = Math.round(duration * fps),
        started = performance.now();
      const query = new URLSearchParams(location.search);
      const protocol =
        query.get("wildlife") === "v2"
          ? {
              version: 2,
              conceptId: query.get("concept") || "C01",
              methodId,
              blockerId,
              methodChange,
              stage,
              pairId,
              duration,
              film,
            }
          : null;
      const trace = [];
      try {
        const begin = await save({ run, kind: "begin", film, protocol });
        // Seasons-first export must not leave the summer world in winter.
        if (film === "summer" && api.seasons)
          api.seasons.frame(12, width, height);
        for (let i = 0; i < count; i++) {
          const time = i / fps;
          const jpeg =
            film === "seasons"
              ? api.seasons.frame(time, width, height)
              : api.preview.frame(
                  time,
                  protocol?.stage === "preview" ? 12 : duration,
                  { width, height },
                );
          if (protocol)
            trace.push({
              time,
              camera: api.camera.matrixWorld.elements.slice(),
              actors: api.wildlife.actors.map((a) => ({
                name: a.name,
                species: a.species,
                root: a.object.position.toArray(),
                motion: a.motion,
                walkWeight: a.walk?.getEffectiveWeight() || 0,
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
          await save({
            run,
            kind: "frame",
            index: i,
            bytes: jpeg.split(",")[1],
          });
          status.saved = i + 1;
        }
        const bytes =
          protocol?.stage === "preview"
            ? null
            : film === "seasons"
              ? await api.seasons.audio(duration)
              : await api.preview.audio(duration);
        if (bytes) await save({ run, kind: "audio", bytes });
        const manifest = {
          state: "complete",
          protocol: protocol
            ? { ...protocol, sourceHash: begin.sourceHash }
            : null,
          audio: bytes
            ? "synthesized"
            : "silent motion study; auditory assessment U",
          trace: protocol ? trace : undefined,
          run,
          film,
          duration,
          fps,
          width,
          height,
          frames: count,
          captureSeconds: (performance.now() - started) / 1000,
          completed: new Date().toISOString(),
          wildlife: api.wildlife.diagnostics(),
          renderer: api.state,
        };
        await save({ run, kind: "manifest", manifest });
        status.state = "complete";
        return manifest;
      } catch (error) {
        status.state = "failed";
        status.error = error.message;
        if (protocol)
          await save({
            run,
            kind: "failed",
            protocol,
            error: error.message,
          }).catch(() => {});
        throw error;
      } finally {
        running = false;
      }
    },
  };
  api.capture = capture;
  const panel = document.createElement("aside");
  panel.style.cssText =
    "position:fixed;bottom:12px;left:12px;z-index:99;padding:12px;background:#101713;color:#e9eee5;font:13px system-ui;border:1px solid #456;max-width:350px";
  panel.innerHTML =
    '<strong>Local frame export</strong><p>Run npm run capture first. Files go to artifacts/qa/wildlife-capture/.</p><button data-film="summer">Render summer</button> <button data-film="seasons">Render four seasons</button><p role="status"></p>';
  panel.addEventListener("click", (event) => {
    const film = event.target.dataset.film;
    if (film)
      capture.start({ run: `${film}-${Date.now()}`, film }).catch(() => {});
  });
  document.body.append(panel);
  setInterval(() => {
    panel.querySelector('[role="status"]').textContent =
      `${status.state}: ${status.saved} frames${status.error ? " — " + status.error : ""}`;
  }, 500);
  return capture;
}
