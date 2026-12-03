import * as THREE from "three";
import { groundY, riverCenter, riverWidth, instances, rng } from "./math.js";
import { createRiverSource } from "./audio.js";
import { createWildlifeAudio } from "./wildlife-audio.js";

export const SEASON_DURATION = 40;
const smooth = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
export function seasonWeights(seconds) {
  // One continuous scene: four/five-second transitions, with zero endpoint slope.
  const summer = smooth((seconds - 6) / 4);
  const autumn = smooth((seconds - 16) / 4);
  const winter = smooth((seconds - 26) / 5);
  return [1 - summer, summer - autumn, autumn - winter, winter];
}

// Exact critically damped response. Retain velocity when a person changes
// direction mid-transition, so neither the displayed season nor its rate snaps.
export function advanceSeason(value, velocity, target, dt) {
  const omega = 1.8,
    displacement = value - target,
    c = velocity + omega * displacement;
  const decay = Math.exp(-omega * dt);
  const next = target + (displacement + c * dt) * decay;
  return {
    value: Math.max(0, Math.min(40, next)),
    velocity: next < 0 || next > 40 ? 0 : (velocity - omega * c * dt) * decay,
  };
}

// All seasonal effects alter the existing 3D materials and geometry. No backplate.
export function createSeasons({
  scene,
  world,
  water,
  air,
  sun,
  fill,
  hemi,
  renderer,
  bloom,
}) {
  const uniforms = {
    spring: { value: 1 },
    autumn: { value: 0 },
    winter: { value: 0 },
  };
  const originals = new Set();
  scene.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.material?.isMeshStandardMaterial) return;
    const mat = mesh.material;
    if (originals.has(mat)) return;
    originals.add(mat);
    const image = mat.map?.image?.src || "";
    const deciduous = image.includes("leaves.webp"),
      fern = image.includes("fern.webp");
    const spruce = image.includes("spruce.webp");
    const ground =
      mesh.geometry ===
      scene.children.find((o) => o.geometry?.parameters?.width === 150)
        ?.geometry;
    const oldCompile = mat.onBeforeCompile;
    // Visible leaves and their shadow must dissolve at the same world-space
    // samples. Custom depth also retains the world's shared wind callback.
    if ((deciduous || fern) && mesh.customDepthMaterial) {
      const depth = mesh.customDepthMaterial,
        oldDepthCompile = depth.onBeforeCompile;
      depth.onBeforeCompile = (shader) => {
        oldDepthCompile.call(depth, shader);
        shader.uniforms.winter = uniforms.winter;
        shader.vertexShader =
          "varying vec3 vSeasonPosition;\n" + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace(
          "#include <project_vertex>",
          `
          vec4 depthWorld=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            depthWorld=instanceMatrix*depthWorld;
          #endif
          vSeasonPosition=(modelMatrix*depthWorld).xyz;
          #include <project_vertex>
        `,
        );
        shader.fragmentShader =
          `uniform float winter; varying vec3 vSeasonPosition;
          float seasonHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        ` + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <alphatest_fragment>",
          `
          #include <alphatest_fragment>
          if(seasonHash(floor(vSeasonPosition.xz*240.+vSeasonPosition.y*57.))<winter)discard;
        `,
        );
      };
      depth.customProgramCacheKey = () => "altja-foliage-depth-wind-season";
      depth.needsUpdate = true;
    }
    mat.onBeforeCompile = (shader) => {
      oldCompile.call(mat, shader);
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader =
        "varying vec3 vSeasonPosition; varying vec3 vSeasonNormal; varying float vSeasonSeed;\n" +
        shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vec4 seasonalWorld=vec4(transformed,1.);
        vSeasonSeed=.5;
        #ifdef USE_INSTANCING
          seasonalWorld=instanceMatrix*seasonalWorld;
          vSeasonSeed=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.9898,78.233,37.719)))*43758.5453);
        #endif
        vSeasonPosition=(modelMatrix*seasonalWorld).xyz;
        vSeasonNormal=inverseTransformDirection(transformedNormal,viewMatrix);
      `,
      );
      shader.fragmentShader =
        `uniform float spring; uniform float autumn; uniform float winter;
        varying vec3 vSeasonPosition; varying vec3 vSeasonNormal; varying float vSeasonSeed;
        float seasonHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float seasonNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(seasonHash(i),seasonHash(i+vec2(1.,0.)),f.x),mix(seasonHash(i+vec2(0.,1.)),seasonHash(i+1.),f.x),f.y);}
      ` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        ${deciduous || fern ? `if(seasonHash(floor(vSeasonPosition.xz*240.+vSeasonPosition.y*57.))<winter)discard;` : ""}
        float seasonalLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        ${
          deciduous || fern
            ? `
          diffuseColor.rgb=mix(diffuseColor.rgb,seasonalLuma*vec3(.83,1.28,.46),spring*.33);
          vec3 amber=mix(vec3(2.25,.88,.12),vec3(1.72,.37,.075),vSeasonSeed);
          diffuseColor.rgb=mix(diffuseColor.rgb,seasonalLuma*amber,(autumn+winter)*.97);
        `
            : ""
        }
        float upward=smoothstep(${spruce ? "-.15,.6" : ".12,.78"},normalize(vSeasonNormal).y);
        float snowPatch=seasonNoise(vSeasonPosition.xz*2.4)*.24+seasonNoise(vSeasonPosition.xz*11.)*.06;
        float coverage=smoothstep(.04,.34,winter*upward-snowPatch*(1.-winter*.65));
        ${deciduous || fern || !mat.map ? "coverage=0.;" : ""}
        vec3 snow=vec3(.51,.63,.75)*( .91+.09*seasonNoise(vSeasonPosition.xz*85.));
        diffuseColor.rgb=mix(diffuseColor.rgb,snow,coverage*.97);
        ${ground ? `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.047,.013),autumn*.46);` : ""}
      `,
      );
    };
    mat.customProgramCacheKey = () =>
      `altja-season-${deciduous}-${fern}-${spruce}-${ground}`;
    mat.needsUpdate = true;
  });

  const snowMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8e6ef,
    roughness: 0.97,
    transparent: true,
    opacity: 0,
  });
  const capGeo = new THREE.SphereGeometry(
    1,
    28,
    14,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.46,
  );
  const p = capGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const n = 1 + 0.045 * Math.sin(x * 9 + z * 6) * Math.cos(z * 8 - y * 4);
    p.setXYZ(i, x * n, y * n, z * n);
  }
  capGeo.computeVertexNormals();
  const capItems = world.rocks
    .filter((r) => r.sy > 0.28 && r.y + r.sy > 0.08)
    .map((r) => ({
      p: [r.x, r.y + 0.045, r.z],
      s: [r.sx * 1.025, r.sy * 1.04, r.sz * 1.025],
    }));
  const caps = instances(scene, capGeo, snowMaterial, capItems, {
    shadow: false,
  });

  // Leaf litter follows the same riverbank height function; never placed in midair.
  const random = rng(4012),
    R = (a, b) => a + (b - a) * random();
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0.55);
  leafShape.bezierCurveTo(0.42, 0.25, 0.36, -0.17, 0, -0.5);
  leafShape.bezierCurveTo(-0.36, -0.17, -0.42, 0.25, 0, 0.55);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 5);
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0xb47423,
    roughness: 0.93,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
  });
  const litter = [];
  for (let i = 0; i < 5500; i++) {
    const z = R(-75, 22),
      side = random() < 0.5 ? -1 : 1;
    const x = riverCenter(z) + side * (riverWidth(z) + R(0.25, 12));
    const s = R(0.065, 0.22);
    litter.push({
      p: [x, groundY(x, z) + 0.035, z],
      r: [-Math.PI / 2, R(-0.15, 0.15), R(0, 6.28)],
      s: [s, s, 1],
      c: new THREE.Color().setHSL(R(0.035, 0.13), R(0.5, 0.8), R(0.25, 0.55)),
    });
  }
  const litterMesh = instances(scene, leafGeo, leafMat, litter, {
    shadow: false,
  });
  const fallingMat = leafMat.clone();
  const falling = new THREE.InstancedMesh(leafGeo, fallingMat, 140);
  const seeds = Array.from({ length: 140 }, () => ({
    x: R(-13, 13),
    y: R(0, 18),
    z: R(-45, 15),
    speed: R(0.38, 0.86),
    phase: R(0, 6.28),
    size: R(0.07, 0.17),
  }));
  scene.add(falling);
  const dummy = new THREE.Object3D();
  const count = 1500,
    positions = new Float32Array(count * 3),
    sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions.set([R(-24, 24), R(0, 24), R(-65, 22)], i * 3);
    sizes[i] = R(0.4, 1);
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  snowGeo.setAttribute("flakeSize", new THREE.BufferAttribute(sizes, 1));
  const snowTime = { value: 0 };
  const flakes = new THREE.Points(
    snowGeo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time: snowTime, winter: uniforms.winter },
      vertexShader: `uniform float time;attribute float flakeSize;varying float a;void main(){vec3 p=position;p.y=mod(p.y-time*(.32+flakeSize*.65),24.);p.x+=sin(time*.35+p.z)*.7+time*.12;p.x=mod(p.x+24.,48.)-24.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(flakeSize*70./-mv.z,1.,6.);a=flakeSize*.65;}`,
      fragmentShader: `uniform float winter;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.9,.95,1.,(1.-smoothstep(.06,.5,r))*a*winter);}`,
    }),
  );
  flakes.frustumCulled = false;
  scene.add(flakes);
  const palette = [
    {
      fog: 0x9ba88e,
      sky: 0xb7c2a7,
      sun: 0xfff1cf,
      hemi: 0xe5efce,
      ground: 0x465034,
      exposure: 1.19,
      density: 0.012,
      beam: 0.85,
    },
    {
      fog: 0x7b8b73,
      sky: 0x879680,
      sun: 0xf1f0d5,
      hemi: 0xd6e8d1,
      ground: 0x3b4231,
      exposure: 1.13,
      density: 0.0115,
      beam: 0.7,
    },
    {
      fog: 0xa39176,
      sky: 0xb5a286,
      sun: 0xffc27b,
      hemi: 0xead2ad,
      ground: 0x4c3b2e,
      exposure: 1.24,
      density: 0.014,
      beam: 1.15,
    },
    {
      fog: 0xb0c5d6,
      sky: 0xc2d2e0,
      sun: 0xdbeaff,
      hemi: 0xe4f1ff,
      ground: 0x667582,
      exposure: 0.97,
      density: 0.015,
      beam: 0.34,
    },
  ];
  const mixed = (key, w) =>
    palette.reduce(
      (c, p, i) => c.add(new THREE.Color(p[key]).multiplyScalar(w[i])),
      new THREE.Color(0),
    );
  const scalar = (key, w) => palette.reduce((v, p, i) => v + p[key] * w[i], 0);
  function update(seconds, motionTime = seconds) {
    const w = seasonWeights(seconds);
    uniforms.spring.value = w[0];
    uniforms.autumn.value = w[2];
    uniforms.winter.value = w[3];
    scene.fog.color.copy(mixed("fog", w));
    scene.background.copy(mixed("sky", w));
    scene.fog.density = scalar("density", w);
    sun.color.copy(mixed("sun", w));
    hemi.color.copy(mixed("hemi", w));
    hemi.groundColor.copy(mixed("ground", w));
    hemi.intensity = 2.7 - w[3] * 0.4;
    sun.intensity = 2.8 + w[2] * 0.5 - w[3] * 0.6;
    fill.color.set(0xb5cbb2).lerp(new THREE.Color(0xadc9ef), w[3]);
    renderer.toneMappingExposure = scalar("exposure", w);
    air.strength.value = scalar("beam", w);
    bloom.strength = 0.32 - w[3] * 0.16;
    bloom.threshold = 0.62 + w[3] * 0.65;
    snowMaterial.opacity = w[3];
    caps.visible = w[3] > 0.001;
    leafMat.opacity = w[2] * 0.95;
    litterMesh.visible = w[2] > 0.001;
    fallingMat.opacity = w[2] * 0.95;
    falling.visible = w[2] > 0.001;
    for (let i = 0; falling.visible && i < seeds.length; i++) {
      const s = seeds[i],
        y = (((s.y - motionTime * s.speed) % 18) + 18) % 18;
      dummy.position.set(
        s.x + Math.sin(motionTime * 0.55 + s.phase) * 1.1,
        y,
        s.z + Math.cos(motionTime * 0.34 + s.phase) * 0.5,
      );
      dummy.rotation.set(
        motionTime * 0.9 + s.phase,
        motionTime * 0.45 + s.phase,
        Math.sin(motionTime + s.phase),
      );
      dummy.scale.setScalar(s.size * smooth(y / 0.6) * smooth((18 - y) / 0.6));
      dummy.updateMatrix();
      falling.setMatrixAt(i, dummy.matrix);
    }
    falling.instanceMatrix.needsUpdate = true;
    snowTime.value = motionTime;
    flakes.visible = w[3] > 0.001;
    water.material.uniforms.waterColor.value
      .set(0x182d25)
      .lerp(new THREE.Color(0x203746), w[3]);
    water.material.uniforms.sunColor.value.copy(mixed("sun", w));
    water.material.uniforms.distortionScale.value =
      0.48 - w[3] * 0.15 + w[0] * 0.08;
    return w;
  }
  return { update, uniforms };
}

export async function seasonalAudio(seconds = SEASON_DURATION) {
  const rate = 48000,
    ctx = new OfflineAudioContext(2, Math.round(seconds * rate), rate),
    random = rng(71293);
  const { source, gain } = createRiverSource(ctx, random);
  const riverFilter = ctx.createBiquadFilter();
  riverFilter.type = "lowpass";
  gain.connect(riverFilter).connect(ctx.destination);
  source.start();
  const wildlifeSound = createWildlifeAudio(ctx, ctx.destination);
  for (let t = 0; t <= seconds; t += 0.125) {
    const w = seasonWeights(t);
    const fade = smooth(t / 1.2) * smooth((seconds - t) / 1.3);
    wildlifeSound.set(t, w[3], t, { ramp: true, fade });
    gain.gain.linearRampToValueAtTime(
      (0.69 * w[0] + 0.55 * w[1] + 0.48 * w[2] + 0.3 * w[3]) * fade,
      t,
    );
    riverFilter.frequency.linearRampToValueAtTime(4200 - 2400 * w[3], t);
  }
  // Quiet filtered wind, increasingly exposed as the deciduous canopy thins.
  const noise = ctx.createBuffer(2, rate * 9, rate);
  for (let c = 0; c < 2; c++) {
    const p = noise.getChannelData(c);
    let b = 0;
    for (let i = 0; i < p.length; i++) {
      b = (b + 0.02 * (random() * 2 - 1)) / 1.02;
      p[i] = b * 3;
    }
    for (let i = 0; i < rate; i++)
      p[p.length - rate + i] =
        p[p.length - rate + i] * (1 - i / rate) + p[i] * (i / rate);
  }
  const wind = ctx.createBufferSource();
  wind.buffer = noise;
  wind.loop = true;
  wind.loopStart = 1;
  wind.loopEnd = 9;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 520;
  filter.Q.value = 0.65;
  const wg = ctx.createGain();
  wind.connect(filter).connect(wg).connect(ctx.destination);
  wind.start();
  for (let t = 0; t <= seconds; t += 0.125) {
    const w = seasonWeights(t);
    wg.gain.linearRampToValueAtTime(
      (0.08 + 0.14 * w[2] + 0.2 * w[3]) *
        (0.8 + 0.2 * Math.sin(t * 0.77)) *
        smooth(t) *
        smooth(seconds - t),
      t,
    );
  }
  // Synthesized bird-like chirps; illustrative sound design, not species recordings.
  for (let t = 1; t < 26; t += 0.9 + random() * 1.8) {
    const w = seasonWeights(t),
      level = 0.012 * w[0] + 0.007 * w[1] + 0.001 * w[2];
    for (let j = 0; j < 3; j++) {
      const start = t + j * 0.17,
        osc = ctx.createOscillator(),
        g = ctx.createGain(),
        pan = ctx.createStereoPanner();
      pan.pan.value = random() * 1.5 - 0.75;
      osc.frequency.setValueAtTime(2500 + random() * 700, start);
      osc.frequency.exponentialRampToValueAtTime(
        4200 + random() * 600,
        start + 0.055,
      );
      osc.frequency.exponentialRampToValueAtTime(2700, start + 0.12);
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(level, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.00001, start + 0.14);
      osc.connect(g).connect(pan).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.15);
    }
  }
  const buffer = await ctx.startRendering(),
    samples = buffer.length,
    bytes = new Uint8Array(44 + samples * 4),
    view = new DataView(bytes.buffer);
  const text = (at, s) => {
    for (let i = 0; i < s.length; i++) bytes[at + i] = s.charCodeAt(i);
  };
  text(0, "RIFF");
  view.setUint32(4, bytes.length - 8, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 4, true);
  for (let c = 0; c < 2; c++) {
    const p = buffer.getChannelData(c);
    for (let i = 0; i < samples; i++)
      view.setInt16(
        44 + i * 4 + c * 2,
        Math.round(Math.max(-1, Math.min(1, p[i])) * 32767),
        true,
      );
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i += 32768)
    binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(binary);
}
