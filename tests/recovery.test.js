import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,step,recoveryNeeded,recoverExpedition,validateSave,roadX} from '../src/sim.js';
import {resources} from '../src/explore.js';
import {collisionIndex} from '../src/world.js';
test('emergency return preserves ending, inventory, discoveries, climate and elapsed time',()=>{
 const s=newState();Object.assign(s,{x:300,z:900,onFoot:true,parked:{x:301,z:900,yaw:1},fuel:0,condition:0,elapsed:100,stage:3,campaign:{progress:3,ending:'keep'},discovered:['fuel'],collected:[resources.find(p=>p.kind==='fuel').id],inventory:{fuel:1,parts:0},met:['ines'],heard:['signal']});
 const progress=structuredClone(s);assert.ok(recoverExpedition(s).ok);assert.equal(s.x,roadX(-35));assert.equal(s.fuel,25);assert.equal(s.condition,40);assert.equal(s.onFoot,false);assert.equal(s.parked,null);for(const k of ['stage','campaign','discovered','collected','inventory','met','heard','elapsed'])assert.deepEqual(s[k],progress[k]);assert.equal(validateSave({version:1,state:s}).campaign.ending,'keep');for(let i=0;i<60;i++)step(s,{throttle:1},.05);assert.ok(s.speed>0);
});
test('blocked saved positions detected and rescue chooses a safe alternate or does not mutate',()=>{
 const s=newState(),obs=collisionIndex([{x:s.x,z:s.z,r:1}]);assert.ok(recoveryNeeded(s,obs));assert.ok(recoverExpedition(s,obs).ok);assert.equal(recoveryNeeded(s,obs),false);s.onFoot=true;s.parked={x:s.x,z:s.z,yaw:0};assert.ok(recoveryNeeded(s,obs));const before=structuredClone(s);assert.equal(recoverExpedition(s,[{x:0,z:-35,r:100}]).ok,false);assert.deepEqual(s,before);
});
