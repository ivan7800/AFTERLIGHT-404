import test from 'node:test';import assert from 'node:assert/strict';import {sectorize,frustum,visible,visibleRanges} from '../src/visibility.js';
const vertex=(x,y,z)=>[x,y,z,0,1,0,1,1,1,0],triangle=(a,b,c)=>[...vertex(...a),...vertex(...b),...vertex(...c)];
test('sector packing preserves all triangles including spanning boundaries and detail',()=>{const a=triangle([0,0,0],[1,1,1],[190,0,0]),b=triangle([0,0,0],[0,1,0],[1,0,0]),c=triangle([200,0,0],[201,0,0],[200,1,0]);const {data,sectors}=sectorize([...a,...b,...c],30,60);assert.equal(data.length,90);assert.equal(sectors.reduce((n,g)=>n+g.n,0),9);assert.equal(sectors.length,3);assert.ok(sectors.some(g=>g.max[0]===190&&g.min[0]===0));assert.equal(sectors.find(g=>g.detail).n,3);assert.deepEqual(Array.from(data),[...a,...b,...c]);});
test('frustum retains crossing bounds and rejects outside and distant detail only',()=>{const vp=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],p=frustum(vp),eye=[0,0,0];assert.ok(visible({min:[.9,-1,-1],max:[3,1,1]},p,eye));assert.ok(!visible({min:[1.1,-1,-1],max:[3,1,1]},p,eye));assert.ok(!visible({min:[-1,-1,2],max:[1,1,3]},p,eye));assert.ok(!visible({detail:true,min:[.8,0,.8],max:[1,1,1]},p,eye,1));assert.ok(visible({detail:false,min:[.8,0,.8],max:[1,1,1]},p,eye,1));});
test('fine vegetation cells preserve all triangles and narrow distant detail bounds',()=>{const a=triangle([1,0,1],[2,1,1],[2,0,2]),b=triangle([80,0,1],[81,1,1],[81,0,2]);const source=[...a,...b];const coarse=sectorize(source,0,60,96),fine=sectorize(source,0,60,96,48);assert.equal(coarse.sectors.length,1);assert.equal(fine.sectors.length,2);assert.deepEqual(fine.data,coarse.data);const p=frustum([.001,0,0,0,0,.001,0,0,0,0,.001,0,0,0,0,1]);assert.equal(fine.sectors.filter(g=>visible(g,p,[0,0,0],48)).reduce((n,g)=>n+g.n,0),3);assert.equal(coarse.sectors.filter(g=>visible(g,p,[0,0,0],48)).reduce((n,g)=>n+g.n,0),6);});

test('adjacent visible ranges merge without drawing culled triangles or mutating sectors',()=>{const p=frustum([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);const sectors=[0,1,2,3,4].map((i)=>({first:i*3,n:3,min:[i===2?2:0,0,0],max:[i===2?3:.1,.1,.1]}));const before=structuredClone(sectors);assert.deepEqual(visibleRanges(sectors,p,[0,0,0]),{ranges:[{first:0,n:6},{first:9,n:6}],count:12,selected:4});assert.deepEqual(visibleRanges(sectors,p,[0,0,0],Infinity,true),{ranges:[{first:0,n:15}],count:15,selected:5});assert.deepEqual(sectors,before);});

test('world LOD packs mutually exclusive tree ranges and retains static geometry',()=>{
 const t=triangle([0,0,0],[1,1,1],[2,0,2]),data=[...t,...t,...t,...t];
 const ranges=[{start:30,end:60,x:0,z:0,level:'near'},{start:60,end:90,x:0,z:0,level:'far'},{start:90,end:120,x:0,z:0,level:'near'}];
 const {sectors}=sectorize(data,0,0,96,48,ranges),planes=[];
 const count=(origin,full=false)=>visibleRanges(sectors,planes,[0,0,0],Infinity,full,{origin,distance:75}).count;
 assert.equal(count([0,0,0]),9);assert.equal(count([200,0,0]),6);assert.equal(count([200,0,0],true),9);
 assert.equal(sectors.filter(g=>g.lod==='near').length,1);assert.throws(()=>sectorize(data,0,0,96,48,[{...ranges[0],end:61}]));
});
