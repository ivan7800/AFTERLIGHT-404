import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newState} from '../src/sim.js';
import {rooms} from '../src/rooms.js';
test('rest UI recovers survival and persists clock without spending supplies',async()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),elements=new Map(),storage=new Map();let frame;
 class Element{constructor(id){this.id=id;this.hidden=false;this.disabled=false;this.style={};this.childNodes=[];this.textContent='';this.classList={add(){},remove(){}};this.clientWidth=960;this.clientHeight=540;this.width=420;this.height=470;}appendChild(e){this.childNodes.push(e);return e;}replaceChildren(){this.childNodes=[];this.textContent='';}querySelector(){return this.childNodes.find(e=>!e.disabled);}querySelectorAll(){return this.childNodes.filter(e=>!e.disabled);}focus(){document.activeElement=this;}click(){if(!this.disabled)this.onclick?.();}addEventListener(){}getContext(kind){return kind==='2d'?new Proxy({},{get:()=>()=>{}}):gl;}}
 const gl=new Proxy({FRAMEBUFFER_COMPLETE:1,getShaderParameter:()=>true,getProgramParameter:()=>true,checkFramebufferStatus:()=>1,getUniformLocation:(_p,n)=>n},{get(t,k){return k in t?t[k]:k.startsWith('create')?()=>({}):k===k.toUpperCase()?0:()=>{};}});
 for(const m of html.matchAll(/\bid="([^"]+)"/g))elements.set(m[1],new Element(m[1]));const $=id=>elements.get(id);
 Object.assign(globalThis,{window:{devicePixelRatio:1,addEventListener(){}},document:{getElementById:$,createElement:()=>new Element(),querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},matchMedia:()=>({matches:false}),requestAnimationFrame:fn=>{frame=fn;}});
 const key='afterlight-404.save.v1',s=newState(),r=rooms.find(r=>r.id==='shelter');Object.assign(s,{x:r.x,z:r.z,onFoot:true,parked:{x:r.x,z:r.z-r.d/2-8,yaw:0},elapsed:120,survival:{stamina:20,fatigue:70,wetness:80,exhausted:true}});storage.set(key,JSON.stringify({version:1,state:s}));
 try{await import('../src/main.js');$('resume').click();assert.equal(window.__afterlight.mode,'play');$('inventoryBtn').click();assert.match($('survivalStatus').textContent,/Fatiga 70%/);assert.equal($('restBtn').disabled,false);$('restBtn').click();assert.match($('survivalStatus').textContent,/Resistencia 100%/);assert.equal($('restBtn').disabled,true);assert.equal(window.__afterlight.state.elapsed,300);assert.equal(window.__afterlight.state.fuel,100);$('inventoryBack').click();$('pauseBtn').click();$('exitBtn').click();$('resume').click();assert.equal(window.__afterlight.state.elapsed,300);assert.equal(window.__afterlight.state.survival.fatigue,0);assert.equal(window.__afterlight.state.survival.wetness,0);
 }finally{for(const k of ['window','document','localStorage','matchMedia','requestAnimationFrame'])delete globalThis[k];}
});
