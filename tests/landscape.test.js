import test from 'node:test';
import assert from 'node:assert/strict';
import {ridgePoint,ridgeHeight,visualRandom} from '../src/landscape.js';
import {bounds} from '../src/world.js';
test('distant ranges have real depth, close at both feet and do not enter playable map',()=>{
 for(let layer=0;layer<3;layer++)for(let x=-1456;x<=1456;x+=28){
  const a=ridgePoint(x,0,layer), b=ridgePoint(x,.5,layer), c=ridgePoint(x,1,layer);
  assert.ok([...a,...b,...c].every(Number.isFinite));assert.ok(a[2]>bounds.maxZ&&a[2]<b[2]&&b[2]<c[2]);
  assert.ok(Math.abs(a[1]+12)<1e-8&&Math.abs(c[1]+12)<1e-8);assert.ok(Math.abs(b[1]-ridgeHeight(x,layer))<1e-8);
 }
});
test('visual random sequence is independent, deterministic and bounded',()=>{
 const a=visualRandom(),b=visualRandom(),other=visualRandom(1);const seq=Array.from({length:1000},()=>a());other();other();assert.deepEqual(seq,Array.from({length:1000},()=>b()));assert.ok(seq.every(v=>v>=0&&v<1));assert.notEqual(seq[0],other());
});

import {terrainOffsets,meshSurfaceHeight} from '../src/landscape.js';
import {height,roadX,roadSlope} from '../src/sim.js';
test('visual vegetation anchors use barycentric interpolation of the exact terrain triangles',()=>{
 const offsets=terrainOffsets(),sample=(x,z)=>meshSurfaceHeight(x,z,height,roadX,roadSlope,offsets);
 for(const z of [-100,0,135,180,400,900])for(let i=1;i<offsets.length-1;i+=19){
  const at=(z,o)=>{const x=roadX(z)+o*Math.hypot(1,roadSlope(z));return [x,height(x,z),z];};
  const a=at(z,offsets[i]),b=at(z,offsets[i+1]),c=at(z+5,offsets[i+1]),d=at(z+5,offsets[i]);
  for(const tri of [[a,b,c],[a,c,d]])for(const weights of [[.2,.3,.5],[1,0,0],[0,.5,.5]]){const p=tri[0].map((_,k)=>tri.reduce((v,q,j)=>v+weights[j]*q[k],0));assert.ok(Math.abs(sample(p[0],p[2])-p[1])<1e-8);}
 }
});
