import test from 'node:test';
import assert from 'node:assert/strict';
import {sculptPine,sculptRock,cockpit,FS,SKYF} from '../src/render.js';

function recorder(){
 const calls=[];
 return {calls,tri(...a){calls.push(['tri',...a]);},quad(...a){calls.push(['quad',...a]);},tube(...a){calls.push(['tube',...a]);}};
}
test('regional pine meshes are deterministic, finite and cheaper at distance',()=>{
 for(let i=0;i<30;i++){
  const args=[i,2,100+i*70,8,2,i],near=recorder(),same=recorder(),far=recorder();
  sculptPine(near,...args,false);sculptPine(same,...args,false);sculptPine(far,...args,true);
  assert.deepEqual(near.calls,same.calls);
  assert.ok(far.calls.length<near.calls.length);
  for(const m of [near,far])assert.ok(m.calls.flat(Infinity).filter(x=>typeof x==='number').every(Number.isFinite));
 }
});
test('rock geometry is deterministic and finite across both regional types',()=>{
 for(let i=0;i<30;i++){
  const a=recorder(),b=recorder();sculptRock(a,i,2,i,1,i%2===0);sculptRock(b,i,2,i,1,i%2===0);
  assert.deepEqual(a.calls,b.calls);assert.equal(a.calls.length,24);
  assert.ok(a.calls.flat(Infinity).filter(x=>typeof x==='number').every(Number.isFinite));
 }
});
test('cockpit mesh contains complete finite triangles',()=>{
 const m=cockpit();
 assert.ok(m.a.length>0);assert.equal(m.a.length%30,0);assert.ok(m.a.every(Number.isFinite));
});
test('exterior special materials share atmospheric grading and sky shares regional grading',()=>{
 assert.equal((FS.match(/regionalGrade\(applyAtmosphere\(surface\)\)/g)||[]).length,2);
 assert.ok(FS.includes('finalColor=applyAtmosphere(finalColor)'));
 assert.ok(SKYF.includes('regionalGrade(c)'));
});
