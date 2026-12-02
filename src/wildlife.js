// Authored habitats and species-specific behaviour; no random spawning.
import {clearSegment} from './navigation.js';
import {roadDistance} from './world.js';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const wildlifeProfiles=Object.freeze({
 deer:Object.freeze({vision:17,hearing:26,footNoise:9,panic:2.5,walk:1.25,run:5.4}),
 fox:Object.freeze({vision:12,hearing:22,footNoise:6,panic:1.9,walk:1.55,run:4.2}),
 hare:Object.freeze({vision:15,hearing:24,footNoise:8,panic:2.2,walk:1.1,run:4.8})
});
export function animalThreat(kind,a,s,weather,blocked){
 const p=wildlifeProfiles[kind],dx=s.x-a.x,dz=s.z-a.z,d=Math.hypot(dx,dz);
 if(d<3.5)return true;
 const noise=s.onFoot?(s.walkSpeed>3.5?p.footNoise:s.walkSpeed>.15?p.footNoise*.45:0):s.rpm>100?Math.min(p.hearing,7+Math.abs(s.speed)*1.3):0;
 if(d<noise)return true;
 const visibility=clamp(1-.48*weather.fog-.25*weather.rain-(kind==='deer'?.38:kind==='hare'?.22:.12)*weather.night,.25,1);
 const angle=Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-a.yaw),Math.cos(Math.atan2(dx,dz)-a.yaw)));
 return d<p.vision*visibility&&angle<(kind==='deer'?1.7:kind==='hare'?1.95:1.25)&&clearSegment([a.x,a.z],[s.x,s.z],blocked);
}
export function animalRoutine(kind,weather,elapsed,id){
 const p=wildlifeProfiles[kind];
 if(kind==='deer'&&weather.night>.7)return {mode:'rest',anchor:0,speed:.75};
 if((kind==='fox'||kind==='hare')&&weather.daylight>.8&&weather.minutes>=540&&weather.minutes<960)return {mode:'rest',anchor:0,speed:.85};
 if(weather.rain>.7)return {mode:'rest',anchor:2,speed:p.walk*.65};
 // Foraging at a designated habitat point, alternating with roaming.
 const phase=(Math.floor(elapsed/22)+(id==='deer-north'||id==='hare-frontier'?2:id==='hare-valley'?1:0))%5;
 if(phase===3&&weather.daylight>.45)return {mode:'forage',anchor:1,speed:p.walk*.72};
 return {mode:'patrol',anchor:null,speed:p.walk};
}
export function escapeVector(a,s,blocked){
 const heading=Math.atan2(a.x-s.x,a.z-s.z),start=[a.x,a.z],base=Math.hypot(a.x-s.x,a.z-s.z);
 // Sample short clear corridors away from the threat and favour off-road cover.
 for(const length of [4,1.5]){let best=null,score=-Infinity;
  for(const off of [0,.45,-.45,.9,-.9,1.35,-1.35,1.7,-1.7]){const angle=heading+off,x=a.x+Math.sin(angle)*length,z=a.z+Math.cos(angle)*length;
   if(!clearSegment(start,[x,z],blocked))continue;const gain=Math.hypot(x-s.x,z-s.z)-base;if(gain<-.05)continue;
   const value=gain+.09*Math.min(20,roadDistance(x,z))-.12*Math.abs(off);if(value>score){score=value;best=[x-a.x,z-a.z];}
  }if(best)return best;
 }
 return null;
}
