// Original procedural environmental sound. Three bounded stereo voices, no samples.
import {sites} from './world.js';
import {rooms} from './rooms.js';
import {anomalyAt} from './anomalies.js';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const silent={gain:0,pan:0,frequency:500};
const sources=[['lake',75,440,.095],['pump',55,115,.07],['rail',45,230,.055],['relay',70,1050,.06]].map(([id,radius,frequency,gain])=>({...sites.find(s=>s.id===id),radius,frequency,gain}));
const species={deer:320,fox:1050,hare:1800};
export function acousticRoom(s){return s.onFoot?rooms.find(r=>Math.abs(s.x-r.x)<r.w/2-.15&&Math.abs(s.z-r.z)<r.d/2-.15)||null:null;}
export function spatialVoice(s,point,radius,frequency,gain){const dx=point.x-s.x,dz=point.z-s.z,d=Math.hypot(dx,dz),fall=clamp(1-d/radius,0,1);const pan=d>0.01?clamp((dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw))/d,-1,1)*.86:0;return {gain:gain*fall*fall,pan,frequency};}
export function spatialTargets(s,volume,playing){const v=playing?clamp(volume/100,0,1):0,room=acousticRoom(s),cover=room?(room.id==='relay'?.55:.28):1;let environment=silent,animal=silent,signal=silent;
 if(v>0){for(const p of sources){const t=spatialVoice(s,p,p.radius,p.frequency,p.gain*v*cover);if(t.gain>environment.gain)environment=t;}
 for(const a of s.life||[]){const kind=a.id.startsWith('deer')?'deer':a.id.startsWith('fox')?'fox':a.id.startsWith('hare')?'hare':null;if(!kind||!a.moving)continue;const t=spatialVoice(s,a,16,species[kind],.065*v*cover*clamp(a.gait/2,0,1));if(t.gain>animal.gain)animal=t;}
 const a=anomalyAt(s);if(a){signal=spatialVoice(s,a,80,[780,420,1350,185,550,1120,285,920,1680,145][a.style]||780,.14*v*cover);}}
 return {environment,animal,signal,interior:!!room};}
export function createSpatialAudio(ctx,noise,master){const layers=['environment','animal','signal'].map(name=>{const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=500;band.Q.value=name==='signal'?2.4:.8;const level=ctx.createGain();level.gain.value=0;noise.connect(band).connect(level);const pan=typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():null;if(pan){level.connect(pan).connect(master);}else level.connect(master);return {name,band,level,pan};});return {update(targets,t){for(const {name,band,level,pan} of layers){const v=targets[name];level.gain.setTargetAtTime(v.gain,t,.12);band.frequency.setTargetAtTime(v.frequency,t,.15);if(pan)pan.pan.setTargetAtTime(v.pan,t,.10);}}};}
