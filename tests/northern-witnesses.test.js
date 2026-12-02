import test from 'node:test';
import assert from 'node:assert/strict';
import {actors,northernWitnesses,talk,updateLife} from '../src/life.js';
import {newState,validateSave} from '../src/sim.js';
import {createRenderer,actorMesh} from '../src/render.js';
import {rooms,resources,footBlocked} from '../src/explore.js';
import {planLocalPath,clearSegment} from '../src/navigation.js';
test('four distinct northern witnesses use named dialogue, existing rigs and persistent encounters',()=>{
 const s=newState();assert.equal(northernWitnesses.length,4);assert.equal(actors.filter(a=>a.kind==='npc').length,6);
 for(const w of northernWitnesses){const a=s.life.find(a=>a.id===w.id);Object.assign(s,{x:a.x,z:a.z,onFoot:true,parked:null});assert.match(talk(s).text,new RegExp('^'+w.name+':'));assert.match(talk(s).text,new RegExp('^'+w.name+':'));}
 assert.deepEqual(validateSave({version:1,state:s}).met,northernWitnesses.map(w=>w.id));
});
test('northern characters have clear authored patrol points and tunnel gallery can be explored on foot',()=>{
 const gl=new Proxy({FRAMEBUFFER_COMPLETE:1,getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:(_p,n)=>n,createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createVertexArray:()=>({}),createTexture:()=>({}),createRenderbuffer:()=>({}),createFramebuffer:()=>({}),checkFramebufferStatus:()=>1},{get(t,k){return k in t?t[k]:typeof k==='string'&&k===k.toUpperCase()?0:()=>{};}});
 globalThis.window={devicePixelRatio:1};try{const r=createRenderer({clientWidth:960,clientHeight:540,getContext:()=>gl}),blocked=(x,z)=>footBlocked(x,z,r.collision);
 for(const w of northernWitnesses){const a=actors.find(a=>a.id===w.id);assert.ok(a.points.every(p=>!blocked(...p)),w.id);for(let i=1;i<a.points.length;i++)assert.ok(planLocalPath(a.points[i-1],a.points[i],blocked),w.id);}
 const room=rooms.find(r=>r.id==='tunnel'),note=resources.find(p=>p.id==='tunnel-0');assert.ok(room.d>=17);const entrance=[room.x,room.z-room.d/2-1.6];assert.ok(planLocalPath(entrance,[room.x,note.z],blocked));assert.ok(clearSegment([room.x,room.z],[room.x,note.z],blocked));
 }finally{delete globalThis.window;}
});

test('new survivors have distinguishable geometry and costume palettes without new skeletons',()=>{for(const w of northernWitnesses){const base=actorMesh(w.model,true),variant=actorMesh(w.model,true,'near',w.id);assert.ok(variant.a.length>base.a.length,w.id);assert.ok(variant.a.every(Number.isFinite));assert.notDeepEqual(variant.a,base.a);}});
