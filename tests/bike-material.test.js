import test from 'node:test';
import assert from 'node:assert/strict';
import {bikeDetailPixels,uploadBikeDetail,BIKE_DETAIL_SIZE} from '../src/bike-material.js';
import {cockpit,thirdBike} from '../src/render.js';
test('bike microtexture is deterministic with four distinct nonconstant linear channels',()=>{
 const p=bikeDetailPixels(),q=bikeDetailPixels();assert.deepEqual(p,q);assert.equal(p.width,BIKE_DETAIL_SIZE);assert.equal(p.data.length,p.width*p.height*4);
 const channels=[[],[],[],[]];for(let i=0;i<p.data.length;i++)channels[i%4].push(p.data[i]);for(const c of channels){assert.ok(new Set(c).size>30);assert.ok(Math.min(...c)>30);assert.ok(Math.max(...c)<225);}assert.notDeepEqual(channels[0],channels[1]);
});
test('bike detail uses independent texture unit 7, repeat and linear mipmaps',()=>{
 const calls=[],gl={TEXTURE0:33984,TEXTURE_2D:3553,RGBA8:32856,RGBA:6408,UNSIGNED_BYTE:5121,TEXTURE_MIN_FILTER:10241,TEXTURE_MAG_FILTER:10240,TEXTURE_WRAP_S:10242,TEXTURE_WRAP_T:10243,createTexture:()=>42};for(const k of ['activeTexture','bindTexture','texImage2D','texParameteri','generateMipmap'])gl[k]=(...a)=>calls.push([k,...a]);assert.equal(uploadBikeDetail(gl),42);assert.deepEqual(calls[0],['activeTexture',33991]);assert.equal(calls.find(c=>c[0]==='texImage2D')[3],32856);assert.ok(calls.some(c=>c[0]==='texParameteri'&&c[2]===10241&&c[3]===9987));assert.equal(calls.filter(c=>c[0]==='texParameteri'&&c[3]===10497).length,2);assert.deepEqual(calls.at(-1),['activeTexture',33984]);
});
test('motorcycle preserves fixed dial and steering tags and distinguishes tyre rubber from spokes',()=>{
 const tags=m=>new Set(m.a.filter((_,i)=>i%10===9));const c=tags(cockpit());for(const code of [8,25,34,36,15,16])assert.ok(c.has(code));for(const parked of [false,true]){const m=thirdBike(parked),t=tags(m);for(const code of [4,10,11,14,15,16])assert.ok(t.has(code));for(let i=9;i<64*12*6*10;i+=10)assert.equal(m.a[i],11);assert.ok(m.a.every(Number.isFinite));}
});
