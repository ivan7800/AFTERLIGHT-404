import {musicTargets,createMusic} from './music.js';
import {spatialTargets,createSpatialAudio,acousticRoom} from './spatial-audio.js';
import {createStepTracker,footstepProfile,interactionProfile} from './audio-feedback.js';
import {rooms} from './rooms.js';
import {climate} from './life.js';
import {clamp,surfaceAt} from './sim.js';
// Pure mix targets: tested separately from browser AudioContext.
export function audioTargets(s,volume,playing){
 const v=s.onFoot?s.walkSpeed:Math.abs(s.speed),vol=playing?clamp(volume/100,0,1):0;
 const weather=climate(s.elapsed),covered=acousticRoom(s)? .28:1;const rough=surfaceAt(s.x,s.z).rough,load=s.throttle||0;
 return {fundamental:Math.max(15,s.rpm/60),motor:vol*(!s.onFoot&&s.rpm>100?.045+load*.065:0),cutoff:160+s.rpm*.13+load*280,wind:vol*(clamp(v/25,0,1)**1.5*.16+weather.wind*.025)*covered,windCutoff:(350+v*65)*(covered<1?.55:1),road:s.onFoot?0:vol*clamp(v/12,0,1)*rough*.9,roadCutoff:170+v*22,impact:vol*s.impact*.14,rain:vol*weather.rain*.095*covered,rainCutoff:covered<1?650:1100};
}
export function createAudio(){
 const ctx=new AudioContext(), master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination);
 const filter=(type,f)=>{const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;return n;};
 const gain=()=>{const n=ctx.createGain();n.gain.value=0;return n;};
 const motor=gain(),low=filter('lowpass',160),osc=ctx.createOscillator(),harm=ctx.createOscillator(),harmGain=ctx.createGain();osc.type='triangle';harm.type='sawtooth';harmGain.gain.value=.24;osc.connect(low);harm.connect(harmGain).connect(low);low.connect(motor).connect(master);osc.start();harm.start();
 const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0);let seed=2026;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;data[i]=(seed>>>0)/2147483648-1;}
 const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;const windFilter=filter('lowpass',350),roadFilter=filter('bandpass',170),impactFilter=filter('lowpass',95),wind=gain(),road=gain(),impact=gain();roadFilter.Q.value=.75;noise.connect(windFilter).connect(wind).connect(master);noise.connect(roadFilter).connect(road).connect(master);noise.connect(impactFilter).connect(impact).connect(master);const rain=gain(),rainFilter=filter('highpass',1100);noise.connect(rainFilter).connect(rain).connect(master);noise.start();
 const effects=gain(),tracker=createStepTracker();effects.connect(master);const spatial=createSpatialAudio(ctx,noise,master);const music=createMusic(ctx,master);const radioStatic=gain(),radioBand=filter('bandpass',1850);radioBand.Q.value=.7;noise.connect(radioBand).connect(radioStatic).connect(master);let lastCue=-Infinity,sequence=0;
 function pulse(profile,volume){
  if(ctx.state!=='running'||!(volume>0))return;
  const t=ctx.currentTime,end=t+profile.duration,source=ctx.createBufferSource(),band=filter('bandpass',profile.frequency),env=gain();
  source.buffer=buffer;band.Q.value=.85;source.connect(band).connect(env).connect(effects);
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(profile.gain,t+.008);env.gain.exponentialRampToValueAtTime(.0001,end);
  source.start(t,((sequence++*0.371)%2.5),profile.duration);source.onended=()=>{source.disconnect();band.disconnect();env.disconnect();};
  if(profile.tone){const tone=ctx.createOscillator(),amp=gain();tone.type='sine';tone.frequency.value=profile.tone;tone.connect(amp).connect(effects);amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(profile.gain*.28,t+.006);amp.gain.exponentialRampToValueAtTime(.0001,end);tone.start(t);tone.stop(end);tone.onended=()=>{tone.disconnect();amp.disconnect();};}
 }
 function cue(kind,volume){if(ctx.state!=='running'||!(volume>0)||ctx.currentTime-lastCue<.09)return;lastCue=ctx.currentTime;effects.gain.setValueAtTime(clamp(volume/100,0,1),ctx.currentTime);pulse(interactionProfile(kind),volume);}
 return {resume:()=>ctx.resume(),reset:()=>tracker.reset(),cue,update(s,volume,playing,musicVolume=0,radioNoise=0){const active=playing&&volume>0&&ctx.state==='running';effects.gain.setValueAtTime(active?clamp(volume/100,0,1):0,ctx.currentTime);
 if(tracker.update(s,active)){const room=rooms.find(r=>Math.abs(s.x-r.x)<r.w/2-.13&&Math.abs(s.z-r.z)<r.d/2-.13),material=room?(['village','shelter','rail'].includes(room.id)?'wood':'stone'):null;pulse(footstepProfile(surfaceAt(s.x,s.z).grip,material,climate(s.elapsed).rain,s.walkSpeed),volume);}
const a=audioTargets(s,volume,playing),t=ctx.currentTime;spatial.update(spatialTargets(s,volume,active),t);music.update(musicTargets(s,musicVolume,playing&&ctx.state==='running'),t);const set=(p,v,tau=.08)=>p.setTargetAtTime(v,t,tau);set(osc.frequency,a.fundamental);set(harm.frequency,a.fundamental*2);set(low.frequency,a.cutoff);set(motor.gain,a.motor);set(wind.gain,a.wind);set(windFilter.frequency,a.windCutoff);set(road.gain,a.road);set(roadFilter.frequency,a.roadCutoff);set(impact.gain,a.impact,.04);set(rain.gain,a.rain);set(rainFilter.frequency,a.rainCutoff,.20);set(radioStatic.gain,playing&&ctx.state==='running'&&Number.isFinite(radioNoise)?clamp(radioNoise,0,.045):0,.12);}};
}
