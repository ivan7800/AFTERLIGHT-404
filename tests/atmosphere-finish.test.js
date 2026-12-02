import test from 'node:test';
import assert from 'node:assert/strict';
import {FS} from '../src/render.js';
import {PBR_GLSL} from '../src/pbr.js';

test('legacy, PBR props, bike and blended terrain share one atmospheric finish',()=>{
 const finish=FS.slice(FS.indexOf('vec3 finishSurface('),FS.indexOf('void main(){vec3 n='));
 assert.match(finish,/if\(!cockpit\)/);
 assert.match(finish,/float elevation=/);
 assert.match(finish,/anomalyStrength>0\./);
 assert.match(finish,/regionalGrade\(finalColor\)/);
 assert.equal((FS.match(/float fog=1\.-exp/g)||[]).length,1);
 assert.doesNotMatch(PBR_GLSL,/float fog=/);
 assert.match(FS,/shadePBR\(n,v,l,color\.xy\);outColor=vec4\(finishSurface\(surface\)/);
 assert.match(FS,/shadeBike\(n,v,l\);outColor=vec4\(finishSurface\(surface\)/);
 assert.match(FS,/finishSurface\(mix\(c,natural,naturalMix\)\)/);
});

test('rear camera receives only mirror glass tint, with graded fallback',()=>{
 const mirror=FS.slice(FS.indexOf('// Mirror texture already'),FS.indexOf('if(material==100)'));
 assert.match(mirror,/texture\(rearView,uv\)\.rgb/);
 assert.match(mirror,/regionalGrade\(skyColor\(/);
 assert.match(mirror,/return;/);
 assert.doesNotMatch(mirror,/finishSurface\(/);
});

test('PBR surface responds to the bounded interior light before emission',()=>{
 assert.match(PBR_GLSL,/interiorStrength>0\./);
 assert.match(PBR_GLSL,/lessThanEqual\(abs\(pos-interiorCenter\),interiorHalf\)/);
 assert.ok(PBR_GLSL.indexOf('c+=emission;')>PBR_GLSL.indexOf('interiorStrength>0.'));
});
