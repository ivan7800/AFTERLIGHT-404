import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms,resources,footBlocked} from '../src/explore.js';
import {relayPoint,nearbyControl,switchPoint} from '../src/room-controls.js';
import {newState,interact,validateSave,step} from '../src/sim.js';
import {encodeSave,decodeSave} from '../src/savefile.js';
import {secondary} from '../src/campaign.js';
import {collisionIndex} from '../src/world.js';
const r=rooms.find(r=>r.id==='relay'),chapel=rooms.find(r=>r.id==='chapel');
const position=(s,p)=>Object.assign(s,p,{onFoot:true,parked:{x:r.x-22,z:r.z-15,yaw:0}});
const quest=s=>secondary(s).find(q=>q.id==='alpine-relay');
test('alpine investigation uses actual collection, independent power, wrong channel, correct channel and persisted completion',()=>{
 let s=position(newState(),relayPoint(r));assert.equal(nearbyControl(s,rooms).kind,'relay');assert.equal(interact(s).ok,false);assert.equal(quest(s).count,0);
 for(const id of ['chapel-0','relay-0']){position(s,resources.find(p=>p.id===id));assert.ok(interact(s).ok);assert.ok(s.collected.includes(id));}
 assert.equal(quest(s).count,2);position(s,relayPoint(r));s.roomControls.relay={dark:true,closed:false};assert.equal(interact(s).ok,false);assert.equal(s.relayAligned,false);
 position(s,switchPoint(r));s.z+=.55;assert.match(interact(s).text,/encendida/);position(s,relayPoint(r));s.relayChannel=83;assert.match(interact(s).text,/Canal 19/);assert.equal(s.relayAligned,false);assert.match(interact(s).text,/Canal 47 estabilizado/);assert.equal(s.relayAligned,true);assert.equal(quest(s).count,3);assert.equal(s.stage,0);assert.equal(s.campaign.ending,null);
 s=decodeSave(encodeSave(s));assert.equal(s.relayAligned,true);assert.equal(s.relayChannel,47);assert.equal(quest(s).count,3);assert.match(interact(s).text,/Portadora estable/);
});
test('legacy and malformed relay data cannot invent progress; console is reachable only from inside on foot',()=>{
 let s=newState();delete s.relayAligned;delete s.relayChannel;assert.equal(validateSave({version:1,state:s}).relayChannel,19);s.relayAligned=true;s.relayChannel='47';let restored=validateSave({version:1,state:s});assert.equal(restored.relayAligned,false);assert.equal(restored.relayChannel,19);s.collected={};assert.equal(validateSave({version:1,state:s}).relayAligned,false);
 position(s,{x:r.x,z:r.z+r.d/2+.5});assert.notEqual(nearbyControl(s,rooms)?.kind,'relay');position(s,relayPoint(r));s.onFoot=false;assert.equal(nearbyControl(s,rooms),null);
 const obs=collisionIndex(rooms.map(room=>({x:room.x,z:room.z,r:Math.hypot(room.w,room.d)/2+.2,room:room.id})));
 for(const room of [chapel,r]){s=position(newState(),{x:room.x,z:room.z-room.d/2-2,yaw:0});for(let i=0;i<60;i++)step(s,{throttle:1},.05,obs);assert.ok(s.z>room.z);assert.equal(footBlocked(room.x,room.z,obs),false);}
});
