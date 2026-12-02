import {tracks} from './radio-catalog.js';
export const stations=Object.freeze([
 {id:'roadhouse',label:'87.9 · Roadhouse',style:'Blues y rock & roll'},
 {id:'southern',label:'92.4 · Southern Highway',style:'Blues sureño y folk rock'},
 {id:'purple',label:'96.6 · Purple Haze',style:'Psicodelia, garage y guitarras atmosféricas'},
 {id:'midnight',label:'99.1 · Midnight Blues',style:'Blues, guitarra acústica y jazz nocturno'},
 {id:'desert',label:'101.3 · Desert Riders',style:'Rock oscuro y hard rock'},
 {id:'electric',label:'103.5 · Electric Dreams',style:'Electrónica y ritmos de carretera'},
 {id:'signal',label:'104.7 · The Last Signal',style:'Banda sonora original adaptativa'}
]);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export function radioSettings(raw){return {station:stations.some(s=>s.id===raw?.station)?raw.station:'roadhouse',volume:Number.isFinite(raw?.volume)?clamp(raw.volume,0,100):35};}
export function pickTrack(station,previous,random=Math.random){const pool=tracks.filter(t=>t.station===station),eligible=pool.filter(t=>t.id!==previous);const options=eligible.length?eligible:pool;return options[Math.min(options.length-1,Math.max(0,Math.floor(random()*options.length)))]||null;}
export function radioLevel(volume,strength=0){return clamp(Number.isFinite(volume)?volume:0,0,100)/100*.65*(1-.83*clamp(Number.isFinite(strength)?strength:0,0,1));}
// One lazy native media element; no remote playback, no extra AudioContext.
export function createRadio({makeMedia=()=>new Audio(),random=Math.random,onChange=()=>{}}={}){
 let settings=radioSettings(),enabled=false,media=null,track=null,failed=false,requested=false,context={active:false,strength:0},token=0,lastStatus='';
 const stop=()=>{token++;requested=false;media?.pause();};
 const notify=()=>{const v=status();const key=JSON.stringify(v);if(key!==lastStatus){lastStatus=key;onChange(v);}};
 function status(){const station=stations.find(s=>s.id===settings.station);return {enabled,station:station.id,label:station.label,track:track?.title||'',artist:track?.artist||'',failed,playing:!!media&&!media.paused&&!media.ended&&media.readyState>=2&&media.volume>.005&&!failed,weak:context.strength>.6};}
 function getMedia(){if(media)return media;media=makeMedia();media.preload='none';media.volume=0;
  media.addEventListener('ended',()=>{if(enabled&&settings.station!=='signal'){choose();update(context);}});
  media.addEventListener('error',()=>{if(!track)return;failed=true;stop();notify();});
  media.addEventListener('playing',notify);media.addEventListener('waiting',notify);
  return media;
 }
 function choose(){stop();track=pickTrack(settings.station,track?.id,random);failed=false;if(track){const a=getMedia();a.volume=0;a.src=new URL('./radio-assets/'+track.id+'.mp3',import.meta.url).href;}notify();}
 function configure(raw){const next=radioSettings(raw),changed=next.station!==settings.station;settings=next;if(changed){stop();track=null;failed=false;if(enabled&&settings.station!=='signal')choose();}notify();}
 function toggle(){enabled=!enabled;failed=false;if(enabled&&settings.station!=='signal'&&!track)choose();if(!enabled)stop();notify();update(context);}
 function next(){if(!enabled||settings.station==='signal')return;choose();update(context);}
 function update(nextContext){context=nextContext;const desired=enabled&&context.active&&settings.station!=='signal'&&settings.volume>0&&!failed;
  if(!desired){if(requested||media&&!media.paused)stop();notify();return;}
  if(!track)choose();if(!media||!track)return;
  const remaining=Number.isFinite(media.duration)?media.duration-media.currentTime:Infinity;
  const target=radioLevel(settings.volume,context.strength)*clamp(remaining/1.4,0,1),dt=clamp(Number(context.dt)||0,0,.1);
  media.volume=clamp(media.volume+(target-media.volume)*Math.min(1,dt*5),0,1);
  if(!requested){requested=true;const current=++token;try{Promise.resolve(media.play()).then(()=>{if(current!==token&&!requested)media.pause();notify();}).catch(()=>{if(current===token){failed=true;stop();notify();}});}catch{failed=true;stop();}}
  notify();
 }
 return {configure,toggle,next,update,get status(){return status();},get audible(){return status().playing;},get time(){return media?.currentTime||0;}};
}
