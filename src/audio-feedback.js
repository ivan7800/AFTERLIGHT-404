// Original procedural sound cues, independent of Web Audio and the renderer.
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const cycle=2*Math.PI;
export function createStepTracker(){
 let previous=null;
 return {reset(){previous=null;},update(s,active){
  const phase=s.walkPhase,elapsed=s.elapsed;
  if(!active||!s.onFoot||!Number.isFinite(phase)||!Number.isFinite(elapsed)){previous=null;return false;}
  const old=previous;previous={state:s,phase,elapsed};
  if(!old||old.state!==s||elapsed<=old.elapsed||elapsed-old.elapsed>.25||!(s.walkSpeed>.08))return false;
  const delta=(phase-old.phase+cycle)%cycle;
  // One simulation frame is capped at .05 s; reject discontinuities on restores.
  if(delta<=0||delta>1.1)return false;
  return Math.floor((old.phase+delta)/Math.PI)>Math.floor(old.phase/Math.PI);
 }};
}
export function footstepProfile(grip,material,rain,speed){
 const force=.65+.35*clamp(speed/4.5,0,1),wet=clamp(rain,0,1);
 const p=material==='wood'?[310,.105,.15,105]:material==='stone'?[850,.075,.12,185]:grip>=.95?[480,.115,.14,0]:grip>=.65?[1450,.13,.17,0]:[670,.145,.16,0];
 return {frequency:p[0]*(material?1:1-.23*wet),duration:p[1],gain:p[2]*force,tone:p[3]};
}
const cues=Object.freeze({
 collect:{frequency:1900,duration:.10,gain:.11,tone:610},
 door:{frequency:470,duration:.19,gain:.17,tone:85},
 switch:{frequency:2400,duration:.055,gain:.105,tone:0},
 relay:{frequency:1350,duration:.16,gain:.10,tone:470},
 mount:{frequency:730,duration:.15,gain:.13,tone:115},
 success:{frequency:1150,duration:.085,gain:.08,tone:410},
 blocked:{frequency:360,duration:.10,gain:.065,tone:145}
});
export const interactionProfile=kind=>Object.hasOwn(cues,kind)?cues[kind]:cues.success;
