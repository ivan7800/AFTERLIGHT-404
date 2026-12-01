import test from 'node:test';
import assert from 'node:assert/strict';
import {thirdBike} from '../src/render.js';
const points=mesh=>Array.from({length:mesh.a.length/10},(_,i)=>mesh.a.slice(i*10,i*10+10));
test('expedition model has fixed chassis, usable footrests and a separate seated rider',()=>{
 const parked=points(thirdBike(true)),ridden=points(thirdBike(false));
 assert.ok(ridden.length>parked.length);
 assert.deepEqual(ridden.slice(0,parked.length),parked);
 const rider=ridden.slice(parked.length);
 assert.ok(rider.every(p=>p.every(Number.isFinite)&&p[9]!==10&&p[9]!==11));
 assert.ok(rider.some(p=>p[1]>1.85));assert.ok(!parked.some(p=>p[1]>1.5));
 for(const side of [-1,1]){
  assert.ok(rider.some(p=>Math.hypot(p[0]-side*.345,p[1]-1.15,p[2]-.36)<.065));
  assert.ok(rider.some(p=>Math.hypot(p[0]-side*.25,p[1]-.51,p[2]+.015)<.085));
  assert.ok(parked.some(p=>Math.hypot(p[0]-side*.30,p[1]-.47,p[2]+.07)<.05));
 }
 assert.ok(rider.length<25000,'bounded additional vertex budget');
});
