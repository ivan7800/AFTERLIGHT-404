import test from 'node:test';import assert from 'node:assert/strict';
import {routes,routeX,routeSlope,roadX,roadSlope,sites,bounds,roadDistance,collisionIndex,accessStart,accessDistance,regionAt} from '../src/world.js';
import {height,surfaceAt,newState,step,interact,validateSave} from '../src/sim.js';
test('all seven branches connect tangentially to the original road and remain in bounds',()=>{assert.equal(routes.length,8);for(const r of routes.slice(1)){for(const z of [r.start,r.end]){assert.ok(Math.abs(routeX(r,z)-roadX(z))<1e-8);assert.ok(Math.abs(routeSlope(r,z)-roadSlope(z))<1e-8);}for(let z=r.start;z<=r.end;z+=2){const x=routeX(r,z);assert.ok(x>bounds.minX&&x<bounds.maxX);assert.ok(roadDistance(x,z)<1e-8);assert.equal(surfaceAt(x,z).grip,1);assert.ok(Number.isFinite(height(x,z)));}assert.ok(Math.abs(routeX(r,(r.start+r.end)/2)-roadX((r.start+r.end)/2))>100);}});
test('twenty-five distinct optional discoveries, no main quest advancement',()=>{const s=newState();assert.equal(new Set(sites.map(p=>p.id)).size,25);for(const p of sites){s.x=p.x;s.z=p.z;step(s,{},.01);assert.ok(s.discovered.includes(p.id));assert.equal(interact(s).ok,true);assert.equal(s.stage,0);step(s,{},.01);}assert.equal(s.discovered.length,25);});
test('fuel station refills once and persists after reload',()=>{let p=sites.find(p=>p.kind==='fuel'),s=newState();Object.assign(s,{x:p.x,z:p.z,fuel:30});assert.equal(interact(s).ok,true);assert.equal(s.fuel,100);s.fuel=20;s=validateSave({version:1,state:s});assert.ok(s.resupplied);assert.ok(s.discovered.includes(p.id));interact(s);assert.equal(s.fuel,20);});
test('new northern bounds valid; legacy saves default optional progress',()=>{let s=newState();delete s.discovered;delete s.resupplied;let a=validateSave({version:1,state:s});assert.deepEqual(a.discovered,[]);assert.equal(a.resupplied,false);a.z=1170;assert.ok(validateSave({version:1,state:a}));a.z=3301;assert.equal(validateSave({version:1,state:a}),null);});
test('invalid discovery identifiers and duplicates discarded',()=>{let s=newState();s.discovered=['fuel','fuel','unknown'];s.resupplied='yes';let a=validateSave({version:1,state:s});assert.deepEqual(a.discovered,['fuel']);assert.equal(a.resupplied,false);});
test('spatial collision index matches brute force at cell boundaries',()=>{let obs=[{x:32,z:-32,r:3},{x:-1,z:0,r:40},{x:71,z:72,r:4}],idx=collisionIndex(obs);for(let x=-65;x<100;x+=.9)for(let z=-65;z<100;z+=2.9){const hit=o=>(x-o.x)**2+(z-o.z)**2<(o.r+.55)**2;assert.deepEqual(idx.near(x,z).filter(hit),obs.filter(hit));}});

test('all site driveways have finite gentle terrain and gravel or road traction',()=>{for(const p of sites){const start=accessStart(p);for(let x=Math.min(start,p.x);x<=Math.max(start,p.x);x+=.5){assert.equal(accessDistance(x,p.z),0);assert.ok(surfaceAt(x,p.z).grip>=.72);assert.ok(Math.abs(height(x,p.z)-height(x+.5,p.z))<.2);}}});

test('alpine region rises gradually, has distinct sites and preserves the earlier boundary',()=>{
 assert.equal(regionAt(1849),'Frontera norte');assert.equal(regionAt(1850),'Cordillera Blanca');
 const road=routes.find(r=>r.id==='alpine');assert.equal(road.start,1890);assert.equal(road.end,2390);
 const start=height(roadX(1850),1850),end=height(roadX(2390),2390);assert.ok(end>start+25);
 for(let z=1850;z<2400;z+=.5)assert.ok(Math.abs(height(roadX(z+.5),z+.5)-height(roadX(z),z))<.2);
 for(const id of ['needles','chapel','relay']){const p=sites.find(p=>p.id===id);assert.ok(p&&p.z>=1850&&p.z<bounds.maxZ);}
});
