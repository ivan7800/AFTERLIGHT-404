import test from 'node:test';
import assert from 'node:assert/strict';
import {actorMesh} from '../src/render.js';
import {skinMesh,skinMatrices,bindSkeleton,deformVertex} from '../src/skinning.js';
import {poseActor} from '../src/rig.js';
const vertices=m=>Array.from({length:m.a.length/10},(_,i)=>m.a.slice(i*10,i*10+10));
const color=(v,hex)=>[0,2,4].every((n,i)=>Math.abs(v[6+i]-parseInt(hex.slice(n,n+2),16)/255)<1e-6);
test('original actor accessories preserve joint tags and distinctive silhouettes',()=>{
 for(const [kind,hex] of [['ines','607c76'],['tomas','4d5550'],['deer','b9a17c'],['fox','e7c39a']]){
  const m=actorMesh(kind,true),v=vertices(m),detail=v.filter(p=>color(p,hex));
  assert.ok(detail.length>20,kind);assert.ok(detail.every(p=>p[9]===59));
  assert.ok(v.every(p=>p.every(Number.isFinite)&&p[9]>=50&&p[9]<=64));
  assert.ok(v.length<65000,kind+' geometry budget');
  const {a}=skinMesh(kind,m),pose=skinMatrices(poseActor(kind,{gait:1,phase:2,gesture:1}),bindSkeleton(kind));
  for(let i=0;i<a.length;i+=12*41){const d=deformVertex(a.subarray(i,i+12),pose);assert.ok(d.pos.every(Number.isFinite));assert.ok(Math.abs(Math.hypot(...d.normal)-1)<1e-5);}
 }
});
test('animal body coat has smooth colour variation without changing its bone',()=>{
 for(const kind of ['deer','fox']){const body=vertices(actorMesh(kind,true)).filter(p=>p[9]===50);assert.ok(new Set(body.map(p=>p.slice(6,9).map(n=>n.toFixed(3)).join(','))).size>25);}
});
