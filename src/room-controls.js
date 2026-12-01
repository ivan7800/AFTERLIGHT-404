// Pocket doors and emergency switches share authored room coordinates.
// Empty state deliberately means open doors and powered lights for v1 saves.
export const doorWidth=1.8,doorDepth=.24;
export const doorZ=r=>r.z-r.d/2;
export const switchPoint=r=>({x:r.x-1.34,z:doorZ(r)+.25});
export const roomClosed=(states,id)=>states?.[id]?.closed===true;
export const roomDark=(states,id)=>states?.[id]?.dark===true;
export function doorOverlap(r,x,z,radius=.28){return Math.abs(x-r.x)<doorWidth/2+radius&&Math.abs(z-doorZ(r))<doorDepth/2+radius;}
export function restoreRoomControls(s,rooms){
 const result={};for(const r of rooms){const value=s.roomControls?.[r.id],closed=value?.closed===true&&!(s.onFoot&&doorOverlap(r,s.x,s.z))&&!(s.parked&&doorOverlap(r,s.parked.x,s.parked.z,.7)),dark=value?.dark===true;if(closed||dark)result[r.id]={closed,dark};}return result;
}
export function nearbyControl(s,rooms){
 if(!s.onFoot)return null;
 let best=null,dist=Infinity;
 for(const r of rooms){const p=switchPoint(r),sw=Math.hypot(s.x-p.x,s.z-p.z),door=Math.hypot(s.x-r.x,s.z-doorZ(r));
  if(s.z>doorZ(r)+.15&&sw<.95&&sw<dist){best={room:r,kind:'light',label:roomDark(s.roomControls,r.id)?'Encender luz':'Apagar luz'};dist=sw;}
  if(door<1.6&&door<dist){best={room:r,kind:'door',label:roomClosed(s.roomControls,r.id)?'Abrir puerta':'Cerrar puerta'};dist=door;}
 }return best;
}
export function operateControl(s,rooms){
 const target=nearbyControl(s,rooms);if(!target)return null;const {room:r,kind}=target;
 const closed=roomClosed(s.roomControls,r.id),dark=roomDark(s.roomControls,r.id);
 if(kind==='door'&&!closed&&[s,s.parked,...(s.life||[])].some(a=>a&&doorOverlap(r,a.x,a.z,a===s.parked ? .7 : .35)))return {ok:false,text:'Despeja el umbral antes de cerrar la puerta.'};
 const next={closed:kind==='door'?!closed:closed,dark:kind==='light'?!dark:dark};
 s.roomControls??={};if(next.closed||next.dark)s.roomControls[r.id]=next;else delete s.roomControls[r.id];
 return {ok:true,text:kind==='door'?(next.closed?'Puerta cerrada.':'Puerta abierta.'):(next.dark?'Luz apagada.':'Luz encendida.')};
}
