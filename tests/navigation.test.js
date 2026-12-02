import test from 'node:test';
import assert from 'node:assert/strict';
import {planLocalPath,clearSegment,npcRoutine} from '../src/navigation.js';
import {actors,updateLife} from '../src/life.js';
import {newState,interact,validateSave} from '../src/sim.js';
import {footBlocked} from '../src/explore.js';
test('local A* takes a deterministic safe detour around a solid obstacle',()=>{
 const start=[0,0],goal=[8,0],blocked=(x,z)=>Math.abs(x-4)<1.4&&Math.abs(z)<2.5;
 const path=planLocalPath(start,goal,blocked);assert.ok(path.length>1);assert.deepEqual(path,planLocalPath(start,goal,blocked));assert.deepEqual(path.at(-1),goal);let from=start;for(const p of path){assert.ok(clearSegment(from,p,blocked));from=p;}assert.ok(path.some(p=>Math.abs(p[1])>=2.5));
});
test('planner uses direct paths and rejects enclosed or distant destinations',()=>{
 assert.deepEqual(planLocalPath([0,0],[3,0],()=>false),[[3,0]]);assert.equal(planLocalPath([0,0],[35,0],()=>false),null);assert.equal(planLocalPath([0,0],[3,0],(x,z)=>Math.hypot(x,z)>1),null);
 assert.equal(planLocalPath([0,0],[4,0],(x,z)=>Math.abs(x-2)<.5&&Math.abs(z)<100),null);
});
test('NPC routines differ by character, rain and night',()=>{
 const day={rain:0,night:0},night={rain:0,night:1},rain={rain:.85,night:0};assert.equal(npcRoutine('ines',day).mode,'patrol');assert.equal(npcRoutine('ines',rain).mode,'shelter');assert.equal(npcRoutine('ines',night).mode,'rest');assert.equal(npcRoutine('tomas',night).mode,'watch');assert.notEqual(npcRoutine('ines',rain).anchor,npcRoutine('tomas',rain).anchor);
});
test('Ines navigates around a blocking proxy rather than skipping her destination',()=>{
 const s=newState(),a=s.life.find(a=>a.id==='ines'),def=actors.find(a=>a.id==='ines'),goal=def.points[1],start=[a.x,a.z];s.life=[a];const obs=[{x:(a.x+goal[0])/2,z:(a.z+goal[1])/2,r:1.05}];let arrived=false;
 for(let i=0;i<600;i++){updateLife(s,.05,obs);assert.equal(footBlocked(a.x,a.z,obs),false);if(Math.hypot(a.x-goal[0],a.z-goal[1])<.5){arrived=true;break;}assert.equal(a.target,1);}
 assert.ok(arrived,JSON.stringify({start,goal,x:a.x,z:a.z,target:a.target}));
});
test('conversation interrupts and resumes routine, encounter persists without transient path',()=>{
 const s=newState(),a=s.life.find(a=>a.id==='ines');s.life=[a];Object.assign(s,{onFoot:true,x:a.x-2,z:a.z,parked:{x:a.x-15,z:a.z,yaw:0}});updateLife(s,.05);assert.equal(a.mode,'talk');assert.ok(interact(s).ok);assert.ok(s.met.includes('ines'));const target=a.target;s.x-=20;for(let i=0;i<20;i++)updateLife(s,.05);assert.equal(a.mode,'patrol');assert.equal(a.target,target);assert.deepEqual(validateSave({version:1,state:s}).met,['ines']);
});
test('blocked NPC waits, keeps her destination and resumes when the obstacle clears',()=>{
 const s=newState(),a=s.life.find(a=>a.id==='ines'),goal=actors.find(a=>a.id==='ines').points[1];s.life=[a];const obs=[{x:goal[0],z:goal[1],r:1.2}],start=[a.x,a.z];
 for(let i=0;i<80;i++)updateLife(s,.05,obs);assert.equal(a.target,1);assert.deepEqual([a.x,a.z],start);assert.ok(a.blocked>3);
 let arrived=false;for(let i=0;i<200;i++){updateLife(s,.05,[]);if(Math.hypot(a.x-goal[0],a.z-goal[1])<.5){arrived=true;break;}}assert.ok(arrived);assert.equal(a.target,1);assert.equal(a.blocked,0);
});
