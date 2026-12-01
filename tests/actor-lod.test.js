import test from 'node:test';
import assert from 'node:assert/strict';
import {actorMesh} from '../src/render.js';
import {skinMesh,skinMatrices,bindSkeleton,deformVertex} from '../src/skinning.js';
import {poseActor} from '../src/rig.js';
import {selectActorLOD,packActorLOD} from '../src/actor-lod.js';
test('actor LOD depends on profile and hysteresis, not render pass',()=>{
 assert.equal(selectActorLOD(30,.75),'far');assert.equal(selectActorLOD(30,1),'near');assert.equal(selectActorLOD(40,1.25),'near');
 assert.equal(selectActorLOD(34,1,'near'),'near');assert.equal(selectActorLOD(36,1,'near'),'far');
 assert.equal(selectActorLOD(30,1,'far'),'far');assert.equal(selectActorLOD(28,1,'far'),'near');
});
test('far meshes reduce vertices, retain bone coverage and deform using the same rig',()=>{
 for(const kind of ['ines','tomas','deer','fox']){
  const near=skinMesh(kind,actorMesh(kind,true)),far=skinMesh(kind,actorMesh(kind,true,'far')),p=packActorLOD(near,far);
  assert.ok(far.a.length<near.a.length*.55,kind);
  assert.deepEqual(p.a.subarray(0,near.a.length),near.a);assert.deepEqual(p.a.subarray(near.a.length),far.a);
  assert.equal(p.levels.far.first,p.levels.near.n);assert.equal(p.levels.far.n,far.a.length/12);
  const tags=a=>new Set(Array.from({length:a.length/12},(_,i)=>a[i*12+9]));assert.deepEqual(tags(far.a),tags(near.a));
  const pose=skinMatrices(poseActor(kind,{gait:1,phase:2,gesture:1}),bindSkeleton(kind));
  for(let i=0;i<far.a.length;i+=12){const v=far.a.subarray(i,i+12);assert.ok(v.every(Number.isFinite));assert.ok(v[11]>=0&&v[11]<=1);if(i%204===0){const d=deformVertex(v,pose);assert.ok(d.pos.every(Number.isFinite));assert.ok(Math.abs(Math.hypot(...d.normal)-1)<1e-5);}}
 }
 assert.throws(()=>packActorLOD({stride:12,a:new Float32Array(36)},{stride:12,a:new Float32Array(36)}));
});
