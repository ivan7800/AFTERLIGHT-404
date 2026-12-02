// Original deterministic, tileable surface micro-detail. RGBA are linear data:
// brushed metal, leather grain, paint variation, woven fabric. No external assets.
export const BIKE_DETAIL_SIZE=128;
export function bikeDetailPixels(){
 const size=BIKE_DETAIL_SIZE,data=new Uint8Array(size*size*4),tau=Math.PI*2;
 const noise=(x,y)=>{let h=Math.imul(x+17,374761393)^Math.imul(y+31,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
 const clamp8=v=>Math.round(Math.max(0,Math.min(255,v)));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,n=noise(x,y)-.5,u=x/size*tau,v=y/size*tau;
  data[i]=clamp8(128+34*Math.sin(v*23+Math.sin(u*2)*.55)+17*(noise(0,y)-.5)+10*n);
  // Leather: broad grain plus small irregular pore clusters, periodic in both axes.
  const pore=Math.pow(Math.max(0,Math.sin(u*29+Math.sin(v*11))*Math.sin(v*31+Math.sin(u*9))),4);
  data[i+1]=clamp8(128+24*Math.sin(u*13+2*Math.sin(v*7))*Math.sin(v*17+Math.sin(u*5))-32*pore+19*n);
  data[i+2]=clamp8(128+13*Math.sin(u*3)*Math.cos(v*5)+20*n);
  data[i+3]=clamp8(128+39*Math.cos(u*24)*Math.cos(v*24)+10*n);
 }
 return {width:size,height:size,data};
}
export function uploadBikeDetail(gl){
 const {width,height,data}=bikeDetailPixels(),tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,9987],[gl.TEXTURE_MAG_FILTER,9729],[gl.TEXTURE_WRAP_S,10497],[gl.TEXTURE_WRAP_T,10497]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);return tex;
}
export const BIKE_GLSL=`
uniform bool bikeSurface;
uniform sampler2D bikeDetail;
// Object-space triplanar mapping remains anchored during wheel and steering motion.
vec4 bikeGrain(vec3 p,vec3 n,float scale){
 vec3 w=pow(abs(n),vec3(4.));w/=max(dot(w,vec3(1.)),.0001);
 return texture(bikeDetail,p.yz*scale)*w.x+texture(bikeDetail,p.xz*scale)*w.y+texture(bikeDetail,p.xy*scale)*w.z;
}
vec3 shadeBike(vec3 n,vec3 v,vec3 l){
 float metal=0.,rough=.78,scale=3.,gain=.18,grain=.5,ao=.94;
 if(material==4||material==10){metal=.96;rough=.19;scale=2.;gain=.12;}
 else if(material==16){metal=.76;rough=.35;scale=3.;gain=.23;}
 else if(material==15){metal=.34;rough=.26;scale=2.;gain=.13;}
 else if(material==14){bool fabric=color.r>color.g*1.25;rough=fabric?.84:.68;scale=fabric?4.8:3.4;gain=fabric?.22:.18;}
 else if(material==6||material==11){rough=.88;scale=4.;gain=.22;}
 vec4 t=bikeGrain(localPos,normalize(localNormal),scale);
 grain=(material==4||material==10||material==16)?t.r:material==15?t.b:material==14?(color.r>color.g*1.25?t.a:t.g):t.g;
 vec3 base=srgbLinear(color)*mix(1.-gain,1.+gain,grain);
 rough=clamp(rough+(grain-.5)*.24,.08,1.);
 // Screen-space height gradient supplies subtle micro-normal detail with stable mipmaps.
 vec3 dx=dFdx(pos),dy=dFdy(pos),r1=cross(dy,n),r2=cross(n,dx);
 float det=dot(dx,r1);if(abs(det)>1e-10){vec3 grad=sign(det)*(dFdx(grain)*r1+dFdy(grain)*r2);n=normalize(abs(det)*n-.00032*grad);}
 float wet=rain*(material==14?.32:material==6||material==11?.35:.8);rough=mix(rough,max(.12,rough*.43),wet);base*=1.-wet*.16;
 return shadeSurface(n,v,l,base,metal,rough,ao,vec3(0.),.65);
}`;
