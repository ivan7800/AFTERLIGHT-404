import {bounds} from './world.js';
// Visual-only landscape functions. Never alter the collision height field or save format.
export const ridgeHeight=(x,layer)=>75+layer*25+Math.abs(Math.sin(x*.006+layer*1.7))*105+Math.abs(Math.sin(x*.017+layer))*42+Math.abs(Math.sin(x*.039+layer*2))*15;
export const ridgePoint=(x,t,layer)=>[x,-12+(ridgeHeight(x,layer)+12)*Math.sin(Math.PI*t)**1.18,bounds.maxZ+40+layer*155+t*240+Math.sin(x*.009+layer)*30];
// Separate deterministic stream: adding flowers cannot move existing buildings or collision proxies.
export function visualRandom(seed=85393){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296;}
// Same grid and triangle split as the renderer. Visual vegetation bases use
// the actual interpolated mesh surface, not the analytic collision height.
export function terrainOffsets(){const a=[-660];for(let o=-650;o<-15;o+=5)a.push(o);a.push(-15,-10,-8,-5.8,-4.8,-2.2,-1.25,0,1.25,2.2,4.8,5.8,8,10,15);for(let o=20;o<=660;o+=5)a.push(o);return a;}
export function meshSurfaceHeight(x,z,height,roadX,roadSlope,offsets=terrainOffsets()){
 const z0=Math.floor((z+220)/5)*5-220,z1=z0+5,t=(z-z0)/5;
 const c0=roadX(z0),c1=roadX(z1),s0=Math.hypot(1,roadSlope(z0)),s1=Math.hypot(1,roadSlope(z1));
 const offset=(x-(c0*(1-t)+c1*t))/(s0*(1-t)+s1*t);
 if(z< -220||z>=bounds.maxZ+230||offset<offsets[0]||offset>offsets.at(-1))return height(x,z);
 let lo=0,hi=offsets.length-1;while(hi-lo>1){let k=(hi+lo)>>1;if(offsets[k]<=offset)lo=k;else hi=k;}
 const a=c0+offsets[lo]*s0,b=c0+offsets[hi]*s0,d=c1+offsets[lo]*s1,c=c1+offsets[hi]*s1;
 const ya=height(a,z0),yb=height(b,z0),yc=height(c,z1),yd=height(d,z1),diagonal=a*(1-t)+c*t;
 if(x>=diagonal){const u=Math.max(0,Math.min(1-t,(x-diagonal)/(b-a)));return ya*(1-t-u)+yb*u+yc*t;}
 const u=Math.max(0,Math.min(t,(diagonal-x)/(c-d)));return ya*(1-t)+yc*(t-u)+yd*u;
}
