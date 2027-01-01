"""Blender offline decimation preserving UVs and ten skin weight groups.
Run blender -b -t 2 --python tools/decimate_humans.py -- characters
"""
import bpy,sys,struct
import numpy as np
from pathlib import Path
folder=Path(sys.argv[sys.argv.index('--')+1])
for name,ratio in [('skin-long',.32),('skin-short',.32),('shoes',.52)]:
 path=folder/(name+'.bin');data=path.read_bytes();magic,n,m=struct.unpack_from('<4sII',data);assert magic==b'HUM1';off=12
 def read(dt,shape):
  global off
  a=np.frombuffer(data,dtype=dt,count=int(np.prod(shape)),offset=off).reshape(shape).copy();off+=a.nbytes;return a
 pos=read('<i2',(n,3));norm=read('i1',(n,3));uv=read('<u2',(n,2));ids=read('u1',(n,4));weights=read('u1',(n,4));col=read('u1',(n,3));tri=read('<u2',(m//3,3))
 # Re-weld only equal positions whose skin weights are also equal; compensate
 # UV seams with loop UVs, then simplify the real connected surface.
 keys=np.concatenate((pos.astype(int),ids.astype(int),weights.astype(int)),axis=1)
 _,first,inv=np.unique(keys,axis=0,return_index=True,return_inverse=True)
 origtri=tri[:,[0,2,1]];faces=inv[origtri]
 valid=(faces[:,0]!=faces[:,1])&(faces[:,0]!=faces[:,2])&(faces[:,1]!=faces[:,2]);faces=faces[valid];origtri=origtri[valid]
 mesh=bpy.data.meshes.new(name);mesh.from_pydata((pos[first]/10000).tolist(),[],faces.tolist());mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 layer=mesh.uv_layers.new(name='UV')
 for fi,p in enumerate(mesh.polygons):
  for k,li in enumerate(p.loop_indices):layer.data[li].uv=(uv[origtri[fi,k]]/65535).tolist()
  p.use_smooth=True
 groups=[ob.vertex_groups.new(name=str(i)) for i in range(10)]
 for j,old in enumerate(first):
  for bone,w in zip(ids[old],weights[old]):
   if w:groups[int(bone)].add([j],float(w)/255,'REPLACE')
 mod=ob.modifiers.new('mobile topology','DECIMATE');mod.ratio=ratio;mod.use_collapse_triangulate=True
 bpy.ops.object.modifier_apply(modifier=mod.name)
 mesh=ob.data;mesh.calc_loop_triangles();mesh.update()
 uvdata=mesh.uv_layers.active.data
 # Use smooth vertex normal and separate UV seams on export.
 keys={};vertices=[];indices=[]
 for t in mesh.loop_triangles:
  for k in (0,2,1):
   vi=t.vertices[k];loop=t.loops[k];u=tuple(round(float(a)*65535) for a in uvdata[loop].uv);key=(vi,u)
   if key not in keys:keys[key]=len(vertices);vertices.append(key)
   indices.append(keys[key])
 pp=[];nn=[];tt=[];ii=[];ww=[]
 for vi,u in vertices:
  vertex=mesh.vertices[vi];pp.append([round(a*10000) for a in vertex.co]);nn.append([round(a*127) for a in vertex.normal]);tt.append([max(0,min(65535,x)) for x in u])
  g=sorted([(x.group,x.weight) for x in vertex.groups],key=lambda x:-x[1])[:4] or [(0,1)]
  while len(g)<4:g.append((0,0))
  w=np.array([x[1] for x in g]);w=w/max(1e-6,w.sum());w=np.round(w*255).astype(int);w[0]+=255-w.sum();ii.append([x[0] for x in g]);ww.append(w)
 with open(path,'wb') as f:
  f.write(struct.pack('<4sII',b'HUM1',len(vertices),len(indices)));f.write(np.array(pp,dtype='<i2').tobytes());f.write(np.array(nn,dtype='i1').tobytes());f.write(np.array(tt,dtype='<u2').tobytes());f.write(np.array(ii,dtype='u1').tobytes());f.write(np.array(ww,dtype='u1').tobytes());f.write(np.full((len(vertices),3),255,dtype='u1').tobytes());f.write(np.array(indices,dtype='<u2').tobytes())
 print(name,'decimated from',m//3,'to',len(indices)//3,'triangles;',path.stat().st_size,'bytes',flush=True)
 bpy.data.objects.remove(ob,do_unlink=True)
