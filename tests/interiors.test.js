import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms,roomFurniture} from '../src/explore.js';
import {interiorProfile,interiorLight,fixtureHeight,furnishInterior} from '../src/interiors.js';
test('all six room profiles have distinct palettes and bounded light volumes',()=>{
 assert.equal(new Set(rooms.map(r=>JSON.stringify(interiorProfile(r.id)))).size,rooms.length);
 for(const r of rooms){const h=()=>10,eye=[r.x,11.67,r.z],l=interiorLight(rooms,eye,h);assert.equal(l.id,r.id);assert.ok(l.origin[1]>12.4);assert.deepEqual(l.center,[r.x,10+r.h/2,r.z]);assert.equal(l.half[0],r.w/2+.10);assert.ok(l.tint.every(v=>v>0&&v<=1));assert.equal(interiorLight(rooms,eye,h,false),null);assert.equal(interiorLight(rooms,[r.x,100,r.z],h),null);assert.equal(interiorLight(rooms,[r.x+100,11.67,r.z],h),null);}
});
test('new fixtures and props stay above head height or within existing furniture footprints',()=>{
 for(const r of rooms){const furniture=roomFurniture(r),m={boxes:[],tubes:[],box(...args){this.boxes.push(args);},tube(...args){this.tubes.push(args);}};furnishInterior(m,r,0,furniture);assert.ok(m.boxes.length>3);assert.ok(fixtureHeight(r)>.2+2.35);
 const safe=(x,z,rx,rz)=>furniture.some(f=>Math.abs(x-f.x)+rx<=f.w/2+.001&&Math.abs(z-f.z)+rz<=f.d/2+.001);
 for(const [x,y,z,w,h,d,col] of m.boxes){assert.ok([x,y,z,w,h,d,...col].every(Number.isFinite));if(y<1.90)assert.ok(safe(x,z,w/2,d/2)||Math.abs(x-(r.x-1.34))<.001&&z<r.z-r.d/2+.24&&w<=.18&&d<=.055,r.id);}
 for(const [a,b,r1,r2] of m.tubes){if(Math.min(a[1]-r1,b[1]-r2)<1.9){assert.ok(safe(a[0],a[2],r1,r1));assert.ok(safe(b[0],b[2],r2,r2));}}
 }
});
