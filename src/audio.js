import {climate} from './life.js';
import {clamp,surfaceAt} from './sim.js';
// Pure mix targets: tested separately from browser AudioContext.
export function audioTargets(s,volume,playing){
 const v=s.onFoot?s.walkSpeed:Math.abs(s.speed),vol=playing?clamp(volume/100,0,1):0;
 const weather=climate(s.elapsed);const rough=surfaceAt(s.x,s.z).rough,load=s.throttle||0;
 return {fundamental:Math.max(15,s.rpm/60),motor:vol*(!s.onFoot&&s.rpm>100?.045+load*.065:0),cutoff:160+s.rpm*.13+load*280,wind:vol*(clamp(v/25,0,1)**1.5*.16+weather.wind*.025),windCutoff:350+v*65,road:s.onFoot?vol*clamp(v/4.5,0,1)*(.025+.02*Math.sin(s.walkPhase)**2):vol*clamp(v/12,0,1)*rough*.9,roadCutoff:170+v*22,impact:vol*s.impact*.14,rain:vol*weather.rain*.095};
}
export function createAudio(){
 const ctx=new AudioContext(), master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination);
 const filter=(type,f)=>{const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;return n;};
 const gain=()=>{const n=ctx.createGain();n.gain.value=0;return n;};
 const motor=gain(),low=filter('lowpass',160),osc=ctx.createOscillator(),harm=ctx.createOscillator(),harmGain=ctx.createGain();osc.type='triangle';harm.type='sawtooth';harmGain.gain.value=.24;osc.connect(low);harm.connect(harmGain).connect(low);low.connect(motor).connect(master);osc.start();harm.start();
 const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0);let seed=2026;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;data[i]=(seed>>>0)/2147483648-1;}
 const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;const windFilter=filter('lowpass',350),roadFilter=filter('bandpass',170),impactFilter=filter('lowpass',95),wind=gain(),road=gain(),impact=gain();roadFilter.Q.value=.75;noise.connect(windFilter).connect(wind).connect(master);noise.connect(roadFilter).connect(road).connect(master);noise.connect(impactFilter).connect(impact).connect(master);const rain=gain(),rainFilter=filter('highpass',1100);noise.connect(rainFilter).connect(rain).connect(master);noise.start();
 return {resume:()=>ctx.resume(),update(s,volume,playing){const a=audioTargets(s,volume,playing),t=ctx.currentTime,set=(p,v,tau=.08)=>p.setTargetAtTime(v,t,tau);set(osc.frequency,a.fundamental);set(harm.frequency,a.fundamental*2);set(low.frequency,a.cutoff);set(motor.gain,a.motor);set(wind.gain,a.wind);set(windFilter.frequency,a.windCutoff);set(road.gain,a.road);set(roadFilter.frequency,a.roadCutoff);set(impact.gain,a.impact,.04);set(rain.gain,a.rain);}};
}
