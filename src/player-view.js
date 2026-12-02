// Visual-only protagonist pose and conservative chase-camera clearance.
import {footBlocked} from './explore.js';
export function playerActor(s){
 const moving=s.walkSpeed>.08,forward=s.walkForward||0,side=s.walkSide||0;
 const turn=moving&&Math.abs(side)>Math.abs(forward)*.6?Math.atan2(side,Math.abs(forward)) : 0;
 return {id:'player',x:s.x,z:s.z,yaw:s.yaw+turn,gait:moving?s.walkSpeed:0,phase:(s.walkPhase||0)*(forward<0?-1:1),gesture:0,breath:0};
}
export function chaseDistance(s,collision){
 if(!s.onFoot||!s.footCamera)return 0;
 let clear=0;for(let d=.25;d<=3.25;d+=.25){const x=s.x-Math.sin(s.yaw)*d,z=s.z-Math.cos(s.yaw)*d;if(footBlocked(x,z,collision,s.parked,s.roomControls))break;clear=d;}
 return clear>=2?clear:0;
}
export function mountDip(s,reduced=false){
 const t=s.elapsed-s.mountTime;
 return reduced||!Number.isFinite(t)||t<=0||t>=.42?0:-.07*Math.sin(Math.PI*t/.42);
}
