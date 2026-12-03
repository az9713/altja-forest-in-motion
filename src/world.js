import * as THREE from "three";
import { curvedSprayGeometry, foldFernGeometry } from "./foliage-geometry.js";
import {
  rng,
  riverCenter,
  riverWidth,
  groundY,
  instances,
  segment,
} from "./math.js";

export async function buildWorld(scene, renderer) {
  const random = rng(19223),
    R = (a, b) => a + (b - a) * random();
  const loader = new THREE.TextureLoader();
  const [bark, moss, fern, leaves, wood, spruce] = await Promise.all(
    ["bark", "moss", "fern", "leaves", "wood", "spruce"].map((n) =>
      loader.loadAsync(`${import.meta.env.BASE_URL}assets/${n}.webp`),
    ),
  );
  for (const t of [bark, moss, fern, leaves, wood, spruce]) {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  for (const t of [bark, moss]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  const barkTile = bark.clone();
  barkTile.repeat.set(1, 6);
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTile,
    bumpMap: barkTile,
    bumpScale: 0.085,
    roughness: 0.94,
    color: 0xb3b1a3,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: bark,
    bumpMap: bark,
    bumpScale: 0.12,
    roughness: 0.95,
    color: 0x686551,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    map: moss,
    bumpMap: moss,
    bumpScale: 0.12,
    roughness: 0.87,
    color: 0xc3c6a3,
  });
  // Uneven riverbed and banks are continuous geometry, including under the water.
  const terrainGeo = new THREE.PlaneGeometry(150, 160, 220, 240);
  terrainGeo.rotateX(-Math.PI / 2);
  const tp = terrainGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i),
      z = tp.getZ(i) - 40;
    tp.setXYZ(i, x, groundY(x, z), z);
  }
  terrainGeo.computeVertexNormals();
  const soil = moss.clone();
  soil.repeat.set(55, 55);
  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      map: soil,
      bumpMap: soil,
      bumpScale: 0.09,
      roughness: 1,
      color: 0x67684b,
    }),
  );
  terrain.receiveShadow = true;
  scene.add(terrain);
  // Tapered, subtly bent trunks. Repeated geometry is instanced for browser performance.
  const treeGeo = new THREE.CylinderGeometry(0.59, 1, 1, 15, 10);
  const vp = treeGeo.attributes.position;
  for (let i = 0; i < vp.count; i++) {
    let x = vp.getX(i),
      y = vp.getY(i),
      z = vp.getZ(i);
    const a = Math.atan2(z, x),
      w =
        1 +
        0.055 * Math.sin(a * 7 + y * 19) +
        0.025 * Math.cos(a * 13 - y * 22);
    vp.setXYZ(i, x * w + 0.08 * Math.sin(y * 3), y, z * w);
  }
  treeGeo.computeVertexNormals();
  const trunks = [],
    branches = [],
    roots = [],
    canopies = [],
    shrubs = [];
  for (let i = 0; i < 310; i++) {
    const z = R(-105, 22),
      side = random() < 0.5 ? -1 : 1,
      x = riverCenter(z) + side * (riverWidth(z) + R(1.2, 40));
    const y = groundY(x, z),
      h = R(13, 26),
      rad = R(0.23, 0.65) * (z > -15 ? 1.3 : 1);
    trunks.push({
      p: [x, y + h * 0.5, z],
      s: [rad, h, rad],
      r: [R(-0.075, 0.075), R(0, 6.28), R(-0.095, 0.095)],
      c: new THREE.Color().setHSL(0.1, R(0.04, 0.13), R(0.5, 0.76)),
    });
    for (let j = 0; j < 4; j++) {
      const a = j * 1.57 + R(0, 0.7),
        l = R(1, 2.5);
      segment(
        [x, y + 0.65, z],
        [x + Math.cos(a) * l, y - 0.02, z + Math.sin(a) * l],
        rad * 0.4,
        rad * 0.4,
        roots,
      );
    }
    for (let j = 0; j < 10; j++) {
      const a = R(0, 6.28),
        yy = y + h * R(0.27, 0.94),
        len = R(1.5, 4.5),
        end = [x + Math.cos(a) * len, yy + R(0.3, 2), z + Math.sin(a) * len];
      segment([x, yy, z], end, rad * 0.2, rad * 0.2, branches);
      for (let k = 0; k < 5; k++) {
        const s = R(2, 4.5);
        canopies.push({
          p: [
            end[0] + R(-2.2, 2.2),
            end[1] + R(-1.2, 1.8),
            end[2] + R(-2.2, 2.2),
          ],
          r: [R(-1.3, 1.3), R(0, 6.28), R(-1, 1)],
          s: [s, s * R(0.7, 1.1), 1],
          c: new THREE.Color().setHSL(
            R(0.21, 0.29),
            R(0.15, 0.35),
            R(0.45, 0.85),
          ),
        });
      }
    }
  }
  // Deliberate trunks frame the opening without occupying the stream.
  for (const [x, z, h, r] of [
    [-7, -1, 25, 0.88],
    [-9.4, -7, 23, 0.64],
    [-7.8, -14, 25, 0.7],
    [8, -8, 25, 0.61],
    [11, 1, 24, 0.77],
  ])
    trunks.push({ p: [x, groundY(x, z) + h / 2, z], s: [r, h, r] });
  instances(scene, treeGeo, barkMat, trunks);
  const branchGeo = new THREE.CylinderGeometry(0.18, 1, 1, 7, 3);
  instances(scene, branchGeo, barkMat, branches);
  instances(scene, new THREE.CylinderGeometry(0.4, 1, 1, 8, 3), barkMat, roots);
  // Soft wind affects leaf tips in the vertex shader, with a unique world-space phase per instance.
  const windUniform = { value: 0 };
  function foliageMaterial(tex, color) {
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.85,
      color,
      shadowSide: THREE.FrontSide,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.windTime = windUniform;
      shader.vertexShader = "uniform float windTime;\n" + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
   vec4 wp=instanceMatrix*vec4(position,1.0);
   float phase=windTime*.65+wp.x*.51+wp.z*.32;
   transformed.x += sin(phase)*.025*max(uv.y,0.0);
   transformed.z += cos(phase*.81)*.035*max(uv.y,0.0);`,
      );
    };
    return mat;
  }
  // Low hanging boughs frame the view and break up the open sky.
  for (let i = 0; i < 240; i++) {
    const side = random() < 0.5 ? -1 : 1,
      x = side * R(3.5, 13),
      z = R(-28, 8),
      y = R(7, 13),
      s = R(1.2, 2.8);
    canopies.push({
      p: [x, y, z],
      r: [R(-1.1, 1.1), R(0, 6.28), R(-0.6, 0.6)],
      s: [s, s, 1],
    });
  }
  for (let i = 0; i < 210; i++) {
    const s = R(2.4, 4.2);
    canopies.push({
      p: [R(-4, 4), R(10, 18), R(-65, -26)],
      r: [R(-1.3, 1.3), R(0, 6.28), R(-0.8, 0.8)],
      s: [s, s, 1],
    });
  }
  const leafMat = foliageMaterial(leaves, 0xc0c9a8);
  const leafGeometry = curvedSprayGeometry();
  const spruceSprays = canopies.filter((c, i) => c.p[0] > 0 && i % 2 === 0);
  for (let i = 0; i < 110; i++) {
    const x = R(5, 14),
      z = R(-22, 11),
      y = R(5, 13),
      s = R(1.5, 3.6);
    spruceSprays.push({
      p: [x, y, z],
      r: [R(-0.6, 0.6), R(0, 6.28), R(-0.5, 0.5)],
      s: [s, s, 1],
    });
  }
  instances(
    scene,
    leafGeometry,
    leafMat,
    canopies.filter((c, i) => c.p[0] <= 0 || i % 2 !== 0),
    { shadow: false },
  );
  instances(
    scene,
    curvedSprayGeometry(true),
    foliageMaterial(spruce, 0xb9c2a4),
    spruceSprays,
    { shadow: false },
  );
  // Only a nearby subset casts alpha-tested canopy shadows: full-forest alpha overdraw is expensive.
  const shadowLeaves = leafMat.clone();
  shadowLeaves.colorWrite = false;
  shadowLeaves.depthWrite = false;
  const nearbyCasters = canopies
    .filter(
      (c) =>
        Math.abs(c.p[0]) < 15 && c.p[2] > -15 && c.p[2] < 10 && c.p[1] < 16,
    )
    .filter((_, i) => i % 3 === 0)
    .slice(0, 64);
  const casters = instances(scene, leafGeometry, shadowLeaves, nearbyCasters);
  casters.receiveShadow = false;
  casters.customDepthMaterial = new THREE.MeshDepthMaterial({
    map: leaves,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    depthPacking: THREE.RGBADepthPacking,
  });
  // The shadow vertices use the same wind function and shared clock.
  casters.customDepthMaterial.onBeforeCompile = leafMat.onBeforeCompile;
  casters.customDepthMaterial.customProgramCacheKey = () =>
    "altja-foliage-depth-wind";
  // Shrub clusters sit low on both banks and form a dense, layered understory.
  for (let i = 0; i < 830; i++) {
    const z = R(-85, 21),
      side = random() < 0.5 ? -1 : 1,
      x = riverCenter(z) + side * (riverWidth(z) + R(0.9, 15)),
      y = groundY(x, z),
      s = R(0.7, 2);
    for (let j = 0; j < 3; j++)
      shrubs.push({
        p: [x + R(-0.6, 0.6), y + s * 0.6 + R(0, 0.5), z + R(-0.5, 0.5)],
        r: [R(-0.6, 0.6), R(0, 6.28), R(-0.25, 0.25)],
        s: [s, s, 1],
        c: new THREE.Color().setHSL(0.26, R(0.15, 0.3), R(0.6, 0.95)),
      });
  }
  instances(scene, leafGeometry, leafMat, shrubs, {
    shadow: false,
  });
  // Each fern is a rosette of bent, textured fronds rather than a single billboard.
  const fernGeo = new THREE.PlaneGeometry(1, 1, 2, 12);
  const fp = fernGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const t = fp.getY(i) + 0.5;
    fp.setXYZ(
      i,
      fp.getX(i) * 0.65,
      Math.sin(t * 1.9) * 0.84,
      Math.pow(t, 1.6) * 0.84,
    );
  }
  foldFernGeometry(fernGeo);
  const fronds = [];
  for (let i = 0; i < 1120; i++) {
    const z = R(-88, 23),
      side = random() < 0.5 ? -1 : 1,
      x = riverCenter(z) + side * (riverWidth(z) + R(0.1, 13)),
      y = groundY(x, z) - 0.03;
    const base = R(0.75, 1.65) * (z < -35 ? 0.9 : 1.2),
      count = 7 + Math.floor(R(0, 4));
    for (let j = 0; j < count; j++) {
      const s = base * R(0.72, 1.2);
      fronds.push({
        p: [x, y, z],
        r: [R(-0.1, 0.16), (j / count) * 6.28 + R(-0.2, 0.2), R(-0.1, 0.1)],
        s: [s, s, s],
        c: new THREE.Color().setHSL(R(0.22, 0.28), R(0.22, 0.45), R(0.6, 0.9)),
      });
    }
  }
  instances(scene, fernGeo, foliageMaterial(fern, 0xc0cc9f), fronds, {
    shadow: false,
  });
  // Sculpted granite: smoothly shaded but never spherical or uniformly scaled.
  const rockAnchors = [
    [-1.2, 7.2, 1.8, 0.88, 1.45],
    [3.9, 1.1, 2.2, 1.15, 1.6],
    [-3.6, 2.5, 1.1, 0.62, 1.1],
    [-2.2, -6, 1.05, 0.65, 1.1],
    [2.7, -10, 1, 0.63, 1.1],
    [-0.8, -17, 0.85, 0.55, 0.8],
    [4.3, 9, 0.9, 0.28, 1.1],
    [-4.6, 9.9, 0.95, 0.45, 0.95],
    [0.4, 2.6, 0.85, 0.36, 0.75],
  ];
  for (let i = 0; i < 150; i++) {
    const z = R(-92, 22),
      x = riverCenter(z) + R(-8.5, 8.5),
      s = R(0.18, 1.2);
    rockAnchors.push([x, z, s, R(0.45, 0.85) * s, s * R(0.75, 1.4)]);
  }
  const rocks = [],
    rockMeshes = [];
  for (let k = 0; k < 5; k++) {
    const geo = new THREE.SphereGeometry(1, 36, 26);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const n =
        1 +
        0.1 * Math.sin(x * 5 + z * 3 + k * 5) * Math.cos(y * 4 - z * 2) +
        0.045 * Math.sin(x * 13 + y * 7 + z * 9);
      p.setXYZ(i, x * n, y * n, z * n);
    }
    geo.computeVertexNormals();
    const items = rockAnchors
      .filter((_, i) => i % 5 === k)
      .map(([x, z, sx, sy, sz]) => {
        const y = Math.max(-0.28, groundY(x, z) - 0.1);
        rocks.push({ x, z, sx, sy, sz, y });
        return {
          p: [x, y, z],
          s: [sx, sy, sz],
          r: [R(-0.12, 0.12), R(0, 6.28), R(-0.12, 0.12)],
          c: new THREE.Color().setHSL(0.16, 0.07, R(0.7, 1)),
        };
      });
    rockMeshes.push(instances(scene, geo, mossMat, items));
  }
  // Fallen timber and tangled branches echo the defining diagonal in the reference.
  const logs = [];
  segment([-10, 8.5, -4], [0.4, -0.08, 2.5], 0.61, 0.61, logs);
  segment([-7.5, 4.8, -4], [-5, 0.15, 5], 0.17, 0.17, logs);
  segment([-6, 2.1, -27], [6, 0.7, -28], 0.24, 0.24, logs);
  segment([5, 0.5, -2], [8.5, 1.4, -9], 0.23, 0.23, logs);
  for (let i = 0; i < 70; i++) {
    const z = R(-75, 18),
      side = random() < 0.5 ? -1 : 1,
      x = riverCenter(z) + side * R(5.4, 8.8),
      y = Math.max(0.1, groundY(x, z));
    segment(
      [x, y, z],
      [x + R(-2, 2), y + R(0.1, 0.5), z + R(-3, 3)],
      R(0.025, 0.08),
      R(0.025, 0.08),
      logs,
    );
  }
  instances(
    scene,
    new THREE.CylinderGeometry(0.75, 1, 1, 18, 9),
    woodMat,
    logs,
  );
  // A shattered half trunk exposes fibrous pale wood, with long irregular shards at its broken end.
  const paleMat = new THREE.MeshStandardMaterial({
    map: wood,
    bumpMap: wood,
    bumpScale: 0.035,
    roughness: 0.85,
    color: 0xbdb8a0,
    side: THREE.DoubleSide,
  });
  const splitGroup = new THREE.Group();
  splitGroup.position.set(3.1, 0.2, 3.5);
  splitGroup.rotation.y = -0.85;
  splitGroup.rotation.x = 0.13;
  scene.add(splitGroup);
  const splitBark = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.36,
      0.47,
      6.2,
      18,
      6,
      true,
      -Math.PI / 2,
      Math.PI,
    ),
    woodMat,
  );
  splitBark.rotation.x = Math.PI / 2;
  splitBark.castShadow = true;
  splitGroup.add(splitBark);
  const exposedGeo = new THREE.PlaneGeometry(0.75, 6.2, 12, 36);
  const ep = exposedGeo.attributes.position;
  for (let i = 0; i < ep.count; i++) {
    const x = ep.getX(i),
      y = ep.getY(i);
    ep.setXYZ(
      i,
      x * (0.85 + 0.23 * Math.sin(y * 0.8) + 0.07 * Math.sin(y * 4)),
      y + Math.sin(x * 39) * 0.1,
      Math.abs(x) * -0.4 +
        0.06 * Math.sin(y * 0.9) +
        0.018 * Math.sin(x * 77 + y * 0.5),
    );
  }
  exposedGeo.computeVertexNormals();
  const exposed = new THREE.Mesh(exposedGeo, paleMat);
  exposed.rotation.x = -Math.PI / 2;
  exposed.position.y = 0.14;
  exposed.receiveShadow = true;
  exposed.castShadow = true;
  splitGroup.add(exposed);
  for (let i = 0; i < 24; i++) {
    const len = R(0.3, 1.5),
      g = new THREE.ConeGeometry(R(0.018, 0.044), len, 4);
    const shard = new THREE.Mesh(g, paleMat);
    shard.position.set(R(-0.33, 0.33), R(0.09, 0.22), -3.1 - len * 0.3);
    shard.rotation.set(-Math.PI / 2 + R(-0.08, 0.08), 0, R(-0.07, 0.07));
    shard.castShadow = true;
    splitGroup.add(shard);
  }
  // Fine moss sprouts give close boulder silhouettes a soft organic edge.
  const sprouts = [],
    sproutGeo = new THREE.PlaneGeometry(0.022, 0.065);
  sproutGeo.translate(0, 0.03, 0);
  for (const rock of rocks.filter((r) => r.z > -12 && r.sx > 0.7)) {
    for (let i = 0; i < 830; i++) {
      const a = R(0, 6.28),
        rr = Math.sqrt(random()) * 0.88,
        x = Math.cos(a) * rr,
        z = Math.sin(a) * rr,
        y = Math.sqrt(1 - rr * rr);
      sprouts.push({
        p: [rock.x + x * rock.sx, rock.y + y * rock.sy, rock.z + z * rock.sz],
        r: [R(-0.4, 0.4), R(0, 6.28), R(-0.4, 0.4)],
        s: [R(0.7, 1.2), R(0.25, 0.7), 1],
        c: new THREE.Color().setHSL(R(0.2, 0.28), R(0.4, 0.65), R(0.16, 0.32)),
      });
    }
  }
  const mossSprouts = instances(
    scene,
    sproutGeo,
    new THREE.MeshStandardMaterial({
      color: 0xbfc580,
      side: THREE.DoubleSide,
      roughness: 1,
    }),
    sprouts,
    { shadow: false },
  );
  mossSprouts.userData.natureRole = "moss-strands";
  return {
    windUniform,
    rocks,
    rockMeshes,
    textures: [bark, moss, fern, leaves, wood, spruce],
    counts: {
      trees: trunks.length,
      fronds: fronds.length,
      canopySprays: canopies.length + 110,
      rocks: rocks.length,
    },
  };
}
