import test from 'node:test';
import assert from 'node:assert/strict';
import {walkTarget,walkVelocity,pedestrianCamera} from '../src/pedestrian.js';
import {newState,step,validateSave,recoverExpedition} from '../src/sim.js';
import {toggleMount} from '../src/explore.js';
const foot=()=>{const s=newState();assert.ok(toggleMount(s).ok);s.yaw=0;return s;};
test('pedestrian inputs normalize diagonals, limit reverse and preserve forward sprint',()=>{
 assert.deepEqual(walkTarget({throttle:1}),[2.6,0]);assert.deepEqual(walkTarget({throttle:1,sprint:true}),[4.5,0]);assert.deepEqual(walkTarget({brake:1,sprint:true}),[-2,0]);assert.ok(Math.abs(Math.hypot(...walkTarget({throttle:1,strafe:1,sprint:true}))-2.6)<1e-9);assert.deepEqual(walkTarget({throttle:NaN,strafe:Infinity}),[0,0]);
 assert.ok(walkVelocity(0,2.6,.01)<2.6);assert.equal(walkVelocity(2.6,.1,.01),.1);assert.equal(walkVelocity(2.6,0,.01),0);
});
test('actual walk accelerates, strafes without turning, stops precisely and preserves fuel',()=>{
 const s=foot(),x=s.x,z=s.z,fuel=s.fuel;step(s,{strafe:1},.05);assert.ok(s.walkSpeed>0&&s.walkSpeed<2.6);for(let i=0;i<20;i++)step(s,{strafe:1},.05);assert.ok(s.x>x+2&&Math.abs(s.z-z)<1e-9);assert.equal(s.yaw,0);assert.equal(s.fuel,fuel);const stop=s.x;step(s,{},.05);assert.equal(s.x,stop);assert.equal(s.walkSpeed,0);
});
test('gait only advances with actual movement and reduced motion removes camera offset',()=>{
 const s=foot();for(let i=0;i<20;i++)step(s,{throttle:1},.05);assert.ok(s.walkBob>0);assert.notDeepEqual(pedestrianCamera(s),{side:0,vertical:0});assert.deepEqual(pedestrianCamera(s,true),{side:0,vertical:0});
 const phase=s.walkPhase;for(let i=0;i<30;i++)step(s,{},.05);assert.equal(s.walkPhase,phase);assert.ok(s.walkBob<.00001);
});
test('walking transient state resets on mount, restore and recovery',()=>{
 const s=foot();step(s,{throttle:1},.05);assert.ok(s.walkForward>0);const restored=validateSave({version:1,state:s});assert.equal(restored.walkForward,0);assert.equal(restored.walkBob,0);assert.ok(toggleMount(s).ok);assert.equal(s.walkForward,0);assert.ok(toggleMount(s).ok);assert.equal(s.walkPhase,0);assert.ok(recoverExpedition(s).ok);assert.equal(s.walkSide,0);
});
