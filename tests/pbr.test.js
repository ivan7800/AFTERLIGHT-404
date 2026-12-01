import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import {loadGLB,loadGLTF,parseGLB} from '../src/gltf.js';
import {pbrFuelBytes,pbrFuelPixels} from '../src/assets/fuel-can-pbr.js';
import {createMaterialTextures,bindMaterial,PBR_SAMPLERS} from '../src/pbr.js';
const raw=pbrFuelBytes();
const asset=()=>loadGLB(raw,{pbr:true});
test('PBR GLB preserves prop geometry, maps and UVs, with complete nonoverlapping material ranges',()=>{
 assert.deepEqual(raw,new Uint8Array(readFileSync(new URL('../src/assets/fuel-can-pbr.glb',import.meta.url))));
 const a=asset(),old=loadGLB(readFileSync(new URL('../src/assets/fuel-can.glb',import.meta.url))).a;
 assert.equal(a.a.length,old.length);let next=0;for(const g of a.groups){assert.equal(g.first,next);next+=g.n;assert.ok(g.material<a.materials.length);}assert.equal(next,2520);
 for(let i=0;i<old.length;i+=10){assert.deepEqual(a.a.slice(i,i+6),old.slice(i,i+6));assert.equal(a.a[i+9],100);assert.ok(a.a.slice(i,i+10).every(Number.isFinite));}assert.equal(a.images.length,3);assert.deepEqual(a.materials[0].maps,[0,2,1,2,null]);assert.equal(a.materials[0].normalScale,.7);assert.equal(a.materials[2].metal,.72);
});
test('embedded PNG texels equal runtime RGBA byte for byte',()=>{
 const images=asset().images,pixels=pbrFuelPixels();
 for(let i=0;i<images.length;i++){const b=Buffer.from(images[i].bytes),p=pixels[i];assert.deepEqual([...b.subarray(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(b.readUInt32BE(16),p.width);assert.equal(b.readUInt32BE(20),p.height);assert.equal(b[24],8);assert.equal(b[25],6);const idat=[];for(let j=8;j<b.length;){const n=b.readUInt32BE(j);if(b.toString('ascii',j+4,j+8)==='IDAT')idat.push(b.subarray(j+8,j+8+n));j+=n+12;}const unpack=inflateSync(Buffer.concat(idat));for(let y=0;y<p.height;y++){const row=y*(p.width*4+1);assert.equal(unpack[row],0);assert.deepEqual(unpack.subarray(row+1,row+1+p.width*4),Buffer.from(p.data.subarray(y*p.width*4,(y+1)*p.width*4)));}}
});
test('PBR rejects missing UV, wrong texcoord, invalid factors, external images and invalid image bounds',()=>{
 for(const [change,match] of [[g=>delete g.meshes[0].primitives[0].attributes.TEXCOORD_0,/missing TEXCOORD/],[g=>g.materials[0].normalTexture.texCoord=1,/TEXCOORD_0/],[g=>g.materials[0].pbrMetallicRoughness.roughnessFactor=2,/factor/],[g=>g.images[0].uri='https://invalid.invalid/a.png',/embedded/],[g=>g.bufferViews[g.images[0].bufferView].byteLength=1e9,/image bounds/],[g=>g.textures[0].source=999,/index/],[g=>g.materials[0].alphaMode='BLEND',/opaque/]]){const {json,buffers}=parseGLB(raw);change(json);assert.throws(()=>loadGLTF(json,buffers,{pbr:true}),match);}
});
test('PBR texture upload uses sRGB only for color, shared ORM texture, mipmaps, and dedicated texture units',()=>{
 const uploads=[],mips=[],bindings=[],uniforms=[];let id=0,unit=0;
 const gl={TEXTURE_2D:3553,TEXTURE0:33984,SRGB8_ALPHA8:35907,RGBA8:32856,RGBA:6408,UNSIGNED_BYTE:5121,TEXTURE_MIN_FILTER:10241,TEXTURE_MAG_FILTER:10240,TEXTURE_WRAP_S:10242,TEXTURE_WRAP_T:10243,createTexture:()=>++id,bindTexture:(_,tex)=>bindings.push([unit,tex]),texImage2D:(...a)=>uploads.push(a),texParameteri:()=>{},generateMipmap:t=>mips.push(t),activeTexture:t=>unit=t,uniform3fv:(n,v)=>uniforms.push([n,v])};
 const a=asset(),gpu=createMaterialTextures(gl,a,pbrFuelPixels());assert.equal(uploads.length,4);assert.deepEqual(uploads.map(x=>x[2]),[32856,35907,32856,32856]);assert.equal(mips.length,3);assert.equal(gpu.materials[0].handles[1],gpu.materials[0].handles[3]);assert.equal(gpu.materials[0].handles[4],gpu.white);assert.equal(PBR_SAMPLERS.length,5);
 const start=bindings.length;bindMaterial(gl,{pbrBase:'base',pbrFactors:'factors',pbrEmissive:'emissive',pbrControls:'controls'},gpu.materials[0]);assert.deepEqual(bindings.slice(start).map(x=>x[0]),[33986,33987,33988,33989,33990]);assert.equal(unit,33984);assert.deepEqual(uniforms.at(-1),['controls',[.7,.7,1]]);assert.throws(()=>createMaterialTextures(gl,a,[]),/count/);
});
test('untextured PBR materials retain factors and emissive metadata with white texture defaults',()=>{
 const {json,buffers}=parseGLB(raw);json.materials[2].emissiveFactor=[.2,.1,.05];const a=loadGLTF(json,buffers,{pbr:true});assert.deepEqual(a.materials[2].emissive,[.2,.1,.05]);assert.ok(a.materials[2].maps.every(x=>x===null));
});
