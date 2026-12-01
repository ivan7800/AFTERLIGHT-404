import test from 'node:test';
import assert from 'node:assert/strict';
import {facade,wallFrame,roomDetails,materials} from '../src/architecture.js';
import {rooms,roomFurniture} from '../src/explore.js';
const recorder=()=>({boxes:[],tubes:[],box(...args){this.boxes.push(args);},tube(...args){this.tubes.push(args);}});
test('wall frames face outward and the authored facades preserve the doorway',()=>{
 for(const room of rooms){const m=recorder();const {x,z,w,d,h}=room;facade(m,{...room,y:0,open:true,style:room.id});
  assert.ok(m.boxes.length>50);for(const [a,y,b,ww,hh,dd,col] of m.boxes){assert.ok([a,y,b,ww,hh,dd,...col].every(Number.isFinite));assert.ok(ww>0&&hh>0&&dd>0);if(b<z-d/2&&y<2.34)assert.ok(Math.abs(a-x)-ww/2>=.90-1e-8,'blocked doorway');}
  for(let f=0;f<4;f++){const frame=wallFrame(x,z,w,d,f);const p=frame.point(0,0,.2);assert.ok(Math.abs(p[0]-x)>w/2||Math.abs(p[2]-z)>d/2);}
 }
});
test('interior details leave a clear central aisle below head height',()=>{for(const r of rooms){let m=recorder();roomDetails(m,r,0,roomFurniture(r));for(const [x,y,z,w,h,d] of m.boxes){assert.ok(w>0&&h>0&&d>0);if(y<1.90&&Math.abs(z-r.z)<r.d/2-.55)assert.ok(Math.abs(x-r.x)-w/2>.90);}}assert.deepEqual(Object.values(materials),[40,41,42,43,44,45]);});

test('northern equipment has distinct material and geometry, with pipework above head height',()=>{
 const byId=id=>{const r=rooms.find(r=>r.id===id),m=recorder();roomDetails(m,r,0,roomFurniture(r));return m;};
 const pump=byId('pump'),quarry=byId('quarry'),rail=byId('rail');
 assert.ok(pump.tubes.length>=5);assert.ok(pump.tubes.every(([a,b,r,q])=>Math.min(a[1]-r,b[1]-q)>1.9));
 assert.ok(quarry.boxes.some(b=>b[1]===2.02&&b[3]===2.6));assert.ok(rail.boxes.some(b=>b[1]===2.03&&b[3]===2));
});
