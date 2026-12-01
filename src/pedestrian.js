// Responsive arcade locomotion. Sprint is forward-only; diagonal input is normalized.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const axis=v=>Number.isFinite(v)?clamp(v,-1,1):0;
export const walkingDefaults=()=>({walkSpeed:0,walkPhase:0,walkForward:0,walkSide:0,walkBob:0});
export function walkTarget(input){
 const forward=clamp(axis(input.throttle),0,1)-clamp(axis(input.brake),0,1),side=axis(input.strafe),length=Math.max(1,Math.hypot(forward,side));
 const speed=forward<0?2.0:input.sprint&&forward>0&&Math.abs(side)<.5?4.5:2.6;
 return [forward/length*speed,side/length*speed];
}
// Accelerate into motion, but obey smaller commands immediately for precise interaction.
export function walkVelocity(current,target,dt){
 if(Math.sign(current)!==Math.sign(target))current=0;
 if(Math.abs(target)<=Math.abs(current))return target;
 return current+Math.sign(target)*Math.min(Math.abs(target-current),18*dt);
}
export function updateGait(s,distance,dt){
 s.walkSpeed=distance/dt;s.walkPhase=((s.walkPhase||0)+distance*4)%(Math.PI*2);
 const target=clamp(s.walkSpeed/4.5,0,1);s.walkBob=(s.walkBob||0)+(target-(s.walkBob||0))*(1-Math.exp(-dt*12));
}
export function pedestrianCamera(s,reducedMotion=false){
 if(reducedMotion)return {side:0,vertical:0};
 const a=clamp(s.walkBob||0,0,1),p=s.walkPhase||0;
 return {side:Math.sin(p)*a*.018,vertical:(Math.cos(2*p)-.15)*a*.032};
}
