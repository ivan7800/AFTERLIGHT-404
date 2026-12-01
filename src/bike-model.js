// Original expedition motorcycle detail and seated rider, in bike-local metres.
// Static geometry: no external assets, no physics or collision changes.
export function expeditionDetails(m, parked, rgb, tag, sweep){
 const C=(hex,material=16)=>tag(rgb(hex),material);
 const metal=C('81919a'),black=C('252b30',6),cloth=C('9b7646',14),seam=C('59452d',14),rubber=C('303539',6),leather=C('454744',14),brass=C('b3a079');
 const E=(p,r,c,n=16,k=8)=>m.ellipsoid(p,r,c,n,k);
 const T=(a,b,r,q,c,n=12)=>m.tube(a,b,r,q,c,n);
 // Crash bars, footrests and side panels. All are fixed chassis geometry.
 for(const side of [-1,1]){
  const x=side;
  sweep(m,[[x*.14,.65,.26],[x*.29,.61,.23],[x*.31,.43,.13],[x*.23,.37,-.05],[x*.14,.42,-.19]],[.018,.018,.018,.018,.018],metal,12);
  T([x*.13,.47,-.07],[x*.35,.47,-.07],.025,.025,rubber);
  for(let i=0;i<5;i++)T([x*(.21+i*.027),.49,-.091],[x*(.21+i*.027),.49,-.049],.006,.006,metal,8);
  E([x*.205,.72,-.16],[.036,.10,.19],C('37444a',15));
  E([x*.226,.85,.25],[.018,.036,.105],C('a89a70',15),20,10);
  E([x*.165,.52,.11],[.036,.12,.13],black);
  for(let i=0;i<4;i++)m.box(x*.19,.45+i*.042,.11,.045,.009,.20,metal);
  T([x*.24,.80,-.71],[x*.24,.87,-.91],.013,.013,metal);
  E([x*.24,.87,-.92],[.045,.027,.025],C('b87b41',9),16,10);
  T([x*.36,1.15,.36],[x*.36,1.14,.47],.011,.010,metal);
  T([x*.36,1.14,.47],[x*.25,1.13,.48],.010,.008,metal);
 }
 E([0,1.056,.25],[.062,.018,.065],metal);
 E([0,1.073,.25],[.033,.007,.035],black);
 // Rack and rolled canvas behind the saddle; present in both variants.
 for(let i=0;i<5;i++)T([-.16,.90,-.55-i*.045],[.16,.90,-.55-i*.045],.010,.010,metal);
 E([0,.98,-.68],[.17,.085,.12],C('73684d',14));
 for(const x of [-.105,.105])sweep(m,[[x,.92,-.80],[x,1.05,-.76],[x,1.066,-.68],[x,1.05,-.60],[x,.92,-.56]],[.009,.009,.009,.009,.009],leather,8);
 if(parked)return;
 // A coherent seated pose: hips on saddle, knees bent, boots on pegs,
 // elbows bent and both gloved hands anchored to the handlebar grips.
 sweep(m,[[0,1.03,-.25],[0,1.16,-.23],[0,1.35,-.18],[0,1.48,-.10]],[[.16,.12],[.19,.15],[.19,.16],[.14,.17]],cloth,24);
 E([0,1.03,-.25],[.17,.10,.14],leather);
 T([0,1.47,-.09],[0,1.57,-.06],.08,.075,seam);
 E([0,1.72,-.055],[.155,.18,.17],C('c3b9a3',15),18,10);
 E([0,1.72,.075],[.139,.083,.061],C('253e52',15),18,10);
 E([0,1.58,.025],[.12,.058,.103],black,18,10);
 for(const side of [-1,1]){
  E([side*.155,1.70,-.06],[.015,.035,.038],metal,16,10);
  sweep(m,[[side*.17,1.42,-.12],[side*.25,1.30,.12],[side*.30,1.20,.24],[side*.345,1.15,.35]],[.078,.068,.056,.046],cloth,18);
  E([side*.345,1.15,.36],[.056,.047,.049],leather,18,10);
  sweep(m,[[side*.12,1.03,-.23],[side*.23,.83,.10],[side*.25,.76,.14],[side*.25,.54,-.055]],[.092,.084,.073,.052],leather,20);
  E([side*.25,.51,-.015],[.069,.055,.13],black,18,10);
  E([side*.25,.74,.18],[.068,.082,.026],black,16,12);
 }
 // Travel pack with panel, bedroll straps and reflective fabric patch.
 E([0,1.28,-.35],[.175,.235,.10],C('625f49',14),18,10);
 E([0,1.30,-.435],[.135,.145,.024],C('777054',14));
 for(const x of [-.10,.10])T([x,1.10,-.44],[x,1.46,-.42],.012,.012,seam);
 m.box(0,1.27,-.468,.105,.032,.008,brass);
}
