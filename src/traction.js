// Bounded arcade grip budget and independent visual axle suspension.
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const suspensionDefaults=()=>({frontTravel:0,rearTravel:0,frontVelocity:0,rearVelocity:0});
export function tractionBudget(grip,speed,steer,throttle,brake){
 grip=clamp(grip,.25,1);const v=clamp(Math.abs(speed)/25,0,1),corner=Math.abs(steer)*v*v;
 const lateral=clamp(corner*.72/grip,0,.92);
 // Retain a generous arcade control reserve, even on loose ground.
 const reserve=Math.sqrt(1-lateral*lateral);
 const braking=grip*(.55+.45*reserve),drive=.68+.32*grip*reserve;
 const longitudinal=Math.max(brake*.8,throttle*.38)*v;
 const slip=clamp(Math.abs(steer)*v*(1-grip)*1.9+brake*v*(1-grip)*.5+Math.max(0,Math.hypot(lateral,longitudinal)-.75)*.32,0,.7);
 return {braking,drive,slip};
}
function axle(value,velocity,target,dt){
 velocity+=(target-value)*115*dt-velocity*17*dt;
 const next=clamp(value+velocity*dt,-.18,.18);
 if(next!==value+velocity*dt)velocity=0;
 return [next,velocity];
}
export function updateSuspension(s,front,rear,rough,motion,dt){
 const f=Math.sin(s.yaw),g=Math.cos(s.yaw);
 const ripple=(x,z)=>(Math.sin(z*2.1+x*.7)*.65+Math.sin(x*3.4-z*4.6)*.35)*rough*motion;
 const frontTarget=clamp(ripple(s.x+f*.8,s.z+g*.8)-s.loadTransfer*.075,-.15,.15);
 const rearTarget=clamp(ripple(s.x-f*.8,s.z-g*.8)+s.loadTransfer*.075,-.15,.15);
 [s.frontTravel,s.frontVelocity]=axle(s.frontTravel||0,s.frontVelocity||0,frontTarget,dt);
 [s.rearTravel,s.rearVelocity]=axle(s.rearTravel||0,s.rearVelocity||0,rearTarget,dt);
 s.heave=(s.frontTravel+s.rearTravel)*.5;s.heaveVelocity=(s.frontVelocity+s.rearVelocity)*.5;
 const pitch=clamp(Math.atan2(front-rear+s.frontTravel-s.rearTravel,1.6),-.35,.35);
 s.pitch=clamp(s.pitch+(pitch-s.pitch)*(1-Math.exp(-dt*8)),-.35,.35);
}
