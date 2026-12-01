import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,interact,validateSave,landmarks} from '../src/sim.js';
import {chapters,objective,secondary,decisionOptions,decide,narrativeJournal,endings,canBroadcast} from '../src/campaign.js';
import {sites} from '../src/world.js';
import {resources,rooms} from '../src/explore.js';
import {relayPoint} from '../src/room-controls.js';
import {discoverEvent} from '../src/life.js';
import {roadX} from '../src/world.js';
const at=(s,p)=>Object.assign(s,{x:p.x,z:p.z,speed:0,onFoot:false,parked:null});
const site=id=>sites.find(p=>p.id===id);
const save=s=>validateSave({version:1,state:JSON.parse(JSON.stringify(s))});
function opening(s){for(const [i,p] of landmarks.entries()){at(s,p);assert.equal(objective(s,landmarks).index,i);assert.ok(interact(s).ok);}return s;}
function tune(s){opening(s);at(s,site('gate'));assert.ok(interact(s).ok);at(s,site('observatory'));assert.equal(interact(s).decision,'tune');assert.ok(decide(s,'tune','47').ok);return s;}
function evidence(s){for(const p of resources.filter(p=>p.kind==='note')){at(s,p);s.onFoot=true;s.parked={x:p.x+10,z:p.z,yaw:0};assert.ok(interact(s).ok);assert.ok(s.collected.includes(p.id));}for(const id of ['ines','tomas']){const a=s.life.find(a=>a.id===id);at(s,a);s.onFoot=true;s.parked={x:a.x+10,z:a.z,yaw:0};assert.ok(interact(s).ok);assert.ok(s.met.includes(id));}}
test('six ordered chapters, no skipping, calibration requires location and correct frequency',()=>{let s=newState();assert.equal(chapters.length,6);at(s,site('shelter'));interact(s);assert.equal(s.stage,0);assert.equal(s.campaign.progress,0);assert.equal(decide(s,'ending','keep').ok,false);opening(s);assert.equal(objective(s,landmarks).index,3);at(s,site('observatory'));assert.equal(interact(s).decision,undefined);assert.equal(s.campaign.progress,0);at(s,site('gate'));s.speed=2;interact(s);assert.equal(s.campaign.progress,0);s.speed=0;assert.ok(interact(s).ok);assert.equal(s.campaign.progress,1);interact(s);assert.equal(s.campaign.progress,1);at(s,site('observatory'));assert.equal(objective(s,landmarks).index,4);assert.equal(interact(s).decision,'tune');assert.equal(interact(s).decision,'tune');assert.equal(decide(s,'tune','19').ok,false);assert.equal(decide(s,'tune','83').ok,false);assert.equal(s.campaign.progress,1);assert.equal(decide(s,'ending','keep').ok,false);s.x+=40;assert.equal(decide(s,'tune','47').ok,false);at(s,site('observatory'));assert.ok(decide(s,'tune','47').ok);assert.equal(objective(s,landmarks).index,5);assert.equal(s.campaign.progress,2);});
for(const id of ['silence','keep','broadcast'])test(`complete campaign via ${id}; ending immutable and saved`,()=>{let s=tune(newState());if(id==='broadcast')evidence(s);at(s,site('shelter'));assert.equal(interact(s).decision,'ending');assert.ok(decide(s,'ending',id).ok);assert.equal(s.campaign.ending,id);assert.equal(objective(s,landmarks),null);assert.equal(decide(s,'ending','silence').ok,false);assert.equal(narrativeJournal(s,landmarks).length,6);assert.deepEqual(narrativeJournal(s,landmarks).at(-1),endings[id]);s=save(s);assert.equal(s.campaign.ending,id);assert.equal(s.campaign.progress,3);assert.equal(objective(s,landmarks),null);});
test('third ending unlocks only with three collected documents and two conversations',()=>{let s=tune(newState());at(s,site('shelter'));assert.equal(decisionOptions(s,'ending').find(o=>o.id==='broadcast').disabled,true);assert.equal(decide(s,'ending','broadcast').ok,false);evidence(s);assert.ok(canBroadcast(s));assert.equal(secondary(s)[0].count,3);assert.equal(secondary(s)[1].count,2);s=save(s);assert.ok(canBroadcast(s));at(s,site('shelter'));assert.equal(decisionOptions(s,'ending').find(o=>o.id==='broadcast').disabled,false);assert.ok(decide(s,'ending','broadcast').ok);});
test('six side quests reflect actual collection, discoveries, conversations and events',()=>{const s=newState();assert.equal(secondary(s).length,6);assert.ok(secondary(s).every(q=>q.count===0));evidence(s);for(const p of sites){at(s,p);interact(s);}for(const z of [280,925]){at(s,{x:roadX(z),z});assert.ok(discoverEvent(s));}Object.assign(s,relayPoint(rooms.find(r=>r.id==='relay')),{onFoot:true,parked:{x:0,z:0,yaw:0}});assert.ok(interact(s).ok);assert.ok(s.relayAligned);assert.ok(secondary(save(s)).every(q=>q.count===q.total));});
test('legacy completed expedition resumes at chapter four; saves sanitize forged endings and progress',()=>{let s=opening(newState());delete s.campaign;s=save(s);assert.equal(objective(s,landmarks).index,3);assert.deepEqual(s.campaign,{progress:0,ending:null});s.campaign={progress:3,ending:'broadcast'};assert.deepEqual(save(s).campaign,{progress:2,ending:null});s.campaign={progress:3,ending:'__proto__'};assert.deepEqual(save(s).campaign,{progress:2,ending:null});s.stage=1;s.campaign={progress:3,ending:'keep'};assert.deepEqual(save(s).campaign,{progress:0,ending:null});});
test('checkpoint reload preserves gate clue and correct puzzle state',()=>{let s=opening(newState());at(s,site('gate'));interact(s);s=save(s);assert.match(narrativeJournal(s,landmarks).at(-1).text,/47/);at(s,site('observatory'));assert.equal(interact(s).decision,'tune');assert.ok(decide(s,'tune','47').ok);s=save(s);assert.equal(objective(s,landmarks).index,5);assert.match(narrativeJournal(s,landmarks).at(-1).text,/recuerdos/);});

test('nearby Tomás cannot permanently mask the final campaign interaction',()=>{
 const s=tune(newState()),a=s.life.find(a=>a.id==='tomas');at(s,a);s.onFoot=true;s.parked={x:a.x+10,z:a.z,yaw:0};
 assert.match(interact(s).text,/^Tomás:/);assert.ok(s.met.includes('tomas'));
 assert.equal(interact(s).decision,'ending');assert.ok(decide(s,'ending','silence').ok);
 assert.match(interact(s).text,/^Tomás:/);
});

 test('legacy broadcast ending does not require the frontier documents',()=>{
 const s=tune(newState());evidence(s);s.collected=s.collected.filter(id=>!['pump','quarry','rail','chapel','relay'].some(room=>id.startsWith(room+'-')));
 assert.ok(canBroadcast(s));assert.equal(secondary(s).find(q=>q.id==='frontier-records').count,0);at(s,site('shelter'));assert.ok(decide(s,'ending','broadcast').ok);assert.equal(save(s).campaign.ending,'broadcast');
 });
