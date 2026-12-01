import sys,os,ctypes as C,json
from pathlib import Path
from PIL import Image
# Reuse native context setup with larger surface; separate from browser policies.
s=Path(__file__).with_name('check-shaders.py').read_text().split('root=Path')[0].replace('0x3057,320,0x3056,180','0x3057,960,0x3056,540')
exec(s)
F=C.c_float; Z=C.c_size_t; Y=C.c_ubyte
ptr=C.POINTER(U); ip=C.POINTER(I); fp=C.POINTER(F)
def fn(name,res,*types): return bind(G,'gl'+name,res,*types)
createS=fn('CreateShader',U,U); createP=fn('CreateProgram',U); getErr=fn('GetError',U); getS=fn('GetShaderiv',None,U,U,ip); getP=fn('GetProgramiv',None,U,U,ip)
handles={}; base=Path(sys.argv[1]); calls=json.loads((base/'calls.json').read_text())
def conv(v): return handles[v['ref']] if isinstance(v,dict) and 'ref' in v else v
sigs={'attachShader':(U,U),'deleteShader':(U,),'compileShader':(U,),'linkProgram':(U,),'bindVertexArray':(U,),'bindBuffer':(U,U),'enableVertexAttribArray':(U,),'vertexAttribPointer':(U,I,U,Y,I,P),'enable':(U,),'disable':(U,),'bindTexture':(U,U),'texParameteri':(U,U,I),'bindRenderbuffer':(U,U),'renderbufferStorage':(U,U,I,I),'bindFramebuffer':(U,U),'framebufferTexture2D':(U,U,U,U,I),'framebufferRenderbuffer':(U,U,U,U),'viewport':(I,I,I,I),'clear':(U,),'useProgram':(U,),'uniform1f':(I,F),'uniform1i':(I,I),'drawArrays':(U,I,I),'drawElements':(U,I,U,P),'activeTexture':(U,),'generateMipmap':(U,)}
for j,rec in enumerate(calls):
 k,args,*result=rec; a=[conv(v) for v in args]; glname=k[0].upper()+k[1:]
 if k=='createShader': handles[result[0]]=createS(*a)
 elif k=='createProgram': handles[result[0]]=createP()
 elif k.startswith('create'):
  plural={'createVertexArray':'VertexArrays','createBuffer':'Buffers','createTexture':'Textures','createRenderbuffer':'Renderbuffers','createFramebuffer':'Framebuffers'}[k]; h=U(); fn('Gen'+plural,None,I,ptr)(1,C.byref(h)); handles[result[0]]=h.value
 elif k=='getUniformLocation': handles[result[0]]=fn('GetUniformLocation',I,U,B)(a[0],a[1].encode())
 elif k=='shaderSource': st=B(a[1].encode()); fn('ShaderSource',None,U,I,C.POINTER(B),ip)(a[0],1,C.byref(st),None)
 elif k=='bufferData': buf=(base/(str(a[1]['bin'])+'.bin')).read_bytes(); fn('BufferData',None,U,Z,P,U)(a[0],len(buf),C.cast(B(buf),P),a[2])
 elif k=='texImage2D':
  raw=(base/(str(a[-1]['bin'])+'.bin')).read_bytes() if isinstance(a[-1],dict) and 'bin' in a[-1] else bytes(a[-1]) if isinstance(a[-1],list) else None
  data=C.cast(B(raw),P) if raw is not None else None; fn('TexImage2D',None,U,I,I,I,I,I,U,U,P)(*a[:-1],data)
 elif k=='uniform3fv': fn('Uniform3fv',None,I,I,fp)(a[0],1,(F*3)(*a[1]))
 elif k=='uniformMatrix4fv': fn('UniformMatrix4fv',None,I,I,Y,fp)(a[0],1,a[1],(F*16)(*a[2]))
 elif k=='capture':
  b=(Y*(960*540*4))();fn('ReadPixels',None,I,I,I,I,U,U,P)(0,0,960,540,0x1908,0x1401,b);im=Image.frombytes('RGBA',(960,540),bytes(b)).transpose(Image.Transpose.FLIP_TOP_BOTTOM);im.save(base/('afterlight-'+a[0]+'.png')); print('captured',a[0])
 else:
  a=[0 if x is None else x for x in a];fn(glname,None,*sigs[k])(*a)
  if k=='compileShader': st=I();getS(a[0],0x8B81,C.byref(st));assert st.value
  if k=='linkProgram': st=I();getP(a[0],0x8B82,C.byref(st));assert st.value
 err=getErr();assert err==0,(j,k,hex(err))
print('All recorded GLES calls completed without GL errors')
