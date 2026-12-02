import test from 'node:test';
import assert from 'node:assert/strict';
import {PBR_GLSL} from '../src/pbr.js';
import {FS,SKYF,cockpit} from '../src/render.js';
import {audioTargets} from '../src/audio.js';
import {newState} from '../src/sim.js';
import {rooms} from '../src/rooms.js';

test('atmosphere is composed once outside shared PBR lighting',()=>{
 assert.ok(!PBR_GLSL.includes('float fog='));
 assert.equal((FS.match(/regionalGrade\(applyAtmosphere\(surface\)\)/g)||[]).length,2);
 assert.ok(FS.includes('finalColor=applyAtmosphere(finalColor)'));
});
test('cockpit stays inside original camera-space envelope and geometry budget',()=>{
 const m=cockpit();assert.equal(m.a.length%30,0);assert.ok(m.a.length/30<65000);
 for(let i=0;i<m.a.length;i+=10){const [x,y,z]=m.a.slice(i,i+3);assert.ok(Math.abs(x)<1.32&&y>=-1.28&&y<=.23&&z>=-2.08&&z<-.35);}
});
test('shelter attenuates rain and changes its filter without affecting mute',()=>{
 const r=rooms[0],s=newState();s.onFoot=true;s.x=r.x;s.z=r.z;s.elapsed=100;
 const inside=audioTargets(s,100,true);s.x=r.x+r.w;s.z=r.z;
 const outside=audioTargets(s,100,true);assert.equal(inside.rainCutoff,650);assert.equal(outside.rainCutoff,1100);
 assert.ok(inside.rain<outside.rain);assert.equal(audioTargets(s,100,false).rain,0);
 assert.equal(audioTargets(s,0,true).rain,0);
});
test('halo uses derivative-based stationary echo without a new time modulation',()=>{
 const halo=SKYF.slice(SKYF.indexOf('if(anomalyStyle<.5)'),SKYF.indexOf('else if(anomalyStyle<1.5)'));
 assert.ok(halo.includes('fwidth(angle)')&&halo.includes('echo'));assert.ok(!halo.includes('time'));
});
