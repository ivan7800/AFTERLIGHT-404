// Pocket doors and emergency switches share authored room coordinates.
// Empty state deliberately means open doors and powered lights for v1 saves.
export const doorWidth=1.8,doorDepth=.24;
export const doorZ=r=>r.z-r.d/2;
export const switchPoint=r=>({x:r.x-1.34,z:doorZ(r)+.25});
export const relayPoint=r=>({x:r.x,z:r.z+r.d/2-.9});
export const relayEvidence=s=>Array.isArray(s.collected)&&['chapel-0','relay-0'].every(id=>s.collected.includes(id));
export function restoreRelay(s){const aligned=s.relayAligned===true&&relayEvidence(s);return {relayAligned:aligned,relayChannel:aligned?47:[19,47,83].includes(s.relayChannel)?s.relayChannel:19};}
export const roomClosed=(states,id)=>states?.[id]?.closed===true;
export const roomDark=(states,id)=>states?.[id]?.dark===true;
export function doorOverlap(r,x,z,radius=.28){return Math.abs(x-r.x)<doorWidth/2+radius&&Math.abs(z-doorZ(r))<doorDepth/2+radius;}
// Transient travel: 0 is fully open, 1 is fully closed. Persist only the target.
export const doorDuration=.55;
export function doorTravel(states,id){const t=states?.[id]?.travel;return Number.isFinite(t)?Math.max(0,Math.min(1,t)):Number(roomClosed(states,id));}
export const doorPanelX=(r,states)=>r.x+doorWidth*(1-doorTravel(states,r.id));
export function doorBlocks(r,states,x,z,radius=.28){
 const t=doorTravel(states,r.id);if(t<=0)return false;
 const left=r.x+doorWidth/2-doorWidth*t,right=r.x+doorWidth/2;
 return x>left-radius&&x<right+radius&&Math.abs(z-doorZ(r))<doorDepth/2+radius;
}
const occupied=(s,r)=>[s,s.parked,...(s.life||[])].some(a=>a&&doorOverlap(r,a.x,a.z,(a===s.parked||a===s&&!s.onFoot) ? .7 : .35));
export function advanceRoomDoors(s,rooms,dt){
 if(!Number.isFinite(dt)||dt<=0)return;
 for(const r of rooms){const state=s.roomControls?.[r.id];if(!state||!Number.isFinite(state.travel))continue;
  if(state.closed&&occupied(s,r))state.closed=false;
  const target=Number(state.closed),old=doorTravel(s.roomControls,r.id),amount=dt/doorDuration;
  state.travel=Math.abs(target-old)<=amount?target:old+Math.sign(target-old)*amount;
  if(state.travel===target){delete state.travel;if(!state.closed&&!state.dark)delete s.roomControls[r.id];}
 }
}
export function restoreRoomControls(s,rooms){
 const result={};for(const r of rooms){const value=s.roomControls?.[r.id],closed=value?.closed===true&&!(s.onFoot&&doorOverlap(r,s.x,s.z))&&!(s.parked&&doorOverlap(r,s.parked.x,s.parked.z,.7)),dark=value?.dark===true;if(closed||dark)result[r.id]={closed,dark};}return result;
}
export function nearbyControl(s,rooms){
 if(!s.onFoot)return null;
 let best=null,dist=Infinity;
 for(const r of rooms){const p=switchPoint(r),sw=Math.hypot(s.x-p.x,s.z-p.z),door=Math.hypot(s.x-r.x,s.z-doorZ(r));
  if(s.z>doorZ(r)+.15&&sw<.95&&sw<dist){best={room:r,kind:'light',label:r.id==='rail'&&s.fieldMission?.resolution==='isolate'?'Circuito aislado':roomDark(s.roomControls,r.id)?'Encender luz':'Apagar luz'};dist=sw;}
  if(r.id==='relay'){const q=relayPoint(r),range=Math.hypot(s.x-q.x,s.z-q.z);if(range<1.1&&range<dist&&Math.abs(s.x-r.x)<r.w/2-.28&&s.z<r.z+r.d/2-.28){best={room:r,kind:'relay',label:s.relayAligned?'Consultar repetidor':`Cambiar frecuencia (${s.relayChannel??19})`};dist=range;}}
  if(door<1.6&&door<dist){best={room:r,kind:'door',label:roomClosed(s.roomControls,r.id)?'Abrir puerta':'Cerrar puerta'};dist=door;}
 }return best;
}
export function operateControl(s,rooms){
 const target=nearbyControl(s,rooms);if(!target)return null;const {room:r,kind}=target;
 if(kind==='relay'){if(s.relayAligned)return {ok:true,text:'Portadora estable. El eco permanece separado de la voz.'};if(roomDark(s.roomControls,r.id))return {ok:false,text:'Enciende la iluminación de emergencia antes de operar el repetidor.'};if(!relayEvidence(s))return {ok:false,text:'Faltan el cuaderno de la ermita y las instrucciones del operador.'};const channels=[19,47,83];s.relayChannel=channels[(channels.indexOf(s.relayChannel)+1)%channels.length];if(s.relayChannel===47){s.relayAligned=true;return {ok:true,text:'Canal 47 estabilizado. Una voz humana atraviesa la cordillera: «Hay alguien al otro lado». Consulta el diario.'};}return {ok:true,text:`Canal ${s.relayChannel}: solo eco. Cambia la frecuencia.`};}
 if(kind==='light'&&r.id==='rail'&&s.fieldMission?.resolution==='isolate')return {ok:false,text:'El circuito del apartadero está aislado definitivamente.'};
 const closed=roomClosed(s.roomControls,r.id),dark=roomDark(s.roomControls,r.id);
 if(kind==='door'&&!closed&&occupied(s,r))return {ok:false,text:'Despeja el umbral antes de cerrar la puerta.'};
 const next={closed:kind==='door'?!closed:closed,dark:kind==='light'?!dark:dark};
 const travel=doorTravel(s.roomControls,r.id);
 if(kind==='door'||Number.isFinite(s.roomControls?.[r.id]?.travel))next.travel=travel;
 s.roomControls??={};if(next.closed||next.dark||Number.isFinite(next.travel))s.roomControls[r.id]=next;else delete s.roomControls[r.id];
 return {ok:true,text:kind==='door'?(next.closed?'Cerrando puerta.':'Abriendo puerta.'):(next.dark?'Luz apagada.':'Luz encendida.')};
}
