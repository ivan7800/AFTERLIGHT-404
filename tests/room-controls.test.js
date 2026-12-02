import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms,footBlocked} from '../src/explore.js';
import {doorZ,switchPoint,nearbyControl,roomClosed,roomDark} from '../src/room-controls.js';
import {interiorLight} from '../src/interiors.js';
import {newState,step,interact,validateSave,recoveryNeeded} from '../src/sim.js';
import {encodeSave,decodeSave} from '../src/savefile.js';
import {collisionIndex} from '../src/world.js';
const obs=collisionIndex(rooms.map(r=>({x:r.x,z:r.z,r:Math.hypot(r.w,r.d)/2+.2,room:r.id})));
const at=(r,offset)=>Object.assign(newState(),{onFoot:true,x:r.x,z:doorZ(r)+offset,yaw:0,parked:{x:r.x+20,z:r.z,yaw:0}});
test('all eight doors can close, physically stop a walk, reopen and be crossed from both sides',()=>{
 for(const r of rooms){const s=at(r,-1);assert.equal(nearbyControl(s,rooms).kind,'door');assert.match(interact(s).text,/Cerrando/);assert.ok(roomClosed(s.roomControls,r.id));for(let i=0;i<12;i++)step(s,{},.05,obs);assert.ok(footBlocked(r.x,doorZ(r),obs,null,s.roomControls));for(let i=0;i<60;i++)step(s,{throttle:1},.05,obs);assert.ok(s.z<doorZ(r));assert.equal(recoveryNeeded(s,obs),false);assert.match(interact(s).text,/Abriendo/);for(let i=0;i<24;i++)step(s,{throttle:1},.05,obs);assert.ok(s.z>doorZ(r));s.z=doorZ(r)+1;assert.match(interact(s).text,/Cerrando/);assert.match(interact(s).text,/Abriendo/);}
});
test('closing rejects occupied threshold, and controls cannot be operated while riding or from far away',()=>{
 const r=rooms[0],s=at(r,0);assert.equal(interact(s).ok,false);assert.equal(roomClosed(s.roomControls,r.id),false);s.z=doorZ(r)-1;s.parked={x:r.x,z:doorZ(r),yaw:0};assert.equal(interact(s).ok,false);s.parked={x:r.x+20,z:r.z,yaw:0};s.life[0].x=r.x;s.life[0].z=doorZ(r);assert.equal(interact(s).ok,false);s.onFoot=false;assert.equal(nearbyControl(s,rooms),null);s.onFoot=true;s.x+=100;assert.equal(nearbyControl(s,rooms),null);
});
test('switch toggles actual light independently of door, both persist through backup',()=>{
 for(const r of rooms){let s=at(r,-1);assert.ok(interact(s).ok);Object.assign(s,switchPoint(r));s.z+=.55;assert.equal(footBlocked(s.x,s.z,obs,s.parked,s.roomControls),false);assert.equal(nearbyControl(s,rooms).kind,'light');assert.match(interact(s).text,/apagada/);assert.ok(roomDark(s.roomControls,r.id));assert.equal(interiorLight(rooms,[r.x,11.67,r.z],()=>10,true,s.roomControls),null);s=decodeSave(encodeSave(s));assert.ok(roomClosed(s.roomControls,r.id));assert.ok(roomDark(s.roomControls,r.id));assert.match(interact(s).text,/encendida/);assert.ok(interiorLight(rooms,[r.x,11.67,r.z],()=>10,true,s.roomControls));assert.ok(roomClosed(s.roomControls,r.id));}
});
test('legacy and malformed save flags are safe; overlapping closed door reopens on restore',()=>{
 const r=rooms[0],s=at(r,0);delete s.roomControls;assert.deepEqual(validateSave({version:1,state:s}).roomControls,{});s.roomControls={[r.id]:{closed:true,dark:true},fuel:{closed:'true',dark:1},unknown:{closed:true,dark:true}};const restored=validateSave({version:1,state:s});assert.deepEqual(restored.roomControls,{[r.id]:{closed:false,dark:true}});
});
