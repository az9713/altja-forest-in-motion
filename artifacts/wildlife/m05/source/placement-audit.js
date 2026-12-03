import * as THREE from 'three';
import {groundY,terrainY} from '/src/math.js';
const clamp=x=>Math.max(0,Math.min(1,x));
function segmentDistance(p,q,a,b){
 const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],r=[p[0]-a[0],p[1]-a[1],p[2]-a[2]];
 const dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2];
 const dd=dot(d,d),ee=dot(e,e),de=dot(d,e),dr=dot(d,r),er=dot(e,r),den=dd*ee-de*de;
 if(dd<1e-12){const t=ee?clamp(er/ee):0;return(r[0]-t*e[0])**2+(r[1]-t*e[1])**2+(r[2]-t*e[2])**2;}
 let s=dd<1e-12?0:ee<1e-12?clamp(-dr/dd):den?clamp((de*er-dr*ee)/den):0;
 let t=ee<1e-12?0:(de*s+er)/ee;
 if(t<0){t=0;s=clamp(-dr/dd)}else if(t>1){t=1;s=clamp((de-dr)/dd)}
 return (r[0]+s*d[0]-t*e[0])**2+(r[1]+s*d[1]-t*e[1])**2+(r[2]+s*d[2]-t*e[2])**2;
}
export function audit(api){
 const capsules=[],m=new THREE.Matrix4(),pos=new THREE.Vector3(),scale=new THREE.Vector3(),quat=new THREE.Quaternion();
 api.scene.updateMatrixWorld(true);
 api.scene.traverse(mesh=>{
  const g=mesh.geometry,params=g?.parameters;
  if(g?.type!=='CylinderGeometry'||mesh.material?.transparent)return;
  for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
   if(mesh.isInstancedMesh){mesh.getMatrixAt(i,m);m.premultiply(mesh.matrixWorld)}else m.copy(mesh.matrixWorld);
   m.decompose(pos,quat,scale);
   const a=new THREE.Vector3(0,-params.height/2,0).applyMatrix4(m),b=new THREE.Vector3(0,params.height/2,0).applyMatrix4(m);
   const radius=Math.max(params.radiusTop,params.radiusBottom)*Math.max(scale.x,scale.z)*1.1;
   if(Math.max(a.y,b.y)+radius<.6||Math.min(a.y,b.y)-radius>4.2||pos.z<-12||pos.z>16||Math.abs(pos.x)>15)continue;
   capsules.push({a:a.toArray(),b:b.toArray(),radius});
  }
 });
 const cameras=[0,.5,1].map(u=>{
  const c=new THREE.PerspectiveCamera(54,16/9,.12,180),v=u*u*(3-2*u);
  c.position.set(.4+.6*v,3.56-.1*v,14.4-1.8*v);c.lookAt(0,2.4,-13);c.updateMatrixWorld();return c;
 });
 const actors=api.wildlife.actors.map(actor=>{
  actor.idle.setEffectiveWeight(1);actor.browse.setEffectiveWeight(0);actor.mixer.setTime(0);actor.object.updateMatrixWorld(true);actor.mesh.skeleton.update();
  const inverse=actor.object.matrixWorld.clone().invert(),g=actor.mesh.geometry,groups={head:[],torso:[],feet:[]};
  for(const i of new Set(g.index.array)){
   const point=actor.mesh.getVertexPosition(i,new THREE.Vector3()).applyMatrix4(actor.mesh.matrixWorld).applyMatrix4(inverse);
   let best=0,bone=0;for(const get of ['getX','getY','getZ','getW'])if(g.attributes.skinWeight[get](i)>best){best=g.attributes.skinWeight[get](i);bone=g.attributes.skinIndex[get](i)}
   const name=actor.mesh.skeleton.bones[bone].name;
   const region=/head|jaw|ear|neck/.test(name)?'head':point.y<(actor.species==='deer'?.25:.12)?'feet':'torso';
   groups[region].push(point);
  }
  for(const key in groups)groups[key]=groups[key].filter((_,i)=>i%Math.max(1,Math.floor(groups[key].length/18))===0).slice(0,18);
  const score=(x,z)=>{
   const baseY=groundY(x,z)-.035,transform=new THREE.Matrix4().compose(new THREE.Vector3(x,baseY,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),actor.yaw),new THREE.Vector3(1,1,1));
   const world=Object.fromEntries(Object.entries(groups).map(([key,list])=>[key,list.map(p=>p.clone().applyMatrix4(transform))]));
   let clearance=Infinity;for(const p of [...world.head,...world.torso])for(const c of capsules)clearance=Math.min(clearance,Math.sqrt(segmentDistance(p.toArray(),p.toArray(),c.a,c.b))-c.radius);
   const perCamera=cameras.map(camera=>Object.fromEntries(Object.entries(world).map(([key,list])=>{
    const visible=list.filter(p=>{const projection=p.clone().project(camera);if(Math.abs(projection.x)>.97||Math.abs(projection.y)>.97||projection.z>1)return false;return !capsules.some(c=>segmentDistance(camera.position.toArray(),p.toArray(),c.a,c.b)<c.radius*c.radius)}).length;
    return[key,visible/list.length];
   })));
   const visibility=Object.fromEntries(['head','torso','feet'].map(k=>[k,Math.min(...perCamera.map(p=>p[k]))]));
   const heights=world.feet.map(p=>terrainY(p.x,p.z));
   const heightRange=Math.max(...heights)-Math.min(...heights);
   return{x:+x.toFixed(2),z:+z.toFixed(2),baseY,clearance,visibility,heightRange,score:3*visibility.head+2*visibility.torso+visibility.feet-Math.max(0,-clearance)*15-heightRange};
  };
  const candidates=[];
  for(let x=actor.species==='deer'?-9.2:7.8;x<=(actor.species==='deer'?-7.7:9.3)+.01;x+=.25)
   for(let z=actor.species==='deer'?-.5:-3;z<=(actor.species==='deer'?2.5:1.5)+.01;z+=.25)
    if(groundY(x,z)>.95)candidates.push(score(x,z));
  candidates.sort((a,b)=>b.score-a.score);
  return{name:actor.name,method:'Conservative cylinder capsules, 18 skinned points per region, 3 canonical cameras; ignores alpha foliage and rocks; not perceptual visibility certification',baseline:score(actor.x,actor.z),best:candidates.slice(0,12)};
 });
 return{capsules:capsules.length,actors};
}
