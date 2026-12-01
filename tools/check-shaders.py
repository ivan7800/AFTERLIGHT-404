#!/usr/bin/env python3
"""Optional Linux/Mesa EGL check. Not a browser or gameplay test."""
import ctypes as C
import json
from pathlib import Path
import subprocess
import os
os.environ.setdefault('EGL_PLATFORM','surfaceless')
P=C.c_void_p; I=C.c_int; U=C.c_uint; B=C.c_char_p
E=C.CDLL('libEGL.so.1'); G=None
E.eglGetProcAddress.restype=P; E.eglGetProcAddress.argtypes=[B]
def bind(lib,name,result,*args):
 if lib is None:
  address=E.eglGetProcAddress(name.encode()); assert address, name
  return C.CFUNCTYPE(result,*args)(address)
 f=getattr(lib,name); f.restype=result; f.argtypes=args; return f
getdisplay=bind(E,'eglGetDisplay',P,P)
init=bind(E,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I))
choose=bind(E,'eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I))
api=bind(E,'eglBindAPI',U,U)
context=bind(E,'eglCreateContext',P,P,P,P,C.POINTER(I))
surface=bind(E,'eglCreatePbufferSurface',P,P,P,C.POINTER(I))
current=bind(E,'eglMakeCurrent',U,P,P,P,P)
d=getdisplay(None); major=I(); minor=I(); assert init(d,C.byref(major),C.byref(minor)), 'EGL init failed'
assert api(0x30A0)
attrs=(I*13)(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3025,16,0x3038)
config=P(); count=I(); assert choose(d,attrs,C.byref(config),1,C.byref(count)) and count.value
ctx=context(d,config,None,(I*3)(0x3098,3,0x3038)); assert ctx
surf=surface(d,config,(I*5)(0x3057,320,0x3056,180,0x3038)); assert surf and current(d,surf,surf,ctx)
print('GLES:',bind(G,'glGetString',B,U)(0x1F02).decode())
print('Renderer:',bind(G,'glGetString',B,U)(0x1F01).decode())
root=Path(__file__).resolve().parents[1]
shaders=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {VS,FS,SKYV,SKYF,SHADOWF} from './src/render.js'; console.log(JSON.stringify([[VS,FS],[SKYV,SKYF],[VS,SHADOWF]]))"],cwd=root))
create=bind(G,'glCreateShader',U,U); source=bind(G,'glShaderSource',None,U,I,C.POINTER(B),C.POINTER(I)); compile_=bind(G,'glCompileShader',None,U); getshader=bind(G,'glGetShaderiv',None,U,U,C.POINTER(I)); shaderlog=bind(G,'glGetShaderInfoLog',None,U,I,C.POINTER(I),P)
createprogram=bind(G,'glCreateProgram',U); attach=bind(G,'glAttachShader',None,U,U); link=bind(G,'glLinkProgram',None,U); getprogram=bind(G,'glGetProgramiv',None,U,U,C.POINTER(I)); programlog=bind(G,'glGetProgramInfoLog',None,U,I,C.POINTER(I),P)
for name,pair in zip(['material/world','sky','shadow'],shaders):
 prog=createprogram()
 for kind,src in zip([0x8B31,0x8B30],pair):
  sh=create(kind); encoded=B(src.encode()); source(sh,1,C.byref(encoded),None); compile_(sh); status=I(); getshader(sh,0x8B81,C.byref(status)); buf=C.create_string_buffer(8192); shaderlog(sh,len(buf),None,buf); assert status.value,buf.value.decode(); attach(prog,sh)
 link(prog); status=I(); getprogram(prog,0x8B82,C.byref(status)); buf=C.create_string_buffer(8192); programlog(prog,len(buf),None,buf); assert status.value,buf.value.decode(); print(name,': compile + link OK')
