import * as THREE from "three";
import {terrainY} from "../src/math.js";
import {CONCEPTS} from "../src/wildlife-v2-motion.js";
// Diagnostic only: static alpha-tested occlusion masks, no final-material or
// interest certificate. Forest positions and the final camera are not changed.
export async function surveyStaging(api,species="deer"){
 const concept=api.wildlife.diagnostics().concept,old=structuredClone(CONCEPTS[concept]),actor=api.wildlife.actors.find(a=>a.species===species),hero=actor.object;
 const template=structuredClone(CONCEPTS[concept][species]||CONCEPTS[species==="deer"?"C01":"C02"][species]);
 const scene=api.scene,renderer=api.renderer,camera=api.camera;
 api.preview.frame(2,12,{width:1280,height:720});
 const background=scene.background,fog=scene.fog,shadows=renderer.shadowMap.enabled,oldTarget=renderer.getRenderTarget();
 const target=new THREE.WebGLRenderTarget(640,360),pixels=new Uint8Array(640*360*4),materials=[],visible=scene.children.map(o=>[o,o.visible]),heroMeshes=new Set();
 hero.traverse(o=>heroMeshes.add(o));
 scene.traverse(o=>{if(!o.material)return;const original=o.material;const convert=m=>new THREE.MeshBasicMaterial({color:heroMeshes.has(o)?0xffffff:0x000000,map:heroMeshes.has(o)?null:m.map,alphaMap:m.alphaMap,alphaTest:m.alphaTest||0,side:m.side,fog:false});o.material=Array.isArray(original)?original.map(convert):convert(original);materials.push([o,original,o.material]);});
 scene.background=new THREE.Color(0);scene.fog=null;renderer.shadowMap.enabled=false;
 const results=[];window.__STAGING_STATUS={species,sampled:0,state:"running"};
 const mask=()=>{renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.readRenderTargetPixels(target,0,0,640,360,pixels);return new Uint8Array(pixels);};
 try{
  const xs=species==="deer"?[-9.2,-8.8,-8.4,-8,-7.6,-7.2,-6.8]:[7.8,8.2,8.6,9,9.4,9.8,10.2];
  for(const x of xs)for(let z=-8;z<=4;z+=.6){
   const y=terrainY(x,z),gx=(terrainY(x+.4,z)-terrainY(x-.4,z))/.8,gz=(terrainY(x,z+.4)-terrainY(x,z-.4))/.8,gradient=Math.hypot(gx,gz),projected=new THREE.Vector3(x,y+.5,z).project(camera);
   if(y<.9||gradient>.22||Math.abs(projected.x)>.93||Math.abs(projected.y)>.95)continue;
   if(results.length>=96)break;
   CONCEPTS[concept][species]={...template,a:[x,z],b:[x,z]};for(const a of api.wildlife.actors)a.touchdowns?.clear();
   api.wildlife.update(2,12);scene.updateMatrixWorld(true);const full=mask();
   for(const [o]of visible)o.visible=o===hero;const only=mask();for(const [o,v]of visible)o.visible=v;
   let all=0,seen=0,minY=360,maxY=0;
   for(let i=0;i<640*360;i++)if(only[i*4]>180){all++;const row=Math.floor(i/640);minY=Math.min(minY,row);maxY=Math.max(maxY,row);if(full[i*4]>180)seen++;}
   let feet=0,feetSeen=0;const edge=minY+(maxY-minY)*.35;
   for(let i=0;i<640*360;i++)if(only[i*4]>180&&Math.floor(i/640)<=edge){feet++;if(full[i*4]>180)feetSeen++;}
   const fraction=all?seen/all:0,footFraction=feet?feetSeen/feet:0,score=fraction*.6+footFraction*.3+Math.min(1,all/500)*.1;
   results.push({x,z:+z.toFixed(4),height:y,gradient,pixels:all,visibleFraction:fraction,footVisibleFraction:footFraction,score});
   window.__STAGING_STATUS.sampled=results.length;
   if(results.length%6===0)await new Promise(r=>setTimeout(r,0));
  }
  results.sort((a,b)=>b.score-a.score);window.__STAGING_STATUS.state="complete";window.__STAGING_STATUS.results=results;return results;
 }finally{
  for(const [o,original,temporary]of materials){o.material=original;for(const m of [temporary].flat())m.dispose();}
  for(const [o,v]of visible)o.visible=v;scene.background=background;scene.fog=fog;renderer.shadowMap.enabled=shadows;renderer.setRenderTarget(oldTarget);target.dispose();CONCEPTS[concept]=old;for(const a of api.wildlife.actors)a.touchdowns?.clear();api.preview.frame(2,12,{width:1280,height:720});
 }
}
