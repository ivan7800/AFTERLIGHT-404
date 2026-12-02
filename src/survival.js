// Gentle expedition survival: no starvation, death or mandatory consumables.
import {rooms} from './rooms.js';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const newSurvival=()=>({stamina:100,fatigue:0,wetness:0,exhausted:false});
export function restoreSurvival(value){const s=newSurvival();for(const k of ['stamina','fatigue','wetness'])if(Number.isFinite(value?.[k]))s[k]=clamp(value[k],0,100);s.exhausted=s.stamina<=0||s.stamina<30&&value?.exhausted===true;return s;}
export function shelterRoom(s){return s.onFoot?rooms.find(r=>Math.abs(s.x-r.x)<r.w/2-.28&&Math.abs(s.z-r.z)<r.d/2-.28)||null:null;}
export function canSprint(s){return !s.survival||(!s.survival.exhausted&&s.survival.stamina>0);}
export function updateSurvival(s,weather,dt){if(!Number.isFinite(dt)||dt<=0)return;const v=s.survival??=newSurvival(),inside=!!shelterRoom(s),speed=s.onFoot?s.walkSpeed:Math.abs(s.speed),running=s.onFoot&&speed>2.65,moving=speed>.15;
 v.wetness=clamp(v.wetness+dt*(inside?-2.4:weather.rain>.25?weather.rain*(s.onFoot?.65:.42):-.32),0,100);
 v.fatigue=clamp(v.fatigue+dt*(inside&&!moving?-.65:moving?(running?.18:s.onFoot?.055:.025):0),0,100);
 const recovery=(inside&&!moving?12:moving?4.5:8)*(1-.35*v.fatigue/100)*(1-.25*v.wetness/100);
 v.stamina=clamp(v.stamina+dt*(running?-9*(1+.35*v.fatigue/100+.2*v.wetness/100):recovery),0,100);
 if(v.stamina<=0)v.exhausted=true;else if(v.stamina>=30)v.exhausted=false;
}
const restIds=['village','fuel','shelter','chapel','motel','camp-north'];
export function restReason(s){const r=shelterRoom(s);if(!r||!restIds.includes(r.id))return 'Descansa dentro de San Telmo, Kilómetro 47, refugio de la cresta, ermita, motel o campamento norte.';if(s.walkSpeed>.15)return 'Detente antes de descansar.';const v=s.survival||newSurvival();if(v.stamina>=100&&v.fatigue<=0&&v.wetness<=0)return 'Ya estás descansado y seco.';return '';}
export function restExpedition(s){const why=restReason(s);if(why)return {ok:false,text:why};s.survival=newSurvival();s.elapsed+=180;return {ok:true,text:'Has descansado 30 minutos. Recuperas resistencia, reduces fatiga y secas el equipo.'};}
export function survivalSummary(s){const v=s.survival||newSurvival();return `Resistencia ${Math.ceil(v.stamina)}% · Fatiga ${Math.ceil(v.fatigue)}% · Humedad ${Math.ceil(v.wetness)}%${v.exhausted?' · Carrera temporalmente bloqueada':''}`;}
