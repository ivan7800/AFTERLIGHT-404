import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,interact,validateSave,landmarks,step} from '../src/sim.js';
import {objective,decisionOptions,decide,campaignLength,completedChapters,narrativeJournal,beyondChapters,endingFor} from '../src/campaign.js';
import {sites,routes,bounds,regionAt,roadX} from '../src/world.js';
import {resources,rooms} from '../src/explore.js';
import {relayPoint} from '../src/room-controls.js';
import {encodeSave,decodeSave} from '../src/savefile.js';
import {basin,waterBlocked,height} from '../src/terrain.js';
const at=(s,p,foot=false)=>Object.assign(s,{x:p.x,z:p.z,speed:0,onFoot:foot,walkSpeed:0,parked:foot?{x:p.x+9,z:p.z,yaw:0}:null});
const site=id=>sites.find(p=>p.id===id);
const save=s=>validateSave({version:1,state:JSON.parse(JSON.stringify(s))});
function ready(){const s=newState();s.stage=3;s.campaign={progress:2,ending:null,frontier:3};s.collected=['pump-1','quarry-1','rail-0','chapel-0','relay-0'];s.relayAligned=true;at(s,site('relay'));return s;}
test('optional expansion begins at calibrated relay, three clue puzzles and all four endings preserve saves',()=>{
 for(const ending of ['silence','keep','broadcast','witness']){let s=ready();assert.ok(decide(s,'ending','beyond').ok);assert.equal(campaignLength(s),14);assert.equal(completedChapters(s),10);assert.ok(s.fuel>=75);
 for(const [i,ch] of beyondChapters.entries()){assert.equal(objective(s,landmarks).index,10+i);at(s,site(ch.site));assert.equal(decide(s,'beyond',ch.answer||ending).ok,false);const note=resources.find(r=>r.id===ch.note);at(s,note,true);assert.ok(interact(s).ok);at(s,site(ch.site));assert.equal(interact(s).decision,'beyond');if(i<3){assert.equal(decide(s,'beyond','wrong').ok,false);assert.ok(decide(s,'beyond',ch.answer).ok);s=save(s);assert.equal(s.campaign.beyond,i+1);}}
 if(ending==='broadcast'||ending==='witness'){s.collected.push('village-1','fuel-1','shelter-2');s.met=['ines','tomas'];}if(ending==='witness'){assert.equal(decisionOptions(s,'beyond').find(o=>o.id==='witness').disabled,true);s.discovered=sites.filter(p=>p.z>=2400).map(p=>p.id);}
 assert.ok(decide(s,'beyond',ending).ok,ending);s=save(s);assert.equal(s.campaign.ending,ending);assert.equal(completedChapters(s),14);assert.equal(narrativeJournal(s,landmarks).length,14);assert.ok(endingFor(s).title);assert.equal(objective(s,landmarks),null);}
});
test('forged beyond progress and secret ending are rejected; original campaigns remain intact',()=>{let s=ready();s.campaign={progress:3,ending:'witness',frontier:3,beyond:3};s=save(s);assert.equal(s.campaign.beyond,0);assert.equal(s.campaign.ending,null);s=ready();assert.ok(decide(s,'ending','keep').ok);assert.deepEqual(save(s).campaign,{progress:3,ending:'keep',frontier:3});});
test('two new cartographic regions and basin share finite terrain and water collisions',()=>{assert.equal(bounds.maxZ,3300);assert.equal(sites.length,25);assert.equal(routes.length,10);assert.equal(regionAt(2600),'Cuenca de Santa Lucía');assert.equal(regionAt(3000),'Altiplano del horizonte');assert.ok(Number.isFinite(height(-348,2600)));assert.ok(waterBlocked(-348,2600));assert.ok(!waterBlocked(roadX(2600),2600));assert.ok(basin.y>height(-348,2600));});

test('all fourteen chapters progress from a new expedition using real interaction and backup APIs',()=>{
 let s=newState();const reload=()=>{s=decodeSave(encodeSave(s));assert.ok(s);};
 const move=(p,foot=false)=>at(s,p,foot);
 const collect=id=>{move(resources.find(r=>r.id===id),true);assert.ok(interact(s).ok,id);assert.ok(s.collected.includes(id));reload();};
 for(const [i,p] of landmarks.entries()){assert.equal(objective(s,landmarks).index,i);move(p);assert.ok(interact(s).ok);reload();}
 move(site('gate'));assert.ok(interact(s).ok);reload();move(site('observatory'));assert.equal(interact(s).decision,'tune');assert.equal(decide(s,'tune','83').ok,false);assert.ok(decide(s,'tune','47').ok);reload();
 for(const id of ['village-1','fuel-1','shelter-2'])collect(id);
 for(const id of ['ines','tomas']){move(s.life.find(a=>a.id===id),true);assert.ok(interact(s).ok);reload();assert.ok(s.met.includes(id));}
 move(site('shelter'));assert.equal(interact(s).decision,'ending');assert.ok(decide(s,'ending','north').ok);reload();
 for(const [i,id] of ['pump-1','quarry-1','rail-0'].entries()){assert.equal(objective(s,landmarks).index,6+i);collect(id);}
 collect('chapel-0');collect('relay-0');move(relayPoint(rooms.find(r=>r.id==='relay')),true);assert.ok(interact(s).ok);assert.ok(s.relayAligned);reload();
 move(site('relay'));assert.equal(interact(s).decision,'ending');assert.ok(decide(s,'ending','beyond').ok);reload();
 for(const p of sites.filter(p=>p.z>=2400)){move(p);step(s,{},.01);assert.ok(s.discovered.includes(p.id));reload();}
 for(const [i,ch] of beyondChapters.entries()){assert.equal(objective(s,landmarks).index,10+i);collect(ch.note);move(site(ch.site));assert.equal(interact(s).decision,'beyond');if(ch.answer){assert.ok(decide(s,'beyond',ch.answer).ok);reload();}}
 // Discoveries are normally recorded by movement; the site interaction also records them.
 assert.equal(s.discovered.filter(id=>sites.some(p=>p.id===id&&p.z>=2400)).length,10);
 assert.equal(decisionOptions(s,'beyond').find(o=>o.id==='witness').disabled,false);assert.ok(decide(s,'beyond','witness').ok);reload();
 assert.equal(completedChapters(s),14);assert.equal(campaignLength(s),14);assert.equal(narrativeJournal(s,landmarks).length,14);assert.equal(endingFor(s).title,'Los testigos del horizonte');
});
