"""Build compact skinned game meshes from CC0 MakeHuman assets.

Usage: python tools/build_humans.py <directory containing makehuman/data>
 <unpacked makehuman_system_assets_cc0.zip> <output directory>
Requires Python 3, numpy and Pillow. Run decimate_humans.py through Blender
for the final mobile topology. No external dependencies at runtime.
"""
import sys, json, math, struct
from pathlib import Path
import numpy as np
from PIL import Image

DATA,ASSETS,OUT=map(Path,sys.argv[1:4]);OUT.mkdir(parents=True,exist_ok=True)

def obj(path):
 v=[];uv=[];faces=[];group=''
 for line in path.read_text().splitlines():
  a=line.split()
  if not a:continue
  if a[0]=='v':v.append(list(map(float,a[1:4])))
  elif a[0]=='vt':uv.append(list(map(float,a[1:3])))
  elif a[0]=='g':group=a[1]
  elif a[0]=='f':
   face=[(int(e.split('/')[0])-1,int(e.split('/')[1])-1) for e in a[1:]]
   faces.append((group,face))
 return np.array(v,dtype=float),np.array(uv,dtype=float),faces

BASE,UV,BF=obj(DATA/'3dobjs/base.obj')
P=BASE.copy()
for line in (DATA/'targets/macrodetails/caucasian-male-young.target').read_text().splitlines():
 a=line.split()
 if len(a)==4 and a[0].isdigit():P[int(a[0])]+=np.array(a[1:],float)
RIG=json.load(open(DATA/'rigs/default.mhskel'));rawWeights=json.load(open(DATA/'rigs/default_weights.mhw'))['weights']
def joint(bone,where='head'):
 return P[RIG['joints'][RIG['bones'][bone][where]]].mean(0)

# Body, head, left-side upperarm, right-side upperarm, corresponding forearms,
# hips and shins, in exactly the existing 10 Havok body order.
def side_group(n,low,high):return low if n.endswith('.R') else high
def groups(n):
 if n.startswith('upperarm'):return [(side_group(n,2,3),1)]
 if n.startswith('shoulder'):return [(0,.55),(side_group(n,2,3),.45)]
 if n.startswith(('lowerarm','wrist','finger','metacarpal')):return [(side_group(n,4,5),1)]
 if n.startswith('upperleg'):return [(side_group(n,6,7),1)]
 if n.startswith(('lowerleg','foot','toe')):return [(side_group(n,8,9),1)]
 if n.startswith('neck01'):return [(0,.45),(1,.55)]
 if n.startswith(('head','neck','jaw','eye','oculi','oris','orbicularis','risorius','levator','temporalis','tongue','special')):return [(1,1)]
 return [(0,1)]

BW=np.zeros((len(P),10))
for name,entries in rawWeights.items():
 for i,w in entries:
  for group,m in groups(name):BW[i,group]+=float(w)*m
BW/=np.maximum(.000001,BW.sum(1)[:,None])

scale=0.103
def rotation(a,b):
 a=a/np.linalg.norm(a);b=b/np.linalg.norm(b)
 c=np.clip(a@b,-1,1);v=np.cross(a,b);s=np.linalg.norm(v)
 if s<1e-8:
  if c>0:return np.eye(3)
  v=np.cross(a,[1,0,0] if abs(a[0])<.8 else [0,1,0]);v/=np.linalg.norm(v)
  return 2*np.outer(v,v)-np.eye(3)
 k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]])
 return np.eye(3)+k+k@k*((1-c)/(s*s))

def affine(srcA,srcB,dstA,dstB):
 """Align the anatomical bone axis with the current game rig, preserve its
 cross section and stretch only along the bone. Coordinates are dm→m."""
 axis=srcB-srcA;length=np.linalg.norm(axis);unit=axis/length
 target=dstB-dstA;dstLen=np.linalg.norm(target)
 stretch=scale*np.eye(3)+(dstLen/length-scale)*np.outer(unit,unit)
 mat=rotation(unit,target)@stretch
 return mat,dstA-mat@srcA

TRANS={}
hip=joint('upperleg01.L');shoulder=joint('upperarm01.L');neck=joint('neck01')
# Keep natural waist/chest proportions while fitting the original shoulder/hip
# pivot positions; head follows the real neck base.
def transform_body(v):
 y=np.interp(v[:,1],[-10,hip[1],shoulder[1],neck[1],10],[-.17,.88,1.39,1.53,1.85])
 return np.column_stack((v[:,0]*scale,y,(v[:,2]-.10)*scale))
TRANS[1]=(np.eye(3)*scale,np.array([0,1.53,0])-neck*scale)
for suffix,sign,arm,fore,upperleg,lowerleg in [('R',-1,2,4,6,8),('L',1,3,5,7,9)]:
 srcS,srcE,srcW=joint('upperarm01.'+suffix),joint('lowerarm01.'+suffix),joint('wrist.'+suffix)
 dstS=np.array([sign*.235,1.39,0]);dstE=np.array([sign*.235,1.04,0]);dstW=np.array([sign*.235,.846,0])
 TRANS[arm]=affine(srcS,srcE,dstS,dstE)
 TRANS[fore]=affine(srcE,srcW,dstE,dstW)
 srcH,srcK,srcA=joint('upperleg01.'+suffix),joint('lowerleg01.'+suffix),joint('foot.'+suffix)
 dstH=np.array([sign*.104,.88,0]);dstK=np.array([sign*.104,.51,0]);dstA=np.array([sign*.104,.12,0])
 TRANS[upperleg]=affine(srcH,srcK,dstH,dstK)
 TRANS[lowerleg]=affine(srcK,srcA,dstK,dstA)

def posed(v,w):
 out=transform_body(v)*w[:,0,None]
 for n,(mat,off) in TRANS.items():out+=(v@mat.T+off)*w[:,n,None]
 return out

def clothes(name,category='clothes'):
 p=ASSETS/category/name
 raw,u,faces=obj(p/(name+'.obj'))
 lines=(p/(name+'.mhclo')).read_text().splitlines();sc=np.ones(3)
 for l in lines:
  a=l.split()
  if a and a[0] in ('x_scale','y_scale','z_scale'):
   i,j=int(a[1]),int(a[2]);ax=['x_scale','y_scale','z_scale'].index(a[0]);sc[ax]=abs(P[i,ax]-P[j,ax])/float(a[3])
 start=next(i for i,l in enumerate(lines) if l.startswith('verts '))
 records=[]
 for l in lines[start+1:]:
  a=l.split()
  if not a or l.startswith('#'):continue
  if a[0]=='delete_verts' or a[0] in ('weights','vertWeights'):break
  if not a[0].lstrip('-').isdigit():continue
  if len(a)==1:records.append(([int(a[0])],[1.],[0,0,0]))
  elif len(a)==9:records.append((list(map(int,a[:3])),list(map(float,a[3:6])),list(map(float,a[6:9]))))
 if len(records)!=len(raw):raise ValueError((name,'mapping count',len(records),len(raw)))
 fit=[];w=[]
 for ids,weights,off in records:
  weights=np.array(weights)
  fit.append((P[ids]*weights[:,None]).sum(0)+np.array(off)*sc)
  w.append(np.maximum(0,(BW[ids]*weights[:,None]).sum(0)))
 v=np.array(fit);w=np.array(w);w/=np.maximum(.000001,w.sum(1)[:,None])
 return v,u,faces,w

def triangles(faces):
 for g,f in faces:
  for k in range(1,len(f)-1):yield [f[0],f[k],f[k+1]]

def write(name,v,u,faces,w,c=None):
 """Quantized indexed geometry, averaged normals across UV seams, 4 bone
 influences. Babylon uses left-handed winding, so indices reverse the OBJ order."""
 alltri=list(triangles(faces));ix=np.array([[i for i,_ in t] for t in alltri])
 n=np.zeros_like(v);cross=np.cross(v[ix[:,1]]-v[ix[:,0]],v[ix[:,2]]-v[ix[:,0]])
 for j in range(3):np.add.at(n,ix[:,j],cross)
 n/=np.maximum(1e-8,np.linalg.norm(n,axis=1)[:,None])
 if c is None:c=np.ones_like(v)
 keymap={};vert=[];idx=[]
 for tri in alltri:
  for j in (0,2,1):
   key=tri[j]
   if key not in keymap:keymap[key]=len(vert);vert.append(key)
   idx.append(keymap[key])
 assert len(vert)<65536
 a=np.array([p for p,t in vert]);t=np.array([t for p,t in vert]);
 mw=w[a];ids=np.argsort(mw,axis=1)[:,-4:][:,::-1];val=np.take_along_axis(mw,ids,axis=1);val/=np.maximum(1e-6,val.sum(1)[:,None])
 # Round then enforce exact weight sum of 255.
 q=np.round(val*255).astype(int);q[:,0]+=255-q.sum(1);q=np.clip(q,0,255).astype(np.uint8)
 p=np.round(v[a]*10000).astype('<i2');nn=np.round(n[a]*127).astype(np.int8);tex=np.round(np.clip(u[t],0,1)*65535).astype('<u2');col=np.round(np.clip(c[a],0,1)*255).astype(np.uint8)
 with open(OUT/(name+'.bin'),'wb') as f:
  f.write(struct.pack('<4sII',b'HUM1',len(vert),len(idx)));f.write(p.tobytes());f.write(nn.tobytes());f.write(tex.tobytes());f.write(ids.astype(np.uint8).tobytes());f.write(q.tobytes());f.write(col.tobytes());f.write(np.array(idx,dtype='<u2').tobytes())
 print(name,len(vert),'verts',len(idx)//3,'tris', 'bounds',v[a].min(0).round(3),v[a].max(0).round(3),flush=True)

def skin(short=False):
 # Only head, neck, arms/hands that actually remain exposed. All torso,
 # intimate areas, and legs are excluded beneath the fitted clothing.
 visible=(P[:,1]>6.72)|((abs(P[:,0])>(2.66 if short else 4.65))&(P[:,1]<5.5))
 faces=[(g,f) for g,f in BF if g=='body' and all(visible[i] for i,_ in f)]
 write('skin-short' if short else 'skin-long',posed(P,BW),UV,faces,BW)

def convert(name,src,category='clothes',special=None):
 v,u,f,w=clothes(src,category)
 # All hair and eye geometry follows the anatomical head.
 if category in ('hair','eyes','eyebrows'):
  w[:]=0;w[:,1]=1
 vv=posed(v,w);c=np.ones_like(vv)
 if special=='waiter':
  # The white shirt stays visible at the sleeves and in a tapering V-neck;
  # the fitted waistcoat follows the torso topology, including folds.
  x,y,z=vv.T
  # Smoothly limit the dark vest to the torso, retain shirt collar and arms.
  body=w[:,0]
  edge=np.clip((.225-abs(x))/.037,0,1)
  torso=np.clip((body-.34)/.44,0,1)*edge*np.clip((y-.83)/.055,0,1)*np.clip((1.47-y)/.05,0,1)
  opening=np.clip((.055+(y-1.2)*.33-abs(x))/.025,0,1)*np.clip((y-1.15)/.12,0,1)*(z>.05)
  vest=torso*(1-opening)
  c*=1-vest[:,None]*np.array([.80,.80,.79])
 if special=='haircurly':
  # More compact curls, not an exaggerated round afro.
  center=np.array([0,1.745,-.018]);vv=center+(vv-center)*np.array([1.10,1.36,1.15])
 write(name,vv,u,f,w,c)

skin();skin(True)
convert('jacket','male_casualsuit05')
convert('waiter','male_casualsuit06',special='waiter')
convert('shoes','shoes02')
convert('hair-curly','afro01','hair',special='haircurly')
convert('hair-short','short01','hair')
convert('eyes','low-poly','eyes')
convert('brows','eyebrow001','eyebrows')

# Real photographic maps at the intended nostalgic texture resolution.
def texture(path,name,size=512,func=None,alpha=False):
 im=Image.open(path).convert('RGBA' if alpha else 'RGB').resize((size,size),Image.Resampling.LANCZOS)
 if func:im=Image.fromarray(func(np.array(im).astype(float)).astype(np.uint8))
 im.save(OUT/(name+('.png' if alpha else '.jpg')),**({'optimize':True} if alpha else {'quality':89,'optimize':True}))
def grade_jacket(a,alternate=False):
 # Hue grade traced by the existing garment atlas: olive textile to navy
 # (or earthy brown for the customer), denim to gray, red shirt to cream.
 rgb=a[:,:,:3];r,g,b=rgb.transpose(2,0,1);l=.299*r+.587*g+.114*b
 denim=(b>r*1.08)&(b>g*1.01)&(l>24)
 olive=(g>=r*.94)&(g>b*.93)&(~denim)&(l>20)
 red=(r>g*1.20)&(r>b*1.13)&(l>22)
 result=rgb.copy()
 result[denim]=np.stack([l*.84,l*.85,l*.85],-1)[denim]
 col=np.array([.66,.81,1.12]) if not alternate else np.array([1.05,.90,.72])
 result[olive]=(l[...,None]*col)[olive]
 result[red]=np.stack([l*1.6+69,l*1.56+66,l*1.43+60],-1)[red]
 # The five striped shirt UV islands are repainted as ivory cotton, with
 # restrained cloth folds rather than the stock striped pattern.
 yy,xx=np.indices(l.shape); islands=[
  (0,55,81,89),(0,91,85,113),(284,0,359,154),
  (423,122,495,283),(308,278,411,319)]
 for x0,y0,x1,y1 in islands:
  mask=(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
  tone=205+np.clip(l-80,-45,45)*.20+2*np.sin(xx*.42+yy*.1)
  result[mask]=np.stack([tone+9,tone+5,tone-3],-1)[mask]
 return np.clip(result,0,255)
def grade_waiter(a):
 r,g,b=a.transpose(2,0,1);l=.299*r+.587*g+.114*b;denim=(b>r*1.08)&(b>g*.98)&(l>30)
 out=a.copy();out[denim]=np.stack([l*.44,l*.45,l*.46],-1)[denim]
 # The original t-shirt logo is not part of the fictional café uniform.
 # Remove small bright orange markings from the otherwise white textile.
 orange=(r>g*1.15)&(g>b*1.04)&(l>110)
 out[orange]=[210,207,194]
 return np.clip(out,0,255)
texture(ASSETS/'skins/young_caucasian_male/young_lightskinned_male_diffuse.png','skin-young',512)
texture(ASSETS/'skins/middleage_caucasian_male/middleage_lightskinned_male_diffuse.png','skin-mature',512)
src=ASSETS/'clothes/male_casualsuit05/male_casualsuit05_diffuse.png'
texture(src,'jacket-navy',512,grade_jacket)
texture(src,'jacket-earth',512,lambda a:grade_jacket(a,True))
texture(ASSETS/'clothes/male_casualsuit06/male_casualsuit06_diffuse.png','waiter',512,grade_waiter)
texture(ASSETS/'clothes/shoes02/shoes02_diffuse.png','shoes',256)
texture(ASSETS/'hair/afro01/afro_diffuse.png','hair-curly',256,alpha=True)
texture(ASSETS/'hair/short01/short01_diffuse.png','hair-short',256,alpha=True)
texture(ASSETS/'eyes/materials/brown_eye.png','eyes',256)
# Determine eyebrow texture by asset material filename.
brows=ASSETS/'eyebrows/eyebrow001'
images=[p for p in brows.glob('*.png') if p.name!='eyebrow001.thumb']
if images:texture(images[0],'brows',256,alpha=True)
