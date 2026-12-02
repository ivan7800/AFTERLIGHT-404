import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,validateSave} from '../src/sim.js';
import {tapeScenes,nearTape,collectTape,tapeJournal,tapeProgress,broadcastScenes,discoverBroadcast,storyJournal} from '../src/story.js';
import {createNarrator} from '../src/narration.js';
test('eight cassettes require chapter, stationary foot exploration and correct interior; restore without duplicates',()=>{
 let s=newState();assert.equal(tapeScenes.length,8);
 for(const b of tapeScenes){Object.assign(s,{x:b.x,z:b.z,stage:0,onFoot:true,walkSpeed:0,campaign:{progress:0,ending:null}});assert.equal(nearTape(s),null);
  s.stage=3;s.campaign.progress=2;s.onFoot=false;assert.equal(collectTape(s),null);s.onFoot=true;s.walkSpeed=1;assert.equal(collectTape(s),null);s.walkSpeed=0;s.x+=20;assert.equal(collectTape(s),null);s.x=b.x;assert.equal(collectTape(s).id,b.id);assert.equal(collectTape(s),null);}
 s=validateSave({version:1,state:s});assert.deepEqual(tapeProgress(s),{count:8,total:8});assert.equal(tapeJournal(s).length,8);
});
test('four optional bulletins require radio, riding, proximity and story progress, then persist',()=>{
 let s=newState();assert.equal(broadcastScenes.length,4);for(const b of broadcastScenes){Object.assign(s,{x:b.x,z:b.z,stage:0,campaign:{progress:0,ending:null},onFoot:false});assert.equal(discoverBroadcast(s,true),null);
 s.stage=3;s.campaign.progress=2;assert.equal(discoverBroadcast(s,false),null);s.onFoot=true;assert.equal(discoverBroadcast(s,true),null);s.onFoot=false;assert.equal(discoverBroadcast(s,true).id,b.id);assert.equal(discoverBroadcast(s,true),null);}
 s=validateSave({version:1,state:s});assert.equal(storyJournal(s).filter(b=>b.id.startsWith('fm-')).length,4);
});
test('narration rejects remote voices and supports explicit stop and completion with a local Spanish voice',()=>{
 class U{constructor(text){this.text=text;}}
 let voices=[{lang:'es-ES',localService:false}],last,cancel=0;const speech={getVoices:()=>voices,speak:u=>{last=u;},cancel:()=>cancel++};const n=createNarrator({speech,Utterance:U});
 assert.equal(n.speak('hola',35),false);voices.push({lang:'es-ES',localService:true});assert.ok(n.speak('hola',35));assert.equal(last.voice.localService,true);assert.ok(n.speaking);last.onend();assert.equal(n.speaking,false);assert.ok(n.speak('hola',35));n.stop();assert.equal(cancel,1);assert.equal(n.speaking,false);
});
