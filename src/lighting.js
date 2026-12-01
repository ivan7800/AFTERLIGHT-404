// Directional near-field shadow camera, snapped to texel coordinates to limit shimmer.
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
export function shadowSettings(quality){return {enabled:quality>=1,radius:quality>1?65:48,interval:quality>1?1:3};}
export function shadowWeight({night,rain,fog}){return Math.max(0,Math.min(1,(1-night)*(.90-.55*rain-.23*fog)));}
export function shadowMatrix(anchor,sun,radius,size){
 const l=unit(sun),r=unit(cross([0,1,0],l)),u=cross(l,r),step=2*radius/size;
 const sx=Math.round(dot(r,anchor)/step)*step,sy=Math.round(dot(u,anchor)/step)*step,sz=dot(l,anchor);
 // Symmetric depth volume of ±140 m along the light direction.
 return new Float32Array([r[0]/radius,u[0]/radius,-l[0]/140,0,r[1]/radius,u[1]/radius,-l[1]/140,0,r[2]/radius,u[2]/radius,-l[2]/140,0,-sx/radius,-sy/radius,sz/140,1]);
}
