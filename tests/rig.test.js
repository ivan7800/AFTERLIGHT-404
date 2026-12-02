import test from 'node:test';import assert from 'node:assert/strict';
import {BONE_COUNT,profiles,legIK,footCycle,poseActor} from '../src/rig.js';
import {actorMesh} from '../src/render.js';import {updateLife} from '../src/life.js';import {newState} from '../src/sim.js';
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));const origin=m=>Array.from(m.slice(12,15));const end=(m,len)=>[m[12]-m[4]*len,m[13]-m[5]*len,m[14]-m[6]*len];
test('two-link IK maintains bone lengths even for unreachable and coincident goals',()=>{for(const foot of [[.1,.07,.15],[.1,-3,2],[.1,.9,0]]){const hip=[.1,.9,0],p=legIK(hip,foot,.46,.43);near(distance(hip,p.knee),.46);near(distance(p.knee,p.end),.43);near(distance(end(p.upper,.46),p.knee),0);near(distance(end(p.lower,.43),p.end),0);}});
test('stance and swing are continuous, with raised swing and stationary ground height during stance',()=>{const t=2*Math.PI;near(footCycle(0,.3,.1).z,footCycle(t-1e-7,.3,.1).z);near(footCycle(t*.6-1e-7,.3,.1).z,footCycle(t*.6+1e-7,.3,.1).z);assert.equal(footCycle(t*.2,.3,.1).y,0);assert.ok(footCycle(t*.8,.3,.1).y>.09);});
test('four rigs bind valid bones with continuous articulated leg connections across gait',()=>{for(const kind of ['ines','tomas','deer','fox']){const human=['ines','tomas'].includes(kind),p=profiles[human?'human':kind],mesh=actorMesh(kind),tags=new Set();for(let i=9;i<mesh.a.length;i+=10){const id=mesh.a[i]-50;assert.ok(Number.isInteger(id)&&id>=0&&id<BONE_COUNT);tags.add(id);}for(let n=0;n<40;n++){const pose=poseActor(kind,{phase:n*.2,gait:p.walk+n/40*(p.run-p.walk),mode:'patrol'});assert.equal(pose.length,BONE_COUNT);assert.ok(pose.every(m=>m.every(Number.isFinite)));for(let i=0;i<(human?2:4);i++){assert.ok(tags.has(1+i*2)&&tags.has(2+i*2)&&tags.has(11+i));near(distance(end(pose[1+i*2],p.upper),origin(pose[2+i*2])),0);near(distance(end(pose[2+i*2],p.lower),origin(pose[11+i])),0);}}}});
test('terrain offset influences stance foot and reduced movement removes idle breathing',()=>{const a={gait:0,phase:0,breath:1};const flat=poseActor('ines',a,true),slope=poseActor('ines',a,true,()=>.05);assert.ok(slope[11][13]>flat[11][13]+.04);assert.deepEqual(flat[0],poseActor('ines',{...a,breath:-1},true)[0]);});
test('fear persists beyond detection threshold, heading changes gradually and gesture decays',()=>{let s=newState(),a=s.life[0];s.x=a.x;s.z=a.z+2;const yaw=a.yaw;updateLife(s,.05);assert.equal(a.mode,'flee');assert.ok(Math.abs(a.yaw-yaw)<=.251);s.x=0;s.z=-100;updateLife(s,.05);assert.equal(a.mode,'flee');for(let i=0;i<60;i++)updateLife(s,.05);assert.equal(a.mode,'patrol');let n=s.life.find(a=>a.id==='ines');s.onFoot=true;s.x=n.x;s.z=n.z-2;for(let i=0;i<10;i++)updateLife(s,.05);assert.equal(n.mode,'talk');assert.ok(n.gesture>.8);s.x=0;s.z=-100;const old=n.gesture;updateLife(s,.05);assert.ok(n.gesture>0&&n.gesture<old);});

test('all five actor rigs stay finite across gait, task and accessibility profiles',()=>{
 for(const kind of ['ines','tomas','deer','fox','hare'])for(const reduced of [false,true])for(let i=0;i<80;i++){
  const pose=poseActor(kind,{gait:i/20,phase:i*.3,breath:Math.sin(i),gesture:.3,task:.4,feeding:.5},reduced);
  assert.equal(pose.length,BONE_COUNT);
  assert.ok(pose.every(m=>m.every(Number.isFinite)));
 }
});
test('idle head motion is bounded and suppressed by reduced motion',()=>{
 const a={gait:0,phase:0,breath:1,gesture:0};
 const b={...a,breath:-1};
 const head=poseActor('ines',a,false)[9],other=poseActor('ines',b,false)[9];
 assert.notDeepEqual(head,other);
 assert.ok(Math.abs(head[2])<.05&&Math.abs(head[6])<.03);
 assert.deepEqual(poseActor('ines',a,true)[9],poseActor('ines',b,true)[9]);
});
