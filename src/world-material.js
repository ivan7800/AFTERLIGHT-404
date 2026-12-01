// Linear, periodic micro-height channels: soil, gravel, rock, bark/foliage.
export const WORLD_DETAIL_SIZE=256;
export const WORLD_DETAIL_UNIT=8;
export function worldDetailPixels(){
 const size=WORLD_DETAIL_SIZE,data=new Uint8Array(size*size*4);
 const hash=(x,y,s)=>{let h=Math.imul(x+17,374761393)^Math.imul(y+31,668265263)^Math.imul(s+1,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
 const periodic=(u,v,k,s)=>{const x=u*k,y=v*k,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,a=fx*fx*(3-2*fx),b=fy*fy*(3-2*fy),h=(i,j)=>hash((i+k)%k,(j+k)%k,s);return (h(ix,iy)*(1-a)+h(ix+1,iy)*a)*(1-b)+(h(ix,iy+1)*(1-a)+h(ix+1,iy+1)*a)*b;};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=(y*size+x)*4;
  const a=periodic(u,v,8,1),b=periodic(u,v,32,2),c=periodic(u,v,64,3),d=periodic(u,v,16,4);
  const grain=hash(x,y,5),vein=Math.sin(2*Math.PI*(u*18+.32*Math.sin(v*2*Math.PI*3)+.45*d));
  for(const [j,value] of [ [0,.38*a+.36*b+.18*c+.08*grain],[1,.22*a+.48*c+.30*grain],[2,.45*d+.35*b+.20*c],[3,.43*(.5+.5*vein)+.36*b+.21*c] ]) data[i+j]=Math.round(255*value);
 }
 return {width:size,height:size,data};
}
export function uploadWorldDetail(gl){
 const {width,height,data}=worldDetailPixels(),tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+WORLD_DETAIL_UNIT);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,9987],[gl.TEXTURE_MAG_FILTER,9729],[gl.TEXTURE_WRAP_S,10497],[gl.TEXTURE_WRAP_T,10497]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);return tex;
}
export const WORLD_GLSL=`
uniform bool worldSurface;
uniform sampler2D worldDetail;
bool naturalSurface(){return material==1||material==2||material==3||material==17||material==18||material==19||material==46||material==47;}
vec3 shadeNatural(vec3 n,vec3 v,vec3 l,vec3 base,float rough,float wet){
 float scale=1.8,gain=.28,relief=.012,ao=.94;
 if(material==2||material==19){scale=2.8;gain=.43;relief=.014;}
 else if(material==17||material==47){scale=.65;gain=.34;relief=.023;}
 else if(material==46){scale=2.4;gain=.45;relief=.009;}
 else if(material==3||material==18){scale=4.;gain=.24;relief=.002;ao=.89;}
 vec3 w=pow(abs(n),vec3(4.));w/=max(dot(w,vec3(1.)),.0001);
 vec4 t=texture(worldDetail,pos.zy*scale)*w.x+texture(worldDetail,pos.xz*scale)*w.y+texture(worldDetail,pos.xy*scale)*w.z;
 float grain=material==2||material==19?t.g:material==17||material==47?t.b:material==46||material==3||material==18?t.a:t.r;
 vec3 dx=dFdx(pos),dy=dFdy(pos),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
 float detail=1.-smoothstep(8.,65.,length(pos-eye));
 if(abs(det)>1e-10){vec3 grad=sign(det)*(dFdx(grain)*r1+dFdy(grain)*r2);n=normalize(abs(det)*n-relief*detail*grad);}
 vec3 albedo=srgbLinear(base)*mix(1.-gain*detail,1.+gain*detail,grain);
 albedo*=1.-wet*.28;rough=clamp(rough+(grain-.5)*.24*detail,.12,1.);rough=mix(rough,.23,wet);
 return shadeSurface(n,v,l,albedo,0.,rough,ao,vec3(0.),.18);
}
`;
