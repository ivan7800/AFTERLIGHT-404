import {roadX,roadSlope,roadDistance as distRoad,sites} from './world.js';
import {rooms} from './rooms.js';
import {terrainOffsets,meshSurfaceHeight} from './landscape.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const roadHeight=z=>8+6*Math.sin(z/165)+3*Math.sin(z/66)+z*.007+Math.max(0,z-1230)*.045*(1-Math.exp(-Math.max(0,z-1230)/120))+Math.max(0,z-1850)*.055*(1-Math.exp(-Math.max(0,z-1850)/100));
export function height(x,z){const d=distRoad(x,z), t=clamp((d-5)/65,0,1);const smooth=t*t*(3-2*t);let h=roadHeight(z)+smooth*(10*Math.sin(x/69+z/157)+8*Math.cos(z/76-x/94)+6*Math.sin(x/35+z/43)+3*Math.cos(x/17-z/25));h+=smooth*(55*Math.exp(-((x-260)**2+(z-720)**2)/33000)+42*Math.exp(-((x+300)**2+(z-370)**2)/38000));h-=smooth*24*Math.exp(-((x+150)**2+(z-200)**2)/16000);const alpine=clamp((z-1850)/150,0,1);h+=smooth*alpine*alpine*(3-2*alpine)*(34*Math.exp(-((x+220)**2+(z-2110)**2)/22000)+39*Math.exp(-((x-265)**2+(z-2290)**2)/19000));if(z>2440){const r=Math.hypot((x+348)/75,(z-2600)/76),q=clamp(1-r,0,1);h-=48*q*q;}for(const p of sites){if(Math.abs(z-p.z)>65||Math.abs(x-p.x)>65)continue;const q=clamp((Math.hypot(x-p.x,z-p.z)-38)/27,0,1);h=mix(roadHeight(z),h,q*q*(3-2*q));}for(const r of rooms){const d=Math.max(Math.abs(x-r.x)-r.w/2,Math.abs(z-r.z)-r.d/2);if(d<5){const q=clamp((d-1)/4,0,1);h=mix(roadHeight(r.z),h,q*q*(3-2*q));}}return h;}

// The lake footprint and level are shared by rendering and collision.
export const lake=Object.freeze({minX:-255,maxX:-49,minZ:118,maxZ:291,y:1.2});
export const basin=Object.freeze({minX:-405,maxX:-285,minZ:2535,maxZ:2665,y:roadHeight(2600)-12});
const offsets=terrainOffsets();
export function waterBlocked(x,z,r=0){return waterIn(lake,x,z,r)||waterIn(basin,x,z,r);}
function waterIn(lake,x,z,r){
 if(x<lake.minX-r||x>lake.maxX+r||z<lake.minZ-r||z>lake.maxZ+r)return false;
 // Check centre, footprint intersection and eight perimeter samples.
 const cx=clamp(x,lake.minX,lake.maxX),cz=clamp(z,lake.minZ,lake.maxZ);
 const wet=(a,b)=>a>=lake.minX&&a<=lake.maxX&&b>=lake.minZ&&b<=lake.maxZ&&Math.min(height(a,b),meshSurfaceHeight(a,b,height,roadX,roadSlope,offsets))<=lake.y+.08;
 if(Math.hypot(cx-x,cz-z)<=r&&wet(cx,cz))return true;
 for(let i=0;r>0&&i<8;i++){const a=i*Math.PI/4;if(wet(x+Math.cos(a)*r,z+Math.sin(a)*r))return true;}
 return false;
}
