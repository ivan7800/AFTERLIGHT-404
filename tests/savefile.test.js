import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,validateSave} from '../src/sim.js';
import {encodeSave,decodeSave,MAX_SAVE_BYTES} from '../src/savefile.js';
test('backup round trip preserves campaign, evidence, position and fuel',()=>{const s=newState();s.stage=3;s.campaign={progress:3,ending:'keep'};s.fuel=17;s.collected=['fuel-1'];s.met=['ines'];s.discovered=['fuel'];s.elapsed=700;assert.deepEqual(decodeSave(encodeSave(s)),validateSave({version:1,state:s}));});
test('reject malformed, oversized, invalid and incompatible imports',()=>{for(const t of ['no json','null','{}','{"version":2,"state":{}}',' '.repeat(MAX_SAVE_BYTES+1)])assert.throws(()=>decodeSave(t));const s=newState();s.x=99999;assert.throws(()=>encodeSave(s));});
test('untrusted imports discard extra keys, invalid inventory and forged endings',()=>{const s=newState();s.stage=3;s.campaign={progress:3,ending:'broadcast'};s.inventory={fuel:999,parts:999};s.discovered=['unknown','fuel','fuel'];s.extra='<script>';const out=decodeSave(JSON.stringify({version:1,state:s}));assert.deepEqual(out.campaign,{progress:2,ending:null});assert.deepEqual(out.inventory,{fuel:0,parts:0});assert.deepEqual(out.discovered,['fuel']);assert.equal(out.extra,undefined);});
