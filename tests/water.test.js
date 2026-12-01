import test from 'node:test';
import assert from 'node:assert/strict';
import {lake,waterBlocked,height} from '../src/terrain.js';
import {newState,step,bikeBlocked,recoveryNeeded,recoverExpedition,validateSave} from '../src/sim.js';
import {footBlocked} from '../src/explore.js';
import {routes,routeX,sites} from '../src/world.js';
test('lake shares its physical footprint and level with the rendered plane',()=>{
 assert.ok(height(-150,180)<lake.y);assert.ok(waterBlocked(-150,180));
 assert.ok(!waterBlocked(-255,180));assert.ok(!waterBlocked(-150,117));
 for(const r of routes)for(let z=r.start;z<=r.end;z+=.5)assert.equal(waterBlocked(routeX(r,z),z,.55),false,`${r.id} ${z}`);
 for(const p of sites)assert.equal(waterBlocked(p.x,p.z,.55),false,p.id);
});
test('approach to shore stops motorcycle and pedestrian without entering water',()=>{
 const s=newState();Object.assign(s,{x:-48,z:180,yaw:-Math.PI/2});assert.ok(!bikeBlocked(s.x,s.z));
 for(let i=0;i<1200;i++){step(s,{throttle:1},.05);assert.equal(waterBlocked(s.x,s.z,.55),false);}
 assert.ok(s.x<-49);assert.ok(s.speed<1);assert.ok(waterBlocked(s.x-.2,s.z,.55));
 const p=newState();Object.assign(p,{x:-48,z:180,yaw:-Math.PI/2,onFoot:true,parked:{x:-45,z:180,yaw:0}});
 for(let i=0;i<1200;i++){step(p,{throttle:1,sprint:true},.05);assert.equal(waterBlocked(p.x,p.z,.28),false);}
 assert.ok(p.x<-49);assert.ok(p.walkSpeed<.1);assert.ok(footBlocked(p.x-.2,p.z));
});
test('legacy save or parked bike in lake can be rescued without losing progress',()=>{
 const s=newState();Object.assign(s,{x:-150,z:180,stage:2,fuel:35});const old=validateSave({version:1,state:s});assert.ok(old);assert.ok(recoveryNeeded(old));assert.ok(recoverExpedition(old).ok);assert.equal(old.stage,2);assert.equal(old.fuel,35);assert.ok(!recoveryNeeded(old));
 Object.assign(old,{onFoot:true,parked:{x:-150,z:180,yaw:0},x:-48,z:180});assert.ok(recoveryNeeded(old));
});
