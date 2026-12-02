import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,interact,validateSave} from '../src/sim.js';
import {storyScenes,witnessScenes,discoverStory,storyJournal} from '../src/story.js';
import {encodeSave,decodeSave} from '../src/savefile.js';
const save=s=>decodeSave(encodeSave(s));
const at=(s,b)=>Object.assign(s,{x:b.x,z:b.z});
test('nine radio scenes are unique, gated by story chapter and spatial arrival, never repeat',()=>{
 let s=newState();assert.equal(new Set([...storyScenes,...witnessScenes].map(b=>b.id)).size,11);const b=storyScenes[0];at(s,b);assert.equal(discoverStory(s),null);s.stage=1;s.x+=100;assert.equal(discoverStory(s),null);at(s,b);assert.equal(discoverStory(s).id,b.id);assert.equal(discoverStory(s),null);s=save(s);assert.deepEqual(s.story,[b.id]);assert.equal(discoverStory(s),null);assert.equal(storyJournal(s)[0].text,b.text);
 for(const beat of storyScenes.slice(1,4)){s.stage=Math.min(3,beat.chapter);s.campaign.progress=Math.max(0,beat.chapter-3);at(s,beat);assert.equal(discoverStory(s).id,beat.id);}assert.equal(s.story.length,4);
});
test('northern scenes require selected branch, correct chapter and calibrated signal for final radio message',()=>{
 const s=newState();s.stage=3;s.campaign.progress=2;const first=storyScenes[4];at(s,first);assert.equal(discoverStory(s),null);s.campaign.frontier=0;
 for(const beat of storyScenes.slice(4,8)){s.campaign.frontier=beat.north;at(s,beat);assert.equal(discoverStory(s).id,beat.id);assert.equal(discoverStory(s),null);}at(s,storyScenes[8]);assert.equal(discoverStory(s),null);s.relayAligned=true;assert.equal(discoverStory(s).id,'answer');assert.equal(discoverStory(s),null);
 s.collected=['pump-1','quarry-1','rail-0','chapel-0','relay-0'];const r=save(s);assert.deepEqual(r.story,s.story);assert.equal(r.campaign.frontier,3);assert.ok(r.relayAligned);
});
test('personal testimony requires the original encounter and corresponding document, and persists once',()=>{
 let s=newState();s.stage=3;s.campaign.progress=1;for(const b of witnessScenes){const a=s.life.find(a=>a.id===b.person);at(s,a);s.onFoot=true;s.parked={x:a.x+10,z:a.z,yaw:0};assert.ok(interact(s).ok);assert.ok(s.met.includes(b.person));assert.ok(!s.story.includes(b.id));interact(s);assert.ok(!s.story.includes(b.id));s.collected.push(b.note);assert.equal(interact(s).text,b.text);assert.ok(s.story.includes(b.id));assert.notEqual(interact(s).text,b.text);}s=save(s);assert.deepEqual(s.story,witnessScenes.map(b=>b.id));assert.equal(storyJournal(s).length,2);
});
test('legacy and invalid story records restore safely; epilogue keeps discovered scenes but cannot trigger new ones',()=>{
 let s=newState();delete s.story;assert.deepEqual(validateSave({version:1,state:s}).story,[]);s.stage=1;s.story=['key','key','bogus','stone','ines-memory',{}];assert.deepEqual(save(s).story,['key']);s.stage=3;s.campaign={progress:3,ending:'keep'};s.story=['key'];at(s,storyScenes[1]);assert.equal(discoverStory(s),null);assert.deepEqual(save(s).story,['key']);assert.equal(storyJournal(save(s)).length,1);
});
