import * as THREE from "three";
import { rng } from "./math.js";
export function atmosphere(scene) {
  const random = rng(93),
    time = { value: 0 },
    strength = { value: 0.65 };
  // Broad, feathered, translucent shafts; no solid cone silhouettes.
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { strength },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform float strength;void main(){float edge=pow(max(0.,sin(vUv.x*3.14159)),3.);float ends=sin(vUv.y*3.14159);gl_FragColor=vec4(.68,.75,.51,edge*ends*.078*strength);}`,
  });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(4 + i * 0.92, 9, -18 - i * 2.1);
    m.scale.set(0.8 + random() * 1.6, 22, 1);
    m.rotation.z = -0.37;
    m.rotation.y = 0.15;
    scene.add(m);
  }
  const count = 450,
    p = new Float32Array(count * 3),
    sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    p[i * 3] = (random() - 0.5) * 32;
    p[i * 3 + 1] = random() * 15;
    p[i * 3 + 2] = random() * 65 - 45;
    sizes[i] = random();
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(p, 3));
  pg.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  const pm = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time, strength },
    vertexShader: `uniform float time;attribute float aSize;varying float fade;void main(){vec3 p=position;p.x+=sin(time*.13+p.z)*.38;p.y+=sin(time*.17+p.x)*.25;p.z+=cos(time*.11+p.y)*.3;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((1.+aSize*2.)*100./-mv.z,1.,4.);fade=.2+aSize*.6;}`,
    fragmentShader: `varying float fade;uniform float strength;void main(){float a=(1.-smoothstep(.08,.5,length(gl_PointCoord-.5)));gl_FragColor=vec4(.81,.86,.60,a*fade*.17*strength);}`,
  });
  scene.add(new THREE.Points(pg, pm));
  return { time, strength };
}
