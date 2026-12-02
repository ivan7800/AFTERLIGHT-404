import {createHash} from 'node:crypto';
import {actors,updateLife} from '../src/life.js';
import {rooms,resources,footBlocked,toggleMount} from '../src/explore.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRenderer,cockpit,thirdBike} from '../src/render.js';
import {newState,landmarks,step,interact,recoveryNeeded,recoverExpedition,roadX,validateSave} from '../src/sim.js';
import {routes,routeX,sites,accessStart} from '../src/world.js';
import {decide,objective} from '../src/campaign.js';
import {discoverEvent} from '../src/life.js';
function fixture(complete=true){
 let buffers=[],draws=[],calls=[],framebuffer=null;
 const gl=new Proxy({FRAMEBUFFER_COMPLETE:1,getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:(_p,n)=>n,createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createVertexArray:()=>({}),createTexture:()=>({}),createRenderbuffer:()=>({}),createFramebuffer:()=>({}),checkFramebufferStatus:()=>complete?1:0,bindFramebuffer:(_t,fb)=>{framebuffer=fb;},bufferData:(_t,data)=>{if(data instanceof Uint32Array){assert.ok(data.length%3===0);assert.ok(data.every(i=>i<buffers[0].length/10));return;}assert.ok(data instanceof Float32Array);const stride=(buffers.length>=7&&buffers.length<11||buffers.length===12)?12:10;assert.equal(data.length%stride,0);for(let n of data)assert.ok(Number.isFinite(n));let tags=new Set();for(let i=9;i<data.length;i+=stride){assert.ok(Number.isInteger(data[i])&&data[i]>=0&&(data[i]<=49||data[i]>=50&&data[i]<=64||(data[i]===70||data[i]===71||data[i]===100)));tags.add(data[i]);}buffers.push({length:data.length,tags});},uniform1f:(name,value)=>calls.push([name,value]),uniform1i:(name,value)=>calls.push([name,value]),drawElements:(_m,n,_t,offset)=>{assert.ok(n>0&&n%3===0&&offset%4===0);draws.push({n,first:offset/4,offscreen:!!framebuffer,indexed:true});},drawArrays:(_m,_f,n)=>{assert.ok(n>0);draws.push({n,first:_f,offscreen:!!framebuffer});}},{get(t,k){return k in t?t[k]:typeof k==='string'&&k===k.toUpperCase()?0:()=>{};}});
 const canvas={clientWidth:960,clientHeight:540,getContext:()=>gl};globalThis.window={devicePixelRatio:1};const renderer=createRenderer(canvas);return {renderer,canvas,buffers,draws,calls};
}
const opts={quality:1,motion:false,dayCycle:true,shadows:false};
test('finite tagged geometry, mirror pass, functional needle, exterior camera and performance mode',()=>{let {renderer,canvas,buffers,draws,calls}=fixture();assert.equal(buffers.length,13);assert.ok(renderer.vertices>100000);assert.equal(renderer.obstacles.filter(o=>o.z<1230).length,1118);assert.equal(createHash('sha256').update(JSON.stringify(renderer.obstacles.filter(o=>o.z<1230))).digest('hex'),'5f5ec7cc227345fc3a73702e51db714c23803ff9c18b9fa5ac0a7c7677b85711');for(const r of routes)for(let z=r.start;z<=r.end;z+=1){let x=routeX(r,z);assert.ok(!renderer.collision.near(x,z).some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.55),`Blocked road ${r.id} at ${z}`);}for(const p of sites){const start=accessStart(p);for(let x=Math.min(start,p.x);x<=Math.max(start,p.x);x+=.5){assert.ok(!renderer.collision.near(x,p.z).some(o=>Math.hypot(x-o.x,p.z-o.z)<o.r+.55),`Blocked access ${p.id} at ${x}`);}}for(const p of [...landmarks,...sites.filter(p=>['gate','observatory','shelter'].includes(p.id))]){assert.ok(!renderer.collision.near(p.x,p.z).some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+.55),`Blocked campaign objective ${p.name}`);}for(let m of [1,2,3,7,9,13,17,18,19,40,41,42,43,44,45,46,47,70,71])assert.ok(buffers[0].tags.has(m));for(let m of [4,5,6,8])assert.ok([...buffers[1].tags].some(t=>t%20===m));assert.ok(buffers[2].tags.has(10));let s=newState();s.speed=15;s.wheelAngle=1.3;s.steer=.5;renderer.draw(s,opts);assert.deepEqual(calls.filter(([n])=>n==='cockpitSteer').at(-1),['cockpitSteer',.06]);assert.ok(renderer.stats.worldVertices<renderer.stats.totalWorldVertices);assert.ok(calls.some(([n,v])=>n==='worldSurface'&&v===1));assert.deepEqual(calls.filter(([n])=>n==='worldSurface').at(-1),['worldSurface',0]);assert.deepEqual(calls.filter(([n])=>n==='windAmount').at(-1),['windAmount',1]);assert.ok(renderer.stats.mirrorVertices>0);assert.ok(draws.filter(d=>d.offscreen).length>2);assert.ok(calls.some(([n,v])=>n==='speed'&&v===54));assert.deepEqual(calls.filter(([n])=>n==='bikeSurface').at(-1),['bikeSurface',1]);assert.ok(calls.some(([n,v])=>n==='bikeSurface'&&v===0));assert.ok(calls.some(([n,v])=>n==='mirrorReady'&&v===1));renderer.draw(s,opts);assert.equal(renderer.stats.mirrorVertices,0);s.camera=1;renderer.draw(s,opts);assert.equal(renderer.stats.mirrorVertices,0);assert.ok(calls.some(([n,v])=>n==='wheelAngle'&&v===1.3));assert.deepEqual(calls.filter(([n])=>n==='bikeSurface').at(-1),['bikeSurface',1]);s.camera=0;renderer.draw(s,{...opts,quality:.75});assert.equal(renderer.stats.mirrorVertices,0);assert.deepEqual(calls.filter(([n])=>n==='mirrorReady').at(-1),['mirrorReady',0]);assert.equal(canvas.width,720);assert.ok(calls.filter(([n])=>n==='worldSurface').slice(-2).every(([,v])=>v===0));renderer.draw(s,{...opts,motion:true});assert.deepEqual(calls.filter(([n])=>n==='cockpitSteer').at(-1),['cockpitSteer',0]);assert.deepEqual(calls.filter(([n])=>n==='windAmount').at(-1),['windAmount',0]);for(const room of rooms){assert.ok(renderer.obstacles.some(o=>o.room===room.id));for(let z=room.z-room.d/2-2;z<room.z+room.d/2-.6;z+=.15)assert.equal(footBlocked(room.x,z,renderer.collision),false,`doorway ${room.id} at ${z}`);}s=newState();toggleMount(s,renderer.collision);const before=draws.length;renderer.draw(s,opts);assert.equal(draws.length-before,renderer.stats.worldDraws+2);assert.deepEqual(calls.filter(([n])=>n==='bikeSurface').at(-1),['bikeSurface',1]);assert.equal(draws.slice(before).filter(d=>d.offscreen).length,0);const life=newState();for(const a of life.life)assert.equal(footBlocked(a.x,a.z,renderer.collision),false,`actor spawn ${a.id}`);for(let i=0;i<600;i++){updateLife(life,.05,renderer.collision);for(const a of life.life)assert.equal(footBlocked(a.x,a.z,renderer.collision),false,`actor collision ${a.id}`);}for(const a of life.life){const def=actors.find(p=>p.id===a.id);assert.ok(Math.hypot(a.x-def.points[0][0],a.z-def.points[0][1])>1,`actor stuck ${a.id}`);}for(const [ending,value] of [[null,1],['silence',0],['keep',1],['broadcast',2]]){life.campaign.ending=ending;renderer.draw(life,{...opts,quality:.75});assert.deepEqual(calls.filter(([n])=>n==='signalState').at(-1),['signalState',value]);}const room=rooms[0];Object.assign(life,{onFoot:true,x:room.x,z:room.z,yaw:0,parked:null});renderer.draw(life,opts);assert.deepEqual(calls.filter(([n])=>n==='interiorStrength').at(-1),['interiorStrength',.86]);life.roomControls={[room.id]:{dark:true,closed:true}};const closedStart=draws.length;renderer.draw(life,opts);assert.deepEqual(calls.filter(([n])=>n==='interiorStrength').at(-1),['interiorStrength',0]);const closedDraws=draws.length-closedStart;life.roomControls={};const openStart=draws.length;renderer.draw(life,opts);assert.equal(closedDraws,draws.length-openStart+1);renderer.draw(life,{...opts,interiorLighting:false});assert.deepEqual(calls.filter(([n])=>n==='interiorStrength').at(-1),['interiorStrength',0]);renderer.draw(newState(),opts);assert.deepEqual(calls.filter(([n])=>n==='interiorStrength').at(-1),['interiorStrength',0]);const pedestrian=newState();Object.assign(pedestrian,{onFoot:true,x:roadX(150),z:150,yaw:0,parked:null});renderer.draw(pedestrian,{...opts,quality:.75});const first=renderer.stats.actorVertices;pedestrian.footCamera=true;renderer.draw(pedestrian,{...opts,quality:.75});assert.ok(renderer.stats.actorVertices>first,'Exterior pedestrian mesh was not drawn');console.log(`Generated ${renderer.vertices} vertices, ${renderer.obstacles.length} collision proxies`);delete globalThis.window;});
test('incomplete mirror framebuffer falls back to procedural sky',()=>{let {renderer,draws,calls}=fixture(false);renderer.draw(newState(),opts);assert.equal(renderer.mirrorAvailable,false);assert.equal(draws.length,renderer.stats.worldDraws+2);assert.equal(draws.filter(d=>d.offscreen).length,0);assert.deepEqual(calls.filter(([n])=>n==='mirrorReady').at(-1),['mirrorReady',0]);delete globalThis.window;});

test('detailed cockpit separates steering assembly from fixed gauge and uses planar mirror faces',()=>{const {a}=cockpit();let tags=new Set(),mirrors=[0,0],needle=0;for(let i=0;i<a.length;i+=10){const code=a[i+9];tags.add(code);if(code===25){assert.ok(Math.abs(a[i+2]+1.217)<1e-8);mirrors[a[i]<0?0:1]++;}if(code===8){needle++;assert.ok(Math.abs(a[i])<.12);}}assert.ok(mirrors.every(n=>n>100));assert.ok(needle>0);assert.ok(tags.has(34)&&tags.has(15)&&tags.has(16)&&tags.has(36));assert.ok(!tags.has(28));});
test('tyre has an open centre, circular radial dimensions and both parked and ridden variants',()=>{for(const parked of [true,false]){const {a}=thirdBike(parked);const count=64*12*6;let lo=Infinity,hi=0;for(let i=0;i<count*10;i+=10){const r=Math.hypot(a[i+1]-.34,a[i+2]+.77);lo=Math.min(lo,r);hi=Math.max(hi,r);}assert.ok(lo>.20&&lo<.21);assert.ok(Math.abs(hi-.33)<1e-6);assert.ok(a.every(Number.isFinite));}assert.ok(thirdBike().a.length>thirdBike(true).a.length);});
test('near-field shadow depth pass respects quality, darkness and framebuffer failure',()=>{const {renderer,calls,draws}=fixture();const s=newState();renderer.draw(s,{...opts,shadows:true});assert.equal(renderer.shadowAvailable,true);assert.ok(renderer.stats.shadowVertices>0);assert.ok(calls.some(([n,v])=>n==='shadowStrength'&&v>0));renderer.draw(s,{...opts,shadows:true,quality:.75});assert.equal(renderer.stats.shadowVertices,0);assert.deepEqual(calls.filter(([n])=>n==='shadowStrength').at(-1),['shadowStrength',0]);s.elapsed=1200;renderer.draw(s,{...opts,shadows:true});assert.equal(renderer.stats.shadowVertices,0);assert.deepEqual(calls.filter(([n])=>n==='shadowStrength').at(-1),['shadowStrength',0]);const fallback=fixture(false);fallback.renderer.draw(newState(),{...opts,shadows:true});assert.equal(fallback.renderer.shadowAvailable,false);assert.equal(fallback.renderer.stats.shadowVertices,0);delete globalThis.window;});

test('continuous campaign: ride three opening checkpoints, walk three northern checkpoints, choose ending and recover',()=>{
 const {renderer}=fixture();const s=newState();let ticks=0;
 for(const p of landmarks){
  while(s.z<p.z-2&&ticks++<6000){
   const targetZ=Math.min(p.z+5,s.z+8),targetYaw=Math.atan2(roadX(targetZ)-s.x,targetZ-s.z),error=Math.atan2(Math.sin(targetYaw-s.yaw),Math.cos(targetYaw-s.yaw));
   step(s,{throttle:s.speed<9?1:0,brake:s.speed>11?.5:0,turn:Math.max(-1,Math.min(1,error*3)),reverse:false},.05,renderer.collision);
   assert.equal(recoveryNeeded(s,renderer.collision),false);
  }
  for(let i=0;i<80&&s.speed>.5;i++)step(s,{brake:1,reverse:false},.05,renderer.collision);
  assert.ok(Math.hypot(s.x-p.x,s.z-p.z)<22,`Unreachable ${p.name}: ${s.x},${s.z}`);
  assert.ok(interact(s).ok);
 }
 assert.equal(s.stage,3);assert.ok(s.elapsed>30);assert.ok(s.fuel>0);
 assert.ok(toggleMount(s,renderer.collision).ok);
 // Test-only route planner. Every movement uses actual pedestrian controls and collision checks.
 function walkTo(goal){
  const origin={x:s.x,z:s.z},size=2,cell=(i,j)=>({x:origin.x+i*size,z:origin.z+j*size}),key=(i,j)=>`${i},${j}`,dist=p=>Math.hypot(p.x-goal.x,p.z-goal.z),start={i:0,j:0,g:0,f:dist(origin),parent:null};
  const open=[start],best=new Map([['0,0',0]]);let end=null,visited=0;
  const blocked=(x,z)=>footBlocked(x,z,renderer.collision,s.parked);
  while(open.length&&visited++<50000){open.sort((a,b)=>b.f-a.f);const n=open.pop(),p=cell(n.i,n.j);if(n.g!==best.get(key(n.i,n.j)))continue;if(dist(p)<12){end=n;break;}for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const i=n.i+di,j=n.j+dj,q=cell(i,j),g=n.g+Math.hypot(di,dj)*size,k=key(i,j);if(g>=(best.get(k)??Infinity))continue;let clear=true;for(let t=.1;t<=1.001;t+=.1){if(blocked(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t)){clear=false;break;}}if(!clear)continue;best.set(k,g);open.push({i,j,g,f:g+dist(q),parent:n});}}
  assert.ok(end,`No walk route to ${goal.name}`);const path=[];for(let n=end;n.parent;n=n.parent)path.unshift(cell(n.i,n.j));
  for(const q of path){let attempts=0;while(Math.hypot(q.x-s.x,q.z-s.z)>.035&&attempts++<180){const d=Math.hypot(q.x-s.x,q.z-s.z),yaw=Math.atan2(q.x-s.x,q.z-s.z),e=Math.atan2(Math.sin(yaw-s.yaw),Math.cos(yaw-s.yaw));step(s,{turn:Math.max(-1,Math.min(1,e/(1.9*.05))),throttle:Math.abs(e)<.09?Math.min(1,d/(4.5*.05)):0,sprint:true},.05,renderer.collision);assert.equal(recoveryNeeded(s,renderer.collision),false);discoverEvent(s);}assert.ok(attempts<180,`Stuck walking to ${q.x},${q.z}`);}
  assert.ok(dist(s)<22);step(s,{},.05,renderer.collision);
 }
 for(const id of ['gate','observatory','shelter']){const goal=sites.find(p=>p.id===id);assert.equal(objective(s,landmarks).id,id);walkTo(goal);let r=interact(s);assert.ok(r.ok,r.text);if(id==='shelter'&&!r.decision&&r.text.startsWith('Tomás:')){console.log('Continuous campaign: first meeting with Tomás, then final decision');r=interact(s);assert.ok(r.ok,r.text);}if(id==='observatory'){assert.equal(r.decision,'tune');assert.ok(decide(s,'tune','47').ok);}if(id==='shelter'){assert.equal(r.decision,'ending');assert.ok(decide(s,'ending','silence').ok);}}
 assert.equal(s.campaign.ending,'silence');assert.equal(objective(s,landmarks),null);s.fuel=0;assert.ok(recoverExpedition(s,renderer.collision).ok);assert.equal(recoveryNeeded(s,renderer.collision),false);assert.equal(s.stage,3);delete globalThis.window;
});

 test('imported GLB fuel prop uploads and draws only until collected',()=>{const {renderer,buffers,draws}=fixture();assert.equal(buffers[4].length,2520*10);const item=resources.find(r=>r.kind==='fuel');const s=newState();Object.assign(s,{onFoot:true,x:item.x,z:item.z-3.5,parked:null});renderer.draw(s,{...opts,quality:.75});assert.ok(buffers[4].tags.has(100));assert.equal(draws.filter(d=>d.n===180).length,14);const before=draws.length;s.collected.push(item.id);renderer.draw(s,{...opts,quality:.75});assert.ok(!draws.slice(before).some(d=>d.n===180));delete globalThis.window;});

test('actor LOD uses packed draw ranges in main, mirror and shadow passes',()=>{
 const {renderer,draws}=fixture();const s=newState();s.elapsed=5760;
 s.life=s.life.filter(a=>a.id==='deer');s.life[0].x=s.x;s.life[0].z=s.z+40;
 const settings={...opts,shadows:true};
 for(let i=0;i<4;i++){s.elapsed+=.25;renderer.draw(s,{...settings,actorLOD:false});}
 // Mirror refreshes on frame 4; all three passes use the high-detail mesh.
 const high=renderer.stats;assert.ok(high.actorVertices>0&&high.mirrorActorVertices>0&&high.shadowActorVertices>0);
 const start=draws.length;for(let i=0;i<4;i++){s.elapsed+=.25;renderer.draw(s,settings);}
 const low=renderer.stats;assert.equal(low.farActors,1);assert.ok(low.actorVertices<high.actorVertices*.55);assert.equal(low.actorVertices,low.mirrorActorVertices);assert.equal(low.actorVertices,low.shadowActorVertices);
 assert.ok(draws.slice(start).some(d=>d.first===high.actorVertices&&d.n===low.actorVertices&&!d.offscreen));
 assert.ok(draws.slice(start).some(d=>d.first===high.actorVertices&&d.n===low.actorVertices&&d.offscreen));
 s.life[0].z=s.z+5;renderer.draw(s,settings);assert.equal(renderer.stats.farActors,0);assert.equal(renderer.stats.actorVertices,high.actorVertices);delete globalThis.window;
});

test('world LOD reduces submitted landscape geometry without changing obstacles',()=>{
 const {renderer}=fixture(),s=newState();s.z=130;s.x=roadX(s.z);s.yaw=0;s.camera=1;
 renderer.draw(s,{...opts,worldLOD:false});const full=renderer.stats;
 renderer.draw(s,opts);const reduced=renderer.stats;
 assert.ok(reduced.worldVertices<full.worldVertices*.85);assert.equal(reduced.totalWorldVertices,full.totalWorldVertices);
 assert.equal(createHash('sha256').update(JSON.stringify(renderer.obstacles.filter(o=>o.z<1230))).digest('hex'),'5f5ec7cc227345fc3a73702e51db714c23803ff9c18b9fa5ac0a7c7677b85711');delete globalThis.window;
});

test('static indexed world uses smaller GPU storage and retains indexed passes',()=>{
 const {renderer,draws}=fixture(),s=newState();s.elapsed=5760;renderer.draw(s,{...opts,shadows:true});const stats=renderer.stats;
 assert.ok(stats.storedWorldVertices<stats.totalWorldVertices);assert.ok(stats.worldGeometryBytes<stats.totalWorldVertices*40);
 assert.ok(draws.some(d=>d.indexed&&!d.offscreen));assert.ok(draws.some(d=>d.indexed&&d.offscreen));delete globalThis.window;
});

test('northern expansion can be ridden continuously through the quarry branch and saved',()=>{
 const {renderer}=fixture(),s=newState(),r=routes.find(p=>p.id==='highland');
 s.z=1240;s.x=roadX(s.z);s.yaw=Math.atan2(roadX(s.z+2)-s.x,2);
 const startFuel=s.fuel;let ticks=0;
 while(s.z<1830&&ticks++<4000){
  const targetZ=s.z+8,targetX=targetZ>=r.start&&targetZ<=r.end?routeX(r,targetZ):roadX(targetZ);
  const heading=Math.atan2(targetX-s.x,targetZ-s.z),error=Math.atan2(Math.sin(heading-s.yaw),Math.cos(heading-s.yaw));
  step(s,{throttle:s.speed<9?1:0,brake:s.speed>11?.5:0,turn:Math.max(-1,Math.min(1,error*3)),reverse:false},.05,renderer.collision);
  assert.equal(recoveryNeeded(s,renderer.collision),false);
  if(s.z>r.start+12&&s.z<r.end-12)assert.ok(Math.abs(s.x-routeX(r,s.z))<12,'Left authored branch');
 }
 assert.ok(s.z>=1830&&ticks<4000&&s.fuel<startFuel&&s.fuel>0);assert.equal(s.stage,0);
 const restored=validateSave({version:1,state:s});assert.ok(restored);assert.equal(restored.z,s.z);
 renderer.draw(restored,{...opts,quality:.75});assert.ok(renderer.stats.worldVertices>0);
 delete globalThis.window;
});

test('alpine route is continuously navigable and the new map can be saved',()=>{
 const {renderer}=fixture(),s=newState(),r=routes.find(p=>p.id==='alpine');
 s.z=1860;s.x=roadX(s.z);s.yaw=Math.atan2(roadX(s.z+2)-s.x,2);let ticks=0;
 while(s.z<2395&&ticks++<4000){
  const targetZ=s.z+8,targetX=targetZ>=r.start&&targetZ<=r.end?routeX(r,targetZ):roadX(targetZ);
  const heading=Math.atan2(targetX-s.x,targetZ-s.z),error=Math.atan2(Math.sin(heading-s.yaw),Math.cos(heading-s.yaw));
  step(s,{throttle:s.speed<9?1:0,brake:s.speed>11?.5:0,turn:Math.max(-1,Math.min(1,error*3)),reverse:false},.05,renderer.collision);
  assert.equal(recoveryNeeded(s,renderer.collision),false);
  if(s.z>r.start+12&&s.z<r.end-12)assert.ok(Math.abs(s.x-routeX(r,s.z))<12,'Left alpine branch');
 }
 assert.ok(s.z>=2395&&ticks<4000&&s.fuel>0);assert.equal(s.stage,0);
 const restored=validateSave({version:1,state:s});assert.ok(restored);assert.equal(restored.z,s.z);
 renderer.draw(restored,{...opts,quality:.75});assert.ok(renderer.stats.worldVertices>0);
 assert.equal(renderer.obstacles.filter(o=>o.z<1850).length,1239);
 console.log('ALPINE METRICS',JSON.stringify({obstacles:renderer.obstacles.length,legacyHash:createHash('sha256').update(JSON.stringify(renderer.obstacles.filter(o=>o.z<1850))).digest('hex'),ticks,seconds:ticks*.05,...renderer.stats}));
 delete globalThis.window;
});
