import test from 'node:test';
import assert from 'node:assert/strict';
import {worldDetailPixels,uploadWorldDetail,WORLD_DETAIL_SIZE,WORLD_DETAIL_UNIT} from '../src/world-material.js';
import {VS,FS} from '../src/render.js';
test('world texture is deterministic, bounded and contains independent material channels',()=>{
 const p=worldDetailPixels();assert.deepEqual(p,worldDetailPixels());assert.equal(p.width,WORLD_DETAIL_SIZE);assert.equal(p.data.length,p.width*p.height*4);
 const channels=[new Set(),new Set(),new Set(),new Set()];for(let i=0;i<p.data.length;i++)channels[i%4].add(p.data[i]);assert.ok(channels.every(c=>c.size>100));assert.notDeepEqual(p.data.filter((_,i)=>i%4===0),p.data.filter((_,i)=>i%4===1));
});
test('world texture uses independent unit 8, repeat and mipmaps',()=>{
 const calls=[],gl={TEXTURE0:33984,TEXTURE_2D:3553,RGBA8:32856,RGBA:6408,UNSIGNED_BYTE:5121,TEXTURE_MIN_FILTER:10241,TEXTURE_MAG_FILTER:10240,TEXTURE_WRAP_S:10242,TEXTURE_WRAP_T:10243,createTexture:()=>42};for(const k of ['activeTexture','bindTexture','texImage2D','texParameteri','generateMipmap'])gl[k]=(...a)=>calls.push([k,...a]);assert.equal(uploadWorldDetail(gl),42);assert.equal(WORLD_DETAIL_UNIT,8);assert.deepEqual(calls[0],['activeTexture',33992]);assert.ok(calls.some(c=>c[0]==='texParameteri'&&c[2]===10241&&c[3]===9987));assert.equal(calls.filter(c=>c[0]==='texParameteri'&&c[3]===10497).length,2);assert.deepEqual(calls.at(-1),['activeTexture',33984]);
});
test('world shading is isolated and grass root and tip share material but only tips move',()=>{assert.match(VS,/code==70\|\|code==71\?18/);assert.match(VS,/if\(code==71\)/);assert.match(FS,/worldSurface&&naturalSurface\(\)/);assert.match(FS,/smoothstep\(65\.,115\.,d\)/);assert.match(FS,/shadeSurface\(n,v,l,albedo,0\.,rough/);});
