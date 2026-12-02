import {canSprint} from './survival.js';
import {needsService,serviceBike} from './maintenance.js';
import {walkingDefaults,walkTarget,walkVelocity,updateGait} from './pedestrian.js';
import {doorBlocks} from './room-controls.js';
import {suspensionDefaults} from './traction.js';
import {drivetrainDefaults} from './drivetrain.js';
import {sites,accessStart,bounds} from './world.js';
import {rooms} from './rooms.js';
import {waterBlocked} from './terrain.js';
export {rooms} from './rooms.js';
export const resources=rooms.flatMap(r=>r.items.map(([kind,dx,dz,name,text],i)=>({id:`${r.id}-${i}`,room:r.id,kind,x:r.x+dx,z:r.z+dz,name,text})));
export function roomWalls(r){const t=.25,gap=1.8;return [{x:r.x-r.w/2,z:r.z,w:t,d:r.d},{x:r.x+r.w/2,z:r.z,w:t,d:r.d},{x:r.x,z:r.z+r.d/2,w:r.w,d:t},{x:r.x-(r.w+gap)/4,z:r.z-r.d/2,w:(r.w-gap)/2,d:t},{x:r.x+(r.w+gap)/4,z:r.z-r.d/2,w:(r.w-gap)/2,d:t}];}
export function roomFurniture(r){return [{x:r.x-r.w/2+.65,z:r.z+.35,w:.85,d:1.6,h:1.0},{x:r.x+r.w/2-.65,z:r.z-.5,w:.85,d:1.7,h:.8}];}
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const candidates=(obs,x,z)=>Array.isArray(obs)?obs:obs.near(x,z);
export function footBlocked(x,z,obs=[],parked=null,roomControls={}){if(rooms.some(r=>doorBlocks(r,roomControls,x,z)))return true;if(waterBlocked(x,z,.28))return true;if(x<bounds.minX+.3||x>bounds.maxX-.3||z<bounds.minZ+.3||z>bounds.maxZ-.3)return true;if(parked&&near({x,z},parked)<.7)return true;for(const o of candidates(obs,x,z)){if(o.room){const r=rooms.find(r=>r.id===o.room);if(r&&[...roomWalls(r),...roomFurniture(r)].some(w=>Math.abs(x-w.x)<w.w/2+.28&&Math.abs(z-w.z)<w.d/2+.28))return true;}else if(Math.hypot(x-o.x,z-o.z)<o.r+.28)return true;}return false;}
export function toggleMount(s,obs=[]){if(s.onFoot){if(!s.parked||near(s,s.parked)>2.6)return {ok:false,text:'Acércate a la motocicleta (F).'};Object.assign(s,s.parked,{onFoot:false,parked:null,footCamera:false,mountTime:s.elapsed,speed:0,...walkingDefaults(),...drivetrainDefaults(),...suspensionDefaults(),slip:0,steer:0,rpm:s.fuel>0?900:0});return {ok:true,text:'De nuevo en la carretera.'};}if(Math.abs(s.speed)>.5)return {ok:false,text:'Detén completamente la moto antes de bajar.'};const parked={x:s.x,z:s.z,yaw:s.yaw};for(const angle of [Math.PI/2,-Math.PI/2,Math.PI,0]){const x=s.x+Math.sin(s.yaw+angle)*1.45,z=s.z+Math.cos(s.yaw+angle)*1.45;if(!footBlocked(x,z,obs,parked,s.roomControls)){Object.assign(s,{parked,x,z,onFoot:true,footCamera:false,mountTime:s.elapsed,speed:0,...walkingDefaults(),lean:0,heave:0,heaveVelocity:0,pitch:0,...drivetrainDefaults(),...suspensionDefaults(),slip:0,steer:0,rpm:0,throttle:0});return {ok:true,text:'A pie. F para volver a la moto; I para abrir mochila.'};}}return {ok:false,text:'No hay espacio seguro para bajar.'};}
export function walk(s,input,dt,obs){
 const turn=Number.isFinite(input.turn)?Math.max(-1,Math.min(1,input.turn)):0;s.yaw+=turn*1.9*dt;
 const [forward,side]=walkTarget(canSprint(s)?input:{...input,sprint:false});s.walkForward=walkVelocity(s.walkForward||0,forward,dt);s.walkSide=walkVelocity(s.walkSide||0,side,dt);
 const dx=(Math.sin(s.yaw)*s.walkForward+Math.cos(s.yaw)*s.walkSide)*dt,dz=(Math.cos(s.yaw)*s.walkForward-Math.sin(s.yaw)*s.walkSide)*dt;
 const x=s.x,z=s.z,blocked=(a,b)=>footBlocked(a,b,obs,s.parked,s.roomControls);
 if(!blocked(x+dx,z+dz)){s.x+=dx;s.z+=dz;}else{if(!blocked(x+dx,z))s.x+=dx;if(!blocked(s.x,z+dz))s.z+=dz;}
 const distance=Math.hypot(s.x-x,s.z-z);if(distance<1e-8){s.walkForward=0;s.walkSide=0;}
 updateGait(s,distance,dt);s.elapsed+=dt;s.speed=0;s.impact=0;
}
export function nearbyResource(s){return s.onFoot?resources.find(p=>{const r=rooms.find(r=>r.id===p.room);return !s.collected.includes(p.id)&&near(s,p)<1.9&&Math.abs(s.x-r.x)<r.w/2-.15&&Math.abs(s.z-r.z)<r.d/2-.15;}):null;}
export function collect(s){const p=nearbyResource(s);if(!p)return null;s.collected.push(p.id);if(p.kind!=='note')s.inventory[p.kind]++;return {ok:true,text:p.kind==='note'?`${p.name}: ${p.text}`:`Recogido: ${p.name}.`};}
export function useItem(s,kind){if(!['fuel','parts'].includes(kind))return {ok:false,text:'Recurso desconocido.'};if(Math.abs(s.speed)>.5||s.onFoot&&(!s.parked||near(s,s.parked)>2.6))return {ok:false,text:'Detén la moto o acércate a ella.'};const key=kind==='fuel'?'fuel':'condition',amount=kind==='fuel'?35:45;if(s[key]>=100&&(kind!=='parts'||!needsService(s)))return {ok:false,text:'Ya está al máximo.'};if(!s.inventory[kind])return {ok:false,text:'No quedan recursos de este tipo.'};s.inventory[kind]--;s[key]=Math.min(100,s[key]+amount);if(kind==='parts')serviceBike(s,amount);return {ok:true,text:kind==='fuel'?'Depósito abastecido.':'Motocicleta reparada.'};}
