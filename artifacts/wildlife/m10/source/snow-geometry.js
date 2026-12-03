import * as THREE from "three";

// Copy the real rock surfaces and transforms rather than fitting unrelated
// unrotated spheres. This is an authored cover layer, not snowpack dynamics.
export function createRockSnow(scene, rocks, winter) {
  const root = new THREE.Group();
  root.name = "Altja_conforming_snow";
  const material = new THREE.MeshStandardMaterial({
    color: 0xd8e6ef,
    roughness: 0.97,
    opacity: 0,
    alphaHash: true,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.snowWinter = winter;
    shader.vertexShader =
      `uniform float snowWinter;
      attribute vec3 snowOffset; attribute vec3 snowNormal;
      varying float vSnowRestHeight;\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <beginnormal_vertex>",
      `
      #include <beginnormal_vertex>
      objectNormal=normalize(mix(objectNormal,snowNormal,snowWinter));
    `,
    );
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
      #include <begin_vertex>
      vec4 snowRest=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        snowRest=instanceMatrix*snowRest;
      #endif
      vSnowRestHeight=(modelMatrix*snowRest).y;
      transformed+=snowWinter*snowOffset;
    `,
    );
    shader.fragmentShader =
      "varying float vSnowRestHeight;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <alphatest_fragment>",
      `
      #include <alphatest_fragment>
      if(vSnowRestHeight<.035)discard;
    `,
    );
  };
  material.customProgramCacheKey = () => "altja-rock-conforming-snow";
  for (const rock of rocks) {
    const geometry = rock.geometry.clone(),
      full = rock.geometry.clone();
    const p = geometry.attributes.position,
      n = geometry.attributes.normal;
    const offsets = new Float32Array(p.count * 3),
      q = full.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const dy = 0.045 * Math.max(0, n.getY(i)) ** 2;
      offsets[i * 3 + 1] = dy;
      q.setY(i, q.getY(i) + dy);
    }
    full.computeVertexNormals();
    geometry.setAttribute("snowOffset", new THREE.BufferAttribute(offsets, 3));
    geometry.setAttribute("snowNormal", full.attributes.normal.clone());
    const retained = [];
    for (let i = 0; i < geometry.index.count; i += 3) {
      const ids = [
        geometry.index.getX(i),
        geometry.index.getX(i + 1),
        geometry.index.getX(i + 2),
      ];
      if (ids.reduce((sum, j) => sum + p.getY(j), 0) / 3 > 0.04)
        retained.push(...ids);
    }
    geometry.setIndex(retained);
    const cover = new THREE.InstancedMesh(geometry, material, rock.count);
    cover.name = "Altja_rock_snow_family";
    cover.instanceMatrix.copy(rock.instanceMatrix);
    cover.frustumCulled = false;
    cover.receiveShadow = true;
    root.add(cover);
    full.dispose();
  }
  root.visible = false;
  scene.add(root);
  return { root, material };
}
