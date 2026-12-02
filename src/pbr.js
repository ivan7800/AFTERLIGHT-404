// Opaque metallic-roughness material path. glTF texture roles are kept separate
// so colour maps are sampled in linear light and data maps are not gamma decoded.
export const PBR_UNIFORMS=['pbrBase','pbrFactors','pbrEmissive','pbrControls','baseMap','mrMap','normalMap','aoMap','emissiveMap'];
export const PBR_SAMPLERS=['baseMap','mrMap','normalMap','aoMap','emissiveMap'];
export const PBR_GLSL=`
uniform vec3 pbrBase,pbrFactors,pbrEmissive,pbrControls;
uniform sampler2D baseMap,mrMap,normalMap,aoMap,emissiveMap;
vec3 srgbLinear(vec3 v){return mix(v/12.92,pow((v+.055)/1.055,vec3(2.4)),step(vec3(.04045),v));}
vec3 linearSrgb(vec3 v){v=max(v,vec3(0.));return mix(v*12.92,1.055*pow(v,vec3(1./2.4))-.055,step(vec3(.0031308),v));}
vec3 fresnelSchlick(float vh,vec3 f0){return f0+(1.-f0)*pow(1.-vh,5.);}
vec3 pbrNormal(vec3 n,vec2 uv){
 // Reconstruct tangent frame from position/UV derivatives, including mirrored UVs.
 vec3 dx=dFdx(pos),dy=dFdy(pos);vec2 du=dFdx(uv),dv=dFdy(uv);float d=du.x*dv.y-du.y*dv.x;
 if(abs(d)<1e-10||pbrControls.z<.5)return n;
 vec3 t=(dx*dv.y-dy*du.y)/d,b=(dy*du.x-dx*dv.x)/d;
 t-=n*dot(n,t);if(dot(t,t)<1e-10)return n;t=normalize(t);
 b=normalize(cross(n,t))*sign(dot(cross(n,t),b));
 vec3 m=texture(normalMap,uv).xyz*2.-1.;m.xy*=pbrControls.x;
 return normalize(mat3(t,b,n)*m);
}
vec3 shadeSurface(vec3 n,vec3 v,vec3 l,vec3 base,float metallic,float rough,float ao,vec3 emission,float neutralEnv){
 vec3 h=normalize(l+v);float nv=max(dot(n,v),.001),nl=max(dot(n,l),0.),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);
 float a2=pow(rough,4.),den=nh*nh*(a2-1.)+1.;float D=a2/(3.14159265*den*den);
 float k=pow(rough+1.,2.)/8.;float G=nv/(nv*(1.-k)+k)*nl/(nl*(1.-k)+k);
 vec3 f0=mix(vec3(.04),base,metallic),F=fresnelSchlick(vh,f0);
 vec3 spec=D*G*F/max(4.*nv*nl,.001),diff=(1.-F)*(1.-metallic)*base/3.14159265;
 float daylight=(1.-rain*.54)*(1.-fogAmount*.30)*mix(1.,.04,night);
 vec3 sunColor=mix(vec3(1.,.72,.47),vec3(.65,.71,.94),dusk)*2.8;
 vec3 c=(diff+spec)*sunColor*nl*solarVisibility(n,l)*daylight;
 // Approximate sky IBL, not a prefiltered HDR environment or irradiance cube.
 vec3 sky=srgbLinear(skyColor(reflect(-v,n))),ambient=srgbLinear(skyColor(vec3(0.,max(.12,n.y),1.)));
 sky=mix(sky,vec3(dot(sky,vec3(.2126,.7152,.0722)))*1.25,neutralEnv);
 vec3 envF=fresnelSchlick(nv,f0);c+=(base*(1.-metallic)*(1.-envF)*ambient*1.35+sky*envF*(1.-rough*.65)) * ao*mix(1.,.13,night);
 if(!cockpit&&lampOn>.5){vec3 delta=pos-lampOrigin;float dist=length(delta);vec3 ld=normalize(delta);float beam=smoothstep(.88,.985,dot(ld,lampDir))*max(0.,1.-dist/65.);c+=base*(1.-metallic*.7)*vec3(1.,.85,.61)*beam*beam*max(0.,dot(n,-ld))*(.4+night*1.6);}
 // Match the room volume used by the legacy material path, before display conversion.
 if(!cockpit&&interiorStrength>0.&&all(lessThanEqual(abs(pos-interiorCenter),interiorHalf))){vec3 delta=interiorOrigin-pos;float d=length(delta);float falloff=1./(1.+d*d*.16);float facing=.22+.78*max(0.,dot(n,delta/max(d,.001)));c*=.66;c+=base*(1.-metallic*.7)*interiorTint*interiorStrength*falloff*facing*(.65+night*.9);}
 c+=emission;
 c=linearSrgb(c/(1.+.16*c));
 // Distance haze, anomaly tint and grading are applied once by finishSurface.
 return clamp(c,0.,1.);
}
vec3 shadePBR(vec3 n,vec3 v,vec3 l,vec2 uv){
 n=pbrNormal(n,uv);vec3 base=texture(baseMap,uv).rgb*pbrBase;
 vec3 mr=texture(mrMap,uv).rgb;float metallic=clamp(mr.b*pbrFactors.x,0.,1.);
 float rough=clamp(mr.g*pbrFactors.y,.055,1.),ao=mix(1.,texture(aoMap,uv).r,pbrControls.y);
 return shadeSurface(n,v,l,base,metallic,rough,ao,texture(emissiveMap,uv).rgb*pbrEmissive,0.);
}`;

// The bundled model supplies predecoded RGBA. No external URL fetches or
// asynchronous browser image decoding are needed for the static game.
export function createMaterialTextures(gl,asset,pixels){
 if(pixels.length!==asset.images.length)throw Error('PBR image count mismatch');
 for(const img of pixels)if(!Number.isInteger(img.width)||!Number.isInteger(img.height)||img.width<1||img.height<1||img.width>4096||img.height>4096||!(img.data instanceof Uint8Array)||img.data.length!==img.width*img.height*4)throw Error('PBR image dimensions');
 function upload(img,srgb,sampler){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,img.width,img.height,0,gl.RGBA,gl.UNSIGNED_BYTE,img.data);for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,sampler.min],[gl.TEXTURE_MAG_FILTER,sampler.mag],[gl.TEXTURE_WRAP_S,sampler.wrapS],[gl.TEXTURE_WRAP_T,sampler.wrapT]])gl.texParameteri(gl.TEXTURE_2D,p,v);if(sampler.min>=9984&&sampler.min<=9987)gl.generateMipmap(gl.TEXTURE_2D);return t;}
 const white=upload({width:1,height:1,data:new Uint8Array([255,255,255,255])},false,{min:9729,mag:9729,wrapS:33071,wrapT:33071});
 const cache=new Map(),lookup=(id,srgb)=>{if(id===null)return white;const key=`${id}:${srgb}`;if(!cache.has(key)){const t=asset.textures[id];cache.set(key,upload(pixels[t.source],srgb,t));}return cache.get(key);};
 const materials=asset.materials.map(m=>({...m,handles:m.maps.map((id,i)=>lookup(id,i===0||i===4))}));gl.bindTexture(gl.TEXTURE_2D,null);return {materials,white};
}
export function bindMaterial(gl,u,m){gl.uniform3fv(u.pbrBase,m.base);gl.uniform3fv(u.pbrFactors,[m.metal,m.rough,0]);gl.uniform3fv(u.pbrEmissive,m.emissive);gl.uniform3fv(u.pbrControls,[m.normalScale,m.aoStrength,m.maps[2]===null?0:1]);for(let i=0;i<5;i++){gl.activeTexture(gl.TEXTURE0+2+i);gl.bindTexture(gl.TEXTURE_2D,m.handles[i]);}gl.activeTexture(gl.TEXTURE0);}
