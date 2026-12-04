import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildWorld } from "./world.js";
import { buildWater } from "./water.js";
import { atmosphere } from "./atmosphere.js";
import { RiverAudio } from "./audio.js";
import { createPreviewExport } from "./preview-export.js";
import { createWildlife } from "./wildlife.js";
import "./style.css";

const $ = (s) => document.querySelector(s);
const captureMode = new URLSearchParams(location.search).has("capture");
async function init() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x879680);
  scene.fog = new THREE.FogExp2(0x7b8b73, 0.0115);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  $("#scene").append(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(
    54,
    innerWidth / innerHeight,
    0.12,
    180,
  );
  camera.position.set(0.4, 3.05, 14.4);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 2.7, -13);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 2;
  controls.maxDistance = 65;
  controls.zoomSpeed = 0.65;
  controls.rotateSpeed = 0.4;
  controls.panSpeed = 0.7;
  const hemi = new THREE.HemisphereLight(0xd6e8d1, 0x3b4231, 2.7);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xf1f0d5, 2.8);
  sun.position.set(16, 29, -18);
  sun.target.position.set(-4, 0, -6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -27;
  sun.shadow.camera.right = 27;
  sun.shadow.camera.top = 30;
  sun.shadow.camera.bottom = -30;
  sun.shadow.camera.far = 85;
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00015;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xb5cbb2, 0.65);
  fill.position.set(-12, 10, 15);
  scene.add(fill);
  const world = await buildWorld(scene, renderer);
  $("#load-status").textContent = "Finding the current…";
  const water = buildWater(scene, world.rocks),
    air = atmosphere(scene);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(innerWidth, innerHeight),
    0.35,
    0.7,
    0.62,
  );
  composer.addPass(bloom);
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float v=1.-.15*pow(length((vUv-.5)*1.35),2.);gl_FragColor=vec4(c*v,1.);}`,
  });
  composer.addPass(finish);
  composer.addPass(new OutputPass());
  const { createSeasons, advanceSeason, seasonalAudio, SEASON_DURATION } =
    await import("./seasons.js");
  const seasons =
    !captureMode || new URLSearchParams(location.search).has("seasons")
      ? createSeasons({
          scene,
          world,
          water,
          air,
          sun,
          fill,
          hemi,
          renderer,
          bloom,
        })
      : null;
  let seasonTime = 12,
    seasonTarget = 12,
    seasonVelocity = 0,
    lightScale = 1,
    bloomScale = 1;
  seasons?.update(seasonTime, 0);
  $("#load-status").textContent = "Watching for wildlife…";
  const wildlife = await createWildlife(scene, renderer);
  if (wildlife.restartEncounter && !captureMode) {
    $("#replay-encounter").hidden = false;
    $("#replay-encounter").onclick = () => wildlife.restartEncounter(t);
  }
  const seasonVisible = (visible, restoreFocus = false) => {
    $("#season-panel").hidden = !visible;
    $("#season-toggle").ariaExpanded = String(visible);
    if (visible) {
      $("#settings").hidden = true;
      $("#settings-toggle").ariaExpanded = "false";
    }
    if (restoreFocus) $("#season-toggle").focus();
  };
  $("#season-toggle").onclick = () => seasonVisible($("#season-panel").hidden);
  $("#close-seasons").onclick = () => seasonVisible(false, true);
  document.addEventListener("pointerdown", (event) => {
    if (
      !$("#season-panel").hidden &&
      !$("#season-panel").contains(event.target) &&
      !$("#season-toggle").contains(event.target)
    )
      seasonVisible(false);
  });
  const setSeason = (value) => {
    seasonTarget = THREE.MathUtils.clamp(Number(value), 0, 40);
    $("#season").value = String(seasonTarget);
    document.querySelectorAll("[data-season]").forEach((button) => {
      button.ariaPressed = String(
        Math.abs(Number(button.dataset.season) - seasonTarget) < 0.2,
      );
    });
  };
  document.querySelectorAll("[data-season]").forEach((button) => {
    button.onclick = () => {
      setSeason(button.dataset.season);
      seasonVisible(false, true);
    };
  });
  $("#season").oninput = (e) => setSeason(e.target.value);
  $("#season").onpointerup = () => seasonVisible(false, true);
  const clock = new THREE.Timer();
  clock.connect(document);
  const keys = new Set();
  let t = 0,
    waterTime = 0,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
    flow = 1,
    hidden = false;
  const audio = new RiverAudio();
  $("#pause").ariaPressed = String(paused);
  $("#pause").textContent = paused ? "Resume" : "Pause";
  $("#pause").onclick = () => {
    paused = !paused;
    $("#pause").ariaPressed = String(paused);
    $("#pause").textContent = paused ? "Resume" : "Pause";
  };
  $("#sound").onclick = async () => {
    try {
      const on = await audio.toggle();
      $("#sound").ariaPressed = String(on);
      $("#sound").textContent = on ? "Sound on" : "Sound off";
    } catch {
      $("#sound").textContent = "Audio unavailable";
    }
  };
  const settingsVisible = (v) => {
    if (v) seasonVisible(false);
    $("#settings").hidden = !v;
    $("#settings-toggle").ariaExpanded = String(v);
  };
  $("#settings-toggle").onclick = () => settingsVisible($("#settings").hidden);
  $("#close-settings").onclick = () => settingsVisible(false);
  $("#flow").oninput = (e) => {
    flow = +e.target.value;
  };
  $("#light").oninput = (e) => {
    lightScale = Number(e.target.value) / 0.65;
    air.strength.value = +e.target.value;
  };
  $("#bloom").oninput = (e) => {
    bloomScale = Number(e.target.value) / 0.35;
    bloom.strength = +e.target.value;
  };
  $("#quality").onchange = (e) => {
    const high = e.target.value === "high";
    renderer.setPixelRatio(Math.min(devicePixelRatio, high ? 1.6 : 1));
    composer.setPixelRatio(renderer.getPixelRatio());
    sun.shadow.autoUpdate = high;
  };
  $("#reset").onclick = () => {
    camera.position.set(0.4, 3.05, 14.4);
    controls.target.set(0, 2.7, -13);
    controls.update();
  };
  const toggleUI = () => {
    hidden = !hidden;
    document.body.classList.toggle("ui-hidden", hidden);
    $("#restore").hidden = !hidden;
    if (hidden) {
      settingsVisible(false);
      seasonVisible(false);
    }
  };
  $("#hide-ui").onclick = toggleUI;
  $("#restore").onclick = toggleUI;
  window.addEventListener("keydown", (e) => {
    if (e.code === "Escape") {
      seasonVisible(false, true);
      settingsVisible(false);
      return;
    }
    if (
      ["INPUT", "SELECT"].includes(e.target.tagName) ||
      (e.code === "Space" && e.target.closest("button"))
    )
      return;
    keys.add(e.code);
    if (e.code === "KeyH" && !e.repeat) toggleUI();
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) $("#pause").click();
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => keys.clear());
  window.addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
  });
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    $("#error").hidden = false;
    $("#error").textContent =
      "The graphics context was interrupted. Reload the page to return to the forest.";
  });
  let ready = false,
    frames = 0,
    measure = 0,
    fps = 0;
  const forward = new THREE.Vector3(),
    right = new THREE.Vector3(),
    move = new THREE.Vector3();
  function animate() {
    if (!captureMode) requestAnimationFrame(animate);
    clock.update();
    const rawDelta = clock.getDelta(),
      dt = Math.min(rawDelta, 0.05);
    if (document.hidden) return;
    if (!paused) {
      t += dt;
      waterTime += dt * flow;
    }
    if (!captureMode && seasons) {
      const next = advanceSeason(
        seasonTime,
        seasonVelocity,
        seasonTarget,
        Math.min(rawDelta, 1),
      );
      seasonTime = next.value;
      seasonVelocity = next.velocity;
      const weights = seasons.update(seasonTime, t);
      air.strength.value *= lightScale;
      bloom.strength *= bloomScale;
      audio.setSeason(weights);
      const names = ["Spring", "Summer", "Autumn", "Winter"];
      const name = names[weights.indexOf(Math.max(...weights))];
      if ($("#season-name").textContent !== name)
        $("#season-name").textContent = name;
      $("#season").setAttribute("aria-valuetext", name);
      $("#season-toggle").setAttribute(
        "aria-label",
        `Seasons, currently ${name}`,
      );
    }
    world.windUniform.value = t;
    wildlife.update(t, seasonTime);
    water.material.uniforms.time.value = waterTime;
    air.time.value = t;
    move.set(0, 0, 0);
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward, camera.up).normalize();
    if (keys.has("KeyW") || keys.has("ArrowUp")) move.add(forward);
    if (keys.has("KeyS") || keys.has("ArrowDown")) move.sub(forward);
    if (keys.has("KeyA") || keys.has("ArrowLeft")) move.sub(right);
    if (keys.has("KeyD") || keys.has("ArrowRight")) move.add(right);
    if (keys.has("KeyE")) move.y += 1;
    if (keys.has("KeyQ")) move.y -= 1;
    if (move.lengthSq()) {
      move.normalize().multiplyScalar(dt * (keys.has("ShiftLeft") ? 7 : 3));
      camera.position.add(move);
      controls.target.add(move);
      camera.position.y = Math.max(0.65, camera.position.y);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -45, 45);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -90, 30);
    }
    controls.update();
    if (!captureMode) audio.setWildlife(t, wildlife.winter, camera, paused);
    wildlife.setCamera(camera);
    renderer.info.reset();
    composer.render();
    frames++;
    measure += rawDelta;
    if (measure > 1) {
      fps = Math.round(frames / measure);
      frames = 0;
      measure = 0;
    }
    if (!ready) {
      ready = true;
      $("#loading").classList.add("done");
      setTimeout(() => ($("#loading").hidden = true), 1400);
      window.__SCENE_READY__ = true;
    }
  }
  // Diagnostics make checks reproducible; explicit-time export is enabled only on capture pages.
  window.__ALTJA__ = {
    scene,
    camera,
    controls,
    renderer,
    composer,
    water,
    world,
    wildlife,
    get state() {
      return {
        time: t,
        paused,
        flow,
        fps,
        season: seasonTime,
        seasonTarget,
        counts: world.counts,
        triangles: renderer.info.render.triangles,
        calls: renderer.info.render.calls,
        textures: renderer.info.memory.textures,
      };
    },
  };
  if (captureMode) {
    window.__ALTJA__.preview = createPreviewExport({
      renderer,
      composer,
      camera,
      controls,
      world,
      water,
      air,
      wildlife,
    });
    if (new URLSearchParams(location.search).has("seasons")) {
      window.__ALTJA__.seasons = {
        duration: SEASON_DURATION,
        frame(seconds, width = 1920, height = 1080) {
          seasons.update(seconds);
          return window.__ALTJA__.preview.frame(seconds, SEASON_DURATION, {
            width,
            height,
            season: seconds,
          });
        },
        audio: seasonalAudio,
      };
    }
    const { installCapture } = await import("./capture-session.js");
    installCapture(window.__ALTJA__);
  }
  animate();
}
init().catch((err) => {
  console.error(err);
  $("#loading").hidden = true;
  $("#error").hidden = false;
  $("#error").textContent =
    "The forest could not load. This scene requires WebGL 2 and a browser with hardware acceleration. " +
    err.message;
});
