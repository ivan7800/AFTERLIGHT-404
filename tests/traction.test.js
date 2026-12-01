import test from 'node:test';
import assert from 'node:assert/strict';
import {tractionBudget,updateSuspension,suspensionDefaults} from '../src/traction.js';
import {newState,step,validateSave,recoverExpedition} from '../src/sim.js';
import {toggleMount} from '../src/explore.js';
test('wet and loose surfaces reduce longitudinal grip; cornering consumes grip reserve',()=>{
 const straight=tractionBudget(1,20,0,0,1),turn=tractionBudget(1,20,1,0,1),wet=tractionBudget(.813,20,1,0,1),loose=tractionBudget(.5,20,1,0,1);
 assert.ok(straight.braking>turn.braking&&turn.braking>wet.braking&&wet.braking>loose.braking);
 assert.ok(turn.slip<wet.slip&&wet.slip<loose.slip);
 assert.ok(tractionBudget(1,20,0,1,0).drive>tractionBudget(.5,20,1,1,0).drive);
});
test('grip budget remains finite and bounded across arcade inputs',()=>{
 for(const grip of [.4,.5,.72,1])for(const speed of [-3,0,5,25])for(const steer of [-1,0,1])for(const brake of [0,1]){
  const r=tractionBudget(grip,speed,steer,1-brake,brake);assert.ok(r.braking>0&&r.braking<=1&&r.drive>=.68&&r.drive<=1&&r.slip>=0&&r.slip<=.7);
 }
});
test('front and rear suspension independently respond to terrain and weight transfer',()=>{
 const s=newState();s.loadTransfer=1;for(let i=0;i<180;i++)updateSuspension(s,0,0,0,0,1/120);
 assert.ok(s.frontTravel<-.07&&s.rearTravel>.07&&s.pitch<0);
 s.loadTransfer=-.65;for(let i=0;i<180;i++)updateSuspension(s,0,0,0,0,1/120);
 assert.ok(s.frontTravel>.04&&s.rearTravel<-.04&&s.pitch>0);
 s.loadTransfer=0;s.x=25;s.z=41;for(let i=0;i<180;i++)updateSuspension(s,0,0,.12,1,1/120);
 assert.ok(Math.abs(s.frontTravel-s.rearTravel)>.001);assert.ok(Math.abs(s.heave)<=.18);
});
test('actual simulation preserves axle bounds and resets on mounting, loading and recovery',()=>{
 const s=newState();for(let i=0;i<400;i++){step(s,{throttle:i<250?1:0,brake:i>=250?1:0,reverse:false,turn:Math.sin(i/50)*.4},.025);for(const k of ['frontTravel','rearTravel','frontVelocity','rearVelocity'])assert.ok(Number.isFinite(s[k]));assert.ok(Math.abs(s.frontTravel)<=.18&&Math.abs(s.rearTravel)<=.18);}
 assert.equal(s.speed,0);assert.ok(toggleMount(s).ok);for(const k of Object.keys(suspensionDefaults()))assert.equal(s[k],0);assert.ok(toggleMount(s).ok);
 Object.assign(s,{frontTravel:.12,rearVelocity:1});const r=validateSave({version:1,state:s});assert.equal(r.frontTravel,0);assert.equal(r.rearVelocity,0);assert.ok(recoverExpedition(s).ok);assert.equal(s.frontTravel,0);assert.equal(s.rearVelocity,0);
});
