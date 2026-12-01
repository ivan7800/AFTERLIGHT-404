import test from 'node:test';import assert from 'node:assert/strict';
import {indexWorld} from '../src/world-index.js';
const v=(x,tag=0)=>[x,0,0,0,1,0,.5,.5,.5,tag];
test('indexed world round-trips every float bit in original triangle order',()=>{
 const data=new Float32Array([...v(0),...v(1),...v(0),...v(0,71),...v(1),...v(-0)]);
 const {a,indices}=indexWorld(data,[{first:0,n:6}]);assert.equal(a.length/10,4);
 const reconstructed=new Uint32Array(data.length),bits=new Uint32Array(a.buffer);
 for(let i=0;i<indices.length;i++)reconstructed.set(bits.subarray(indices[i]*10,indices[i]*10+10),i*10);
 assert.deepEqual(reconstructed,new Uint32Array(data.buffer));
});
test('sector boundaries preserve offsets and malformed ranges are rejected',()=>{
 const data=new Float32Array([...v(1),...v(1),...v(2),...v(1),...v(2),...v(1)]);
 const {a,indices}=indexWorld(data,[{first:0,n:3},{first:3,n:3}]);assert.equal(a.length/10,4);assert.deepEqual([...indices],[0,0,1,2,3,2]);
 for(const ranges of [[{first:0,n:3}],[{first:1,n:6}],[{first:0,n:5}]])assert.throws(()=>indexWorld(data,ranges));
});
