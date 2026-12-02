import test from 'node:test';
import assert from 'node:assert/strict';
import {actors,updateLife} from '../src/life.js';
import {newState,validateSave} from '../src/sim.js';
import {animalThreat,animalRoutine,wildlifeProfiles} from '../src/wildlife.js';
import {actorMesh,createRenderer} from '../src/render.js';
import {profiles,poseActor} from '../src/rig.js';
import {bindSkeleton,skinMesh,skinMatrices,deformVertex} from '../src/skinning.js';
import {packActorLOD} from '../src/actor-lod.js';
import {roadDistance} from '../src/world.js';
import {clearSegment} from '../src/navigation.js';
import {footBlocked} from '../src/explore.js';
const ids=['hare-valley','hare-frontier','fox-quarry','deer-alpine'];
test('seven animals in three species, original IDs and save compatibility retained',()=>{
 const s=newState();assert.equal(new Set(actors.map(a=>a.id)).size,13);assert.deepEqual(actors.slice(0,5).map(a=>a.id),['deer','fox','deer-north','ines','tomas']);assert.equal(actors.filter(a=>a.kind==='deer').length,3);assert.equal(actors.filter(a=>a.kind==='fox').length,2);assert.equal(actors.filter(a=>a.kind==='hare').length,2);s.life=s.life.slice(0,5);s.met=['ines'];const restored=validateSave({version:1,state:s});assert.equal(restored.life.length,13);assert.deepEqual(restored.met,['ines']);
});
test('hare has its own perception, daily routine and articulated geometry with LOD',()=>{
 const a={x:0,z:0,yaw:0},s={x:0,z:23,rpm:4000,speed:20,onFoot:false},day={minutes:720,daylight:1,night:0,rain:0,fog:0};assert.ok(animalThreat('hare',a,s,day,()=>true));assert.ok(!animalThreat('fox',a,s,day,()=>true));assert.equal(animalRoutine('hare',day,0,'hare-valley').mode,'rest');assert.equal(wildlifeProfiles.hare.run,profiles.hare.run);
 const near=skinMesh('hare',actorMesh('hare',true)),far=skinMesh('hare',actorMesh('hare',true,'far')),packed=packActorLOD(near,far);assert.ok(packed.levels.near.n<32000);assert.ok(packed.levels.far.n<packed.levels.near.n*.6);const mats=skinMatrices(poseActor('hare',{gait:4.8,phase:2}),bindSkeleton('hare'));for(let i=0;i<near.a.length;i+=120){const v=deformVertex(near.a.subarray(i,i+12),mats);assert.ok([...v.pos,...v.normal].every(Number.isFinite));}assert.notDeepEqual(actorMesh('hare',true).a.slice(0,100),actorMesh('fox',true).a.slice(0,100));console.log('hare geometry',packed.levels);
});
test('new habitats are clear on the generated map, and all actors stay collision-free across four weather states',()=>{
 const gl=new Proxy({FRAMEBUFFER_COMPLETE:1,getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:(_p,n)=>n,createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createVertexArray:()=>({}),createTexture:()=>({}),createRenderbuffer:()=>({}),createFramebuffer:()=>({}),checkFramebufferStatus:()=>1},{get(t,k){return k in t?t[k]:typeof k==='string'&&k===k.toUpperCase()?0:()=>{};}});
 globalThis.window={devicePixelRatio:1};try{const r=createRenderer({clientWidth:960,clientHeight:540,getContext:()=>gl}),blocked=(x,z)=>footBlocked(x,z,r.collision);assert.equal(r.obstacles.filter(o=>o.z<2400).length,1340);assert.equal(r.obstacles.filter(o=>o.z>=2400).length,30);for(const id of ids){const def=actors.find(a=>a.id===id);assert.ok(def.points.every(p=>!blocked(...p)&&roadDistance(...p)>8));for(let i=1;i<def.points.length;i++)assert.ok(clearSegment(def.points[i-1],def.points[i],blocked));}
 const s=newState(),travel=Object.fromEntries(ids.map(id=>[id,0]));for(const elapsed of [0,120,1200,5800]){s.elapsed=elapsed;for(let i=0;i<1200;i++){const prev=s.life.map(a=>[a.x,a.z]);updateLife(s,.05,r.collision);for(const [j,a] of s.life.entries()){assert.equal(blocked(a.x,a.z),false,`collision ${a.id} at ${elapsed}`);if(ids.includes(a.id))travel[a.id]+=Math.hypot(a.x-prev[j][0],a.z-prev[j][1]);if(i===599&&elapsed===0){const def=actors.find(p=>p.id===a.id);assert.ok(Math.hypot(a.x-def.points[0][0],a.z-def.points[0][1])>1,`spawn ${a.id}`);}}}}assert.ok(Object.values(travel).every(d=>d>10));console.log('habitat travel',JSON.stringify(travel));
 const hare=s.life.find(a=>a.id==='hare-frontier');Object.assign(s,{onFoot:true,x:hare.x,z:hare.z-5,yaw:0,parked:null});s.life=[hare];r.draw(s,{quality:.75,motion:false,dayCycle:true,shadows:false});assert.ok(r.stats.actorVertices>0);
 }finally{delete globalThis.window;}
});
