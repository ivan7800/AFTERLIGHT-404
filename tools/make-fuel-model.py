#!/usr/bin/env python3
"""Original static GLB prop. Standard library only, deterministic output."""
import struct,json,base64,math
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'src/assets'
root.mkdir(exist_ok=True)
buf=bytearray(); views=[]; accessors=[]; meshes=[]; nodes=[]
colors=['9e4935','6f3028','383e3c','ad9367','d3c4a4']
def lin(v): return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
materials=[{'name':c,'pbrMetallicRoughness':{'baseColorFactor':[lin(int(c[i:i+2],16)/255) for i in (0,2,4)]+[1],'metallicFactor':.6,'roughnessFactor':.7}} for c in colors]
def accessor(data,fmt,typ,component):
 while len(buf)%4:buf.append(0)
 offset=len(buf);flat=[x for row in data for x in row] if typ=='VEC3' else data
 buf.extend(struct.pack('<'+fmt*len(flat),*flat)); views.append({'buffer':0,'byteOffset':offset,'byteLength':len(buf)-offset});a={'bufferView':len(views)-1,'componentType':component,'count':len(data),'type':typ}
 if typ=='VEC3':a.update(min=[min(v[i] for v in data) for i in range(3)],max=[max(v[i] for v in data) for i in range(3)])
 accessors.append(a);return len(accessors)-1
def mesh(name,verts,faces,mat,translation=(0,0,0)):
 p=accessor(verts,'f','VEC3',5126);i=accessor([k for f in faces for k in f],'H','SCALAR',5123);meshes.append({'name':name,'primitives':[{'attributes':{'POSITION':p},'indices':i,'material':mat}]});nodes.append({'name':name,'mesh':len(meshes)-1,'translation':translation})
def bevel(name,w,h,d,r,mat,at):
 # 8-point chamfered rectangle, extruded in z with bevelled rim rings.
 def ring(w,h,r,z):
  x=w/2;y=h/2;return [(a,b,z) for a,b in [(-x+r,-y),(x-r,-y),(x,-y+r),(x,y-r),(x-r,y),(-x+r,y),(-x,y-r),(-x,-y+r)]]
 e=min(r*.55,d*.2);v=ring(w-2*e,h-2*e,r*.6,-d/2)+ring(w,h,r,-d/2+e)+ring(w,h,r,d/2-e)+ring(w-2*e,h-2*e,r*.6,d/2);f=[]
 for j in range(3):
  for i in range(8):
   a=j*8+i;b=j*8+(i+1)%8;f += [(a,b,b+8),(a,b+8,a+8)]
 for i in range(1,7):f += [(0,i+1,i),(24,24+i,25+i)]
 mesh(name,v,f,mat,at)
bevel('Pressed steel body',.36,.45,.21,.038,0,(0,.225,0))
for s in [-1,1]:
 bevel('Recessed panel',.29,.34,.018,.036,1,(0,.225,s*.106))
 for x in [-.075,.075]:bevel('Pressed rib',.035,.25,.022,.012,0,(x,.225,s*.115))
 bevel('Identification plate',.16,.065,.008,.01,4,(0,.13,s*.13))
for x in [-.095,.035]:bevel('Handle upright',.034,.095,.07,.012,2,(x,.48,0))
bevel('Handle grip',.164,.036,.07,.012,2,(-.03,.529,0))
bevel('Filler neck',.073,.04,.075,.015,3,(.12,.46,0))
bevel('Locking cap',.086,.034,.09,.014,2,(.12,.497,0))
# Exercise node hierarchy through a root, no global translation.
nodes.append({'name':'Fuel can assembly','children':list(range(len(nodes)))})
g={'asset':{'version':'2.0','generator':'AFTERLIGHT-404 original prop generator'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':meshes,'materials':materials,'buffers':[{'byteLength':len(buf)}],'bufferViews':views,'accessors':accessors}
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);buf.extend(b'\0'*(-len(buf)%4));raw=struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(buf))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(buf),0x004e4942)+buf
(root/'fuel-can.glb').write_bytes(raw)
(root/'fuel-can.js').write_text('// Generated from fuel-can.glb by tools/make-fuel-model.py.\nexport const fuelCanBytes=()=>Uint8Array.from(atob(\''+base64.b64encode(raw).decode()+'\'),c=>c.charCodeAt(0));\n')
print(f'Fuel model: {len(raw)} bytes, {len(meshes)} mesh components')
