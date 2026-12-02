import {restoreAnomalies} from './anomalies.js';
import {newSurvival,restoreSurvival,updateSurvival} from './survival.js';
import {newMaintenance,restoreMaintenance,bikeModifiers,wearBike} from './maintenance.js';
import {newFieldMission,restoreField} from './field-mission.js';
import {restoreFavors} from './favors.js';
import {restoreStory} from './story.js';
import {newTools,restoreTools} from './wanderer.js';
import {walkingDefaults} from './pedestrian.js';
import {restoreRoomControls,operateControl,restoreRelay,advanceRoomDoors} from './room-controls.js';
import {tractionBudget,suspensionDefaults,updateSuspension} from './traction.js';
import {drivetrainDefaults,updateDrivetrain,transferWeight} from './drivetrain.js';
import {newCampaign,restoreCampaign,campaignAction,advanceFrontier} from './campaign.js';
import {newLife,restoreLife,updateLife,talk,nearbyPerson,climate} from './life.js';
import {rooms,resources,walk,collect,footBlocked} from './explore.js';
import {bounds,roadX,roadSlope,roadDistance,sites,nearestSite,accessDistance} from './world.js';
export {roadX,roadSlope} from './world.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const roadAngle=z=>Math.atan(roadSlope(z));
export const distRoad=(x,z)=>roadDistance(x,z);
export {height,roadHeight} from './terrain.js';
import {height,waterBlocked} from './terrain.js';
export const landmarks=[{name:'Refugio de los pinos',x:roadX(90)+12,z:90,detail:'En el refugio, junto a una lata de combustible, encuentras un aviso de evacuación firmado veinte años atrás. La radio repite tres pulsos. Sigue el camino hacia la estación.'},{name:'Estación de radio',x:roadX(410)-13,z:410,detail:'Una grabación de emergencia advierte: no respondas a ninguna voz familiar. Alguien ha dejado una coordenada: el mirador de la Ciudadela.'},{name:'Mirador de la Ciudadela',x:roadX(795)+11,z:795,detail:'La luz continúa encendida. La radio repite tu nombre, aunque nunca lo has transmitido. Busca el pórtico de mantenimiento al norte.'}];
// Surface properties are gameplay tuning, not measured tyre coefficients.
const surfaces={road:{name:'CAMINO DE TIERRA',grip:1,drag:.75,limit:25,rough:.022},shoulder:{name:'ARCÉN DE GRAVA',grip:.72,drag:1.35,limit:16,rough:.065},field:{name:'TERRENO IRREGULAR',grip:.5,drag:2.1,limit:12,rough:.12}};
export function surfaceAt(x,z){const d=distRoad(x,z);return d<=4.8?surfaces.road:d<=7.5||accessDistance(x,z)<=2.6?surfaces.shoulder:surfaces.field;}
export const newState=()=>({x:roadX(-35),z:-35,yaw:roadAngle(-35),speed:0,fuel:100,stage:0,elapsed:0,camera:0,lean:0,steer:0,heave:0,heaveVelocity:0,pitch:0,slip:0,wheelAngle:0,rpm:900,...drivetrainDefaults(),...suspensionDefaults(),throttle:0,impact:0,discovered:[],resupplied:false,onFoot:false,parked:null,footCamera:false,...walkingDefaults(),condition:100,maintenance:newMaintenance(),survival:newSurvival(),inventory:{fuel:0,parts:0},collected:[],roomControls:{},relayAligned:false,relayChannel:19,life:newLife(),headlight:true,met:[],heard:[],story:[],anomalies:[],tools:newTools(),favors:{},fieldMission:newFieldMission(),campaign:newCampaign()});
const smooth=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
function tick(s,input,dt,obstacles){
 const mods=bikeModifiers(s),dry=surfaceAt(s.x,s.z),surface={...dry,grip:Math.min(1,dry.grip*(1-climate(s.elapsed).rain*.22)*mods.grip)},throttle=clamp(input.throttle||0,0,1),brake=clamp(input.brake||0,0,1),turn=clamp(input.turn||0,-1,1);
 const previous=s.speed, v=Math.abs(previous),heading=s.yaw;
 s.throttle=smooth(s.throttle,s.fuel>0?throttle:0,9,dt);
 s.steer=smooth(s.steer,turn,7,dt);
 const grip=tractionBudget(surface.grip,previous,s.steer,s.throttle,brake);
 const transmission=updateDrivetrain(s,dt);
 const drive=grip.drive*transmission.torque*s.throttle*(s.fuel>0&&brake===0?8.7:0)*(.45+.55*s.condition/100)*mods.power*(1-.35*clamp(v/25,0,1)),drag=surface.drag+v*.045;
 const grade=(height(s.x+Math.sin(heading),s.z+Math.cos(heading))-height(s.x-Math.sin(heading),s.z-Math.cos(heading)))/2;
 const reverse=input.reverse!==false&&brake>0&&throttle===0;
 if(previous>0)s.speed=Math.max(0,previous+(drive-brake*13*grip.braking-drag-grade*2)*dt);
 else if(reverse)s.speed=Math.max(-3,previous-brake*2.5*dt);
 else if(previous<0)s.speed=Math.min(0,previous+(drag+drive+brake*8)*dt);
 else s.speed=throttle>0&&brake===0&&s.fuel>0?Math.max(0,(drive-drag-grade*2)*dt):0;
 // No instantaneous speed drop when crossing a surface boundary.
 if(s.speed>surface.limit)s.speed=Math.max(surface.limit,s.speed-(2.8+(s.speed-surface.limit)*1.8)*dt);
 s.speed=clamp(s.speed,-3,25);
 s.slip=smooth(s.slip,grip.slip,5,dt);
 const yawRate=s.steer*(.46+Math.min(v,9)*.055)*Math.min(1,v/2)*surface.grip*(1-s.slip*.6)*Math.sign(s.speed);
 s.yaw+=yawRate*dt;
 s.lean=smooth(s.lean,clamp(-yawRate*v/17,-.42,.42),5,dt);
 const nx=s.x+Math.sin(s.yaw)*s.speed*dt,nz=s.z+Math.cos(s.yaw)*s.speed*dt;
 s.impact=Math.max(0,s.impact-dt*3);
 if(bikeBlocked(nx,nz,obstacles)){
  s.impact=Math.max(s.impact,clamp(Math.abs(s.speed)/12,0,1));if(Math.abs(s.speed)>2)s.condition=clamp(s.condition-Math.abs(s.speed)*.9,0,100);s.speed=0;
 }else{wearBike(s,Math.hypot(nx-s.x,nz-s.z),dry.grip,s.throttle,brake,dry.rough);s.x=nx;s.z=nz;}
 const acceleration=clamp((s.speed-previous)/dt,-15,10);
 s.loadTransfer=transferWeight(s.loadTransfer||0,acceleration,dt);
 const f=Math.sin(s.yaw),g=Math.cos(s.yaw),front=height(s.x+f*.8,s.z+g*.8),rear=height(s.x-f*.8,s.z-g*.8);
 const rough=surfaceAt(s.x,s.z).rough, motion=clamp(Math.abs(s.speed)/5,0,1);
 updateSuspension(s,front,rear,rough*mods.rough,motion,dt);
 s.wheelAngle=(s.wheelAngle+s.speed*dt/.33)%(Math.PI*2);
 s.rpm=smooth(s.rpm,transmission.rpm,8,dt);
 s.fuel=clamp(s.fuel-(s.throttle*.025+Math.abs(s.speed)*.0004)*mods.fuel*dt,0,100);s.elapsed+=dt;
}
export function step(s,input,dt,obstacles=[]){if(!Number.isFinite(dt)||dt<=0)return s;dt=Math.min(dt,.05);const count=Math.ceil(dt/(1/120));for(let i=0;i<count;i++){advanceRoomDoors(s,rooms,dt/count);(s.onFoot?walk:tick)(s,input,dt/count,obstacles);}updateSurvival(s,climate(s.elapsed),dt);updateLife(s,dt,obstacles);for(const p of sites)if(Math.hypot(s.x-p.x,s.z-p.z)<26&&!s.discovered.includes(p.id))s.discovered.push(p.id);return s;}
export function interact(s,obs=[]){const loot=collect(s);if(loot){const chapter=advanceFrontier(s);return chapter?{ok:true,text:loot.text+' ' +chapter.text}:loot;}const control=operateControl(s,rooms);if(control)return control;const person=nearbyPerson(s,obs);if(person&&!s.met.includes(person.def.id))return talk(s,obs);const p=landmarks[s.stage];if(Math.abs(s.speed)>3)return {ok:false,text:'Detén la moto para interactuar.'};if(p&&Math.hypot(s.x-p.x,s.z-p.z)<=22){if(s.stage===0&&s.onFoot&&Math.hypot(s.parked.x-p.x,s.parked.z-p.z)>22)return {ok:false,text:'Trae la motocicleta al refugio para repostar.'};s.stage++;if(s.stage===1&&(!s.onFoot||Math.hypot(s.parked.x-p.x,s.parked.z-p.z)<=22))s.fuel=100;return {ok:true,text:p.detail};}const narrative=campaignAction(s);if(narrative)return narrative;if(person)return talk(s,obs);const site=nearestSite(s,26);if(site){if(!s.discovered.includes(site.id))s.discovered.push(site.id);if(site.kind==='fuel'){if(s.onFoot&&(!s.parked||Math.hypot(s.parked.x-site.x,s.parked.z-site.z)>26))return {ok:false,text:'Trae la motocicleta hasta la estación.'};if(s.resupplied)return {ok:true,text:'La reserva de esta estación ya se ha utilizado.'};s.fuel=100;s.resupplied=true;}return {ok:true,text:site.detail};}return {ok:false,text:p?'Acércate a un destino y detén la moto.':s.campaign.ending?'Expedición completada. Explora el valle a tu ritmo.':'Consulta el próximo objetivo en el mapa.'};}
export function validateSave(v){if(!v||v.version!==1||!v.state)return null;const s=v.state;for(const k of ['x','z','yaw','fuel','stage','elapsed'])if(!Number.isFinite(s[k]))return null;if(s.x<bounds.minX||s.x>bounds.maxX||s.z<bounds.minZ||s.z>bounds.maxZ||s.fuel<0||s.fuel>100||!Number.isInteger(s.stage)||s.stage<0||s.stage>landmarks.length||s.elapsed<0)return null;const restored={...newState(),x:s.x,z:s.z,yaw:s.yaw,fuel:s.fuel,stage:s.stage,elapsed:s.elapsed,camera:s.camera===1?1:0,discovered:Array.isArray(s.discovered)?sites.filter(p=>s.discovered.includes(p.id)).map(p=>p.id):[],resupplied:s.resupplied===true,condition:Number.isFinite(s.condition)?clamp(s.condition,0,100):100,collected:resources.filter(p=>Array.isArray(s.collected)&&s.collected.includes(p.id)).map(p=>p.id),inventory:Object.fromEntries(['fuel','parts'].map(k=>[k,Number.isInteger(s.inventory?.[k])?clamp(s.inventory[k],0,resources.filter(p=>p.kind===k&&Array.isArray(s.collected)&&s.collected.includes(p.id)).length):0])),...validParking(s),roomControls:restoreRoomControls(s,rooms),...restoreRelay(s),...restoreLife(s)};const result={...restored,...restoreCampaign({...restored,campaign:s.campaign})};result.story=restoreStory(result,s.story);result.anomalies=restoreAnomalies(result,s.anomalies);result.tools=restoreTools(s.tools,result);result.favors=restoreFavors(result,s.favors);result.fieldMission=restoreField(result,s.fieldMission);result.survival=restoreSurvival(s.survival);result.maintenance=restoreMaintenance(s.maintenance,resources.filter(r=>r.kind==='parts'&&result.collected.includes(r.id)).length);return result;}
function validParking(s){const p=s.parked;if(s.onFoot===true&&p&&['x','z','yaw'].every(k=>Number.isFinite(p[k]))&&p.x>=bounds.minX&&p.x<=bounds.maxX&&p.z>=bounds.minZ&&p.z<=bounds.maxZ)return {onFoot:true,parked:{x:p.x,z:p.z,yaw:p.yaw},rpm:0};return {onFoot:false,parked:null};}

// Explicit emergency return, not a reset: narrative, inventory and time survive.
export function bikeBlocked(x,z,obs=[]){return waterBlocked(x,z,.55)||x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ||(Array.isArray(obs)?obs:obs.near(x,z)).some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.55);}
export function recoveryNeeded(s,obs=[]){return s.onFoot?footBlocked(s.x,s.z,obs,s.parked,s.roomControls)||!s.parked||bikeBlocked(s.parked.x,s.parked.z,obs):bikeBlocked(s.x,s.z,obs);}
export function recoverExpedition(s,obs=[]){
 const spawn=[-35,-40,-30,-45,-25,-50,-20].map(z=>({x:roadX(z),z,yaw:roadAngle(z)})).find(p=>!bikeBlocked(p.x,p.z,obs));
 if(!spawn)return {ok:false,text:'No se encontró un punto seguro; no se ha modificado la partida.'};
 Object.assign(s,spawn,{onFoot:false,parked:null,footCamera:false,mountTime:undefined,speed:0,...walkingDefaults(),steer:0,lean:0,heave:0,heaveVelocity:0,pitch:0,slip:0,wheelAngle:0,rpm:900,...drivetrainDefaults(),...suspensionDefaults(),throttle:0,impact:0,fuel:Math.max(s.fuel,25),condition:Math.max(s.condition,40)});
 s.survival=restoreSurvival(s.survival);s.survival.stamina=Math.max(50,s.survival.stamina);s.survival.exhausted=false;
 return {ok:true,text:'Regreso de emergencia al inicio de la carretera. Conservas tu progreso.'};
}
