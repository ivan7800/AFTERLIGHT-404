import test from 'node:test';
import assert from 'node:assert/strict';
import {npcPerception,taskGesture,repeatDialogue} from '../src/perception.js';
import {newState,interact,validateSave} from '../src/sim.js';
import {updateLife,nearbyPerson,actors} from '../src/life.js';
import {poseActor} from '../src/rig.js';
import {rooms} from '../src/rooms.js';
const day={fog:0,rain:0,night:0},night={fog:.8,rain:.85,night:1};
const at=(s,a,d)=>Object.assign(s,{x:a.x,z:a.z+d,onFoot:true,parked:null});
test('visibility depends on facing, weather and occlusion; hearing is independent',()=>{
 const a={id:'ines',x:0,z:0,yaw:0},s={x:0,z:10,onFoot:true,walkSpeed:0};assert.ok(npcPerception(a,s,day,()=>false).seen);assert.ok(!npcPerception(a,s,night,()=>false).seen);s.z=-10;assert.ok(!npcPerception(a,s,day,()=>false).seen);s.z=3;assert.ok(npcPerception(a,s,day,()=>false).talk);assert.ok(!npcPerception(a,s,day,()=>true).talk);s.onFoot=false;s.rpm=4000;s.speed=12;const p=npcPerception(a,s,day,()=>true);assert.ok(p.heard&&!p.seen&&!p.talk);
});
test('actual nearby motorcycle alerts without granting dialogue, then NPC resumes routine',()=>{
 const s=newState(),a=s.life.find(a=>a.id==='ines');s.life=[a];s.x=a.x;s.z=a.z+5;s.speed=8;s.rpm=3500;const target=a.target;updateLife(s,.05);assert.equal(a.mode,'alert');assert.equal(nearbyPerson(s),null);s.x+=100;for(let i=0;i<35;i++)updateLife(s,.05);assert.equal(a.mode,'patrol');assert.equal(a.target,target);
});
test('physical obstruction blocks conversation; first clear encounter remains original',()=>{
 const s=newState(),a=s.life.find(a=>a.id==='ines');s.life=[a];at(s,a,2.7);const obs=[{x:a.x,z:a.z+1.35,r:.45}];assert.equal(nearbyPerson(s,obs),null);interact(s,obs);assert.deepEqual(s.met,[]);assert.ok(nearbyPerson(s));assert.equal(interact(s).text,actors.find(a=>a.id==='ines').text);assert.deepEqual(s.met,['ines']);
});
test('repeat conversations respond to rain, night, relay and ending without changing evidence',()=>{
 const s=newState(),a=s.life.find(a=>a.id==='tomas');at(s,a,2);assert.ok(interact(s).ok);s.elapsed=120;assert.match(interact(s).text,/tormenta/);const normal=repeatDialogue(a.id,s,day);assert.notEqual(normal,repeatDialogue(a.id,s,night));s.relayAligned=true;assert.match(repeatDialogue(a.id,s,day),/voz humana/);s.campaign.ending='broadcast';assert.match(repeatDialogue(a.id,s,day),/nombres/);s.campaign.ending=null;s.relayAligned=false;assert.deepEqual(validateSave({version:1,state:s}).met,['tomas']);
});
test('stationary task gestures affect articulated arms and never replace locomotion',()=>{
 const a={mode:'watch',moving:false,gait:0,phase:0,gesture:0};assert.equal(taskGesture(a),.55);const rest=poseActor('tomas',a),watch=poseActor('tomas',{...a,task:.55});assert.notDeepEqual(watch[7],rest[7]);assert.ok(watch.every(m=>m.every(Number.isFinite)));assert.equal(taskGesture({...a,moving:true}),0);
});
test('an actual room door occludes a nearby conversation until opened',()=>{
 const s=newState(),a=s.life.find(a=>a.id==='ines'),r=rooms[0];s.life=[a];a.x=r.x;a.z=r.z-r.d/2+1;at(s,a,-2);s.roomControls[r.id]={closed:true,dark:false};assert.equal(nearbyPerson(s),null);s.roomControls={};assert.ok(nearbyPerson(s));
});
