import test from 'node:test';
import assert from 'node:assert/strict';
import {createStepTracker,footstepProfile,interactionProfile} from '../src/audio-feedback.js';
import {createAudio,audioTargets} from '../src/audio.js';
import {newState,step} from '../src/sim.js';
test('step tracker emits once per half cycle including wrap, never on a stationary frame',()=>{
 const t=createStepTracker(),s={onFoot:true,walkPhase:3,elapsed:1,walkSpeed:2.6};assert.equal(t.update(s,true),false);
 s.walkPhase=3.3;s.elapsed+=.05;assert.equal(t.update(s,true),true);assert.equal(t.update(s,true),false);
 s.walkPhase=6.1;s.elapsed+=.05;assert.equal(t.update(s,true),false);s.walkPhase=.2;s.elapsed+=.05;assert.equal(t.update(s,true),true);
 s.walkSpeed=0;s.elapsed+=.05;assert.equal(t.update(s,true),false);
});
test('pause, mute, state replacement, mount and discontinuity never replay steps',()=>{
 const t=createStepTracker(),s={onFoot:true,walkPhase:3,elapsed:1,walkSpeed:2.6};t.update(s,true);s.walkPhase=3.3;s.elapsed+=.05;assert.equal(t.update(s,false),false);assert.equal(t.update(s,true),false);
 const r={...s,walkPhase:6.1};assert.equal(t.update(r,true),false);r.walkPhase=.2;r.elapsed+=.05;assert.equal(t.update(r,true),true);
 r.onFoot=false;assert.equal(t.update(r,true),false);r.onFoot=true;assert.equal(t.update(r,true),false);t.reset();assert.equal(t.update(r,true),false);
 r.walkPhase=3.2;r.elapsed+=1;assert.equal(t.update(r,true),false);
});
test('surface, weather and interaction profiles are distinct and bounded',()=>{
 const dry=footstepProfile(1,null,0,2.6),wet=footstepProfile(1,null,1,2.6);assert.ok(wet.frequency<dry.frequency);assert.notDeepEqual(footstepProfile(.72,null,0,2.6),dry);assert.notDeepEqual(footstepProfile(.5,null,0,2.6),dry);assert.notDeepEqual(footstepProfile(1,'wood',0,2.6),footstepProfile(1,'stone',0,2.6));
 for(const kind of ['collect','door','switch','relay','mount','success','blocked','unknown']){const p=interactionProfile(kind);assert.ok(p.duration>0&&p.duration<.25&&p.gain>0&&p.gain<.2&&p.frequency>0);}
});
test('Web Audio graph emits bounded one-shots and gates effects on pause or mute',()=>{
 const sources=[],gains=[];const param=()=>({value:0,setTargetAtTime(v){this.value=v;},setValueAtTime(v){this.value=v;},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),connect(n){return n;},disconnect(){},start(){this.started=true;},stop(){this.stopped=true;}});
 let ctx;globalThis.AudioContext=class{constructor(){ctx=this;this.state='running';this.currentTime=1;this.sampleRate=8000;this.destination=node();}createGain(){const n=node();gains.push(n);return n;}createBiquadFilter(){return node();}createOscillator(){return node();}createBuffer(){return {getChannelData:()=>new Float32Array(24000)};}createBufferSource(){const n=node();sources.push(n);return n;}resume(){return Promise.resolve();}};
 try{const a=createAudio(),s=newState();s.onFoot=true;s.walkSpeed=2.6;s.walkPhase=3;s.elapsed=1;a.update(s,100,true);assert.equal(sources.length,1);s.walkPhase=3.3;s.elapsed+=.05;a.update(s,100,true);assert.equal(sources.length,2);a.update(s,100,true);assert.equal(sources.length,2);assert.equal(audioTargets(s,100,true).road,0);a.cue('door',100);assert.equal(sources.length,3);a.cue('door',100);assert.equal(sources.length,3);ctx.currentTime+=.2;a.cue('switch',0);assert.equal(sources.length,3);a.update(s,100,false);assert.equal(gains[7].gain.value,0);a.reset();a.update(s,100,true);assert.equal(sources.length,3);ctx.state='suspended';a.cue('door',100);assert.equal(sources.length,3);}finally{delete globalThis.AudioContext;}
});
test('RC28 walking simulation produces footsteps from distance and stops at obstacles',()=>{
 const s=newState();s.onFoot=true;s.parked=null;s.yaw=0;const tracker=createStepTracker();tracker.update(s,true);let pulses=0;const startZ=s.z;
 for(let i=0;i<80;i++){step(s,{throttle:1},.05);if(tracker.update(s,true))pulses++;}
 const distance=s.z-startZ;assert.ok(distance>8);assert.ok(Math.abs(pulses-distance/(Math.PI/4))<=1);
 const wall=[{x:s.x,z:s.z+.8,r:.5}];for(let i=0;i<20;i++){step(s,{throttle:1},.05,wall);tracker.update(s,true);}assert.equal(s.walkSpeed,0);for(let i=0;i<20;i++){step(s,{throttle:1},.05,wall);assert.equal(tracker.update(s,true),false);}
});
