import test from 'node:test';
import assert from 'node:assert/strict';
import {animalThreat,animalRoutine,escapeVector,wildlifeProfiles} from '../src/wildlife.js';
import {clearSegment} from '../src/navigation.js';
import {newState,validateSave} from '../src/sim.js';
import {actors,updateLife,climate} from '../src/life.js';
import {footBlocked} from '../src/explore.js';
import {poseActor} from '../src/rig.js';
const day={minutes:720,daylight:1,night:0,rain:0,fog:0},night={...day,minutes:120,daylight:0,night:1};
test('species have distinct hearing, vision, panic and speeds; weather reduces vision',()=>{
 const a={x:0,z:0,yaw:0},s={x:0,z:24,rpm:4000,speed:20,onFoot:false};assert.ok(animalThreat('deer',a,s,day,()=>true));assert.ok(!animalThreat('fox',a,s,day,()=>true));s.onFoot=true;s.walkSpeed=0;s.z=14;assert.ok(animalThreat('deer',a,s,day,()=>false));assert.ok(!animalThreat('deer',a,s,night,()=>false));assert.ok(!animalThreat('fox',a,s,day,()=>false));assert.ok(!animalThreat('deer',a,s,day,()=>true));assert.ok(wildlifeProfiles.deer.run>wildlifeProfiles.fox.run);assert.ok(wildlifeProfiles.deer.panic>wildlifeProfiles.fox.panic);
});
test('habitat routines alternate, fox rests at midday while deer rests at night',()=>{
 assert.equal(animalRoutine('deer',day,0,'deer').mode,'patrol');assert.equal(animalRoutine('fox',day,0,'fox').mode,'rest');assert.equal(animalRoutine('deer',night,0,'deer').mode,'rest');assert.equal(animalRoutine('fox',night,0,'fox').mode,'patrol');assert.deepEqual(animalRoutine('deer',day,66,'deer'),{mode:'forage',anchor:1,speed:1.25*.72});assert.equal(animalRoutine('deer',day,66,'deer-north').mode,'patrol');assert.equal(animalRoutine('deer',{...day,rain:.85},0,'deer').anchor,2);
});
test('escape corridor avoids blocked straight path, increases separation and rejects enclosure',()=>{
 const a={x:100,z:150},s={x:100,z:148},blocked=(x,z)=>Math.hypot(x-100,z-152)<.8;const v=escapeVector(a,s,blocked);assert.ok(v);assert.ok(Math.abs(v[0])>.4);assert.ok(clearSegment([a.x,a.z],[a.x+v[0],a.z+v[1]],blocked));assert.ok(Math.hypot(a.x+v[0]-s.x,a.z+v[1]-s.z)>2);assert.equal(escapeVector(a,s,()=>true),null);
});
test('real simulation flees around an obstacle and remembers threat after it leaves detection range',()=>{
 const s=newState(),a=s.life[0];s.life=[a];a.yaw=0;Object.assign(s,{x:a.x,z:a.z-2,onFoot:true,walkSpeed:4.5,parked:null});const obs=[{x:a.x,z:a.z+2.2,r:.8}],start=[a.x,a.z],threat=[s.x,s.z];for(let i=0;i<30;i++){updateLife(s,.05,obs);assert.equal(footBlocked(a.x,a.z,obs),false);}assert.equal(a.mode,'flee');assert.ok(Math.hypot(a.x-threat[0],a.z-threat[1])>2.5);assert.ok(Math.abs(a.x-start[0])>.3);s.x+=200;updateLife(s,.05,obs);assert.equal(a.mode,'flee');assert.equal(a.threatX,threat[0]);assert.equal(a.threatZ,threat[1]);for(let i=0;i<55;i++)updateLife(s,.05,obs);assert.equal(a.mode,'patrol');
});
test('feeding head pose appears at an authored point, fades when frightened, and save resets transient wildlife',()=>{
 const s=newState(),a=s.life[0],def=actors[0];s.life=[a];const p=def.points[1];Object.assign(a,{x:p[0],z:p[1],yaw:0});s.elapsed=4796;assert.ok(climate(s.elapsed).daylight>.45);for(let i=0;i<40;i++)updateLife(s,.05);assert.equal(a.mode,'forage');assert.ok(a.feeding>.99);assert.notDeepEqual(poseActor('deer',a)[9],poseActor('deer',{...a,feeding:0})[9]);s.x=a.x;s.z=a.z-2;updateLife(s,.05);assert.equal(a.mode,'flee');assert.ok(a.feeding<.99);const restored=validateSave({version:1,state:s});assert.equal(restored.life[0].feeding,0);assert.equal(restored.life[0].panic,0);
});
