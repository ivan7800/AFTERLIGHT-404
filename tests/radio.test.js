import test from 'node:test';
import assert from 'node:assert/strict';
import {tracks} from '../src/radio-catalog.js';
import {stations,radioSettings,pickTrack,radioLevel,createRadio} from '../src/radio.js';
test('radio catalogue has four nonempty stations, attribution and safe unique asset IDs',()=>{
 assert.equal(tracks.length,30);assert.equal(new Set(tracks.map(t=>t.id)).size,tracks.length);
 for(const t of tracks){assert.match(t.id,/^[a-z0-9-]+$/);assert.equal(t.license,'CC BY 4.0');assert.ok(t.artist&&t.source.startsWith('https://')&&t.download.endsWith('.mp3'));}
 for(const s of stations.filter(s=>s.id!=='signal'))assert.equal(tracks.filter(t=>t.station===s.id).length,s.id==='desert'?6:8);
});
test('shuffle excludes last track, soundtrack station has no MP3 and preference migration is bounded',()=>{
 for(const s of stations.filter(s=>s.id!=='signal')){const a=pickTrack(s.id,null,()=>0);assert.notEqual(pickTrack(s.id,a.id,()=>0).id,a.id);}
 assert.equal(pickTrack('signal'),null);assert.deepEqual(radioSettings({station:'invalid',volume:999}),{station:'roadhouse',volume:100});
 assert.equal(radioLevel(0,1),0);assert.ok(radioLevel(50,1)<radioLevel(50,0));
});
test('lazy media, pause, original score selection and no external source',async()=>{
 let made=0;const media={paused:true,ended:false,readyState:4,volume:0,currentTime:0,addEventListener(){},pause(){this.paused=true;},play(){this.paused=false;return Promise.resolve();}};
 const r=createRadio({makeMedia:()=>{made++;return media;},random:()=>0});
 assert.equal(made,0);r.update({active:true,strength:0,dt:.1});assert.equal(made,0);
 r.toggle();await Promise.resolve();assert.equal(made,1);assert.ok(media.src.endsWith('/radio-assets/rockapalooza.mp3'));assert.ok(r.audible);
 const first=r.status.track;r.next();assert.notEqual(r.status.track,first);
 r.update({active:false,strength:0,dt:.1});assert.equal(r.audible,false);
 r.configure({station:'signal',volume:100});r.update({active:true,strength:0,dt:.1});assert.equal(r.audible,false);
});

test('near end fades down, failed playback is bounded and retry is manual',async()=>{
 let playCalls=0,fail=true;
 const media={paused:true,ended:false,readyState:4,volume:0,currentTime:0,duration:180,addEventListener(){},pause(){this.paused=true;},play(){playCalls++;if(fail)return Promise.reject(Error('blocked'));this.paused=false;return Promise.resolve();}};
 const r=createRadio({makeMedia:()=>media,random:()=>0}),active={active:true,strength:0,dt:.1};r.update(active);r.toggle();
 await Promise.resolve();await Promise.resolve();assert.equal(r.status.failed,true);
 for(let i=0;i<20;i++)r.update(active);assert.equal(playCalls,1);
 fail=false;r.toggle();r.toggle();await Promise.resolve();for(let i=0;i<20;i++)r.update(active);
 const full=media.volume;media.currentTime=179.9;for(let i=0;i<20;i++)r.update(active);assert.ok(media.volume<full*.1);
});
