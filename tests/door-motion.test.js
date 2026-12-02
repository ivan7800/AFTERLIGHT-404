import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms,footBlocked} from '../src/explore.js';
import {doorZ,doorWidth,doorDuration,doorTravel,doorPanelX,roomClosed,advanceRoomDoors,operateControl,switchPoint} from '../src/room-controls.js';
import {newState,step,interact,validateSave} from '../src/sim.js';
const r=rooms[0];
const at=()=>Object.assign(newState(),{onFoot:true,x:r.x,z:doorZ(r)-1,parked:{x:r.x+20,z:r.z,yaw:0}});
test('door panel position and collider share the same continuous travel',()=>{
 const s=at();assert.ok(interact(s).ok);assert.equal(doorTravel(s.roomControls,r.id),0);assert.equal(doorPanelX(r,s.roomControls),r.x+doorWidth);
 advanceRoomDoors(s,rooms,doorDuration*.25);assert.equal(doorTravel(s.roomControls,r.id),.25);assert.equal(doorPanelX(r,s.roomControls),r.x+doorWidth*.75);
 assert.equal(footBlocked(r.x-.35,doorZ(r),[],null,s.roomControls),false);assert.equal(footBlocked(r.x+.5,doorZ(r),[],null,s.roomControls),true);
 advanceRoomDoors(s,rooms,doorDuration*.75);assert.equal(doorTravel(s.roomControls,r.id),1);assert.equal(footBlocked(r.x,doorZ(r),[],null,s.roomControls),true);assert.equal(s.roomControls[r.id].travel,undefined);
});
test('mid-motion reversal does not jump, and switch does not reset travel',()=>{
 const s=at();assert.ok(interact(s).ok);advanceRoomDoors(s,rooms,.2);const travel=doorTravel(s.roomControls,r.id);assert.ok(travel>0&&travel<1);assert.ok(interact(s).ok);assert.equal(doorTravel(s.roomControls,r.id),travel);assert.equal(roomClosed(s.roomControls,r.id),false);
 Object.assign(s,switchPoint(r));s.z+=.55;assert.ok(operateControl(s,rooms).ok);assert.equal(doorTravel(s.roomControls,r.id),travel);advanceRoomDoors(s,rooms,doorDuration);assert.equal(doorTravel(s.roomControls,r.id),0);assert.equal(s.roomControls[r.id].dark,true);
});
test('closing door reverses safely if player or NPC enters threshold during motion',()=>{
 for(const npc of [false,true]){const s=at();assert.ok(interact(s).ok);step(s,{},.05);const old=doorTravel(s.roomControls,r.id);const a=npc?s.life[0]:s;a.x=r.x-.5;a.z=doorZ(r);step(s,{},.025);assert.equal(roomClosed(s.roomControls,r.id),false);assert.ok(doorTravel(s.roomControls,r.id)<old);assert.equal(footBlocked(a.x,a.z,[],null,s.roomControls),false);}
});
test('save stores target not transient travel and clears occupied doorway',()=>{
 const s=at();interact(s);advanceRoomDoors(s,rooms,.2);const restored=validateSave({version:1,state:s});assert.equal(doorTravel(restored.roomControls,r.id),1);assert.equal(restored.roomControls[r.id].travel,undefined);s.z=doorZ(r);assert.equal(doorTravel(validateSave({version:1,state:s}).roomControls,r.id),0);
});
