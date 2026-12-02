// Local NPC perception. Distances in metres, headings in radians.
import {clearSegment} from './navigation.js';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export function npcPerception(a,s,weather,blocked){
 const dx=s.x-a.x,dz=s.z-a.z,d=Math.hypot(dx,dz),heading=Math.atan2(dx,dz);
 if(d>22)return {talk:false,seen:false,heard:false,heading};
 const visibility=clamp(1-.48*weather.fog-.35*weather.night-.18*weather.rain,.30,1);
 const angle=Math.abs(Math.atan2(Math.sin(heading-a.yaw),Math.cos(heading-a.yaw)));
 const near=d<=4.5,range=(a.id==='tomas'?16:12)*visibility;
 const visible=(near||d<=range&&angle<=1.15)&&clearSegment([a.x,a.z],[s.x,s.z],blocked);
 const noise=s.onFoot?(s.walkSpeed>3.5?6:2):s.rpm>100?6+Math.min(16,Math.abs(s.speed)*.8):0;
 return {talk:s.onFoot&&d<(a.mode==='talk'?4.5:3.8)&&visible,seen:visible,heard:d<noise,heading};
}
export function taskGesture(a){
 if(a.moving||a.gait>.15)return 0;
 return a.mode==='watch'?.55:a.mode==='shelter'?.30:a.mode==='rest'?.12:a.mode==='alert'?.42:0;
}
// Preserve the original first encounter and its campaign evidence.
export function repeatDialogue(id,s,weather){
 const ines=id==='ines',name=ines?'Inés':'Tomás';
 if(s.campaign?.ending)return `${name}: ${s.campaign.ending==='silence'?'El valle suena distinto desde que apagaste la señal.':s.campaign.ending==='broadcast'?'Alguien ha escuchado los nombres. Eso cambia las cosas.':'Seguiremos vigilando la luz. No podemos bajar la guardia.'}`;
 if(s.relayAligned)return `${name}: ${ines?'El repetidor de la cordillera ha vuelto a responder.':'La voz humana ya no parece un eco de la Ciudadela.'}`;
 if(weather.rain>.55)return `${name}: ${ines?'Espera a que afloje la lluvia. La grava pierde agarre.':'La tormenta oculta la carretera. Conduce despacio.'}`;
 if(weather.night>.7)return `${name}: ${ines?'Descansa si puedes. La carretera no se va a mover.':'Estoy vigilando la cresta. La luz no sigue un horario normal.'}`;
 return `${name}: ${ines?'Si encuentras documentos de los convoyes, guárdalos en el diario.':'El refugio sigue aquí. Revisa el combustible antes de subir más al norte.'}`;
}
