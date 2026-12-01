import test from 'node:test';
import assert from 'node:assert/strict';
import {drivetrainDefaults,updateDrivetrain,transferWeight} from '../src/drivetrain.js';
import {newState,step,validateSave,recoverExpedition} from '../src/sim.js';
import {toggleMount} from '../src/explore.js';
const dt=1/120;
test('automatic gears have hysteresis and a bounded torque interruption',()=>{
 const s={...drivetrainDefaults(),fuel:100,throttle:1,speed:17/3.6};
 const before=updateDrivetrain(s,dt);assert.equal(s.gear,1);s.speed=19/3.6;
 const shift=updateDrivetrain(s,dt);assert.equal(s.gear,2);assert.ok(shift.torque<1&&shift.torque>=.72);assert.ok(shift.rpm<before.rpm);
 s.speed=16/3.6;for(let i=0;i<60;i++)updateDrivetrain(s,dt);assert.equal(s.gear,2);assert.equal(s.shiftTime,0);
 s.speed=13/3.6;updateDrivetrain(s,dt);assert.equal(s.gear,1);
 s.speed=0;updateDrivetrain(s,dt);assert.equal(s.shiftTime,0);
});
test('all gears are reachable and reverse and empty fuel stay bounded',()=>{
 const s={...drivetrainDefaults(),fuel:100,throttle:1,speed:0};
 for(const [kmh,gear] of [[20,2],[36,3],[54,4],[73,5]]){s.speed=kmh/3.6;for(let i=0;i<40;i++){const r=updateDrivetrain(s,dt);assert.ok(r.rpm>=900&&r.rpm<=7400);}assert.equal(s.gear,gear);}
 s.speed=-3;assert.ok(updateDrivetrain(s,dt).rpm<=7400);assert.equal(s.gear,1);s.fuel=0;assert.equal(updateDrivetrain(s,dt).rpm,0);
});
test('weight transfer is smooth, bounded and returns to neutral',()=>{
 let load=0;for(let i=0;i<120;i++)load=transferWeight(load,-15,dt);assert.ok(load>.95&&load<=1);
 for(let i=0;i<240;i++)load=transferWeight(load,10,dt);assert.ok(load<-.6&&load>=-.65);
 for(let i=0;i<240;i++)load=transferWeight(load,0,dt);assert.ok(Math.abs(load)<1e-5);
});
test('mount, restore and recovery reset transient transmission state',()=>{
 const s=newState();Object.assign(s,{gear:4,shiftTime:.1,loadTransfer:.6});assert.ok(toggleMount(s).ok);assert.equal(s.gear,1);assert.equal(s.shiftTime,0);assert.ok(toggleMount(s).ok);assert.equal(s.loadTransfer,0);
 Object.assign(s,{gear:4,shiftTime:.1,loadTransfer:.6});const restored=validateSave({version:1,state:s});assert.equal(restored.gear,1);assert.equal(restored.shiftTime,0);assert.equal(restored.loadTransfer,0);assert.ok(recoverExpedition(s).ok);assert.equal(s.shiftTime,0);assert.equal(s.loadTransfer,0);
});
test('simulated braking produces forward transfer and acceleration rear transfer',()=>{
 const s=newState();for(let i=0;i<40;i++)step(s,{throttle:1},.025);assert.ok(s.speed>0&&s.loadTransfer<0);
 for(let i=0;i<10;i++)step(s,{brake:1,reverse:false},.025);assert.ok(s.loadTransfer>0);assert.ok(Math.abs(s.pitch)<=.35);
});
