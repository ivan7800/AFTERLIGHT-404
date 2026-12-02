import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,step,validateSave,recoverExpedition} from '../src/sim.js';
import {rooms,toggleMount} from '../src/explore.js';
import {playerActor,chaseDistance,mountDip} from '../src/player-view.js';
import {poseActor} from '../src/rig.js';
import {bindSkeleton,skinMesh,skinMatrices,deformVertex} from '../src/skinning.js';
import {actorMesh} from '../src/render.js';
const foot=()=>{const s=newState();assert.ok(toggleMount(s).ok);s.yaw=0;s.footCamera=true;return s;};
test('exterior pedestrian camera respects obstacles, door state and first-person default',()=>{
 const s=foot();s.parked=null;assert.equal(chaseDistance(s,[]),3.25);assert.equal(chaseDistance(s,[{x:s.x,z:s.z-1,r:.4}]),0);s.footCamera=false;assert.equal(chaseDistance(s,[]),0);
 const room=rooms[0];Object.assign(s,{footCamera:true,x:room.x,z:room.z-room.d/2+1,roomControls:{[room.id]:{closed:true}}});assert.equal(chaseDistance(s,[]),0);s.roomControls={};assert.equal(chaseDistance(s,[]),3.25);
});
test('protagonist pose reflects actual gait, reverse and sideways motion',()=>{
 const s=foot();assert.equal(playerActor(s).gait,0);for(let i=0;i<20;i++)step(s,{throttle:1},.05);const forward=playerActor(s);assert.ok(forward.gait>0);assert.equal(forward.phase,s.walkPhase);step(s,{brake:1},.05);assert.equal(playerActor(s).phase,-s.walkPhase);for(let i=0;i<10;i++)step(s,{strafe:1},.05);assert.ok(Math.abs(playerActor(s).yaw-Math.PI/2)<.01);step(s,{},.05);assert.equal(playerActor(s).gait,0);
});
test('helmeted player mesh is distinct and deforms with the existing human skeleton',()=>{
 const raw=actorMesh('player',true),npc=actorMesh('tomas',true);assert.notDeepEqual(raw.a.slice(0,100),npc.a.slice(0,100));const mesh=skinMesh('tomas',raw),s=foot();s.walkSpeed=2.6;s.walkPhase=1.5;const mats=skinMatrices(poseActor('tomas',playerActor(s)),bindSkeleton('tomas'));assert.ok(mesh.a.length/12<65000);for(let i=0;i<mesh.a.length;i+=120){const v=deformVertex(mesh.a.slice(i,i+12),mats);assert.ok([...v.pos,...v.normal].every(Number.isFinite));}
});
test('mount camera dip is bounded, optional and cleared by restore/recovery',()=>{
 const s=foot();assert.equal(mountDip(s),0);s.elapsed+=.21;assert.ok(mountDip(s)<-.06);assert.equal(mountDip(s,true),0);const restored=validateSave({version:1,state:s});assert.equal(mountDip(restored),0);assert.ok(!restored.footCamera);assert.ok(recoverExpedition(s).ok);assert.equal(mountDip(s),0);assert.ok(!s.footCamera);
});
