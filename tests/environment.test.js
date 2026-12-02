import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,validateSave} from '../src/sim.js';
import {environmentScenes,nearEnvironment,inspectEnvironment,environmentProgress,storyJournal} from '../src/story.js';
import {anomalies,anomalyAt,anomalyThreat} from '../src/anomalies.js';
import {sites} from '../src/world.js';
test('all 15 authored site records are optional, local, one-time and persist through the existing save format',()=>{
 let s=newState();assert.equal(environmentScenes.length,sites.filter(p=>p.z<2400).length);assert.equal(new Set(environmentScenes.map(x=>x.id)).size,15);
 for(const b of environmentScenes){Object.assign(s,{x:b.x,z:b.z,stage:0,onFoot:true,walkSpeed:0,campaign:{progress:0,ending:null}});assert.equal(nearEnvironment(s),null);
  s.stage=3;s.campaign.progress=2;s.onFoot=false;assert.equal(inspectEnvironment(s),null);s.onFoot=true;s.walkSpeed=1;assert.equal(inspectEnvironment(s),null);
  s.walkSpeed=0;s.x+=9;assert.equal(inspectEnvironment(s),null);s.x=b.x;assert.equal(inspectEnvironment(s).id,b.id);assert.equal(inspectEnvironment(s),null);}
 s=validateSave({version:1,state:s});assert.deepEqual(environmentProgress(s),{count:15,total:15});assert.equal(storyJournal(s).filter(b=>b.id.startsWith('env-')).length,15);
});
test('seven new phenomena have distinct visual styles and bounded spatial activation without new animal threat',()=>{
 const s=newState();s.stage=3;s.campaign.progress=2;const added=anomalies.slice(5);assert.equal(added.length,7);
 assert.deepEqual(added.map(a=>a.style),[3,4,5,6,7,8,9]);
 for(const a of added){Object.assign(s,{x:a.x,z:a.z});assert.equal(anomalyAt(s).id,a.id);assert.equal(anomalyThreat(a,a),null);s.z+=81;assert.notEqual(anomalyAt(s)?.id,a.id);}
});
