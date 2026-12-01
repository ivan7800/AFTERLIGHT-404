// Arcade drivetrain tuning. Ratios are fictional, not a physical bike model.
const up=[0,18,35,53,72],down=[0,0,14,30,47,65],ratios=[0,245,135,90,68,54];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const drivetrainDefaults=()=>({gear:1,shiftTime:0,loadTransfer:0});
export function updateDrivetrain(s,dt){
 const kmh=Math.max(0,s.speed*3.6),old=Number.isInteger(s.gear)&&s.gear>=1&&s.gear<=5?s.gear:1;
 let gear=old;s.shiftTime=Math.max(0,(s.shiftTime||0)-dt);
 if(s.speed<=.1){gear=1;s.shiftTime=0;}else if(s.shiftTime===0){
  if(gear<5&&kmh>=up[gear])gear++;
  else if(gear>1&&kmh<down[gear])gear--;
  if(gear!==old)s.shiftTime=.16;
 }
 s.gear=gear;
 // A brief torque cut, ramping back in as the automatic shift completes.
 const torque=1-.28*clamp(s.shiftTime/.16,0,1);
 const rpm=s.fuel>0?clamp(900+Math.abs(s.speed)*3.6*ratios[s.speed<0?1:gear]+s.throttle*600,900,7400):0;
 return {torque,rpm};
}
export function transferWeight(previous,acceleration,dt){
 const target=clamp(-acceleration/13,-.65,1);
 return previous+(target-previous)*(1-Math.exp(-dt*7));
}
