import {anomalyAt,anomalyThreat} from './anomalies.js';
import {witnessStory} from './story.js';
import {wildlifeProfiles,animalThreat,animalRoutine,escapeVector} from './wildlife.js';
import {npcPerception,taskGesture,repeatDialogue} from './perception.js';
import {nextWaypoint,npcRoutine} from './navigation.js';
import {sites,accessStart,bounds,roadX} from './world.js';
import {strideFor} from './rig.js';
import {footBlocked} from './explore.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const blend=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const weatherKeys=[{t:0,rain:0,fog:.10,wind:.18},{t:65,rain:0,fog:.10,wind:.18},{t:105,rain:.85,fog:.43,wind:.8},{t:205,rain:.85,fog:.43,wind:.8},{t:255,rain:0,fog:.82,wind:.25},{t:340,rain:0,fog:.82,wind:.25},{t:400,rain:0,fog:.10,wind:.18},{t:480,rain:0,fog:.10,wind:.18}];
export function climate(elapsed,dayCycle=true){const t=Math.max(0,Number.isFinite(elapsed)?elapsed:0),p=t%480;let i=weatherKeys.findIndex(k=>k.t>p);if(i<1)i=1;const a=weatherKeys[i-1],b=weatherKeys[i],f=smooth((p-a.t)/(b.t-a.t));const rain=blend(a.rain,b.rain,f),fog=blend(a.fog,b.fog,f),wind=blend(a.wind,b.wind,f);const minutes=(1155+(dayCycle?Math.floor(t/6):0))%1440;const elevation=Math.sin((minutes-450)/1440*Math.PI*2);const daylight=smooth(clamp((elevation+.15)/.55,0,1));const night=dayCycle?1-smooth(clamp((elevation+.20)/.30,0,1)):0;return {minutes,rain,fog,wind,night,daylight:dayCycle?daylight:.42,dusk:dayCycle?night*.8:0,label:rain>.35?'LLUVIA':fog>.55?'NIEBLA':'DESPEJADO'};}
const route=(id,kind,name,points,text='')=>({id,kind,name,points,text});
const at=(id,dx,dz)=>{const p=sites.find(p=>p.id===id);const sign=Math.sign(p.x-accessStart(p));return [p.x+sign*dx,p.z+dz];};
export const actors=[route('deer','deer','Ciervo',[ [roadX(150)-12,150],[roadX(166)-12,166],[roadX(185)-12,185] ]),route('fox','fox','Zorro',[[roadX(325)+11,325],[roadX(340)+11,340],[roadX(355)+11,355]]),route('deer-north','deer','Ciervo del norte',[[roadX(880)-11,880],[roadX(895)-11,895],[roadX(910)-11,910]]),route('ines','npc','Inés',[at('fuel',-8,3),at('fuel',-12,6),at('fuel',-8,9)],'Inés: La lluvia borra las huellas, pero no la señal. En el observatorio alguien sigue escuchando.'),route('tomas','npc','Tomás',[at('shelter',-8,-4),at('shelter',-12,-7),at('shelter',-8,-10)],'Tomás: La Ciudadela no es un faro. Cada noche emite la misma secuencia, como si esperara una respuesta.')];
// Additional fixed habitats, deliberately outside the road and existing sites.
for(const [id,kind,name,z,offset] of [['hare-valley','hare','Liebre del valle',240,18],['hare-frontier','hare','Liebre de la frontera',1380,18],['fox-quarry','fox','Zorro de la cantera',1590,-18],['deer-alpine','deer','Ciervo de la cordillera',2230,-18]])actors.push(route(id,kind,name,[0,12,25].map(dz=>[roadX(z+dz)+offset,z+dz])));
// Four northern survivors, using the existing articulated human rigs and local navigation.
export const northernWitnesses=Object.freeze([
 {id:'mara',name:'Mara',site:'sunken',model:'ines',text:'Mara: El archivo conserva cada llamada de la evacuación. Una voz que solo recuerda no puede contestar una pregunta nueva.',repeat:'La pregunta debe hablar de algo que todavía no ha sucedido.'},
 {id:'elias',name:'Elías',site:'tunnel',model:'tomas',text:'Elías: Yo era el guardavía. La señal intermitente apareció después de la clausura. Busca el libro de circulación al fondo de la galería.',repeat:'La luz fija era nuestra señal de vía segura.'},
 {id:'vera',name:'Vera',site:'zero',model:'ines',text:'Vera: No subas el volumen. El receptor de frecuencia cero está diseñado para escuchar lo que queda entre dos emisiones.',repeat:'Una pregunta nueva es más importante que un nombre conocido.'},
 {id:'bruno',name:'Bruno',site:'horizon',model:'tomas',text:'Bruno: No somos los únicos que han llegado. Si conservas los registros, habrá personas capaces de protegerlos sin obedecer a la señal.',repeat:'Los testigos no son ecos. Todavía podemos elegir.'}
]);
for(const w of northernWitnesses){const a=route(w.id,'npc',w.name,[at(w.site,-7,-4),at(w.site,-10,-8),at(w.site,-6,-12)],w.text);a.model=w.model;actors.push(a);}
export const newLife=()=>actors.map(a=>({id:a.id,x:a.points[0][0],z:a.points[0][1],yaw:Math.atan2(a.points[1][0]-a.points[0][0],a.points[1][1]-a.points[0][1]),target:1,direction:1,phase:0,moving:false,mode:'idle',gait:0,panic:0,gesture:0,task:0,feeding:0,attention:0,breath:0,blocked:0,look:0}));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function advance(a,def){if(a.target===def.points.length-1)a.direction=-1;else if(a.target===0)a.direction=1;a.target+=a.direction;}
const turnToward=(from,to,max)=>from+clamp(Math.atan2(Math.sin(to-from),Math.cos(to-from)),-max,max);
export function updateLife(s,dt,obs=[]){
 if(!Array.isArray(s.life))s.life=newLife();if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);const c=climate(s.elapsed),activeAnomaly=anomalyAt(s);
 for(const a of s.life){const def=actors.find(d=>d.id===a.id);if(!def)continue;const d=distance(s,a),isNpc=def.kind==='npc',kind=isNpc?'human':def.kind;
  const animal=isNpc?null:wildlifeProfiles[kind],playerThreat=!isNpc&&animalThreat(kind,a,s,c,(x,z)=>footBlocked(x,z,obs,null,s.roomControls)),threat=playerThreat?s:!isNpc?anomalyThreat(a,activeAnomaly):null;
  a.panic=threat?animal.panic:Math.max(0,(a.panic||0)-dt);if(threat){a.threatX=threat.x;a.threatZ=threat.z;}
  const fright=!isNpc&&a.panic>0;
  const routine=isNpc?npcRoutine(a.id,c):animalRoutine(kind,c,s.elapsed,a.id);
  const sense=isNpc?npcPerception(a,s,c,(x,z)=>footBlocked(x,z,obs,null,s.roomControls)):null;
  a.attention=isNpc?(sense.talk||sense.seen||sense.heard?1.2:Math.max(0,(a.attention||0)-dt)):0;
  a.mode=fright?'flee':sense?.talk?'talk':isNpc&&a.attention>0&&d<22?'alert':routine.mode;
  a.breath=Math.sin((s.elapsed||0)*2+a.x*.12);a.gesture=blend(a.gesture||0,a.mode==='talk'?1:0,1-Math.exp(-dt*5));
  let dx=0,dz=0,targetSpeed=0,npcTravelling=false;
  if(a.mode==='talk'||a.mode==='alert'){if(sense.talk||sense.seen||sense.heard)a.yaw=turnToward(a.yaw,sense.heading,dt*2.7);}
  else if(isNpc){
   let p=def.points[routine.anchor??a.target];if(routine.anchor===null&&Math.hypot(p[0]-a.x,p[1]-a.z)<.5){advance(a,def);p=def.points[a.target];}
   if(Math.hypot(p[0]-a.x,p[1]-a.z)>.35){npcTravelling=true;const blocked=(x,z)=>footBlocked(x,z,obs,s.parked,s.roomControls)||Math.hypot(x-s.x,z-s.z)<1.4||s.life.some(o=>o!==a&&Math.hypot(x-o.x,z-o.z)<.65);const waypoint=nextWaypoint(a,p,blocked,dt);if(waypoint){dx=waypoint[0]-a.x;dz=waypoint[1]-a.z;targetSpeed=routine.speed;}}
   else if(a.mode==='watch')a.yaw=turnToward(a.yaw,Math.atan2(roadX(a.z)-a.x,0),dt*.45);
  }else{
   const blocked=(x,z)=>footBlocked(x,z,obs,s.parked,s.roomControls)||Math.hypot(x-s.x,z-s.z)<1.4&&(!fright||Math.hypot(x-s.x,z-s.z)<=d)||s.life.some(o=>o!==a&&Math.hypot(x-o.x,z-o.z)<.65);
   if(fright){const escape=escapeVector(a,{x:a.threatX??s.x,z:a.threatZ??s.z},blocked);if(escape){[dx,dz]=escape;targetSpeed=animal.run;}}
   else{let p=def.points[routine.anchor??a.target];if(routine.anchor===null&&Math.hypot(p[0]-a.x,p[1]-a.z)<.5){advance(a,def);p=def.points[a.target];}
    if(Math.hypot(p[0]-a.x,p[1]-a.z)>.35){dx=p[0]-a.x;dz=p[1]-a.z;targetSpeed=routine.speed;}}
  }
  const len=Math.hypot(dx,dz),heading=Math.atan2(dx,dz),velocity=blend(a.gait||0,targetSpeed,1-Math.exp(-dt*(fright?6:3.5)));let moved=0;
  if(targetSpeed&&len>.001){for(const offset of isNpc?[0]:[0,.45,-.45,.95,-.95,1.55,-1.55,2.1,-2.1]){
   const angle=heading+offset,turned=turnToward(a.yaw,angle,dt*(fright?5:3.2));const error=Math.abs(Math.atan2(Math.sin(angle-turned),Math.cos(angle-turned)));const step=Math.min(len,velocity*dt)*Math.max(0,Math.cos(error));
   if(step<.0001)continue;const nx=a.x+Math.sin(turned)*step,nz=a.z+Math.cos(turned)*step;
   if(nx<bounds.minX+1||nx>bounds.maxX-1||nz<bounds.minZ+1||nz>bounds.maxZ-1||footBlocked(nx,nz,obs,s.parked,s.roomControls)||Math.hypot(nx-s.x,nz-s.z)<1.4&&(!fright||Math.hypot(nx-s.x,nz-s.z)<=d)||s.life.some(o=>o!==a&&Math.hypot(nx-o.x,nz-o.z)<.65))continue;
   a.x=nx;a.z=nz;a.yaw=turned;moved=step;break;
  }if(!moved)a.yaw=turnToward(a.yaw,heading,dt*(fright?5:3.2));}
  a.moving=moved>0;a.gait=blend(a.gait||0,moved/dt,1-Math.exp(-dt*8));a.task=blend(a.task||0,isNpc?taskGesture(a):0,1-Math.exp(-dt*5));a.feeding=blend(a.feeding||0,!isNpc&&a.mode==='forage'&&!targetSpeed?1:0,1-Math.exp(-dt*3));
  if(moved){const stride=strideFor(kind,Math.max(a.gait,.1));a.phase=(a.phase+moved*Math.PI*.6/Math.max(.05,stride))%(Math.PI*2);a.blocked=0;}
  else{a.blocked=isNpc&&!npcTravelling?0:(a.blocked||0)+dt;if(!isNpc&&targetSpeed&&!fright&&routine.anchor===null&&a.blocked>1.8){advance(a,def);a.blocked=0;}}
 }
}
export function nearbyPerson(s,obs=[]){if(!s.onFoot)return null;const c=climate(s.elapsed);return (s.life||[]).map(a=>({a,def:actors.find(d=>d.id===a.id)})).find(({a,def})=>def?.kind==='npc'&&distance(s,a)<3.2&&npcPerception(a,s,c,(x,z)=>footBlocked(x,z,obs,null,s.roomControls)).talk)||null;}
export function talk(s,obs=[]){const p=nearbyPerson(s,obs);if(!p)return null;const first=!s.met.includes(p.def.id);if(first)s.met.push(p.def.id);return {ok:true,text:first?p.def.text:witnessStory(s,p.def.id)?.text||(northernWitnesses.find(w=>w.id===p.def.id)?.repeat? p.def.name+': '+northernWitnesses.find(w=>w.id===p.def.id).repeat:repeatDialogue(p.def.id,s,climate(s.elapsed)))};}
export const events=[{id:'signal',z:280,text:'La radio crepita. Tres pulsos atraviesan el silencio.'},{id:'tower',z:925,text:'Una luz parpadea en la cresta. La instalación sigue activa.'}];
export function discoverEvent(s){const e=events.find(e=>Math.abs(s.z-e.z)<18&&Math.abs(s.x-roadX(e.z))<75&&!s.heard.includes(e.id));if(e)s.heard.push(e.id);return e;}
export function restoreLife(s){return {life:newLife(),headlight:s.headlight!==false,met:actors.filter(a=>a.kind==='npc'&&Array.isArray(s.met)&&s.met.includes(a.id)).map(a=>a.id),heard:events.filter(e=>Array.isArray(s.heard)&&s.heard.includes(e.id)).map(e=>e.id)};}
