// Explicitly local Spanish browser voices only. Transcripts always remain available.
export function createNarrator({speech=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance}={}){
 let current=null;
 function stop(){if(current){current=null;speech?.cancel();}}
 function speak(text,volume=35,onEnd=()=>{}){
  if(!speech||!Utterance||typeof text!=='string'||!(volume>0))return false;
  const voice=speech.getVoices().find(v=>v.localService===true&&/^es(?:-|$)/i.test(v.lang));
  if(!voice)return false;
  stop();const u=new Utterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.88;u.pitch=.90;u.volume=Math.max(0,Math.min(.8,volume/100));current=u;
  const finish=()=>{if(current===u){current=null;onEnd();}};u.onend=finish;u.onerror=finish;
  try{speech.speak(u);return true;}catch{finish();return false;}
 }
 return {speak,stop,get speaking(){return !!current;},get available(){return !!(speech&&Utterance&&speech.getVoices().some(v=>v.localService===true&&/^es(?:-|$)/i.test(v.lang)));}};
}
