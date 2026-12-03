import * as THREE from "three";
import { Water } from "three/addons/objects/Water.js";

export function buildWater(scene, rocks) {
  // Tileable multi-frequency normal field. All animation is time-based, independent of frame rate.
  const n = 512,
    data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x / n) * Math.PI * 2,
        v = (y / n) * Math.PI * 2;
      const dx =
        Math.sin(u * 8 + Math.cos(v * 4)) * 0.3 +
        Math.sin(u * 23 + v * 13) * 0.12 +
        Math.cos(u * 51 - v * 31) * 0.04;
      const dy =
        Math.cos(v * 6 + Math.sin(u * 5)) * 0.3 +
        Math.sin(v * 21 + u * 11) * 0.12 +
        Math.cos(v * 47 - u * 29) * 0.04;
      const i = (y * n + x) * 4;
      data[i] = 128 + dx * 110;
      data[i + 1] = 128 + dy * 110;
      data[i + 2] = 240;
      data[i + 3] = 255;
    }
  const normal = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.magFilter = THREE.LinearFilter;
  normal.minFilter = THREE.LinearMipmapLinearFilter;
  normal.generateMipmaps = true;
  normal.needsUpdate = true;
  const water = new Water(new THREE.PlaneGeometry(27, 145, 1, 1), {
    textureWidth: 1024,
    textureHeight: 1024,
    waterNormals: normal,
    sunDirection: new THREE.Vector3(-0.4, 0.8, -0.2).normalize(),
    sunColor: 0xe8eed1,
    waterColor: 0x182d25,
    distortionScale: 0.48,
    fog: true,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.015, -40);
  water.material.uniforms.size.value = 8;
  const stones = rocks
    .filter((r) => r.y < 0.1 && r.sy > 0.23)
    .sort((a, b) => b.sx - a.sx)
    .slice(0, 32);
  water.material.uniforms.stones = {
    value: stones.map(
      (r) => new THREE.Vector4(r.x, r.z, r.sx * 0.92, r.sz * 0.92),
    ),
  };
  water.material.fragmentShader = water.material.fragmentShader.replace(
    "uniform float alpha;",
    `uniform float alpha;
 uniform vec4 stones[${stones.length}];
 float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float nv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);}
 float fb(vec2 p){return nv(p)*.55+nv(p*2.03)*.27+nv(p*4.01)*.13+nv(p*8.13)*.05;}
 `,
  );
  water.material.fragmentShader = water.material.fragmentShader.replace(
    "sunColor * diffuseLight * 0.3",
    "sunColor * diffuseLight * 0.025",
  );
  water.material.fragmentShader = water.material.fragmentShader.replace(
    "vec3 outgoingLight = albedo;",
    `
 vec2 p=worldPosition.xz;
 // Obstacle-local turbulence, not a fluid solver. +z is downstream.
 float foam=0.;
 float diversion=0.;
 for(int i=0;i<${stones.length};i++){
   vec4 s=stones[i];vec2 d=(p-s.xy)/s.zw;
   float dist=length(d);
   float upstream=1.-smoothstep(-.7,.4,d.y);
   float rim=exp(-pow((dist-1.04)*7.,2.))*(.16+.38*upstream);
   float downstream=smoothstep(.25,1.2,d.y)*(1.-smoothstep(1.4,4.8,d.y));
   float spread=.42+.19*max(d.y,0.);
   float sway=sin(d.y*3.8-time*2.2+float(i)*1.7)*.17*downstream;
   float wake=exp(-pow((d.x+sway)/spread,2.))*downstream;
   foam=max(foam,rim+wake*.75);
   diversion+=d.x*exp(-dot(d,d)*.55)*.6;
 }
 // Short, broken patches replace the previous 15:1 and 20:1 stripes.
 vec2 flow=vec2(p.x*3.2+diversion,p.y*2.1-time*2.6);
 vec2 warp=vec2(nv(flow*.65),nv(flow*.65+17.3))-.5;
 float patches=fb(flow+warp*1.5);
 float breakup=smoothstep(.30,.72,patches);
 float pixelFootprint=max(length(fwidth(flow)),.001);
 float microFade=1.-smoothstep(.12,.48,pixelFootprint);
 float bubbles=mix(.5,nv(flow*4.7+warp),microFade);
 float whitewater=clamp(foam*(.25+.85*breakup)*(.72+.28*bubbles),0.,.88);
 vec3 outgoingLight=mix(albedo*vec3(.68,.83,.75)+vec3(.009,.015,.009),vec3(.57,.65,.61),whitewater);
 // Retain restrained bloom on concentrated foam, without flooding reflections.
 outgoingLight+=vec3(.17,.20,.18)*pow(whitewater,3.);
 `,
  );
  scene.add(water);
  return water;
}
