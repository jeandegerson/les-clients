'use strict';
const B=window.BABYLON,$=id=>document.getElementById(id);
const cafeAudio=window.CafeAudio?.create();
const mobileLight=!!(window.matchMedia?.('(pointer: coarse)')?.matches||window.navigator?.maxTouchPoints>0);
if(!B){$('status').textContent='3D engine could not load. Please reload.';throw Error('Babylon unavailable')}
const V=(x=0,y=0,z=0)=>new B.Vector3(x,y,z),canvas=$('view');
// A compact espresso cup. Keep the same physical base relative to the
// root, so existing saved placements stay valid while its proportions shrink.
const CUP_SCALE=.8,CUP_BASE=.035,cupY=y=>CUP_BASE+(y-CUP_BASE)*CUP_SCALE;
const cupPoint=(x,y,z)=>V(x*CUP_SCALE,cupY(y),z*CUP_SCALE),CUP_GRIP=cupPoint(.111,.104,0),CUP_LIP=cupPoint(0,.175,-.065);
let engine;try{engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:false,antialias:false,powerPreference:'low-power',doNotHandleContextLost:false})}catch(error){$('status').textContent='WebGL is unavailable here. Open this game in Safari or another WebGL-enabled browser.';$('enter').disabled=true;throw error}
const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.12,.55,.87,1);scene.fogMode=B.Scene.FOGMODE_LINEAR;scene.fogStart=32;scene.fogEnd=91;scene.fogColor=new B.Color3(.63,.72,.77);scene.skipPointerMovePicking=true;
const humanModels=window.CafeHumans?.create(B,scene),humanReady=humanModels?.load()||Promise.resolve(false);
const camera=new B.FreeCamera('camera',V(0,4,-9),scene);camera.fov=.92;camera.minZ=.15;camera.maxZ=80;camera.setTarget(V(0,1,0));scene.activeCamera=camera;
// A single edge-smoothing pass; no expensive multisample targets or extra lights.
const edgeAA=!(engine instanceof B.NullEngine)&&B.FxaaPostProcess?new B.FxaaPostProcess('soft edges',1,camera,B.Texture.BILINEAR_SAMPLINGMODE,engine,false):null;
const sky=new B.HemisphericLight('sky',V(-.4,1,-.5),scene);sky.intensity=.86;sky.diffuse=new B.Color3(.91,.94,1);sky.groundColor=new B.Color3(.43,.30,.22);
const sun=new B.DirectionalLight('sun',V(.64,-.83,.42),scene);sun.intensity=.91;sun.diffuse=new B.Color3(1,.83,.63);
const mats={},staticMeshes=[],colliders=[],tables=[],chairs=[],props=[],npcs=[],remote=new Map();
const color=h=>B.Color3.FromHexString(h);
function mat(n,h,tex,scale){let m=new B.StandardMaterial(n,scene);m.diffuseColor=color(h);m.specularColor=new B.Color3(.035,.035,.035);m.specularPower=32;if(tex)m.diffuseTexture=tex;if(scale)m.worldTile=scale;m.freeze();mats[n]=m;return m}
function texture(n,draw,repeat=1){let t=new B.DynamicTexture(n,256,scene,false);let c=t.getContext();draw(c);t.update(false);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=t.vScale=repeat;return t}
let seed=19;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rgb=(r,g,b)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
function patina(c,base,count=3600,range=36){
 c.fillStyle=rgb(...base);c.fillRect(0,0,256,256);
 for(let i=0;i<count;i++){let shade=(rnd()-.5)*range;c.fillStyle=rgb(base[0]+shade,base[1]+shade,base[2]+shade);c.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*3)}
}
function flecks(c,count=2600,tint='#51422c16'){for(let i=0;i<count;i++){c.fillStyle=tint;c.fillRect(rnd()*256,rnd()*256,1+rnd()*4,1+rnd()*3)}}
const plaster=texture('weathered Paris limestone',c=>{
 patina(c,[184,158,116],3500,23)
 // Staggered ashlar, subtly bevelled edges, mineral colour and weather stains.
 for(let row=0;row<5;row++)for(let k=-1;k<4;k++){
  const x=k*86+(row%2)*43,y=row*51,w=85,h=50,shade=(rnd()-.5)*17
  c.fillStyle=rgb(205+shade,181+shade,139+shade);c.fillRect(x+1,y+1,w-2,h-2)
  c.fillStyle='#fff2d03c';c.fillRect(x+2,y+2,w-4,1);c.fillRect(x+2,y+3,1,h-5)
  c.fillStyle='#67523448';c.fillRect(x+2,y+h-2,w-4,2);c.fillRect(x+w-2,y+2,2,h-3)
 }
 for(let i=0;i<3800;i++){let x=rnd()*256,y=rnd()*256;c.fillStyle=rnd()<.55?'#6649290c':'#fff1c519';c.fillRect(x,y,1+rnd()*7,1+rnd()*5)}
 for(let i=0;i<18;i++){const x=rnd()*256,y=rnd()*256;for(let j=0;j<8;j++){c.fillStyle='#7257390c';c.fillRect(x+(rnd()-.5)*15,y+j*3,2+rnd()*5,6+rnd()*6)}}
});
const pavers=texture('worn street cobbles',c=>{
 c.fillStyle='#48433e';c.fillRect(0,0,256,256);
 for(let y=0;y<8;y++)for(let x=-1;x<9;x++){
  let a=x*32+(y%2)*16,b=y*32,k=87+rnd()*35,w=29,h=28;
  c.fillStyle='#282729';c.fillRect(a+1,b+2,w+1,h+2);
  c.fillStyle=rgb(k+13,k+9,k+3);c.fillRect(a+2,b+2,w-2,h-2);
  c.fillStyle=rgb(k+4,k,k-4);c.fillRect(a+3,b+5,w-4,h-8);
  c.fillStyle='#e6cfa31b';c.fillRect(a+3,b+3,w-4,2);
  c.fillStyle='#2c27294e';c.fillRect(a+3,b+h-3,w-3,2);
  for(let i=0;i<22;i++){let q=k+(rnd()-.5)*31;c.fillStyle=rgb(q+8,q+4,q);c.fillRect(a+4+rnd()*(w-9),b+5+rnd()*(h-10),1+rnd()*3,1+rnd()*3)}
 }
});
const tile=texture('old ivory and charcoal ceramic floor',c=>{
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
  const dark=(x+y)%2,k=(rnd()-.5)*14;
  c.fillStyle=dark?rgb(80+k,69+k,58+k):rgb(187+k,157+k,115+k);c.fillRect(x*32,y*32,31,31);
  c.fillStyle='#34291c45';c.fillRect(x*32+30,y*32,2,32);c.fillRect(x*32,y*32+30,32,2);
  c.fillStyle='#fff3c527';c.fillRect(x*32+1,y*32+1,28,1)
 }
 flecks(c,2700,'#ead2ab14')
});
const wicker=texture('woven red and natural rattan',c=>{
 const s=8;
 // Interleaved strands give the chequered French bistro cane its diagonal weave.
 for(let y=0;y<256;y+=s)for(let x=0;x<256;x+=s){
  const u=Math.floor(x/16),v=Math.floor(y/16),red=((u+v)%2===0);
  c.fillStyle=red?'#93452d':'#e0be7f';c.fillRect(x,y,s,s)
  c.fillStyle=red?'#c27849':'#f4d69a';c.fillRect(x,y,7,2);c.fillRect(x,y,2,7);
  c.fillStyle=red?'#542e26':'#957346';c.fillRect(x+6,y+1,2,7);c.fillRect(x+1,y+6,7,2)
 }
});
const sidewalk=texture('Paris limestone pavement',c=>{
 c.fillStyle='#71675a';c.fillRect(0,0,256,256)
 for(let i=0;i<4;i++)for(let j=-1;j<3;j++){
  const x=j*128+(i%2)*64,y=i*64,k=145+rnd()*20
  c.fillStyle=rgb(k+10,k+1,k-11);c.fillRect(x+1,y+1,126,62);
  c.fillStyle='#fff0ca35';c.fillRect(x+2,y+2,124,2);
  c.fillStyle='#302b2842';c.fillRect(x+2,y+62,124,1)
 }
 flecks(c,5700,'#5f4b3616');flecks(c,3000,'#fff0cb13');
 for(let i=0;i<13;i++){let x=rnd()*256,y=rnd()*256;c.strokeStyle='#655d4c3d';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+12*rnd(),y+8*rnd());c.stroke()}
});
const woodgrain=texture('old varnished café wood',c=>{
 c.fillStyle='#74462e';c.fillRect(0,0,256,256);
 for(let i=0;i<400;i++){let x=rnd()*256,k=75+rnd()*55;c.fillStyle=rgb(k+17,k-9,k-22);c.fillRect(x,0,.4+rnd()*1.9,256)}
 for(let i=0;i<900;i++){c.fillStyle=rnd()<.5?'#2e181414':'#e7a96f16';c.fillRect(rnd()*256,rnd()*256,1+rnd()*2,4+rnd()*24)}
 for(let x=0;x<256;x+=64){c.fillStyle='#39201c77';c.fillRect(x,0,1,256);c.fillStyle='#d9a27035';c.fillRect(x+1,0,1,256)}
});
const canvasAwning=texture('faded terracotta awning cloth',c=>{
 c.fillStyle='#872d20';c.fillRect(0,0,256,256)
 for(let i=0;i<256;i+=2){c.fillStyle=i%8===0?'#b4553029':'#571c221c';c.fillRect(i,0,1,256)}
 for(let i=0;i<1900;i++){c.fillStyle=rnd()>.5?'#f19c5410':'#4d1d1a10';c.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*5)}
});
const slate=texture('aged slate mansards',c=>{
 c.fillStyle='#484b4c';c.fillRect(0,0,256,256)
 for(let y=0;y<8;y++)for(let x=-1;x<5;x++){let k=61+rnd()*25;let xx=x*64+(y%2)*32,yy=y*32;c.fillStyle=rgb(k,k+2,k+3);c.fillRect(xx+1,yy+1,62,30);c.fillStyle='#9d9e9a30';c.fillRect(xx+2,yy+2,60,1);c.fillStyle='#24272860';c.fillRect(xx+1,yy+29,62,2)}
 flecks(c,2000,'#b7b6a80b')
});
const marble=texture('cream bistro marble',c=>{
 patina(c,[218,203,168],4200,16)
 for(let i=0;i<34;i++){let x=rnd()*256,y=rnd()*256;c.strokeStyle=i%3?'#9b805530':'#fff5d94c';c.lineWidth=.5+rnd()*1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+17,y-6);c.lineTo(x+35,y+2);c.lineTo(x+49,y-13);c.lineTo(x+78,y-21);c.stroke()}
});
const sign=texture('café gilded sign',c=>{
 c.fillStyle='#56291f';c.fillRect(0,0,256,256);c.strokeStyle='#d4ae68';c.lineWidth=3;c.strokeRect(8,90,240,76)
 c.fillStyle='#f2dba4';c.textAlign='center';c.font='bold 34px Georgia';c.fillText('CAFÉ',128,141)
});
const hangingSign=texture('painted vertical café blade sign',c=>{
 c.fillStyle='#75251d';c.fillRect(0,0,256,256);c.strokeStyle='#e6bd74';c.lineWidth=6;c.strokeRect(19,9,218,238);
 c.fillStyle='#f6dba5';c.textAlign='center';c.font='bold 48px Georgia';
 for(let i=0;i<4;i++)c.fillText(['C','A','F','É'][i],128,55+i*59);
});
const brick=texture('terracotta chimney',c=>{
 c.fillStyle='#997451';c.fillRect(0,0,256,256);for(let row=0;row<8;row++)for(let k=-1;k<4;k++){let x=k*86+(row%2)*43,y=row*32,shade=(rnd()-.5)*24;c.fillStyle=rgb(156+shade,111+shade,79+shade);c.fillRect(x+1,y+1,84,30)}flecks(c,1400,'#4e3c2d18')
});
const fineWood=texture('fine timber grain',c=>{patina(c,[117,77,47],2500,25);flecks(c,2000,'#2f201e15')});
function photograph(tex,url){
 if(typeof window.Image!=='function')return Promise.resolve(false);
 return new Promise(resolve=>{
  const im=new window.Image();let done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timer);resolve(ok)};
  const timer=setTimeout(()=>finish(false),4500);
  im.onload=()=>{if(done)return;try{const c=tex.getContext();c.drawImage(im,0,0,256,256);tex.update(false);finish(true)}catch(e){finish(false)}};
  im.onerror=()=>finish(false);im.src='art/'+url+'.jpg?v=0120'
 })
}
const artReady=Promise.all([
 photograph(plaster,'limestone'),photograph(pavers,'cobbles'),photograph(sidewalk,'pavement'),photograph(woodgrain,'mahogany'),photograph(fineWood,'wood')
]);
mat('stone','#ffffff',plaster,[3,3]);mat('innerstone','#c8ad83',plaster,[3,3]);mat('trim','#c7aa7d');mat('road','#ffffff',pavers,[2.5,2.5]);mat('tile','#ffffff',tile,[2,2]);mat('paving','#ffffff',sidewalk,[5.2,4.7]);
mat('wood','#bf9b83',woodgrain,[1,1]);mat('oak','#c7aa87',fineWood,[.7,.7]);mat('darkwood','#84513b',fineWood,[.7,.7]);
mat('red','#ffffff',canvasAwning,[1.4,1.4]);mat('brick','#ffffff',brick,[1.9,1.2]);mat('brass','#d0a05a');mat('metal','#24272a');mat('cream','#efdfb9');mat('white','#e7dfcf');mat('window','#313d40');mat('glassblue','#526b71');mat('green','#435239');mat('leaf','#647b36');mat('leafdark','#344626');mat('leafsun','#728143');mat('roof','#ffffff',slate,[2.4,2.4]);mat('weave','#ffffff',wicker);mat('rattan','#bd8b43');mat('sign','#ffffff',sign);mat('bladeSign','#ffffff',hangingSign);mat('marble','#ffffff',marble);mat('coffee','#38251d');mat('pastry','#bf7b32');mat('pastrylight','#e2ad5c');mat('paper','#d6c9a7');mat('pink','#b55d55');mat('shadow','#615342');mat('carred','#842e28');mat('cargray','#727f7c');
// A small baked diffuse bounce on the pale materials preserves warm stone and
// porcelain beneath the overcast light without another lamp or a reflect pass.
for(const [name,bounce,shine] of [['marble',[.052,.037,.019],[.073,.061,.045]],['white',[.034,.026,.014],[.105,.095,.076]]]){const m=mats[name];m.unfreeze();m.emissiveColor=new B.Color3(...bounce);m.specularColor=new B.Color3(...shine);m.specularPower=40;m.freeze()}
mat('lampglow','#ffe3a0');mats.lampglow.unfreeze();mats.lampglow.emissiveColor=color('#96602b');mats.lampglow.freeze();
mat('glassamber','#c29255');mats.glassamber.unfreeze();mats.glassamber.alpha=.13;mats.glassamber.specularColor=color('#a78a60');mats.glassamber.backFaceCulling=false;mats.glassamber.freeze();
mats.weave.unfreeze();mats.weave.backFaceCulling=false;mats.weave.freeze();
function worldUV(mesh,scale,tile){
 // Babylon's box faces have different UV orientations. Measure the actual
 // textured edges so slabs and stone never stretch along long rectangular walls.
 const uv=mesh.getVerticesData(B.VertexBuffer.UVKind),pos=mesh.getVerticesData(B.VertexBuffer.PositionKind);if(!uv||!pos)return
 for(let i=0;i<pos.length/3;i+=4){
  let u=1,v=1;
  for(let j=i;j<i+4;j++)for(let k=j+1;k<i+4;k++){
   const du=Math.abs(uv[2*j]-uv[2*k]),dv=Math.abs(uv[2*j+1]-uv[2*k+1]);
   const length=Math.hypot((pos[3*j]-pos[3*k])*scale.x,(pos[3*j+1]-pos[3*k+1])*scale.y,(pos[3*j+2]-pos[3*k+2])*scale.z);
   if(du>.1&&dv<.01)u=length/du;
   if(dv>.1&&du<.01)v=length/dv;
  }
  for(let j=0;j<4;j++){uv[2*(i+j)]*=u/tile[0];uv[2*(i+j)+1]*=v/tile[1]}
 }
 mesh.setVerticesData(B.VertexBuffer.UVKind,uv)
}
function mesh(type,n,p,s,m,parent=null,rot=null,stat=true){
 let a=type==='cyl'?B.MeshBuilder.CreateCylinder(n,{diameterTop:1,diameterBottom:1,height:1,tessellation:mobileLight&&Math.max(s.x,s.z)<.38?8:12},scene):type==='sphere'?B.MeshBuilder.CreateSphere(n,{diameter:1,segments:mobileLight&&/^(geranium leaves|geranium flower|planter foliage|flower cluster|foliage)$/.test(n)?3:mobileLight&&Math.max(s.x,s.y,s.z)<.45?5:8},scene):B.MeshBuilder.CreateBox(n,{size:1},scene);
 a.position.copyFrom(p);a.scaling.copyFrom(s);if(rot)a.rotation.copyFrom(rot);a.material=mats[m]||m;
 if(type==='box'&&a.material.worldTile)worldUV(a,s,a.material.worldTile);
 if(parent)a.parent=parent;a.isPickable=false;if(stat&&!parent)staticMeshes.push(a);return a
}
const box=(n,x,y,z,w,h,d,m,pa=null,r=null,st=true)=>mesh('box',n,V(x,y,z),V(w,h,d),m,pa,r,st), cyl=(n,x,y,z,w,h,d,m,pa=null,r=null,st=true)=>mesh('cyl',n,V(x,y,z),V(w,h,d),m,pa,r,st), sph=(n,x,y,z,w,h,d,m,pa=null,r=null,st=true)=>mesh('sphere',n,V(x,y,z),V(w,h,d),m,pa,r,st);
// Low-poly custom geometry: rounded profiles use real tapered volumes rather
// than uniform toy cylinders. Meshes are batched after construction.
function visualSurface(n,positions,indices,uvs,m,parent=null,stat=true){
 const o=new B.Mesh(n,scene),normals=[];B.VertexData.ComputeNormals(positions,indices,normals);
 const data=new B.VertexData();data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=uvs||Array.from({length:positions.length/3*2},()=>0);data.applyToMesh(o);
 o.material=mats[m]||m;o.parent=parent;o.isPickable=false;if(stat&&!parent)staticMeshes.push(o);return o
}
function profile(n,rings,segments,m,parent=null,offset=V(),stat=true){
 const pos=[],uv=[],idx=[];
 for(let j=0;j<rings.length;j++){
  const [y,rx,rz,cz=0,cx=0]=rings[j];
  for(let k=0;k<segments;k++){let t=k*Math.PI*2/segments;pos.push(cx+rx*Math.cos(t),y,cz+rz*Math.sin(t));uv.push(k/segments,j/(rings.length-1))}
 }
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<segments;k++){
  const a=j*segments+k,b=j*segments+(k+1)%segments,c=a+segments,d=b+segments;idx.push(a,b,c,b,d,c)
 }
 for(const [r,reverse] of [[0,true],[rings.length-1,false]]){
  const [y,,,cz=0,cx=0]=rings[r],center=pos.length/3;pos.push(cx,y,cz);uv.push(.5,.5)
  for(let k=0;k<segments;k++){const a=r*segments+k,b=r*segments+(k+1)%segments;idx.push(...(reverse?[center,b,a]:[center,a,b]))}
 }
 const o=visualSurface(n,pos,idx,uv,m,parent,stat);o.position.copyFrom(offset);return o
}
function patch(n,points,m,parent=null,stat=true){
 const pos=points.flat(),idx=[];for(let i=1;i<points.length-1;i++)idx.push(0,i,i+1);
 return visualSurface(n,pos,idx,points.flatMap(p=>[p[0],p[1]]),m,parent,stat)
}
function rod(n,a,b,r,m,parent=null,stat=true){
 const delta=b.subtract(a),length=delta.length(),dir=delta.scale(1/Math.max(.0001,length)),axis=B.Vector3.Cross(V(0,1,0),dir),dot=Math.max(-1,Math.min(1,dir.y));
 const o=B.MeshBuilder.CreateCylinder(n,{diameter:2*r,height:length,tessellation:mobileLight&&r<=.025&&!parent?4:6,cap:B.Mesh.NO_CAP},scene);
 o.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.material=mats[m];o.parent=parent;o.isPickable=false;if(stat&&!parent)staticMeshes.push(o);
 o.rotationQuaternion=axis.lengthSquared()<.000001?(dot<0?B.Quaternion.RotationAxis(V(1,0,0),Math.PI):B.Quaternion.Identity()):B.Quaternion.RotationAxis(axis.normalize(),Math.acos(dot));return o
}
function tube(n,points,r,m,parent=null,stat=true){
 const o=B.MeshBuilder.CreateTube(n,{path:points,radius:r,tessellation:7,cap:B.Mesh.CAP_ALL},scene);o.material=mats[m];o.parent=parent;o.isPickable=false;if(stat&&!parent)staticMeshes.push(o);return o
}
function block(x,z,w,d){colliders.push({x,z,w,d})}
// The original café stays where it was. A service annex behind it contains
// the kitchen and the public stair, with a real basement beneath the annex.
const ANNEX={z0:7.5,z1:12.25,x0:-5,x1:5,upper:.13,lower:-2.67};
const STAIR={x:3,z:9.85,outer:1.43,inner:.25,radius:1.02,start:-Math.PI/2,sweep:Math.PI*1.5,steps:16};
const annexSolids=[],annexShelves=[],stairPositions=[],stairIndices=[];
const inAnnex=(x,z)=>Math.abs(x)<5.12&&z>=7.4&&z<=12.38;
const inShaft=(x,z)=>x>=1.48&&x<=4.52&&z>=8.4&&z<=11.34;
const stairPoint=(t,r=STAIR.radius)=>V(STAIR.x+r*Math.cos(STAIR.start+STAIR.sweep*t),ANNEX.upper+(ANNEX.lower-ANNEX.upper)*t,STAIR.z+r*Math.sin(STAIR.start+STAIR.sweep*t));
function stairFraction(x,z){
 const dx=x-STAIR.x,dz=z-STAIR.z,r=Math.hypot(dx,dz);
 if(r<STAIR.inner-.04||r>STAIR.outer+.08)return null;
 const theta=(Math.atan2(dz,dx)-STAIR.start+Math.PI*2)%(Math.PI*2);
 return theta<=STAIR.sweep+.025?Math.min(1,theta/STAIR.sweep):null
}
function levelFloor(x,z,y=.13){
 if(!inAnnex(x,z))return z<.2?.07:.13;
 if(inShaft(x,z)){
  const t=stairFraction(x,z);
  if(t!==null){const h=ANNEX.upper+(ANNEX.lower-ANNEX.upper)*t;if(y>=h-.42)return h}
  if(z>=8.39&&z<9.09&&x>=1.48&&x<=3.005&&y>-.5)return ANNEX.upper;
  return ANNEX.lower
 }
 return y<-.65?ANNEX.lower:ANNEX.upper
}
function annexBox(n,x,y,z,w,h,d,m,{solid=false,wall=null,top=false,floor=false}={}){
 const o=box(n,x,y,z,w,h,d,m);
 if(wall){o.cameraScreen=wall;o.architecture=true}
 if(solid)annexSolids.push({x,y,z,w,h,d,floor});
 if(top)annexShelves.push({x,z,w,d,y:y+h/2})
 return o
}
function annexWall(n,x,y,z,w,h,d,group,m='innerstone'){
 return annexBox(n,x,y,z,w,h,d,m,{wall:group,solid:true})
}
function rearSegment(x,w){
 box('rear wall',x,1.7,7.5,w,3.4,.22,'innerstone');block(x,7.5,w,.25);
 box('wainscot',x,.55,7.34,w,1,.08,'wood')
}

// Split the street slab around the cellar footprint, not through it.
box('street',0,-.10,-5.8,44,.18,26.4,'road');box('street',0,-.10,15.625,44,.18,6.75,'road');
for(const x of [-13.5,13.5])box('street',x,-.10,9.875,17,.18,4.75,'road');
box('sidewalk',0,.01,-2.7,18,.12,6.6,'paving');
box('continuous Paris pavement curb',0,.008,-6.40,44,.12,.80,'paving');
for(const x of [-15.5,15.5])box('pavement continuing down the street',x,.01,-5.25,13,.12,1.50,'paving');
box('limestone curb edge',0,-.006,-6.82,44,.13,.16,'trim');
box('cafe tile',0,.08,3.85,10,.10,7.2,'tile');
rearSegment(-3.43,3.14);rearSegment(3.04,3.92);
box('salon opening lintel',-.39,2.95,7.5,2.94,.90,.22,'innerstone').cameraScreen='rear';
for(const x of [-1.86,1.08]){box('salon opening timber jamb',x,1.33,7.49,.115,2.60,.31,'oak').cameraScreen='rear';box('salon jamb base',x,.22,7.49,.19,.32,.35,'darkwood').cameraScreen='rear'}
box('salon opening timber head',-.39,2.63,7.49,3.0,.14,.31,'oak').cameraScreen='rear';box('left wall',-5,1.7,3.7,.22,3.4,7.6,'innerstone');block(-5,3.7,.25,7.6);box('right wall',5,1.7,3.7,.22,3.4,7.6,'innerstone');block(5,3.7,.25,7.6);
box('left wood',-4.84,.55,3.7,.09,1,7.2,'wood');box('right wood',4.84,.55,3.7,.09,1,7.2,'wood');
 // An actual plaster ceiling stops distant façades appearing inside the
 // room in low eye-level views. Kept in one architectural cutaway group;
 // the ordinary third-person camera can still see down into the salon.
 function salonCeiling(n,x,y,z,w,h,d,m){
  const o=box(n,x,y,z,w,h,d,m);o.cameraScreen='salon ceiling';o.architecture=true;return o
 }
 salonCeiling('main salon plaster ceiling',0,3.315,3.77,9.88,.17,7.54,'white');
 for(const x of [-4.78,4.78])salonCeiling('plaster cornice',x,3.19,3.77,.21,.13,7.54,'cream');
 for(const z of [.15,7.39])salonCeiling('plaster cornice',0,3.19,z,9.55,.13,.21,'cream');

for(let x of [-4.85,-2.8,2.8,4.85]){box('front pilaster',x,1.55,.05,.18,3.1,.23,'wood');block(x,.05,.22,.22)}
box('front lintel',0,3.05,.02,10,.45,.34,'wood');
// A red projecting sign echoes the Parisian street reference without
// implying an additional business or storefront interaction.
box('blade sign mounting',4.66,3.85,-.26,.075,.075,.54,'metal');
box('blade sign iron bracket',4.66,4.42,-.32,.07,.07,.68,'metal');
box('vertical cafe sign',4.66,3.91,-.67,.095,1.21,.51,'bladeSign',null,V(0,.24,0));
box('sign',0,3.15,-.18,4.6,1.02,.11,'sign');box('awning',0,3.17,-1.02,10.25,.105,2.23,'red',null,V(-.25,0,0));box('awning valance',0,2.76,-2.04,10.25,.36,.11,'red');box('awning piping',0,2.59,-2.105,10.25,.026,.030,'brass');
for(let x of [-3.9,-1.7,1.7,3.9]){box('facade base',x, .39,.03,1.55,.7,.16,'wood');block(x,.03,1.55,.16)}
// cutaway front windows so the café remains visible from the third-person camera
for(let x of [-4.55,-3.4,-1.05,1.05,3.4,4.55])box('window stile',x,1.56,.035,.072,2.45,.09,'darkwood');
for(let x of [-3.88,-1.94,1.94,3.88]){box('café window glazing',x,1.71,.05,1.60,1.84,.018,'glassamber');box('front window frame lower',x,.80,-.08,1.76,.07,.21,'darkwood');box('front window frame upper',x,2.66,-.08,1.76,.075,.18,'darkwood')}
box('bar',2.9,.67,6.05,3.4,1.3,1.0,'wood');box('bar top',2.9,1.35,6.05,3.6,.12,1.16,'marble');box('brass counter lip',2.9,1.29,5.47,3.61,.045,.035,'brass');rod('bar foot rail',V(1.18,.19,5.34),V(4.61,.19,5.34),.026,'brass');block(2.9,6.05,3.65,1.15);
for(let x of [1.6,2.7,3.8]){
 box('shelf',x,2.15,7.18,1.09,.085,.29,'oak').cameraScreen='rear';
 for(let j=0;j<4;j++){
  let xx=x-.39+j*.25,h=.24+(j%3)*.05;
  profile('bottle',[[2.2,.051,.051],[2.2+h*.7,.046,.046],[2.2+h*.91,.024,.024],[2.2+h,.023,.023]],10,j%2?'green':'coffee',null,V(xx,0,7.09)).cameraScreen='rear';
  cyl('bottle label',xx,2.2+h*.41,7.09,.104,.075,.104,j%2?'cream':'paper').cameraScreen='rear';cyl('cork',xx,2.2+h+.014,7.09,.042,.035,.042,'brass').cameraScreen='rear'
 }
}
box('back counter shelf',2.85,1.77,7.18,3.55,.06,.30,'darkwood').cameraScreen='rear';
box('espresso machine body',3.84,1.65,6.12,.74,.44,.48,'metal');box('espresso machine front',3.84,1.67,5.865,.67,.34,.04,'brass');box('machine top',3.84,1.89,6.1,.76,.055,.51,'metal');
for(const dx of [-.18,.18]){cyl('espresso group head',3.84+dx,1.61,5.78,.13,.09,.15,'brass');rod('portafilter handle',V(3.84+dx,1.55,5.78),V(3.84+dx+.13,1.55,5.52),.02,'metal')}
for(const x of [3.69,3.90])cyl('cup on espresso machine',x,1.92+.07*CUP_SCALE,6.1,.14*CUP_SCALE,.14*CUP_SCALE,.14*CUP_SCALE,'white');

for(let i=0;i<6;i++)cyl('stacked coffee saucers',1.33+i*.23,1.84,7.12,.17*CUP_SCALE,.052*CUP_SCALE,.17*CUP_SCALE,'white').cameraScreen='rear';
box('mirror',-3.15,2.0,7.23,2.4,1.15,.08,'brass');box('glass',-3.15,2,7.16,2.22,1,.06,'window');
for(let x of [-4.8,-2.8,-.98,.98,2.8,4.8]){box('column',x,1.6,-.1,.105,3.2,.12,'wood');for(let y of [.14,.78,2.78])box('trim',x,y,-.11,.15,.065,.15,'brass')}
for(let x of [-3.88,-1.9,1.9,3.88]){box('parapet',x,.84,-.07,1.8,.09,.24,'oak');box('pane rail',x,2.47,-.05,1.8,.08,.15,'wood')}
for(let x of [1.58,2.44,3.30,4.16]){box('panel',x,.73,5.54,.78,1.0,.04,'oak');box('inset',x,.73,5.51,.68,.88,.045,'wood')}
for(let x of [-4.7,4.7])for(let z of [1.8,4.3,6.6]){
 box('frame',x,1.96,z,.10,1.11,.85,'darkwood');box('print',x*.984,1.96,z,.055,.99,.74,'paper');box('print inset',x*.974,2.04,z,.016,.59,.56,z===4.3?'green':'roof');
 for(let j=0;j<3;j++)box('print lettering',x*.972,1.71-j*.044,z,.018,.016,.36-j*.05,'shadow')
}
for(let x of [-3,0,3]){cyl('lamp stem',x,2.9,4.1,.04,.65,.04,'metal');profile('pendant opal shade',[[2.45,.21,.21],[2.49,.28,.28],[2.57,.21,.21],[2.65,.08,.08]],12,'lampglow',null,V(x,0,4.1));cyl('pendant brass cap',x,2.66,4.1,.12,.055,.12,'brass')}
// Two matching pendants above the front bistro tables; visually part of
// the salon, with a single bounded warm lighting source during rain.
for(const x of [-3,3]){
 cyl('front pendant stem',x,2.95,2.35,.035,.59,.035,'metal');
 profile('front pendant opal shade',[[2.48,.17,.17],[2.52,.25,.25],[2.60,.18,.18],[2.68,.07,.07]],12,'lampglow',null,V(x,0,2.35));
 cyl('front pendant brass cap',x,2.70,2.35,.10,.045,.10,'brass')
}
// The enlarged rear salon is part of the public café. It carries the
// marble-and-mahogany language of the original rather than kitchen finishes.
// The commercial kitchen is a distinct, enclosed room behind a swing door.
const serviceTiles=texture('worn cream subway tile',c=>{
 c.fillStyle='#8b897a';c.fillRect(0,0,256,256);
 for(let j=0;j<8;j++)for(let k=-1;k<4;k++){
  let x=k*90+(j%2)*45,y=j*32,v=(j*7+k*11+100)%9;
  c.fillStyle=rgb(209+v,206+v,190+v);c.fillRect(x+1,y+1,88,30);
  c.fillStyle='#fbf7e47a';c.fillRect(x+2,y+2,85,2);c.fillStyle='#6e6b5940';c.fillRect(x+2,y+29,85,1)
 }
});
mat('kitchenEnamel','#d3d3c5');mat('steel','#818e8a');mat('kitchenWall','#d8d0b8');mat('cellarWall','#ffffff',serviceTiles,[1.12,1.12]);mat('stairIron','#3d4140');
const A=annexBox;
function deck(x,z,w,d){A('annex floor',x,.03,z,w,.20,d,'tile',{solid:true,wall:'annex deck',floor:true,top:true})}
deck(-1.76,9.875,6.48,4.75);deck(4.76,9.875,.48,4.75);
deck(3,7.95,3.04,.90);deck(3,11.795,3.04,.91);
deck(2.24,8.74,1.52,.68);
A('cellar tiles',0,ANNEX.lower-.10,9.875,10,.20,4.75,'tile',{solid:true,floor:true,top:true});
for(const [side,x] of [['west',-5],['east',5]]){
 annexWall('kitchen exterior wall',x,1.73,9.875,.22,3.2,4.75,'annex '+side,'kitchenWall');
 annexWall('cellar side wall',x,-1.36,9.875,.22,2.62,4.75,'cellar '+side,'cellarWall')
}
annexWall('service annex rear',0,1.73,12.25,10,3.2,.22,'annex rear','kitchenWall');
A('kitchen ceiling',0,3.38,9.875,10,.18,4.75,'kitchenWall',{wall:'annex ceiling'});
// Traditional cream tiles around the washable working side, with a dark skirting.
for(const z of [8.48,9.30,10.12,10.94,11.76]){
 box('kitchen glazed wall tile',-4.87,1.45,z,.025,.77,.79,'cellarWall').cameraScreen='annex west';
 box('kitchen dark tile border',-4.85,1.86,z,.038,.065,.82,'green').cameraScreen='annex west'
}
annexWall('cellar rear',0,-1.36,12.25,10,2.62,.22,'cellar rear','cellarWall');
annexWall('cellar front',0,-1.36,7.49,10,2.62,.22,'cellar front','cellarWall');
// Public salon walls are continuous at the upper level; the stair is in
// the salon itself, never through the kitchen. The left service room has one
// simple hinged, two-way wooden door.
const KD={x:-1.49,z:8.51,w:1.14,h:2.06};
annexWall('kitchen front left',-3.25,1.73,KD.z,3.50,3.2,.16,'kitchen front','innerstone');
annexWall('kitchen front right',.17,1.73,KD.z,1.0,3.2,.16,'kitchen front','innerstone');
annexWall('kitchen door lintel',-.92,2.84,KD.z,1.14,1.04,.16,'kitchen front','innerstone');
annexWall('kitchen side partition',.66,1.73,10.42,.16,3.2,3.66,'kitchen partition','innerstone');
function salonPanel(n,x,z,w,d,group){
 for(const [y,h,m] of [[.61,.96,'wood'],[1.13,.065,'oak'],[.19,.08,'darkwood']]){box(n,x,y,z,w,h,d,m).cameraScreen=group}
}
salonPanel('public kitchen front wainscot',-3.25,KD.z-.105,3.50,.06,'kitchen front');
salonPanel('public kitchen front wainscot',.17,KD.z-.105,1.0,.06,'kitchen front');
salonPanel('salon left side stud',.77,10.42,.065,3.66,'kitchen partition');
salonPanel('salon outer side wainscot',4.87,9.88,.065,4.60,'annex east');
salonPanel('salon rear wainscot',2.87,12.12,4.12,.065,'annex rear');
for(const x of [1.30,4.68])box('salon rear cornice',x,2.95,12.10,1.0,.085,.12,'oak').cameraScreen='annex rear';
box('salon rear mirror frame',3.05,2.02,12.10,1.72,.88,.075,'brass').cameraScreen='annex rear';
box('salon rear mirror glass',3.05,2.02,12.05,1.58,.75,.035,'window').cameraScreen='annex rear';
box('salon stair picture frame',4.83,1.91,9.85,.10,.82,.66,'darkwood').cameraScreen='annex east';
box('salon stair print',4.77,1.91,9.85,.025,.69,.53,'paper').cameraScreen='annex east';
box('salon stair print inset',4.75,2.00,9.85,.012,.36,.38,'green').cameraScreen='annex east';
for(const x of [-1.50,-.34])box('kitchen door timber jamb',x,1.18,KD.z,.069,2.15,.23,'oak').cameraScreen='kitchen front';
box('kitchen door timber head',-.92,2.25,KD.z,1.26,.12,.23,'oak').cameraScreen='kitchen front';
const kitchenDoor={root:new B.TransformNode('kitchen swing door',scene),angle:0,target:0,holdUntil:0,rb:null};
kitchenDoor.root.position.set(KD.x+.025,.13,KD.z);kitchenDoor.root.rotationQuaternion=B.Quaternion.Identity();
box('swinging kitchen door leaf',.555,1.025,0,1.09,2.05,.071,'oak',kitchenDoor.root);
for(const z of [-.043,.043]){
 box('door lower panel',.555,.46,z,.87,.65,.025,'wood',kitchenDoor.root);
 box('door upper panel',.555,1.5,z,.88,.72,.020,'darkwood',kitchenDoor.root);
 cyl('door circular porthole rim',.555,1.55,z*1.5,.43,.045,.43,'brass',kitchenDoor.root,V(Math.PI/2,0,0));
 cyl('door circular frosted pane',.555,1.55,z*1.72,.36,.036,.36,'glassblue',kitchenDoor.root,V(Math.PI/2,0,0));
 box('door push plate',.93,1.03,z*1.5,.13,.36,.025,'steel',kitchenDoor.root);
 box('door kick plate',.555,.13,z*1.35,1.05,.22,.022,'steel',kitchenDoor.root)
}
for(const y of [.24,1.80])cyl('double action hinge',.022,y,0,.085,.16,.085,'brass',kitchenDoor.root);
const cuisineSign=texture('cuisine lettering',c=>{c.fillStyle='#4b2c23';c.fillRect(0,0,256,256);c.fillStyle='#e8d3a6';c.font='bold 42px Georgia';c.textAlign='center';c.save?.();c.translate?.(0,256);c.scale?.(1,-1);c.fillText('CUISINE',128,145);c.restore?.()});
mat('cuisineSign','#ffffff',cuisineSign);box('cuisine discreet plaque',-.92,2.39,KD.z-.15,.45,.16,.025,'cuisineSign').cameraScreen='kitchen front';
// A separate WC cubicle downstairs retains its privacy screen.
annexWall('WC partition',-1.47,-1.36,11.27,.15,2.62,1.96,'WC partition','cellarWall');
annexWall('WC partition',-1.47,-1.36,7.91,.15,2.62,.84,'WC partition','cellarWall');
annexWall('WC screen wall',-3.61,-1.36,9.02,1.95,2.62,.13,'WC screen','cellarWall');
A('WC privacy screen trim',-3.61,-.12,9.02,1.95,.10,.17,'oak');
// Overhead lamp shades provide baked warmth without adding dynamic lights.
for(const [x,y,z] of [[-2.25,2.86,10.0],[2.9,2.79,8.0],[.15,-.25,10.6],[-3.5,-.25,10.8]]){
 cyl('service lamp cap',x,y+.08,z,.15,.13,.15,'metal');profile('opal service lamp',[[y-.12,.21,.21],[y-.07,.24,.24],[y+.03,.10,.10]],12,'lampglow',null,V(x,0,z))
}
// Professional bistro equipment: stainless-steel frames and raised
// work surfaces; open undershelves rather than fitted domestic cabinetry.
mat('inox','#a6afaa');mats.inox.unfreeze();mats.inox.specularColor=color('#616d67');mats.inox.specularPower=64;mats.inox.freeze();
mat('rubber','#393b38');
function steelBench(name,x,z,w,d){
 A(name+' worktop',x,1.035,z,w,.09,d,'inox',{solid:true,top:true});
 A(name+' undershelf',x,.34,z,w-.12,.045,d-.12,'steel',{solid:true,top:true});
 for(const dx of [-w/2+.075,w/2-.075])for(const dz of [-d/2+.075,d/2-.075]){
  A(name+' tubular square leg',x+dx,.57,z+dz,.074,.88,.074,'steel',{solid:true});
  cyl(name+' adjustable foot',x+dx,.16,z+dz,.10,.07,.10,'rubber')
 }
}
steelBench('commercial wash/prep line',-4.48,10.24,.92,3.18);
box('stainless raised splashback',-4.89,1.22,10.24,.08,.28,3.18,'inox').cameraScreen='annex west';
steelBench('central prep island',-2.65,9.60,1.04,.68);
box('prep board',-2.65,1.105,9.60,.72,.038,.48,'cream');
for(let i=0;i<3;i++)profile('stack of steel gastro pans',[[.365,.12,.09],[.40,.18,.15],[.415,.18,.15]],12,'inox',null,V(-2.80,i*.038,9.60));
for(let i=0;i<4;i++)profile('stacked mixing bowls',[[.365,.075,.075],[.42,.19,.15],[.435,.19,.15]],12,'steel',null,V(-4.48,i*.032,10.6));

for(const z of [9.12,9.78]){
 box('deep commercial sink basin',-4.46,.89,z,.69,.27,.57,'steel');
 box('sink rim',-4.46,1.10,z,.76,.055,.58,'inox');
 box('sink recessed dark interior',-4.46,1.131,z,.57,.014,.44,'stairIron');
 cyl('sink drain',-4.48,1.138,z,.09,.01,.09,'metal')
}
for(let i=0;i<7;i++)rod('draining board',V(-4.76,1.089,10.16+i*.067),V(-4.19,1.089,10.16+i*.067),.009,'metal');
tube('swan neck tap',[V(-4.77,1.10,9.15),V(-4.77,1.38,9.15),V(-4.62,1.46,9.15),V(-4.43,1.43,9.15),V(-4.36,1.32,9.15)],.025,'steel');
cyl('tap knob',-4.74,1.14,9.47,.10,.07,.10,'metal');
A('commercial gas range chassis',-2.97,.63,11.66,1.80,.84,.95,'inox',{solid:true});
for(const x of [-3.69,-2.25])for(const z of [11.27,12.03])A('range steel foot',x,.21,z,.12,.18,.12,'steel',{solid:true});
A('heavy restaurant cooktop',-2.97,1.077,11.66,1.83,.065,.98,'stairIron',{solid:true,top:true});
for(const x of [-3.54,-2.97,-2.40])for(const z of [11.39,11.91]){
 cyl('gas hob plate',x,1.119,z,.28,.028,.28,'metal');cyl('burner centre',x,1.145,z,.12,.022,.12,'steel');
 for(let a=0;a<4;a++){const t=a*Math.PI/2;rod('cast iron pan support',V(x+Math.cos(t)*.065,1.16,z+Math.sin(t)*.065),V(x+Math.cos(t)*.185,1.16,z+Math.sin(t)*.185),.015,'metal')}
}
for(const x of [-3.42,-2.53]){
 box('commercial oven steel door',x,.59,11.15,.76,.50,.08,'inox');box('oven heat resistant inset',x,.60,11.09,.55,.29,.04,'window');
 rod('oven pull',V(x-.26,.87,11.04),V(x+.26,.87,11.04),.024,'steel')
}
for(let i=0;i<6;i++)cyl('range control',-3.67+i*.26,.983,11.12,.092,.055,.092,'metal',null,V(Math.PI/2,0,0))
box('commercial extractor canopy',-2.97,2.22,11.61,2.07,.33,1.05,'inox');
for(let i=0;i<11;i++)box('extractor baffle filter',-3.80+i*.166,2.036,11.62,.11,.032,.62,'metal');
box('extractor flue',-2.97,2.78,12.01,.72,.83,.49,'steel');
A('commercial upright refrigerator',-.61,1.09,11.69,1.03,1.92,.90,'steel',{solid:true});
box('professional refrigerator insulated door',-.61,1.14,11.20,.96,1.47,.105,'inox');rod('refrigerator vertical pull',V(-.94,.79,11.11),V(-.94,1.50,11.11),.027,'metal');
box('refrigerator top compressor',-.61,1.98,11.20,.91,.29,.08,'stairIron');
for(let i=0;i<8;i++)box('compressor ventilation slot',-.61,1.89+i*.023,11.148,.73,.010,.008,'steel');
box('fridge temperature display',-.90,2.06,11.14,.12,.045,.01,'green');

for(let y of [1.62,2.12]){
 A('wall shelf',-4.60,y,10.44,.6,.064,2.42,'inox',{solid:true,top:true});
 for(let z of [9.55,10.36,11.26])box('shelf bracket',-4.79,y-.18,z,.30,.28,.045,'metal')
}
for(let i=0;i<5;i++)profile('stacked ceramic plates',[[1.657,.11,.11],[1.67,.14,.14],[1.685,.14,.14]],12,'white',null,V(-4.50,i*.026,10.85));
for(let i=0;i<4;i++){
 const z=9.55+i*.35;profile('pantry jar',[[2.154,.09,.09],[2.205,.095,.095],[2.36,.095,.095],[2.4,.082,.082]],10,i%2?'green':'cream',null,V(-4.55,0,z));
 cyl('pantry lid',-4.55,2.41,z,.18,.035,.18,'oak')
}
box('wood chopping board',-4.46,1.114,10.42,.50,.042,.63,'oak');
for(let i=0;i<5;i++)rod('wall knife rack',V(-4.78,1.48,10.0+i*.12),V(-4.78,1.64,10.0+i*.12),.016,'metal');
for(let i=0;i<3;i++)rod('hanging kitchen ladle',V(-4.79,1.76,8.27+i*.23),V(-4.79,1.39,8.27+i*.23),.012,'steel');
// A substantial porcelain toilet and washbasin in the cellar, not a
// backdrop or a teleport destination.
A('WC cistern',-4.69,-1.26,11.54,.36,.54,.72,'white',{solid:true});
rod('cistern flush pipe',V(-4.65,-1.49,11.54),V(-4.25,-2.20,11.54),.036,'steel');
profile('porcelain pedestal and hollow WC',[[0,.15,.15],[.18,.20,.16],[.31,.30,.23],[.47,.316,.246],[.505,.316,.246],[.51,.274,.207],[.45,.245,.184],[.30,.145,.11],[.26,.10,.075]],16,'white',null,V(-4.14,ANNEX.lower,11.54));
sph('water inside WC',-4.14,ANNEX.lower+.325,11.54,.26,.012,.20,'glassblue');
box('open WC door',-1.91,-1.58,8.87,.91,2.02,.08,'oak',null,V(0,-.40,0));
rod('WC door lever',V(-2.22,-1.65,8.77),V(-2.06,-1.65,8.77),.022,'brass');
annexSolids.push({x:-4.14,y:ANNEX.lower+.26,z:11.54,w:.63,h:.52,d:.49});
cyl('toilet paper spindle',-4.81,-1.72,10.85,.045,.37,.045,'steel',null,V(0,0,Math.PI/2));
cyl('paper roll',-4.69,-1.72,10.85,.22,.17,.22,'white',null,V(0,0,Math.PI/2));
A('washbasin pedestal',-2.52,ANNEX.lower+.42,11.87,.22,.84,.22,'white',{solid:true});
profile('washbasin porcelain',[[.70,.21,.17],[.82,.36,.24],[.89,.37,.24],[.91,.33,.20],[.845,.28,.16]],16,'white',null,V(-2.52,ANNEX.lower,11.80));
sph('washbasin inset',-2.52,ANNEX.lower+.856,11.80,.50,.025,.28,'steel');
tube('washbasin faucet',[V(-2.52,ANNEX.lower+.91,12.01),V(-2.52,ANNEX.lower+1.10,12.01),V(-2.52,ANNEX.lower+1.12,11.84),V(-2.52,ANNEX.lower+1.02,11.80)],.018,'steel');
box('basin mirror backing',-2.52,-1.13,12.10,.76,.95,.045,'oak').cameraScreen='cellar rear';
box('basin mirror',-2.52,-1.13,12.066,.65,.84,.025,'glassblue').cameraScreen='cellar rear';
box('soap dispenser',-2.95,-1.55,12.04,.12,.20,.10,'white');
box('WC sign',.94,1.86,7.34,.33,.23,.045,'darkwood');
const wcSign=texture('WC lettering',c=>{c.fillStyle='#472d24';c.fillRect(0,0,256,256);c.fillStyle='#e9d6ab';c.font='bold 100px Georgia';c.textAlign='center';c.save?.();c.translate?.(0,256);c.scale?.(1,-1);c.fillText('WC',128,152);c.restore?.()});
mat('wcSign','#ffffff',wcSign);
box('WC wayfinding sign',.94,1.86,7.305,.32,.22,.015,'wcSign');
box('WC stair plaque',.78,1.65,9.25,.026,.24,.35,'wcSign').cameraScreen='kitchen partition';
// Visible wedges and a continuous collision surface closely following
// their tread heights. The narrow risers never become ragdoll barriers.
function rampCorner(t,r){const p=stairPoint(t,r);return [p.x,p.y,p.z]}
for(let i=0;i<STAIR.steps;i++){
 const a=i/STAIR.steps,b=(i+1)/STAIR.steps,h=stairPoint((a+b)/2).y;
 const corners=[rampCorner(a,STAIR.inner),rampCorner(a,STAIR.outer),rampCorner(b,STAIR.outer),rampCorner(b,STAIR.inner)];
 const pos=corners.flatMap(([x,y,z])=>[x,h,z]).concat(corners.flatMap(([x,y,z])=>[x,h-.095,z]));
 visualSurface('spiral stair tread',pos,[0,1,2,0,2,3,4,6,5,4,7,6,0,5,1,0,4,5,1,6,2,1,5,6,2,7,3,2,6,7,3,4,0,3,7,4],null,'stairIron');
 // Mesh collides with the same spiral as the visible treads, within half a riser.
 const k=stairPositions.length/3;stairPositions.push(...corners.flat());stairIndices.push(k,k+2,k+1,k,k+3,k+2,k,k+1,k+2,k,k+2,k+3);
 const q=stairPoint(a,STAIR.outer-.045),end=q.add(V(0,.90,0));
 if(i%2===0&&i<=STAIR.steps-2)rod('wrought stair baluster',q,end,.020,'metal');
 const next=stairPoint(b,STAIR.outer-.045).add(V(0,.90,0));if(i<STAIR.steps-2)rod('spiral stair handrail',end,next,.032,'oak');else if(i===STAIR.steps-2)sph('stair handrail end',end.x,end.y,end.z,.075,.075,.075,'oak');
 // Thin actual rail collider, so radial movement cannot pass through the
 // handrail; the lower treads remain freely walkable.
 const mid=stairPoint((a+b)/2,STAIR.outer-.015),theta=STAIR.start+STAIR.sweep*(a+b)/2;
 if(i<STAIR.steps-2)annexSolids.push({x:mid.x,y:mid.y+.62,z:mid.z,w:.42,h:.60,d:.055,yaw:Math.atan2(-Math.cos(theta),-Math.sin(theta))});
}
cyl('central cast iron stair post',STAIR.x,-1.20,STAIR.z,.27,3.04,.27,'stairIron');
annexSolids.push({x:STAIR.x,y:-1.20,z:STAIR.z,w:.28,h:3.04,d:.28});
for(const [x,z,w,d] of [[1.44,10.26,.10,2.10],[4.56,9.85,.10,2.92],[3,11.38,3.18,.10],[3.80,8.36,1.44,.10]]){
 annexSolids.push({x,y:.61,z,w,h:.96,d});
 const along=w>d,length=Math.max(w,d),count=Math.ceil(length/.20);
 for(let i=0;i<=count;i++){const offset=(i/count-.5)*length;rod('stair opening iron baluster',V(x+(along?offset:0),.13,z+(along?0:offset)),V(x+(along?offset:0),.98,z+(along?0:offset)),.019,'metal')}
 box('stair opening low rail',x,.26,z,w+.01,.028,d+.01,'metal');
 box('stair opening oak cap',x,1.0,z,w+.04,.07,d+.04,'oak')
}


// Parisian facades: framed French windows, wrought-iron balconies, layered
// cornices, zinc mansards and chimneys. The original play area is unchanged.
function frenchWindow(x,y,z,w=.82,h=1.53,detail=true,balcony=true,facing=-1){
 const Z=d=>z+facing*d;
 box('window reveal',x,y,z,w+.19,h+.20,.074,'darkwood');
 box('window stone surround',x,y,Z(.035),w+.16,h+.16,.12,'trim');
 box('glass inset',x,y,Z(.118),w-.075,h-.055,.035,'window');
 for(const dx of [-w*.47,0,w*.47])box('window mullion',x+dx,y,Z(.141),.044,h,.046,'cream');
 for(const dy of [-h*.31,h*.04,h*.37])box('window transom',x,y+dy,Z(.141),w,.039,.043,'cream');
 box('sill',x,y-h*.5-.055,Z(.14),w+.27,.105,.30,'trim');
 box('window lintel',x,y+h*.5+.095,Z(.08),w+.27,.105,.16,'trim');
 if(!balcony)return;
 box('balcony slab',x,y-h*.43,Z(.30),w+.28,.085,.53,'trim');
 const lo=y-h*.41,hi=lo+.55;
 for(let k=0;k<6;k++){let xx=x-w*.53+k*w*.212;box('balcony iron upright',xx,(lo+hi)/2,Z(.55),.024,hi-lo,.027,'metal');
  if(detail&&k<5){const xx2=xx+w*.106;rod('balcony iron diagonal',V(xx,lo+.10,Z(.55)),V(xx2,lo+.34,Z(.55)),.011,'metal');rod('balcony iron diagonal',V(xx2,lo+.34,Z(.55)),V(xx+w*.212,lo+.10,Z(.55)),.011,'metal')}
 }
 for(let sy of [lo+.07,hi])box('balcony iron rail',x,sy,Z(.55),w+.22,.036,.042,'metal')
 if(detail&&Math.abs(Math.round(x*2+y*3))%5===0){
  box('window flower box',x,lo+.075,Z(.48),w*.78,.14,.18,'darkwood');
  for(let j=0;j<4;j++){const xx=x-w*.3+j*w*.2;sph('geranium leaves',xx,lo+.19,Z(.49),.22,.16,.20,'leafdark');sph('geranium flower',xx,lo+.27,Z(.49),.112,.102,.10,j%2?'pink':'carred')}
 }
}
function mansard(x,z,w,h,d,detail){
 // Four solid sloping roof surfaces and a low zinc ridge.
 const x1=x-w*.51,x2=x+w*.51,z1=z-d*.51,z2=z+d*.51,X1=x-w*.39,X2=x+w*.39,Z1=z-d*.29,Z2=z+d*.29;
 const ps=[x1,h,z1,x2,h,z1,x2,h,z2,x1,h,z2,X1,h+1.65,Z1,X2,h+1.65,Z1,X2,h+1.65,Z2,X1,h+1.65,Z2];
 const ids=[0,1,4,1,5,4,1,2,5,2,6,5,2,3,6,3,7,6,3,0,7,0,4,7,4,5,7,5,6,7];
 visualSurface('sloping slate roof',ps,ids,[0,0,w/2.4,0,w/2.4,d/2.4,0,d/2.4,0,1,w/2.4,1,w/2.4,2,0,2],'roof');
 box('roof ridge',x,h+1.65,z,w*.79,.09,d*.59,'metal');
 for(let xx=x-w*.33;xx<x+w*.35;xx+=detail?2.0:2.6){
  box('roof dormer',xx,h+.69,z1+.33,.76,1.06,.60,'trim');box('dormer dark glass',xx,h+.68,z1+.017,.48,.75,.05,'glassblue');box('dormer sash',xx,h+.68,z1-.019,.043,.75,.044,'cream');box('dormer cap',xx,h+1.24,z1+.36,.86,.13,.75,'metal');
 }
 for(const xx of [x-w*.29,x+w*.32]){
  box('chimney stack',xx,h+1.77,z+.25,.66,.92,.47,'brick');box('chimney coping',xx,h+2.27,z+.25,.76,.12,.56,'trim');
  for(const dx of [-.19,.02,.23])cyl('terracotta vent',xx+dx,h+2.47,z+.25,.135,.34,.135,'brick')
 }
}
function apartment(x,z,w,h,d,detail=true){
 const first=staticMeshes.length;
 box('building',x,h/2,z,w,h,d,'stone');
 box('building plinth',x,.48,z-d/2-.06,w,.96,.17,'trim');
 box('cornice',x,h-.12,z,w+.24,.20,d+.24,'trim');box('cornice lower',x,h-.31,z,w+.12,.12,d+.14,'trim');
 for(let fy=x===0?4.35:1.9;fy<h-.58;fy+=2.27){
  box('course',x,fy-.91,z-d/2-.05,w,.12,.15,'trim');
  for(let dx=-w/2+1.05;dx<w/2-.4;dx+=detail?1.74:2.02)frenchWindow(x+dx,fy,z-d/2-.09,.82,1.57,detail,fy>2.8);
 }
 for(let side of [-1,1])for(let yy=4.35;yy<h-.63;yy+=2.27)for(let zz=z-d/2+1.2;zz<z+d/2-.6;zz+=2.2){
  const xx=x+side*w/2;
  box('side window trim',xx+side*.04,yy,zz,.11,1.58,.91,'trim');box('side window glass',xx+side*.102,yy,zz,.025,1.43,.73,'window');
  box('side window sash',xx+side*.125,yy,zz,.032,1.44,.039,'cream');box('side window crossbar',xx+side*.125,yy+.18,zz,.032,.038,.73,'cream');
  box('side sill',xx+side*.11,yy-.82,zz,.25,.10,1.02,'trim')
 }
 mansard(x,z,w,h,d,detail)
 // Keep nearby masonry and all its attached ornament in the same camera
 // cutaway group. Otherwise windows, balconies and cornices survive the wall.
 if(z<=12){const group=x===0?'back block':x<0?'west block':'east block';for(const mesh of staticMeshes.slice(first))mesh.cameraScreen=group}
}
// Upper street frontage and the separate camera-aware plaster ceiling.
// The upper storeys provide a coherent Haussmann silhouette.
box('upper facade wall',0,6.62,.19,10.08,6.54,.32,'stone');
box('upper side wall',-4.93,6.62,3.82,.23,6.54,7.55,'stone');box('upper side wall',4.93,6.62,3.82,.23,6.54,7.55,'stone');
for(let y of [3.45,5.75,8.04,9.90]){
 box('facade stringcourse',0,y,-.05,10.25,.12,.22,'trim')
}
for(let y of [4.73,7.01,9.02])for(let x of [-3.92,-1.96,0,1.96,3.92])frenchWindow(x,y,-.02,.86,y===9.02?1.22:1.54,true,true);
for(let side of [-1,1])for(let j=0;j<3;j++){
 // side elevations visible when following the street.
 const x=side*5.07,z=1.38+j*2.33;
 for(let y of [4.73,7.01,9.02]){
  box('side window stone',x,y,z,.12,1.64,1.02,'trim');
  box('side window glass',x+side*.074,y,z,.045,1.43,.78,'window');
  box('side window sash',x+side*.103,y,z,.035,1.44,.04,'cream');
  box('side sill',x+side*.10,y-.80,z,.29,.10,1.13,'trim')
 }
}
const roofStart=staticMeshes.length;
mansard(0,3.85,10.25,9.90,7.4,true);
for(const mesh of staticMeshes.slice(roofStart))mesh.cameraScreen='roof';

apartment(0,14.05,10.4,10.9,3.5,false);apartment(-11.2,4.5,9.2,11,13,true);apartment(11.2,4.5,9.2,11.8,13,true);apartment(-12,18,12,10,10,false);apartment(13,18,11,12,10,false);
function parisTree(x,z,scale=1){
 rod('tree trunk',V(x,0,z),V(x+.17*scale,2.9*scale,z-.11*scale),.14*scale,'wood');
 for(let j=0;j<5;j++){let a=j*2.4;const tip=V(x+Math.sin(a)*.90*scale,(3.0+(j%3)*.22)*scale,z+Math.cos(a)*.90*scale);rod('branch',V(x,1.48*scale,z),tip,.055*scale,'wood')}
 for(let i=0;i<23;i++){
  let a=i*2.39996,r=.25+rnd()*1.3,y=2.95+(i%5)*.26+rnd()*.32;
  const m=['leafdark','green','leaf','leafsun'][Math.floor(rnd()*4)];
  const p=B.MeshBuilder.CreateIcoSphere('angular foliage',{radius:.5,subdivisions:1,flat:true},scene);
  p.position.set(x+Math.cos(a)*r*scale,y*scale,z+Math.sin(a)*r*scale);p.scaling.set((.85+rnd()*.57)*scale,(.72+rnd()*.67)*scale,(.81+rnd()*.55)*scale);p.rotation.set(.19*Math.sin(a),a,.17*Math.cos(a));p.material=mats[m];p.isPickable=false;staticMeshes.push(p)
 }
}
parisTree(-7.1,-3,1);parisTree(7.1,-3,.92);
function streetLamp(x,z){
 cyl('lamp stone foot',x,.16,z,.33,.28,.33,'metal');cyl('street lamp pole',x,1.55,z,.072,2.83,.072,'metal');
 cyl('street lamp shoulder',x,2.95,z,.17,.14,.17,'metal');profile('street lantern',[[3.02,.13,.13],[3.11,.19,.19],[3.43,.15,.15],[3.49,.12,.12]],6,'lampglow',null,V(x,0,z));
 for(let k=0;k<4;k++){let a=k*Math.PI/2+Math.PI/4;rod('lantern ironwork',V(x+Math.cos(a)*.126,3.05,z+Math.sin(a)*.126),V(x+Math.cos(a)*.14,3.46,z+Math.sin(a)*.14),.014,'metal')}
 profile('lantern cap',[[3.47,.20,.20],[3.53,.18,.18],[3.65,.035,.035]],6,'metal',null,V(x,0,z));sph('lamp finial',x,3.67,z,.075,.09,.075,'metal')
}
streetLamp(-6.3,-4.85);streetLamp(6.3,-4.85);
for(let x of [-6,-4,4,6]){cyl('bollard',x,.48,-5.8,.12,.90,.12,'metal');sph('cap',x,.97,-5.8,.16,.16,.16,'metal')}
function chair(x,z,ang){
 const root=new B.TransformNode('chair',scene);root.position.set(x,.12,z);root.rotation.y=ang;
 // Bent cane rails, curved back hoop, woven checkerwork and tied joints.
 for(const side of [-1,1]){
  rod('cane front leg',V(side*.235,.018,.235),V(side*.198,.49,.19),.025,'rattan',root);
  tube('bent rear upright',[V(side*.236,.015,-.23),V(side*.205,.49,-.205),V(side*.24,.75,-.242),V(side*.22,.99,-.29)],.027,'rattan',root);
  rod('side stretcher',V(side*.213,.21,-.215),V(side*.22,.24,.214),.017,'rattan',root);
 }
 rod('front stretcher',V(-.22,.23,.21),V(.22,.23,.21),.016,'rattan',root);
 const seat=cyl('woven seat',0,.49,0,.52,.066,.50,'weave',root);
 profile('rounded cane seat rail',[[.449,.253,.245],[.466,.272,.257],[.499,.267,.254]],16,'rattan',root);
 // Elliptical back panel, bowed very slightly away from the sitter.
 const pos=[0,.834,-.258],uv=[.5,.5],idx=[],rim=[];
 for(let k=0;k<16;k++){const a=k*Math.PI*2/16,xx=.245*Math.cos(a),yy=.834+.297*Math.sin(a),zz=-.249-.038*Math.max(0,(yy-.65)/.48);pos.push(xx,yy,zz);uv.push(.5+xx/.49,.5+(yy-.834)/.594);rim.push(V(xx,yy,zz));idx.push(0,1+k,1+(k+1)%16)}
 rim.push(rim[0].clone());visualSurface('woven oval back',pos,idx,uv,'weave',root);tube('rounded cane hoop',rim,.027,'rattan',root)
 for(const side of [-1,1])for(const yy of [.19,.45,.51]){
  cyl('rattan binding',side*.22,yy,.205,.06,.024,.06,'cream',root);
  cyl('back binding',side*.22,yy,-.21,.06,.024,.06,'cream',root);
 }
 chairs.push({root,x,z,ang,bump:0});return root
}
// Coffee is a conserved fraction of the tapered interior. Plane heights and
// available volume are measured along gravity in cup-local coordinates.
const CUP={bottom:cupY(.052),top:CUP_LIP.y,r0:.049*CUP_SCALE,r1:.074*CUP_SCALE,segments:16,full:.86};
const cupColumns=Array.from({length:80},(_,i)=>{
 const a=i*2.39996323,r=CUP.r1*Math.sqrt((i+.5)/80);
 return [r*Math.cos(a),r*Math.sin(a),CUP.bottom+(CUP.top-CUP.bottom)*Math.max(0,(r-CUP.r0)/(CUP.r1-CUP.r0))]
});
const cupVolume=cupColumns.reduce((sum,c)=>sum+CUP.top-c[2],0);
const cupRings=[CUP.bottom,CUP.top].map((y,j)=>Array.from({length:CUP.segments},(_,i)=>{let a=i*2*Math.PI/CUP.segments,r=j?CUP.r1:CUP.r0;return V(r*Math.cos(a),y,r*Math.sin(a))}));
function cupShell(root){
 // The annular rim, tapered inner walls and sealed bottom make a real open
 // cavity (the old closed porcelain profile concealed the liquid entirely).
 const rings=[[CUP_BASE,.052*CUP_SCALE],[cupY(.055),.064*CUP_SCALE],[cupY(.15),.078*CUP_SCALE],[CUP.top,.083*CUP_SCALE],[CUP.top,CUP.r1],[CUP.bottom,CUP.r0]],pos=[],idx=[],uv=[],n=CUP.segments;
 for(const [j,[y,r]] of rings.entries())for(let k=0;k<n;k++){
  let a=2*Math.PI*k/n;pos.push(r*Math.cos(a),y,r*Math.sin(a));uv.push(k/n,j/(rings.length-1))
 }
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){
  let a=j*n+k,b=j*n+(k+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c)
 }
 for(const [j,reverse] of [[0,true],[rings.length-1,false]]){
  const center=pos.length/3;pos.push(0,rings[j][0],0);uv.push(.5,.5);
  for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;idx.push(...(reverse?[center,b,a]:[center,a,b]))}
 }
 return visualSurface('open porcelain cup',pos,idx,uv,'white',root)
}
function coffeeVolume(n,h){
 let sum=0;const nx=n.x,ny=n.y,nz=n.z,flat=Math.abs(ny)<.0001,inv=flat?0:1/ny;
 for(let i=0;i<cupColumns.length;i++){
  const c=cupColumns[i],b=c[2],d=h-nx*c[0]-nz*c[1],l=CUP.top-b;
  if(flat){if(d>=0)sum+=l;continue}
  const y=d*inv;
  sum+=ny>0?Math.max(0,Math.min(l,y-b)):Math.max(0,Math.min(l,CUP.top-y))
 }
 return sum/cupVolume
}
function coffeeRim(n){
 let h=Infinity,index=0;
 for(let i=0;i<CUP.segments;i++){
  const d=B.Vector3.Dot(cupRings[1][i],n);if(d<h){h=d;index=i}
 }
 return {h,point:cupRings[1][index]}
}
function coffeePlane(n,fill){
 let lo=Infinity,hi=-Infinity;
 for(let ring of cupRings)for(const p of ring){const d=B.Vector3.Dot(p,n);lo=Math.min(lo,d);hi=Math.max(hi,d)}
 for(let i=0;i<12;i++){const h=(lo+hi)/2;if(coffeeVolume(n,h)<fill)lo=h;else hi=h}
 return (lo+hi)/2
}
function coffeePolygon(n,h){
 const points=[];
 const edge=(a,b)=>{
  const d=B.Vector3.Dot(a,n)-h,e=B.Vector3.Dot(b,n)-h;
  if((d<0)===(e<0))return;
  const p=B.Vector3.Lerp(a,b,d/(d-e));
  if(!points.some(o=>B.Vector3.DistanceSquared(o,p)<1e-10))points.push(p)
 };
 for(let i=0;i<CUP.segments;i++){let j=(i+1)%CUP.segments;
  edge(cupRings[0][i],cupRings[0][j]);edge(cupRings[1][i],cupRings[1][j]);edge(cupRings[0][i],cupRings[1][i])
 }
 if(points.length<3)return [];
 const center=V();for(const p of points)center.addInPlace(p);center.scaleInPlace(1/points.length);
 const u=B.Vector3.Cross(n,Math.abs(n.y)<.9?V(0,1,0):V(1,0,0)).normalize(),v=B.Vector3.Cross(n,u);
 points.sort((a,b)=>Math.atan2(B.Vector3.Dot(a.subtract(center),v),B.Vector3.Dot(a.subtract(center),u))-Math.atan2(B.Vector3.Dot(b.subtract(center),v),B.Vector3.Dot(b.subtract(center),u)));
 return [center,...points]
}
const coffeeEffects=[];let wetSoundAt=-1000,wetTake=0;
let coffeeMaterial,coffeeStainMaterial;
function coffeeInit(f){
 if(!coffeeMaterial){
  coffeeMaterial=new B.StandardMaterial('espresso sheen',scene);coffeeMaterial.diffuseColor=color('#301b11');coffeeMaterial.specularColor=color('#826347');coffeeMaterial.specularPower=90;coffeeMaterial.backFaceCulling=false;coffeeMaterial.freeze();
  coffeeStainMaterial=new B.StandardMaterial('spilled espresso',scene);coffeeStainMaterial.diffuseColor=color('#3c2518');coffeeStainMaterial.specularColor=color('#765038');coffeeStainMaterial.specularPower=55;coffeeStainMaterial.freeze();
 }
 const m=new B.Mesh('liquid espresso',scene),verts=3*(CUP.segments*3+2),pos=new Float32Array(verts),norm=new Float32Array(verts),idx=[];
 for(let i=1;i<=CUP.segments*3;i++)idx.push(0,i,i+1);
 for(let i=1;i<verts;i+=3)norm[i]=1;
 m.setVerticesData(B.VertexBuffer.PositionKind,pos,true);m.setVerticesData(B.VertexBuffer.NormalKind,norm,true);m.setIndices(idx);m.material=coffeeMaterial;m.parent=f.root;m.isPickable=false;
 f.liquid={mesh:m,pos,norm,fill:CUP.full,drunk:0,n:V(0,1,0),prevFill:-1,prevNormal:V(),lastEffect:-1,budget:0,reactionBudget:0,reactionAt:-10,v:V(),slosh:V()};coffeeUpdate(f,0,true)
}
function coffeeReset(f){
 if(!f.liquid)return;
 Object.assign(f.liquid,{fill:f.serviceStock?0:CUP.full,drunk:0,prevFill:-1,lastEffect:-1,budget:0,reactionBudget:0,reactionAt:-10,reactionOwner:null,reactionSip:false,v:V(),slosh:V(),n:V(0,1,0),capacityNormal:null});coffeeUpdate(f,0,true)
}
function coffeeNormal(f){
 const q=f.root.rotationQuaternion||B.Quaternion.Identity(),l=f.liquid;
 return V(-l.slosh.x,9.81,-l.slosh.z).normalize().applyRotationQuaternion(q.conjugate())
}
function coffeeDrip(f,amount,reactive=ownerSim&&authority()){
 const l=f.liquid;if(!l||amount<=0)return;
 // Visual droplets can accumulate sub-visible remnants. A reaction however
 // is based only on recently lost liquid from this particular cup; old
 // budgets, network reconstructions and normal sips must not become cries.
 const owner=f.owner||null,a=owner&&people().find(p=>p.id===owner);
 const sip=!!(a&&(a.use==='drink'||f.drinking||Math.abs(a.sipAngle||0)>.04));
 if(!reactive||elapsed-(l.reactionAt??-10)>.45||l.reactionOwner!==owner||l.reactionSip!==sip)l.reactionBudget=0;
 l.reactionAt=elapsed;l.reactionOwner=owner;l.reactionSip=sip;
 if(reactive)l.reactionBudget=(l.reactionBudget||0)+amount;
 l.budget+=amount;
 if(l.budget<.035||coffeeEffects.length>=36)return;
 const volume=l.budget,size=CUP_SCALE*Math.min(.024,.010+Math.sqrt(volume)*.022),reactionVolume=reactive?Math.min(volume,l.reactionBudget||0):0;l.budget=0;l.reactionBudget=0;
 const rim=coffeeRim(coffeeNormal(f)).point.applyRotationQuaternion(f.root.rotationQuaternion||B.Quaternion.Identity()).addInPlace(f.root.position);
 const droplet=sph('falling coffee',rim.x,rim.y,rim.z,size*.78,size*1.35,size*.78,coffeeMaterial,null,null,false);
 const v=(f.rb?f.rb.getLinearVelocity():f.holdVelocity||V()).scale(.42);v.y-=.20;
 coffeeEffects.push({mesh:droplet,v,size,volume,life:9,puddle:false,personHit:false,reactive,reactionVolume,splashAge:0,source:f.id||f.i,sourceOwner:owner,sipSource:sip})
}
// Sweep the falling droplet against the actual top surfaces, not an
// approximate world-height column. Furniture uses its current orientation.
function coffeeContact(from,to,skip){
 let hit=null;
 const plane=(origin,normal,inside,support=null)=>{
  const a=B.Vector3.Dot(from.subtract(origin),normal),b=B.Vector3.Dot(to.subtract(origin),normal);
  if(a<-.002||b>0||a-b<1e-7)return;
  const u=Math.max(0,a/(a-b));
  if(u>1||hit&&u>=hit.u)return;
  const point=B.Vector3.Lerp(from,to,u);
  if(!inside(point))return;
  hit={u,point,normal,support}
 };
 const horizontal=(y,inside)=>plane(V(0,y,0),V(0,1,0),inside);
 // The visible street, terrace pavement, café tile and counter are separate
 // horizontal surfaces. Use their actual dimensions and top heights.
 horizontal(-.01,p=>Math.abs(p.x)<=22&&Math.abs(p.z)<=19&&!inAnnex(p.x,p.z));
 for(const o of annexShelves)horizontal(o.y,p=>Math.abs(p.x-o.x)<=o.w/2&&Math.abs(p.z-o.z)<=o.d/2);
 for(let i=0;i<STAIR.steps;i++)horizontal(stairPoint((i+.5)/STAIR.steps).y,p=>{const t=stairFraction(p.x,p.z);return t!==null&&t>=i/STAIR.steps&&t<=(i+1)/STAIR.steps});
 horizontal(.07,p=>Math.abs(p.x)<=9&&Math.abs(p.z+2.7)<=3.3);
 horizontal(.13,p=>Math.abs(p.x)<=5&&Math.abs(p.z-3.85)<=3.6);
 horizontal(.08,p=>Math.abs(p.x)<=22&&Math.abs(p.z+12)<=1.5);
 horizontal(1.41,p=>Math.abs(p.x-2.9)<=1.8&&Math.abs(p.z-6.05)<=.58);
 const minX=Math.min(from.x,to.x)-1.05,maxX=Math.max(from.x,to.x)+1.05,minZ=Math.min(from.z,to.z)-1.05,maxZ=Math.max(from.z,to.z)+1.05;
 for(const t of pieces){
  const center=t.root.position;if(center.x<minX||center.x>maxX||center.z<minZ||center.z>maxZ)continue;
  if(t===skip||t.down||t.root.isDisposed()||!t.root.isEnabled())continue;
  const q=t.root.rotationQuaternion||Q.Identity(),normal=V(0,1,0).applyRotationQuaternion(q);
  // Steep supports cannot retain a puddle; the liquid runs off to the floor.
  if(normal.y<.88)continue;
  const h=t.table?.81:.523,origin=t.root.position.add(V(0,h,0).applyRotationQuaternion(q)),inverse=q.conjugate();
  const inside=p=>{
   const local=p.subtract(t.root.position).applyRotationQuaternion(inverse);
   return t.table?Math.hypot(local.x,local.z)<.555:Math.hypot(local.x/.245,local.z/.235)<1
  };
  plane(origin,normal,inside,t)
 }
 return hit
}
// Segment/sphere intersection against the actual articulated body, not a
// whole character's vertical column. Used only for falling droplets on the
// authority; furniture/floor contact still has precedence if reached first.
function sphereHitTime(from,to,center,r){
 const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,x=from.x-center.x,y=from.y-center.y,z=from.z-center.z;
 const c=x*x+y*y+z*z-r*r;if(c<=0)return 0;
 const aa=dx*dx+dy*dy+dz*dz,b=x*dx+y*dy+z*dz,disc=b*b-aa*c;
 if(aa<1e-10||disc<0||b>=0)return Infinity;
 const t=(-b-Math.sqrt(disc))/aa;return t>=0&&t<=1?t:Infinity
}
function coffeePersonContact(from,to,size=.012,actors=people()){
 let hit=null;
 for(const a of actors){
  if(!a.root.isEnabled()||!a.root.rotationQuaternion)continue;
  const span=a.hard?1.3:.60;
  if(a.x<Math.min(from.x,to.x)-span||a.x>Math.max(from.x,to.x)+span||a.z<Math.min(from.z,to.z)-span||a.z>Math.max(from.z,to.z)+span)continue;
  const sphere=(node,x,y,z,r,zone)=>{
   if(!node?.rotationQuaternion)return;
   const center=node.position.add(V(x,y,z).applyRotationQuaternion(node.rotationQuaternion));
   const u=sphereHitTime(from,to,center,r+size);
   if(Number.isFinite(u)&&(!hit||u<hit.u))hit={actor:a,zone,u,point:B.Vector3.Lerp(from,to,u)}
  };
  // Capsule-like torso sampled at the same heights as the Havok shape.
  for(const y of [.92,1.12,1.31])sphere(a.root,0,y,0,.20,'torso');
  if(a.links?.[0])sphere(a.links[0].n,0,.16,0,.145,'head');
  else sphere(a.root,0,1.63,0,.15,'head');
  // Actual bent limb positions (sitting, falling and walking) where available.
  for(const i of [1,2,5,6])if(a.links?.[i])sphere(a.links[i].n,0,-.14,0,.079,'limb');
  for(const i of [3,4,7,8])if(a.links?.[i])sphere(a.links[i].n,0,-.20,0,.085,'limb')
 }
 return hit
}
// A single stray drop, or a cup touching its own owner's mouth or clothes
// while drinking, is not a reason to scream. A substantial direct spill on
// another person (or a genuine accidental spill on oneself) still merits
// one stronger reaction. Accumulate only drops from the same recent event.
function reactSplash(drop,body){
 if(!drop.reactive||drop.splashAge>1.35||!(drop.reactionVolume>0))return;
 const actor=body.actor,self=drop.sourceOwner===actor.id;
 if(self&&(drop.sipSource||actor.use==='drink'||Math.abs(actor.sipAngle||0)>.04))return;
 // Reject a stationary/embedded graze at the rim versus liquid actually
 // moving into the body. Very large pours can contact the skin immediately.
 const vx=drop.v.x-(actor.vx||0),vz=drop.v.z-(actor.vz||0);
 const speed=Math.hypot(vx,drop.v.y,vz);
 if(speed<.45&&drop.reactionVolume<.18)return;
 const last=actor.splashMemory;
 const m=!last||last.source!==drop.source||elapsed-last.at>.80?
  (actor.splashMemory={source:drop.source,at:elapsed,bodyVolume:0,total:0,head:false,startled:false,cried:false}):last;
 m.at=elapsed;m.total+=drop.reactionVolume;
 if(body.zone==='head'||body.zone==='torso'){m.bodyVolume+=drop.reactionVolume;if(body.zone==='head')m.head=true}
 const threshold=self?(m.head?.20:.28):(m.head?.14:.20);
 // Startled sounds are quiet for intermediate splashes and a serious cry
 // only follows sufficient freshly poured volume in the face/upper body.
 if(!m.cried&&m.bodyVolume>=threshold){
  m.cried=true;
  if(!actor.hard){
   const src=people().find(p=>p.id===drop.sourceOwner&&p!==actor);
   const dx=(src?.x??body.point.x)-actor.x,dz=(src?.z??body.point.z)-actor.z;
   actor.splashGesture={at:elapsed,turn:clamp(Math.atan2(Math.sin(Math.atan2(dx,dz)-actor.yaw),Math.cos(Math.atan2(dx,dz)-actor.yaw)),-1.1,1.1)};
   if(['eat','drink','read'].includes(actor.use))endUse(actor)
  }
  if(reactVoice(actor,'scream',Math.min(.66,.48+m.bodyVolume*.14)))
   queueWitness(actor,'spill',body.point.x,body.point.z)
 }else if(!m.startled&&!m.cried&&m.total>=.085){
  m.startled=true;reactVoice(actor,actor.waiter?'irritation':'gasp',.32)
 }
}
function wetContactSound(drop,p){
 if(drop.wetSound||!(drop.volume>=.035))return;
 drop.wetSound=true;
 const now=performance.now();if(now-wetSoundAt<440)return;
 wetSoundAt=now;cafeAudio?.effect('splash'+(1+wetTake++%2),p.x,p.z,Math.min(.24,.11+drop.volume*.31))
}
function coffeeEffectsTick(dt){
 for(let i=coffeeEffects.length-1;i>=0;i--){
  const d=coffeeEffects[i],p=d.mesh.position;d.life-=dt;
  if(d.life<=0){d.mesh.dispose();coffeeEffects.splice(i,1);continue}
  if(d.puddle){
   if(!d.support)continue;
   const t=d.support,alive=!t.root.isDisposed()&&t.root.isEnabled();
   const q=alive?(t.root.rotationQuaternion||Q.Identity()):null,normal=q&&V(0,1,0).applyRotationQuaternion(q);
   // The stain is anchored in support-local coordinates, so translations
   // and mild tilts follow the tabletop on both host and guest.
   if(alive){
    p.copyFrom(t.root.position.add(d.local.applyRotationQuaternion(q)).addInPlace(normal.scale(.003)));
    d.mesh.rotationQuaternion=q.clone();
    if(!t.down&&normal.y>=.88)continue
   }
   // A tipped or removed support releases another falling droplet, rather
   // than leaving its stain suspended at the old table height.
   const at=p.clone(),velocity=alive&&t.rb?t.rb.getLinearVelocity().scale(.5):V();
   d.mesh.dispose();d.mesh=sph('falling coffee',at.x,at.y,at.z,d.size,d.size*1.65,d.size,coffeeMaterial,null,null,false);
   d.puddle=false;d.reactive=false;d.reactionVolume=0;d.skip=t;d.support=null;d.local=null;d.v=velocity;d.v.y=Math.min(d.v.y,-.2);
   const ground=at.z>=.25&&at.z<=7.45&&Math.abs(at.x)<=5?.13:Math.abs(at.x)<=9&&Math.abs(at.z+2.7)<=3.3?.07:-.01;
   d.mesh.position.y=Math.max(at.y,ground+.004);
   continue
  }
  d.splashAge=(d.splashAge||0)+dt;d.v.y-=9.81*dt;
  // Stretch the thin falling bead along its actual ballistic direction.
  // Size/volume used by contact and spill reactions stay unchanged.
  const speed=d.v.length();if(speed>.04){
   const dir=d.v.scale(1/speed),axis=B.Vector3.Cross(V(0,1,0),dir),dot=clamp(dir.y,-1,1);
   d.mesh.rotationQuaternion=axis.lengthSquared()>.00001?Q.RotationAxis(axis.normalize(),Math.acos(dot)):Q.RotationYawPitchRoll(0,dot<0?Math.PI:0,0);
   d.mesh.scaling.set(d.size*.78,Math.min(.073,d.size*(1.6+speed*.76)),d.size*.78)
  }
  const next=p.add(d.v.scale(dt)),hit=coffeeContact(p,next,d.skip);
  if(ownerSim&&authority()&&!d.personHit){
   const body=coffeePersonContact(p,next,d.size);
   if(body&&(!hit||body.u<hit.u)){
    d.personHit=true;wetContactSound(d,body.point);
    reactSplash(d,body);
    // The drop runs off the contact point rather than floating or counting
    // as another hit repeatedly. Quantity remains governed by the cup.
    const away=V(body.point.x-body.actor.x,0,body.point.z-body.actor.z);
    if(away.lengthSquared()>.001)away.normalize().scaleInPlace(.34);
    d.v.x+=away.x;d.v.z+=away.z;p.copyFrom(body.point.add(away.scale(.03)));continue
   }
  }
  if(hit){
   wetContactSound(d,hit.point);
   let diameter=d.size*5,local=null;
   if(hit.support){
    const t=hit.support,q=t.root.rotationQuaternion||Q.Identity();
    local=hit.point.subtract(t.root.position).applyRotationQuaternion(q.conjugate());
    // Keep the whole stain on the top surface, even on a rim.
    const margin=t.table?.56-Math.hypot(local.x,local.z):(.235*(1-Math.hypot(local.x/.245,local.z/.235)));
    diameter=Math.min(diameter,Math.max(.006,margin*1.8))
   }
   const pos=hit.point.add(hit.normal.scale(.003));
   d.mesh.dispose();d.mesh=cyl('coffee puddle',pos.x,pos.y,pos.z,diameter,.004,diameter*.8,coffeeStainMaterial,null,null,false);
   d.puddle=true;d.life=120;d.support=hit.support;d.local=local;
   if(hit.support)d.mesh.rotationQuaternion=(hit.support.root.rotationQuaternion||Q.Identity()).clone()
  }else{
   p.copyFrom(next);
   if(p.y<(inAnnex(p.x,p.z)?ANNEX.lower-.2:-.12))d.life=0
  }
 }
}
function steadyCupCarry(a){
 if(!a||a.hard||a.pulledBy||a.grip||a.use)return false;
 const speed=Math.max(Math.hypot(a.wishX||0,a.wishZ||0),Math.hypot(a.vx||0,a.vz||0));
 return speed<=1.65
}
function coffeeStep(f,dt){
 const l=f.liquid;if(!l||f.used||l.fill<=0)return;
 // A sip is consumption, not a spill; only the authoritative mouth-contact
 // phase can remove liquid this way. The same cup can still spill normally.
 if(f.sipContact&&f.owner){
  if(f.drinking){const taken=Math.min(l.fill,Math.max(0,f.sipRemaining||0),dt*.44/(f.sipTempo||1));l.fill-=taken;l.drunk+=taken;f.sipRemaining-=taken}
  l.v.copyFrom(f.holdVelocity||V());l.slosh.scaleInPlace(Math.exp(-dt*9));l.n.copyFrom(coffeeNormal(f));return
 }
 const velocity=f.rb?f.rb.getLinearVelocity():f.holdVelocity||V();
 // Bounded, damped acceleration wave gives a little lean from being carried,
 // but the surface returns to true horizontal as the cup settles.
 const accel=velocity.subtract(l.v).scale(1/Math.max(dt,.001));l.v.copyFrom(velocity);
 const owner=f.owner?people().find(a=>a.id===f.owner):null,ordinary=steadyCupCarry(owner);
 // A steady wrist dampens short hand/torso solver jolts, not the actual
 // gravity plane. Running, collisions, dropping and intentional pours retain
 // full acceleration; no artificial spill immunity.
 const k=1-Math.exp(-dt*7),limit=owner?.use==='drink'&&!owner.hard&&!owner.pulledBy&&Math.hypot(owner.wishX||0,owner.wishZ||0)<.15?.28:ordinary?1.35:4;
 l.slosh.x+=(Math.max(-limit,Math.min(limit,accel.x))-l.slosh.x)*k;l.slosh.z+=(Math.max(-limit,Math.min(limit,accel.z))-l.slosh.z)*k;
 const n=coffeeNormal(f);l.n.copyFrom(n);
 if(l.fill<=0||n.y>.9998)return;
 // Stable cups reuse the capacity; keep an extremely small angular
 // tolerance so the actual overflow rule remains unchanged.
 if(!l.capacityNormal||B.Vector3.DistanceSquared(n,l.capacityNormal)>1e-10){
  l.capacityNormal=n.clone();l.capacity=coffeeVolume(n,coffeeRim(n).h)
 }
 const capacity=l.capacity;
 if(l.fill>capacity+.001){
  const excess=l.fill-capacity,loss=Math.min(excess,dt*(.14+3*excess));
  l.fill=Math.max(0,l.fill-loss);if(l.fill<.001)l.fill=0;coffeeDrip(f,loss)
 }
}
function coffeeUpdate(f,dt,force=false){
 const l=f.liquid;if(!l)return;
 const visible=!f.used&&l.fill>.001;
 if(l.mesh.isEnabled()!==visible)l.mesh.setEnabled(visible);
 if(!visible)return;
 const n=coffeeNormal(f);
 if(!force&&Math.abs(l.prevFill-l.fill)<.0003&&B.Vector3.DistanceSquared(l.prevNormal,n)<.00004)return;
 l.prevFill=l.fill;l.prevNormal.copyFrom(n);
 // Intersect the liquid plane with the convex, tapered vessel; no ellipse
 // extending beyond the rim and no dark solid disc rotating with the cup.
 const rim=coffeeRim(n).h,h=Math.min(coffeePlane(n,l.fill),rim),points=coffeePolygon(n,h);
 if(points.length<4){l.mesh.setEnabled(false);return}
 const count=l.pos.length/3;
 for(let i=0;i<count;i++){
  const v=i<points.length?points[i]:points[1];const j=i*3;
  l.pos[j]=v.x;l.pos[j+1]=v.y;l.pos[j+2]=v.z;l.norm[j]=n.x;l.norm[j+1]=n.y;l.norm[j+2]=n.z
 }
 l.mesh.updateVerticesData(B.VertexBuffer.PositionKind,l.pos,true);l.mesh.updateVerticesData(B.VertexBuffer.NormalKind,l.norm)
}

function prop(kind,x,z,y,id){
 const root=new B.TransformNode(id,scene);root.position.set(x,y,z);const item={id,kind,root,x,z,y,owner:null,vy:0,vx:0,vz:0,active:false,used:false,stamp:0};
 if(kind==='coffee'){
  item.saucer=profile('saucer resting on table',[[.001,.055,.055],[.012,.122,.122],[.031,.131,.131],[.045,.117,.117]].map(r=>r.map(v=>v*CUP_SCALE)),16,'white',root);item.saucer.scaling.y=.25;item.saucer.position.y=-.008;
  // Glazed porcelain, tapered cup, dark coffee below a narrow lip.
  cupShell(root);const lip=[];
  for(let i=0;i<=16;i++){let t=i*Math.PI*2/16;lip.push(cupPoint(.081*Math.cos(t),.18,.081*Math.sin(t)))}
  tube('cup rim',lip,.005*CUP_SCALE,'white',root);const h=[];
  for(let i=0;i<=9;i++){let t=-Math.PI/2+i*Math.PI/9;h.push(cupPoint(.069+.055*Math.cos(t),.104+.052*Math.sin(t),0))}
  tube('porcelain handle',h,.011*CUP_SCALE,'white',root);
 }else if(kind==='croissant'){
  item.bites=0;item.biteForms=[];
  for(let bite=0;bite<3;bite++){
   const form=new B.TransformNode('croissant bite form '+bite,scene);form.parent=root;
   const pos=[],idx=[],uv=[],cols=[],steps=24-bite*8,n=12,begin=-1.48+bite*.98,end=1.48;
   for(let j=0;j<=steps;j++){
    const a=begin+(end-begin)*j/steps,center=V(Math.sin(a)*.125,.046+.010*Math.cos(a),.036+Math.cos(a)*.058),
     tangent=V(.125*Math.cos(a),0,-.058*Math.sin(a)).normalize(),across=V(-tangent.z,0,tangent.x),
     taper=Math.pow(Math.max(.045,Math.cos(a)),.66),ridge=1+.065*Math.sin((a+1.48)*14),
     rx=(.021+.042*taper)*ridge,ry=(.019+.040*taper)*ridge;
    for(let k=0;k<n;k++){
     const t=k*2*Math.PI/n,dy=Math.sin(t),off=Math.cos(t);
     pos.push(center.x+across.x*rx*off,center.y+ry*dy,center.z+across.z*rx*off);uv.push(j/steps,k/n);
     // Toasted ridges, warm highlights and a slightly paler, floury underside.
     const seam=.5+.5*Math.sin((a+1.48)*14+.8),shade=.92+.11*dy-.11*seam+.035*Math.sin(k*5+j*2.1);
     cols.push(clamp(.84*shade,0,1),clamp(.49*shade+.042*dy,0,1),clamp(.20*shade+.025*dy,0,1),1)
    }
   }
   for(let j=0;j<steps;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c)}
   for(const j of [0,steps]){
    const a=begin+(end-begin)*j/steps,center=pos.length/3;pos.push(Math.sin(a)*.125,.046+.010*Math.cos(a),.036+Math.cos(a)*.058);uv.push(.5,.5);
    const crumb=bite&&j===0;cols.push(crumb?.88:.59,crumb?.71:.34,crumb?.40:.13,1);
    for(let k=0;k<n;k++){const v=j*n+k,w=j*n+(k+1)%n;idx.push(...(j?[center,v,w]:[center,w,v]))}
   }
   const m=visualSurface('laminated crescent pastry',pos,idx,uv,'pastry',form,false);m.setVerticesData(B.VertexBuffer.ColorKind,cols);
   item.biteForms.push(form)
  }
 }else if(kind==='paper'){
  box('folded newspaper',0,.018,0,.30,.032,.43,'paper',root);box('fold',0,.038,0,.004,.003,.42,'cream',root);
  for(let col=0;col<3;col++)for(let i=0;i<9;i++)box('newsprint',-.098+col*.098,.037,-.15+i*.038,.075*(i%4===3?.72:1),.002,.007,i===0?'metal':'shadow',root);
 }else if(kind==='spoon'){
  box('spoon handle',0,.012,0,.022,.012,.215,'brass',root);sph('spoon bowl',0,.021,.124,.069,.023,.107,'brass',root)
 }else if(kind==='broom'){
  rod('broom ash handle',V(0,.075,0),V(0,1.22,0),.017,'oak',root,false);
  box('broom wooden head',0,.055,0,.30,.055,.080,'oak',root,null,false);
  for(let i=0;i<5;i++)box('broom straw bristles',-.12+i*.06,.016,0,.054,.048,.075,'rattan',root,null,false);
 }else if(kind==='saucepan'){
  profile('saucepan steel body',[[.008,.115,.115],[.025,.145,.145],[.135,.15,.15],[.146,.147,.147],[.146,.132,.132],[.030,.125,.125]],14,'steel',root);
  cyl('saucepan inner base',0,.031,0,.25,.012,.25,'stairIron',root);
  rod('saucepan handle',V(.13,.11,0),V(.35,.13,0),.024,'metal',root,false)
 }else if(kind==='plate'){
  profile('porcelain dinner plate',[[.009,.06,.06],[.02,.115,.115],[.041,.15,.15],[.047,.157,.157],[.043,.142,.142],[.022,.095,.095]],16,'white',root);
 }else if(kind==='bottle'){
  profile('green glass bottle',[[.005,.050,.050],[.028,.058,.058],[.21,.058,.058],[.268,.026,.026],[.33,.024,.024]],12,'green',root);
  cyl('bottle paper label',0,.14,0,.119,.09,.119,'paper',root);cyl('bottle stopper',0,.343,0,.043,.035,.043,'oak',root)
 }else if(kind==='cloth'){
  box('folded kitchen towel',0,.024,0,.23,.044,.19,'cream',root);
  for(let i=0;i<2;i++)box('woven towel stripe',0,.047,-.061+i*.023,.22,.003,.008,'red',root)
 }else if(kind==='tray'){
  profile('metal serving tray',[[.01,.27,.27],[.025,.307,.307],[.055,.308,.308],[.062,.286,.286]],16,'metal',root);cyl('tray centre',0,.06,0,.557,.006,.557,'brass',root);
 }else{
  profile('terracotta planter',[[.004,.087,.087],[.04,.10,.10],[.21,.137,.137],[.24,.143,.143]],12,'brick',root);
  cyl('soil',0,.235,0,.252,.014,.252,'shadow',root);
  for(let j=0;j<7;j++){let a=j*2.4;const p=sph('foliage',Math.sin(a)*.085,.275+(j%3)*.05,Math.cos(a)*.085,.13,.14,.13,j%3?'leaf':'leafdark',root);p.rotation.y=a}
 }
 props.push(item);return item
}
function table(x,z,i){
 const root=new B.TransformNode('table',scene);root.position.set(x,0,z);tables.push({x,z,root});
 cyl('marble table top',0,.85,0,1.16,.09,1.16,'marble',root);
 cyl('polished brass lip',0,.817,0,1.19,.047,1.19,'brass',root);
 profile('cast iron pedestal',[[.095,.205,.205],[.125,.135,.135],[.19,.075,.075],[.38,.042,.042],[.69,.05,.05],[.765,.12,.12]],12,'metal',root);
 for(let k=0;k<3;k++){const a=k*Math.PI*2/3;rod('iron tripod footing',V(0,.17,0),V(.245*Math.cos(a),.13,.245*Math.sin(a)),.034,'metal',root)}
 chair(x-.92,z,Math.PI/2);chair(x+.92,z,-Math.PI/2);
 // Only the seated NPC's own table has a meal at the beginning. Reuse
 // the other original objects as physical, empty service stock at the bar.
 const stocked=i!==0,coffee=prop('coffee',stocked?2.46+(i-1)*.29:x-.25,stocked?5.70:z+.12,stocked?1.43:.90,'coffee'+i),
 pastry=prop('croissant',stocked?1.29+(i-1)*.28:x+.20,stocked?5.73:z+.09,stocked?1.43:.90,'bread'+i);
 if(stocked){coffee.serviceStock=pastry.serviceStock=true;coffee.saucer.dispose();coffee.saucer=null}
 prop('spoon',x,z-.29,.90,'spoon'+i);if(i%2===0)prop('paper',x+.1,z-.1,.91,'paper'+i)
}
[[-2.9,2.0],[2.9,2.2],[-2.9,5.1],[-2.9,-2.75],[2.9,-2.75]].forEach((a,i)=>table(...a,i));prop('tray',2.5,6.05,1.43,'tray');prop('plant',-4.3,6.8,.14,'plant');prop('plant',4.48,-2,.14,'plant2');
const roomBroom=prop('broom',-1.32,6.75,.18,'broom0');
prop('saucepan',-3.50,11.39,1.17,'kitchenPan');prop('plate',-4.42,10.90,1.095,'kitchenPlate');
prop('bottle',-4.38,10.03,1.092,'kitchenBottle');prop('cloth',-4.37,8.80,1.097,'kitchenCloth');
for(let x of [-4.1,4.1]){
 box('planter',x,.28,-4.25,.72,.48,.44,'darkwood');box('planter rim',x,.51,-4.25,.76,.07,.48,'oak');
 for(let i=0;i<13;i++){let xx=x-.29+(i%5)*.145,zz=-4.38+Math.floor(i/5)*.13;const p=sph('planter foliage',xx,.55+rnd()*.19,zz,.24,.17,.23,i%3?'leaf':'leafdark');p.rotation.y=i; if(i%3===1)sph('flower cluster',xx,.70+rnd()*.07,zz,.13,.12,.14,'pink')}
}
// One static draw per material; no shadow map or dynamic lighting effects.
// Scenery facing the terrace, baked into the existing static batches.
box('other pavement',0,.01,-12,44,.14,3,'paving')
for(let i=-3;i<=3;i++){
 const x=i*6,h=9.8+(i%3)*.43;
 box('apartments',x,h/2,-15,6,h,3,'stone');
 box('shop base',x,1.43,-13.43,5.65,2.75,.19,i%2?'green':'darkwood');
 for(let j=-1;j<=1;j++){
  const xx=x+j*1.78;
  box('shop window frame',xx,1.42,-13.30,1.55,2.22,.12,'oak');box('shop window glass',xx,1.42,-13.21,1.36,1.99,.06,'window');box('shop window bar',xx,1.42,-13.16,.045,2.02,.035,'cream');
  box('shop low panels',xx,.42,-13.14,1.39,.57,.07,'darkwood');
  for(let yy of [4.2,6.5,8.65])if(yy<h-.45)frenchWindow(xx,yy,-13.47,.78,1.42,false,true,1);
 }
 box('shop cornice',x,2.91,-13.31,5.72,.14,.36,'trim');box('shop fabric',x,2.75,-12.98,5.78,.08,1.05,i%2?'red':'green',null,V(.25,0,0));
 mansard(x,-15,6,h,3,false);
 if(i%2)parisTree(x,-11.17,.82)
}
// A quiet, recognisable city street beyond the existing collision boundary.
// Cars remain scenery, not new interactive objects or simulated NPCs.
function parkedCar(x,z,paint){
 const root=new B.TransformNode('parked car',scene);root.position.set(x,.05,z);
 profile('compact hatchback body',[[.23,.72,1.85],[.35,.83,1.99],[.66,.83,1.91],[.85,.77,1.71]],12,paint,root);
 profile('car cabin',[[.82,.72,1.39,-.15],[1.13,.68,.99,-.21],[1.29,.61,.86,-.23]],8,'glassblue',root);
 box('painted roof',0,1.31,-.23,1.24,.12,1.80,paint,root);
 box('front bumper',0,.36,1.92,1.53,.17,.18,'metal',root);box('rear bumper',0,.36,-1.92,1.53,.17,.18,'metal',root);
 for(let side of [-1,1]){
  box('headlamp',side*.49,.63,1.88,.32,.15,.06,'white',root);box('taillamp',side*.49,.64,-1.91,.29,.16,.06,'carred',root);
  box('car side mirror',side*.81,.99,.57,.19,.09,.14,paint,root);
  for(const z of [-1.25,1.25]){cyl('rubber wheel',side*.77,.31,z,.61,.17,.61,'metal',root,V(0,0,Math.PI/2));cyl('wheel hub',side*.87,.31,z,.32,.036,.32,'trim',root,V(0,0,Math.PI/2))}
  box('window pillar',side*.665,1.045,-.12,.055,.49,.055,paint,root);
 }
 root.rotation.y=Math.PI/2;for(const mesh of root.getChildMeshes()){mesh.setParent(null);staticMeshes.push(mesh)}root.dispose()
}
parkedCar(-8.3,-8.5,'carred');parkedCar(8.7,-8.4,'cargray');
// A distant iron silhouette along the street axis is a landmark, not part
// of the accessible physics map. Low-polygon open lattice, daylight only.
function tower(x,z){
 const tiers=[[0,4.7],[5.5,3.55],[9.2,2.52],[13.3,1.60],[18.0,.91],[23,.47],[26.3,.33]];
 const point=(tier,sx,sz)=>V(x+sx*tier[1],tier[0],z+sz*tier[1]);
 for(let i=0;i<tiers.length-1;i++){
  const lo=tiers[i],hi=tiers[i+1],r=i<2?.165:.095;
  for(let sx of [-1,1])for(let sz of [-1,1])rod('iron tower leg',point(lo,sx,sz),point(hi,sx,sz),r,'darkwood');
  for(const dir of [0,1])for(const side of [-1,1]){
   const p=(t,k)=>dir?point(t,side,k):point(t,k,side);
   rod('tower crossbar',p(lo,-1),p(lo,1),r*.8,'darkwood');
   if(i>0){rod('tower diagonal',p(lo,-1),p(hi,1),r*.6,'darkwood');rod('tower diagonal',p(lo,1),p(hi,-1),r*.6,'darkwood')}
   else {
    const arch=[];for(let k=0;k<=12;k++){let t=k*Math.PI/12,yy=.6+4.37*Math.sin(t),spread=4.18*Math.cos(t),edge=4.25-yy*.13;arch.push(dir?V(x+side*edge,yy,z+spread):V(x+spread,yy,z+side*edge))}for(let k=1;k<arch.length;k++)rod('tower curved iron arch',arch[k-1],arch[k],r*.85,'darkwood')
   }
  }
 }
 for(const [y,w,h] of [[5.5,8,.34],[9.2,5.5,.30],[23,1.45,.42]]){box('tower iron deck',x,y,z,w,h,w,'darkwood');box('tower observation rim',x,y+h/2,z,w+.25,.07,w+.25,'metal')}
 cyl('tower spire',x,27.45,z,.115,2.4,.115,'metal');sph('spire finial',x,28.65,z,.17,.18,.17,'metal');
}
box('street extension',41,-.11,-8,39,.18,12,'road');box('distant pavement north',40,.01,-1.92,37,.12,2.1,'paving');box('distant pavement south',40,.01,-14.1,37,.12,2.0,'paving');
for(let side of [-1,1])for(let i=0;i<4;i++){
 const xx=24+i*6,zz=-7.8+side*7.6,h=8.1+(i%3)*1.1;
 box('distant limestone block',xx,h/2,zz,6,h,4.2,i%2?'stone':'trim');box('distant slate roof',xx,h+.45,zz,6.12,.72,4.32,'roof');
 for(let y=2;y<h-.5;y+=2.12)for(let dx of [-1.8,0,1.8]){
  const inward=-side;box('distant window reveal',xx+dx,y,zz+inward*2.12,.79,1.41,.09,'trim');box('distant window',xx+dx,y,zz+inward*2.19,.64,1.28,.055,'window');box('distant casement',xx+dx,y,zz+inward*2.225,.04,1.26,.04,'cream')
 }
}
for(let j=0;j<7;j++){
 const xx=56+(j%2)*1.1,zz=-15.1+j*2.5,h=3.0+(j%3)*.8;
 box('distant city behind tower',xx,h/2,zz,3.4,h,2.6,'trim');box('distant roof behind tower',xx,h+.3,zz,3.55,.55,2.7,'roof');
 for(let y=1.2;y<h-.5;y+=1.5)for(const dz of [-.65,.65])box('far city window',xx-1.75,y,zz+dz,.055,.74,.40,'window');
}
tower(48,-7.7);
// Architectural walls, their framing and the café canopy may fade; movable furniture remains opaque.
const frontNames=new Set(['front pilaster','front lintel','facade base','window stile','column','trim','parapet','pane rail','café window glazing','front window frame lower','front window frame upper','facade stringcourse','sign','blade sign mounting','blade sign iron bracket','vertical cafe sign']);
const upperFrontNames=new Set(['window reveal','window stone surround','glass inset','window mullion','window transom','sill','window lintel','balcony slab','balcony iron upright','balcony iron diagonal','balcony iron rail','window flower box','geranium leaves','geranium flower']);
const sideNames=new Set(['left wall','left wood','right wall','right wood','upper side wall','side window stone','side window glass','side window sash','side sill','frame','print','print inset','print lettering']);
const screens=new Map()
function partition(m){
 const n=m.name,p=m.position
 if(m.cameraScreen)return m.cameraScreen
 if(['awning','awning valance','awning piping'].includes(n))return 'canopy'
 if((frontNames.has(n)&&Math.abs(p.z)<.8&&Math.abs(p.x)<=5.2)||n==='upper facade wall'||(upperFrontNames.has(n)&&p.y>3.3&&Math.abs(p.z)<.8&&Math.abs(p.x)<5.2))return 'front'
 if(n==='rear wall'||n==='wainscot'||(['mirror','glass'].includes(n)&&p.z>7))return 'rear'
 if(sideNames.has(n)&&Math.abs(p.x)>4.4&&Math.abs(p.x)<5.35&&p.z>-.2&&p.z<7.6)return p.x<0?'left':'right'
 // Nearby building masses represent continuous exterior masonry walls.
 if(n==='building'&&p.z<=12)return Math.abs(p.x)<6?'back block':p.x<0?'west block':'east block'
 return null
}
for(let i=staticMeshes.length-1;i>=0;i--){
 const m=staticMeshes[i],name=partition(m)
 if(!name)continue
 if(!screens.has(name))screens.set(name,{parts:[],bounds:[],occlusionBounds:[],oriented:[],meshes:[],alpha:1})
 const group=screens.get(name)
 m.computeWorldMatrix(true)
 const box=m.getBoundingInfo().boundingBox
 const bounds=[box.minimumWorld.clone(),box.maximumWorld.clone()];
 group.bounds.push(bounds);
 // Decorative frames, flower boxes and sign brackets fade along with
 // their wall but cannot, by themselves, make the entire wall vanish.
 if(name==='front'?['front pilaster','front lintel','facade base','window stile','column','parapet','café window glazing','upper facade wall'].includes(m.name):
    name==='left'||name==='right'?['left wall','right wall','left wood','right wood','upper side wall'].includes(m.name):
    name==='rear'?['rear wall','wainscot'].includes(m.name):
    name==='canopy'||m.name==='building'||m.architecture)group.occlusionBounds.push(bounds)
 // A sloped awning's world AABB contains empty air. Store its three true
 // oriented box bounds so only real camera intersections trigger fading.
 if(name==='canopy')group.oriented.push({inverse:m.getWorldMatrix().clone().invert(),box:[box.minimum.clone(),box.maximum.clone()]})
 group.parts.push(m);staticMeshes.splice(i,1)
}
for(const g of screens.values()){
 // Reject distant groups with one broad test before inspecting their pieces.
 const min=V(Infinity,Infinity,Infinity),max=V(-Infinity,-Infinity,-Infinity);
 for(const [lo,hi] of g.bounds){min.minimizeInPlace(lo);max.maximizeInPlace(hi)}
 g.broad=[min,max];
 const drawGroups=new Map();
 for(const o of g.parts){
  // Upper masonry and street-level mullions fade together but are not
  // fused into the same huge draw bounding box in mobile orbit views.
  const key=o.material.uniqueId+':'+(mobileLight&&g===screens.get('front')&&o.position.y>3.3?'upper':'lower');
  if(!drawGroups.has(key))drawGroups.set(key,[]);drawGroups.get(key).push(o)
 }
 for(const batch of drawGroups.values()){
  const m=batch.length===1?batch[0]:B.Mesh.MergeMeshes(batch,true,true)
  m.freezeWorldMatrix();g.meshes.push(m)
 }
 g.parts=null
}
function overlaps(eye,aim,box,marginScale=0,end=1){
 let lo=0,hi=end
 for(const axis of ['x','y','z']){
  const d=aim[axis]-eye[axis],margin=(axis==='y'?.08:.14)*marginScale
  const a=box[0][axis]-margin-eye[axis],b=box[1][axis]+margin-eye[axis]
  if(Math.abs(d)<.00001){if(a>0||b<0)return false;continue}
  lo=Math.max(lo,Math.min(a/d,b/d));hi=Math.min(hi,Math.max(a/d,b/d))
  if(hi<lo)return false
 }
 return true
}
function fadeScreens(aim,dt){
 // Use actual finite sight segments, ending slightly inside the silhouette.
 // A padded box used to intersect even when it was just beyond the avatar.
 const targets=aim?[aim,aim.add(V(0,.66,0)),aim.add(V(0,-.54,0))]:[];
 const eye=camera.position;
 const end=aim?Math.max(0,1-.13/Math.max(.13,B.Vector3.Distance(eye,aim))):0
 for(const g of screens.values()){
  const blocked=aim&&targets.some(target=>overlaps(eye,target,g.broad,0,end))&&(g.oriented.length?g.oriented.some(({inverse,box})=>{
   const localEye=B.Vector3.TransformCoordinates(eye,inverse);
   return targets.some(target=>overlaps(localEye,B.Vector3.TransformCoordinates(target,inverse),box,0,end))
  }):g.occlusionBounds.some(box=>targets.some(target=>overlaps(eye,target,box,0,end))))
  const goal=blocked?.025:1
  if(g.alpha===goal)continue
  g.alpha=aim?goal+(g.alpha-goal)*Math.exp(-dt*(blocked?23:13)):1
  if(Math.abs(g.alpha-goal)<.008)g.alpha=goal
  for(const m of g.meshes)m.visibility=g.alpha
 }
}
const groups=new Map();for(let a of staticMeshes){
 // Preserve very wide ground objects as local batches, and cull far city
 // structures as independent material batches when the camera faces away.
 const px=a.position.x,pz=a.position.z;
 const region=(a.name.includes('spiral stair')||a.name.includes('stair opening')||a.name.includes('central cast'))?'stair':pz>7.4&&a.position.y<-.3?'cellar':pz>7.5&&pz<12.5?'annex':px>21?'distant':pz<-9?'opposite':px<-8?'west':px>8?'east':'café';
 const key=region+':'+a.material.name;
 if(!groups.has(key))groups.set(key,[]);groups.get(key).push(a)
}
for(const [key,arr] of groups){
 const m=arr[0].material,merged=arr.length===1?arr[0]:B.Mesh.MergeMeshes(arr,true,true,undefined,false,false);
 if(merged){merged.name='static '+key;merged.material=m;merged.isPickable=false;merged.freezeWorldMatrix()}
}
// Tailored civilian silhouettes and a traditional bistro waiter. The physics
// skeleton, limb pivots and all collision dimensions are intentionally kept.
const cloth=['#384957','#25374d','#34465a','#5b554a','#ac9c80','#75473c','#3c4140','#655b4b','#b3ab94'];
const skin=['#bc9876','#d1ad87','#986d4f','#e1bc98'];
for(let i=0;i<cloth.length;i++)mat('coat'+i,cloth[i]);
for(let i=0;i<skin.length;i++)mat('skin'+i,skin[i]);
mat('vertex','#ffffff');mats.vertex.unfreeze();mats.vertex.backFaceCulling=false;mats.vertex.emissiveColor=new B.Color3(.022,.018,.013);mats.vertex.freeze()
mat('pants','#676965');mat('pantsdark','#34383a');mat('hair','#312722');mat('hairlight','#44352c');mat('shoe','#302e2a');mat('sole','#b5ac96');mat('shirt','#e6e0d1');mat('vest','#282b2a');mat('lip','#855642');mat('eye','#d4c6b3');mat('iris','#302923');mat('tote','#cdb783');mat('apron','#e4ddca');mat('crease','#514d44');
const shade=new B.StandardMaterial('soft shade',scene);shade.disableLighting=true;shade.emissiveColor=color('#342115');shade.alpha=.29
const soft=texture('soft contact shadow',c=>{
 c.clearRect(0,0,256,256);
 for(let y=0;y<256;y+=4)for(let x=0;x<256;x+=4){
  const r=Math.hypot((x+2-128)/128,(y+2-128)/128),a=Math.max(0,1-r);
  if(a>0){c.fillStyle='rgba(255,255,255,'+(a*a*.91)+')';c.fillRect(x,y,4,4)}
 }
});
soft.hasAlpha=true;shade.diffuseTexture=soft;shade.useAlphaFromDiffuseTexture=true;shade.backFaceCulling=false;
function shadow(x,z,w,d,parent){
 const y=z<.2?.076:.137,o=B.MeshBuilder.CreateGround('shade',{width:w,height:d},scene);
 o.position.set(x,parent?.005:y,z);o.material=shade;o.parent=parent||null;o.isPickable=false;return o
}
// A single low-cost baked shade layer per floor, plus existing per-person
// contact shadows. Shadows are purely visual and never collision bodies.
function bakedFloorShadow(name,x,z,w,d,y,interior){
 const map=texture(name,c=>{
  c.clearRect(0,0,256,256);
  for(let py=0;py<256;py+=4)for(let px=0;px<256;px+=4){
   const X=x+((px+2)/256-.5)*w,Z=z+(.5-(py+2)/256)*d;
   let a=0;
   if(interior){
    const edge=Math.max(0,1-Math.min(5-Math.abs(X),7.48-Z)/.85);
    const bar=Math.exp(-((X-2.7)*(X-2.7)/2.9+(Z-5.84)*(Z-5.84)/.58));
    a=.055+edge*.15+bar*.18
   }else{
    const awning=Math.max(0,1-Math.abs(Z+.66)/2.00)*Math.max(0,1-Math.max(0,Math.abs(X)-4.7)/.55);
    const tree=Math.exp(-((X+4.9)*(X+4.9)/2.0+(Z+2.3)*(Z+2.3)/1.3));
    a=awning*.44+tree*.24
   }
   if(a>.004){c.fillStyle='rgba(255,255,255,'+Math.min(.45,a)+')';c.fillRect(px,py,4,4)}
  }
 });map.hasAlpha=true;
 const m=new B.StandardMaterial(name,scene);m.disableLighting=true;m.emissiveColor=color('#3f2a1d');m.diffuseTexture=map;m.useAlphaFromDiffuseTexture=true;m.zOffset=-1;m.freeze();
 const plane=B.MeshBuilder.CreateGround(name,{width:w,height:d},scene);plane.position.set(x,y,z);plane.material=m;plane.isPickable=false;plane.freezeWorldMatrix();
}
bakedFloorShadow('awning and tree shade',0,-2.72,10.7,5.8,.074,false);
bakedFloorShadow('warm interior contact shade',0,3.87,9.99,7.2,.135,true);
for(const f of [...tables,...chairs])f.shade=shadow(f.x,f.z,f.root.name==='table'?1.37:.75,f.root.name==='table'?1.18:.70);
function newspaperPages(p){
 for(const old of p.root.getChildMeshes())old.dispose(false,false);
 if(!mats.newsPages){
  const map=texture('newspaper print',c=>{
   c.fillStyle='#e8dfc7';c.fillRect(0,0,256,256);c.fillStyle='#302b25';
   c.font='bold 18px Georgia';c.fillText('LE JOURNAL',10,25);c.font='bold 10px Georgia';c.fillText('DU QUARTIER',12,40);
   c.fillRect(8,46,240,1);c.font='bold 10px Georgia';c.fillText('Un après-midi ordinaire',9,60);c.fillText('La place et ses cafés',136,60);
   for(let j=0;j<4;j++)for(let k=0;k<28;k++){const x=9+j*62,y=70+k*6;c.fillRect(x,y,k%6===5?27:52,1.2)}
   c.fillStyle='#a29783';c.fillRect(135,70,111,65);c.fillStyle='#716959';c.fillRect(142,77,97,50);c.fillStyle='#49443b';c.fillRect(156,87,55,36);
   c.fillStyle='#baa98a';c.fillRect(127,0,1,256);c.strokeStyle='#b3a487';c.strokeRect(3,3,250,250)
  });mat('newsPages','#ffffff',map);mats.newsPages.unfreeze();mats.newsPages.backFaceCulling=true;mats.newsPages.twoSidedLighting=true;mats.newsPages.emissiveTexture=map;mats.newsPages.emissiveColor=new B.Color3(.27,.27,.27);mats.newsPages.freeze()
 }
 // A folded paper is thin, with visible pages and a curved crease. Open
 // broadsheet has two separate curved leaves joined at the centre fold.
 const folded=visualSurface('folded printed newspaper',[-.15,.008,-.205,0,.015,-.205,.15,.008,-.205,-.15,.008,.205,0,.015,.205,.15,.008,.205],[0,1,3,1,4,3,1,2,4,2,5,4],[0,1,.25,1,.5,1,0,0,.25,0,.5,0],'newsPages',p.root,false);
 const edges=box('thin paper leaves',0,.004,0,.297,.008,.405,'paper',p.root,null,false);
 const fold=box('newspaper fold',-.15,.009,0,.006,.008,.410,'cream',p.root,null,false);
 const reverse=visualSurface('back page',[-.15,-.001,-.205,.15,-.001,-.205,-.15,-.001,.205,.15,-.001,.205],[0,2,1,1,2,3],[1,1,.5,1,1,0,.5,0],'newsPages',p.root,false);
 p.folded=[folded,edges,fold,reverse];
 // Three nested signatures in one dynamic mesh. Each leaf has its own
 // winding and UVs on the reverse side so type never shows through backwards.
 const pos=[],uv=[],idx=[];
 for(let layer=0;layer<3;layer++)for(let side=0;side<2;side++){
  const base=pos.length/3;
  for(let row=0;row<=8;row++)for(let col=0;col<=12;col++){
   const u=col/12,v=row/8;
   pos.push(.58*(u-.5),layer*.002,.41*(v-.5));
   uv.push(side?1-u:u,1-v);
   if(row&&col){
    const k=base+row*13+col;
    if(side)idx.push(k-14,k-1,k-13,k-1,k,k-13);
    else idx.push(k-14,k-13,k-1,k-1,k-13,k)
   }
  }
 }
 const mesh=p.openPaper=visualSurface('open broadsheet newspaper',pos,idx,uv,'newsPages',p.root,false);
 p.sheet=new Float32Array(pos);p.normals=new Float32Array(pos.length);
 mesh.setVerticesData('position',p.sheet,true);mesh.setVerticesData('normal',p.normals,true);
 mesh.setEnabled(false);
 p.paperMotion={spread:0,flex:0,speed:0,descending:false};
}
function paperSound(p,gain){
 const v=p.root.position;
 cafeAudio?.effect('paper',v.x,v.z,gain)
}
function pagesTick(p,a,dt){
 const s=p.paperMotion,reading=a?.use==='read',moving=!!p.flight;
 if(reading!==!!s.reading){
  s.reading=reading;s.speed=reading?2.1:-1.6;if(!moving)paperSound(p,reading?.85:.52)
 }
 const show=reading||moving;
 paperOpen(p,show);
 if(!show){s.spread=s.flex=s.speed=0;return}
 if(moving)p.openPaper.scaling.x=1;
 const v=p.holdVelocity,wind=moving?1:Math.min(1,v?.length()*.28||0);
 const t=ownerSim?elapsed:performance.now()/1000;
 const spread=reading?1:clamp((p.flight-.06)*2,0,1);
 s.spread+=(spread-s.spread)*(1-Math.exp(-dt*(reading?8:12)));
 // Hand impulses excite the crease. Free edges lag the spine, particularly
 // when air catches the spread after a drop.
 s.speed+=dt*(wind*6*Math.sin(t*15)-62*s.flex-8*s.speed);
 s.flex=clamp(s.flex+s.speed*dt,-.3,.3);
 let k=0;
 for(let layer=0;layer<3;layer++)for(let face=0;face<2;face++){
  for(let row=0;row<=8;row++){
   const v=row/8,tip=Math.pow(v,1.7),flutter=Math.sin(10*t+v*3-layer*.8);
   const fan=(layer-1)*(.0024+tip*(.012+.041*wind+.009*flutter));
   for(let col=0;col<=12;col++){
    const u=(col-6)/6,b=Math.abs(u),edge=b*b;
    const bend=(1-s.spread)*1.53+.11+s.flex*.51;
    const rise=.023-.016*Math.sin(b*Math.PI)+.011*edge;
    const curl=tip*(.022*Math.sin(4*t+u*3)+s.flex*.27+wind*.03*flutter);
    p.sheet[k++]=u*(.29-.003*layer)*Math.cos(bend);
    p.sheet[k++]=rise+fan+curl-.29*b*Math.sin(bend)+.027*b;
    p.sheet[k++]=.41*(v-.5)-.006*layer*v-tip*.015*Math.abs(s.flex)
   }
  }
 }
 const m=p.openPaper;
 B.VertexData.ComputeNormals(p.sheet,m.getIndices(),p.normals);
 m.updateVerticesData('position',p.sheet,true);m.updateVerticesData('normal',p.normals)
}
// Keep the grip/stock identity and collision body while airborne. Drag acts
// at physics frequency. Leave sleeping papers alone once they touch down.
function driftPaper(p,dt){
 const body=p.rb;if(!body||!p.flight)return;
 const v=body.getLinearVelocity(),s=p.paperMotion;
 p.flight=Math.max(0,p.flight-dt);
 if(v.y<-.4)s.descending=true;
 if(s.descending&&v.y>-.17)p.flight=Math.max(0,Math.min(p.flight,.12));
 if(!p.flight){paperSound(p,.26);return}
 const sway=Math.sin(elapsed*7+p.i);
 v.y=Math.max(-.94-.16*sway,v.y);
 v.x+=(sway*1.13-v.x)*dt*4;
 v.z+=(.31*Math.cos(elapsed*7)-v.z)*dt*4;
 body.setLinearVelocity(v);
 const w=body.getAngularVelocity();
 w.x+=(1.42-w.x)*dt*7;w.z+=(sway*2.35-w.z)*dt*6;
 body.setAngularVelocity(w)
}
function croissantBites(f,count){
 if(!f.biteForms)return;
 f.bites=clamp(Math.floor(count),0,3);
 for(let i=0;i<f.biteForms.length;i++)f.biteForms[i].setEnabled(i===f.bites)
}
function paperOpen(p,open){
 if(!p.openPaper||p.opened===open)return;
 p.opened=open;p.openPaper.setEnabled(open);for(const m of p.folded)m.setEnabled(!open)
}
for(let p of props){
 if(p.saucer){const table=tables[Number(p.id.slice(-1))];if(table)p.saucer.setParent(table.root)}
 if(p.biteForms){for(const form of p.biteForms){for(const m of form.getChildMeshes())m.material=mats.vertex;form.scaling.setAll(.59)}croissantBites(p,0)}
 else combine(p.root);
 if(p.kind==='coffee')coffeeInit(p);else if(p.kind==='paper')newspaperPages(p)
}
for(let t of tables){const top=t.root.getChildMeshes().find(m=>m.material===mats.marble),keep=[top,...props.filter(f=>f.saucer?.parent===t.root).map(f=>f.saucer)].filter(Boolean);for(const m of keep)m.setParent(null);combine(t.root);for(const m of keep)m.setParent(t.root)}
for(let c of chairs){let woven=c.root.getChildMeshes().filter(o=>o.material===mats.weave);for(let a of woven)a.setParent(null);combine(c.root);for(let a of woven)a.setParent(c.root)}
function combine(node){
 const list=node.getChildMeshes(true);if(!list.length)return;
 for(let a of list){
  const col=a.material.diffuseColor,n=a.getTotalVertices(),colors=new Float32Array(n*4),norm=a.getVerticesData(B.VertexBuffer.NormalKind),pos=a.getVerticesData(B.VertexBuffer.PositionKind);
  // Restrained baked variation models fabric folds and creases without adding
  // another shader, texture sample or draw call to each moving bone.
  const fabric=/^(coat|pants|shirt|vest|apron|tote)/.test(a.material.name);
  for(let i=0;i<n;i++){
   const normal=norm?.[3*i+1]||0,y=pos?.[3*i+1]||0,x=pos?.[3*i]||0;
   const variation=fabric?.95+.07*normal+.022*Math.sin(x*23+y*19):.99+.035*normal;
   colors.set([Math.min(1,col.r*variation),Math.min(1,col.g*variation),Math.min(1,col.b*variation),1],i*4)
  }
  a.setVerticesData(B.VertexBuffer.ColorKind,colors);a.computeWorldMatrix(true)
 }
 if(list.length===1){list[0].material=mats.vertex;return}
 const combined=B.Mesh.MergeMeshes(list,true,true,undefined,false,false);
 if(combined){combined.material=mats.vertex;combined.isPickable=false;combined.setParent(node)}
}
function actor(id,style,x,z,waiter=false,appearance){
 const a={id,style,appearance,x,z,jx:0,jz:0,inX:0,inZ:0,lastShock:-1,noSit:0,stagger:0,yaw:0,vx:0,vz:0,walk:0,pose:'stand',hold:null,hard:false,hit:0,settled:false,use:null,usePose:0,useStart:0,wishX:0,wishZ:0,waiter,tx:x,tz:z,tYaw:0};
 const root=new B.TransformNode('person',scene);a.root=root;const body=new B.TransformNode('body',scene);body.parent=root;a.body=body;a.shade=shadow(x,z,.77,.62);root.onEnabledStateChangedObservable.add(enabled=>a.shade.setEnabled(enabled));root.onDisposeObservable.add(()=>a.shade.dispose());
 if(humanModels?.ready){
  a.head=new B.TransformNode('neck',scene);a.head.parent=body;a.head.position.y=1.53;
  a.fore=[];a.arms=[];a.legs=[];a.shins=[];
  for(const side of [-1,1]){
   const arm=new B.TransformNode('arm',scene);arm.parent=body;arm.position.set(side*.235,1.39,0);a.arms.push(arm);
   const fore=new B.TransformNode('elbow',scene);fore.parent=arm;fore.position.y=-.35;a.fore.push(fore);
   const leg=new B.TransformNode('leg',scene);leg.parent=body;leg.position.set(side*.104,.88,0);a.legs.push(leg);
   const shin=new B.TransformNode('shin',scene);shin.parent=leg;shin.position.y=-.37;a.shins.push(shin);
  }
  a.parts=[a.head,...a.arms,...a.fore,...a.legs,...a.shins];root.position.set(x,.12,z);humanModels.apply(a);return a
 }
 const coat=waiter?'vest':'coat'+(style%cloth.length),sk='skin'+(style%skin.length),trousers=waiter?'pantsdark':'pants';
 const lean=style%3===0?.95:1;
 // Tailored torso: hips, waist, rib cage, shoulder slope. Subtle side seams.
 profile('hips',[[.79,.133,.104],[.87,.166,.112],[.99,.156,.109]],12,trousers,body)
 profile('tailored jacket',[[.81,.176*lean,.122],[.88,.190*lean,.127],[1.02,.163*lean,.125],[1.21,.193*lean,.139],[1.37,.213*lean,.127],[1.445,.178*lean,.101],[1.486,.103,.078]],14,coat,body)
 profile('neck',[[1.433,.061,.057],[1.49,.064,.058],[1.566,.061,.056]],10,sk,body,V(0,0,.005))
 // Inner shirt is shaped against the jacket surface, not a floating square.
 if(waiter){
  patch('waiter white shirt',[[-.088,1.43,.143],[.088,1.43,.143],[.062,1.29,.153],[0,1.19,.155],[-.062,1.29,.153]],'shirt',body)
  patch('left collar',[[-.066,1.47,.087],[-.01,1.413,.124],[-.074,1.38,.136],[-.101,1.44,.105]],'white',body);
  patch('right collar',[[.066,1.47,.087],[.01,1.413,.124],[.074,1.38,.136],[.101,1.44,.105]],'white',body);
  patch('bow tie left',[[-.067,1.415,.159],[-.058,1.371,.161],[0,1.391,.167]],'metal',body);patch('bow tie right',[[.067,1.415,.159],[.058,1.371,.161],[0,1.391,.167]],'metal',body);box('bow knot',0,1.392,.168,.026,.029,.012,'metal',body)
  // Front apron has a draped, flared silhouette and visible waist band.
  patch('linen apron',[[-.166,.91,.132],[.166,.91,.132],[.196,.41,.158],[.065,.37,.177],[-.084,.39,.165],[-.189,.42,.158]],'apron',body);
  patch('apron fold',[[-.113,.89,.139],[-.08,.45,.163],[-.056,.40,.169],[-.061,.89,.139]],'shirt',body);
  box('apron waistband',0,.918,.135,.345,.044,.022,'white',body);
 }else{
  patch('linen shirt front',[[-.061,1.435,.152],[.061,1.435,.152],[.094,1.25,.158],[.084,.88,.15],[-.084,.88,.15],[-.094,1.25,.158]],'shirt',body)
  patch('left jacket lapel',[[-.145,1.415,.114],[-.070,1.463,.143],[-.040,1.345,.172],[-.111,1.376,.153]],coat,body);
  patch('right jacket lapel',[[.145,1.415,.114],[.070,1.463,.143],[.040,1.345,.172],[.111,1.376,.153]],coat,body);
  for(const side of [-1,1]){
   rod('jacket opening seam',V(side*.084,1.27,.142),V(side*.078,.86,.129),.006,coat,body);
   patch('welt pocket',[[side*.096,1.01,.125],[side*.161,1.026,.098],[side*.161,1.005,.098],[side*.096,.989,.125]],'crease',body)
  }
  for(const y of [1.15,1.045,.95])sph('jacket button',-.079,y,.144,.013,.013,.009,'metal',body)
  if(style%3===1){
   rod('canvas tote strap front',V(.175,1.424,.097),V(.225,.91,.143),.015,'tote',body);
   rod('canvas tote strap back',V(.175,1.424,-.097),V(.225,.91,-.089),.015,'tote',body);
   profile('canvas shoulder tote',[[.65,.071,.126,.012,.235],[.68,.081,.147,.012,.235],[.91,.082,.128,.012,.235],[.965,.053,.111,.012,.235]],10,'tote',body);
   patch('tote folded side',[[.315,.91,-.031],[.315,.69,-.047],[.315,.69,.057],[.315,.91,.061]],'cream',body)
  }
 }
 a.head=new B.TransformNode('neck',scene);a.head.parent=body;a.head.position.y=1.53;a.head.scaling.set(.95,.90,.95);
 // Face geometry has a jaw, chin, cheeks, brow ridge and cranial taper.
 const jaw=style%3===0?.097:.106;
 profile('anatomical head',[[.007,.050,.059,.011],[.037,.076,.081,.017],[.095,jaw,.101,.006],[.155,.116,.109,.001],[.219,.116,.105,-.002],[.277,.091,.090,-.009],[.301,.044,.063,-.009]],16,sk,a.head)
 for(const side of [-1,1]){
  sph('ear',side*.113,.135,-.001,.038,.075,.041,sk,a.head);
  sph('ear hollow',side*.127,.136,.007,.012,.039,.021,'lip',a.head);
  sph('eye socket',side*.048,.174,.111,.038,.017,.015,'eye',a.head);
  sph('iris',side*.048,.174,.121,.014,.014,.006,'iris',a.head);
  rod('upper eyelid',V(side*.030,.183,.119),V(side*.064,.182,.112),.0026,'hair',a.head);
  rod('eyebrow',V(side*.027,.198,.113),V(side*.073,.196,.103),.0045,'hair',a.head)
 }
 // A small modelled nasal bridge and soft nostril planes, understated mouth.
 visualSurface('nose bridge',[-.017,.204,.106,.017,.204,.106,-.020,.135,.12,.020,.135,.12,0,.153,.155,0,.130,.139], [0,4,1,0,2,4,1,4,3,2,5,4,4,5,3],null,sk,a.head);
 sph('nose tip',0,.137,.144,.036,.024,.026,sk,a.head);
 for(const side of [-1,1])sph('nostril',side*.013,.125,.136,.010,.006,.010,'lip',a.head);
 rod('mouth',V(-.027,.086,.111),V(.028,.086,.111),.0035,'lip',a.head);
 sph('lower lip',0,.079,.111,.043,.010,.007,sk,a.head);
 // Distinct hair masses, closely fitted to the cranium, not floating spheres.
 const short=waiter||style%3===0;
 profile('sculpted hair cap',[[.153,.117,.105,-.022],[.196,.123,.119,-.012],[.244,.127,.115,-.008],[.29,.112,.103,-.008],[.311,.071,.070,-.007]],14,'hair',a.head)
 for(const side of [-1,1]){
  patch('temple hair',[[side*.116,.211,.039],[side*.111,.17,.039],[side*.094,.169,.087],[side*.089,.225,.088]],'hair',a.head);
  sph('sideburn',side*.11,.151,.035,.021,.057,.026,'hair',a.head)
 }
 if(!short){
  for(let j=0;j<9;j++){const a0=j*2.39996,rr=.065+(j%3)*.013;const tuft=sph('curled hair volume',Math.sin(a0)*rr,.279+(j%4)*.009,Math.cos(a0)*rr-.009,.071,.063+(j%3)*.009,.068,j%4?'hair':'hairlight',a.head);tuft.rotation.y=a0;tuft.convertToFlatShadedMesh()}
 }else {const h=sph('combed forelock',-.025,.274,.061,.194,.053,.092,'hairlight',a.head);h.rotation.z=-.14}
 a.fore=[];a.arms=[];a.legs=[];a.shins=[];
 for(let side of [-1,1]){
  const arm=new B.TransformNode('arm',scene);arm.parent=body;arm.position.set(side*.235,1.39,0);
  if(waiter){
   profile('rolled shirt sleeve',[[-.245,.068,.064],[-.19,.078,.07],[-.06,.079,.073],[.006,.073,.067],[.044,.036,.037]],10,'shirt',arm);
   profile('upper bare arm',[[-.36,.052,.055],[-.245,.063,.06],[-.20,.066,.064]],10,sk,arm);
   profile('rolled sleeve edge',[[-.249,.070,.067],[-.222,.071,.069]],10,'white',arm)
  }else {
   profile('tailored sleeve',[[-.36,.063,.064],[-.22,.073,.071],[-.07,.079,.075],[.015,.075,.07],[.052,.036,.038]],10,coat,arm);
   rod('outer sleeve seam',V(side*.073,-.27,.018),V(side*.081,-.075,.016),.004,coat,arm)
  }
  const fore=new B.TransformNode('elbow',scene);fore.parent=arm;fore.position.y=-.35;a.fore.push(fore);a.arms.push(arm);
  profile('forearm',[[-.187,.043,.046],[-.125,.051,.052],[-.018,.058,.057],[.023,.052,.054]],10,waiter?sk:coat,fore);
  if(!waiter)profile('shirt cuff',[[-.186,.048,.048],[-.164,.050,.05]],10,'shirt',fore)
  profile('hand and palm',[[-.267,.036,.019,.012],[-.237,.045,.025,.01],[-.195,.035,.032],[-.177,.031,.031]],9,sk,fore);
  for(let i=0;i<4;i++){let xx=-.028+i*.018;sph('fingers',xx,-.263,.011,.017,.043-(i===0||i===3?.008:0),.022,sk,fore)}
  sph('thumb',side*.036,-.213,.026,.023,.051,.028,sk,fore);
  const leg=new B.TransformNode('leg',scene);leg.parent=body;leg.position.set(side*.104,.88,0);
  profile('trouser thigh',[[-.379,.073,.079],[-.318,.078,.080,-.002],[-.28,.085,.087,.007],[-.20,.089,.093],[-.09,.103,.104],[.025,.098,.10]],10,trousers,leg)
  const shin=new B.TransformNode('shin',scene);shin.parent=leg;shin.position.y=-.37;a.shins.push(shin);a.legs.push(leg);
  sph('soft cloth knee',0,-.012,0,.148,.14,.151,trousers,shin);profile('trouser calf',[[-.356,.071,.073],[-.318,.076,.076,.005],[-.28,.074,.078,-.006],[-.215,.080,.085,.004],[-.105,.085,.091],[.023,.077,.083]],10,trousers,shin)
  // Long toe, sculpted upper and slender sole, consistent with the old foot pivot.
  profile('leather shoe',[[-.473,.075,.134,.042],[-.442,.080,.141,.049],[-.401,.076,.129,.043],[-.36,.063,.076,.013]],12,'shoe',shin);
  profile('shoe sole',[[-.482,.075,.134,.042],[-.463,.078,.138,.046]],12,waiter?'metal':'sole',shin)
 }
 a.parts=[a.head,...a.arms,...a.fore,...a.legs,...a.shins];
 for(const n of [body,...a.parts])combine(n);
 root.position.set(x,.12,z);if(humanModels?.ready)humanModels.apply(a);return a
}
const spawn=[[-.9,-4.2],[.9,-4.1],[-.9,1.0],[.9,1.0]];
const local=actor('local',1,...spawn[0]);local.root.setEnabled(false);local.shade.setEnabled(false);
const spots=[[-3.82,2],[.45,4.94]]
for(let i=0;i<spots.length;i++){
 const a=actor(i===0?'npc0':'npc2',[2,0][i],...spots[i],i===1,i===0?0:undefined)
 a.pose=a.waiter?'stand':'sit';a.yaw=i===0?Math.PI/2:-Math.PI/2;npcs.push(a)
}
function pose(a,dt){biteMotion(a,dt);if(a.streetMode){const speed=Math.hypot(a.vx||0,a.vz||0);a.walk=(a.walk||0)+dt*2*Math.PI*(.82+speed*.24);streetWalkPose(a,a.walk,speed);ragPose(a,dt);return}if(a.links||a.netJoints){ragPose(a,dt);return}if(!playing)a.root.position.set(a.x,a.z<.2?.074:.136,a.z);a.body.position.y=a.pose==='sit'?-.31:.012*Math.abs(Math.sin(a.walk))*Math.min(1,Math.hypot(a.vx,a.vz));a.body.rotation.y=a.yaw-(a.root.rotationQuaternion?.toEulerAngles().y||0);let w=a.hard?0:Math.min(1,Math.hypot(a.vx,a.vz)/1.6);a.walk+=dt*(4+w*6);const s=Math.sin(a.walk)*w;a.body.rotation.z=s*.045+(a.hold?.06:0);a.body.rotation.x=w*.045;a.legs[0].rotation.x=a.pose==='sit'?-1.24:s*.62;a.legs[1].rotation.x=a.pose==='sit'?-1.24:-s*.62;a.shins.forEach((k,i)=>k.rotation.x=a.pose==='sit'?1.24:Math.max(0,s*(i?1:-1))*.55);a.arms[0].rotation.x=a.pose==='sit'?-.68:-s*.55;a.arms[1].rotation.x=a.hold?-1.08:a.pose==='sit'?-.68:s*.55;a.arms[0].rotation.z=0;a.arms[1].rotation.z=a.hold?-.13:0;ragPose(a,dt)}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function dist(x,z,a){return Math.hypot(x-a.x,z-a.z)}
const pieces=[...tables,...chairs],things=[...pieces,...props], Q=B.Quaternion, M=B.PhysicsMotionType
const allPeople=()=>[local,...npcs,...remote.values()]
const people=()=>npcs[0]?.streetMode?allPeople().filter(a=>!a.streetMode):allPeople()
const authority=()=>!worldSave?(!host||host===id):host===id&&worldSave.lease> Date.now()
const here=(x,z,y=.13)=>V(x,levelFloor(x,z,y)+.001,z)
let hk,world,ready=false,ownerSim=false,accum=0,seq=0,received=-1,elapsed=0
const voiceKinds=new Set(['scream','gasp','grunt','irritation','laugh']);
const voiceQueue=[],voicePending=[],voiceIssuedAt=new WeakMap();let voiceSerial=0,lastRoomVoice=-10;
function drainVoices(){
 const now=Date.now();return voiceQueue.splice(0,6).filter(event=>now-(voiceIssuedAt.get(event)??now)<=1600)
}
function playVoice(event){
 if(!Array.isArray(event)||event.length!==7)return false;
 const [actorID,kind,variant,x,z,strength,rate]=event;
 if(typeof actorID!=='string'||!voiceKinds.has(kind)||![1,2].includes(variant)||![x,z,strength,rate].every(Number.isFinite)||Math.abs(x)>6||z< -6||z>12.55||strength<0||strength>1||rate<.88||rate>1.12)return false;
 if(kind==='scream'){const actor=people().find(a=>a.id===actorID);if(actor)actor.cryTime=streetClock}
 cafeAudio?.effect('voice_'+kind+variant,x,z,strength,rate);return true
}
function reactVoice(a,kind,strength=.40){
 if(!ownerSim||!a||!voiceKinds.has(kind)||!a.root.isEnabled())return false;
 const mem=a.voiceMemory??={normal:-10,scream:-10,count:0};
 if(kind==='scream'){if(elapsed-mem.scream<4.2)return false;mem.scream=elapsed}
 else if(elapsed-mem.normal<(kind==='laugh'?7.0:2.35)||elapsed-mem.scream<1.35||elapsed-lastRoomVoice<.20)return false;
 mem.normal=elapsed;lastRoomVoice=elapsed;
 // Stable voice character plus alternating distinct performed takes.
 const variant=1+((mem.count+++(a.style||0))&1),rate=+(0.96+((a.style||0)%5)*.018).toFixed(3);
 const event=[a.id,kind,variant,+a.x.toFixed(2),+a.z.toFixed(2),+clamp(strength,.1,1).toFixed(2),rate];
 voiceSerial++;playVoice(event);
 if(voiceQueue.length>=6)voiceQueue.shift();voiceQueue.push(event);voiceIssuedAt.set(event,Date.now());
 return true
}
function queueWitness(victim,why,x,z){
 if(!ownerSim||voicePending.length>=3)return;
 const candidates=people().filter(a=>a!==victim&&!a.hard&&a.root.isEnabled()&&Math.hypot(x-a.x,z-a.z)<3.5);
 candidates.sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z));
 const a=candidates[0];if(!a)return;
 // Not every mishap produces laughter. The waiter is more likely to be
 // irritated by a mess; other customers sometimes find the situation funny.
 const kind=a.waiter?(why==='spill'||why==='break'?'irritation':'gasp'):why==='break'?'gasp':voiceSerial%3===0?'gasp':'laugh';
 voicePending.push({a,kind,at:elapsed+.55+(voiceSerial%3)*.19,x,z})
}
function tickVoices(){
 if(!voicePending.length)return;
 for(let i=voicePending.length-1;i>=0;i--){const e=voicePending[i];
  if(elapsed<e.at)continue;voicePending.splice(i,1);
  if(!e.a.hard&&people().includes(e.a)&&Math.hypot(e.x-e.a.x,e.z-e.a.z)<4.0)reactVoice(e.a,e.kind,e.kind==='laugh'?.37:.43)
 }
}
const timestep=1/60
let service=null,cleanJob=null;const servedAt=new Map(),waitingSince=new Map();
const BREW_SECONDS=3.4,COFFEE_ORDER=1,CROISSANT_ORDER=2,SERVICE_TABLE_REACH=2.22,OFFER_ENTER=1.55,OFFER_REACH=1.85,COFFEE_SPOT=V(3.66,1.385,5.77);
const originQ=()=>Q.Identity()
function boxShape(x,y,z,w,h,d){return new B.PhysicsShapeBox(V(x,y,z),originQ(),V(w,h,d),scene)}
function cylinder(y,h,r){return new B.PhysicsShapeCylinder(V(0,y,0),V(0,y+h,0),r,scene)}
function compound(parts,friction,restitution=.13){
 const s=new B.PhysicsShapeContainer(scene)
 for(const child of parts){child.material={friction,restitution};s.addChild(child)}
 return s
}
function rigid(node,shape,mass){
 node.computeWorldMatrix(true)
 const b=new B.PhysicsBody(node,mass?M.DYNAMIC:M.STATIC,false,scene)
 b.shape=shape
 if(mass){b.setMassProperties({mass});b.setAngularDamping(.38);b.setLinearDamping(.09)}
 return b
}
function obstacle(x,y,z,w,h,d,yaw=0){
 let n=new B.TransformNode('solid',scene);n.isFloor=h===.20;n.position.set(x,y,z);if(yaw)n.rotationQuaternion=Q.RotationYawPitchRoll(yaw,0,0)
 const shape=boxShape(0,0,0,w,h,d);shape.material={friction:.67,restitution:.11}
 rigid(n,shape,0)
}
function doorRotation(yaw){return Q.RotationYawPitchRoll(yaw,0,0)}
function doorRay(from,to,end=1){
 const root=kitchenDoor.root.position,q=doorRotation(kitchenDoor.angle).conjugate();
 return overlaps(from.subtract(root).applyRotationQuaternion(q),to.subtract(root).applyRotationQuaternion(q),[V(.01,0,-.05),V(1.10,2.06,.05)],0,end)
}
function setDoorPose(yaw){kitchenDoor.angle=yaw;kitchenDoor.root.position.set(KD.x+.025,.13,KD.z);kitchenDoor.root.rotationQuaternion.copyFrom(doorRotation(yaw))}
function enableKitchenDoor(run){
 if(kitchenDoor.rb){const shape=kitchenDoor.rb.shape;kitchenDoor.rb.dispose();shape.dispose();kitchenDoor.rb=null}
 if(run){
  setDoorPose(kitchenDoor.angle);
  const shape=boxShape(.555,1.025,0,1.09,2.05,.071);shape.material={friction:.38,restitution:.015};
  const b=new B.PhysicsBody(kitchenDoor.root,M.ANIMATED,false,scene);b.shape=shape;kitchenDoor.rb=b;kitchenDoor.target=kitchenDoor.angle;
 }
}
function stepKitchenDoor(actors,dt){
 const d=kitchenDoor;if(!d.rb)return;
 let nearby=false,opening=0;
 for(const a of actors){
  if(a.root.position.y<-.45)continue;
  const dz=a.z-KD.z;
  if(Math.hypot(a.x-KD.x,dz)<1.42||Math.abs(a.x-(KD.x+KD.w*.5))<.72&&Math.abs(dz)<1.25)nearby=true;
  if(!a.hard&&Math.abs(a.x-(KD.x+KD.w*.5))<.70&&Math.abs(dz)<1.18&&dz*(a.wishZ||0)<-.035)opening=dz<0?-1.42:1.42
 }
 if(opening&&Math.abs(d.target)<.3){d.target=opening;d.holdUntil=elapsed+1.4}
 if(nearby&&Math.abs(d.target)>.3)d.holdUntil=elapsed+.75;
 // Do not swing back into a person occupying the doorway.
 if(!nearby&&elapsed>d.holdUntil)d.target=0;
 const yaw=d.angle+clamp(d.target-d.angle,-dt*3.0,dt*3.0);
 // Animated Havok bodies retain their last commanded velocity until the
 // next command. Submit the absolute hinge every step, even when resting:
 // feeding back the simulated transform lets an older Havok build drift.
 d.angle=yaw;d.rb.setTargetTransform(V(KD.x+.025,.13,KD.z),doorRotation(yaw))
}
function makeWorld(module){
 hk=new B.HavokPlugin(true,module)
 scene.enablePhysics(V(0,-9.81,0),hk);world=scene.getPhysicsEngine()
 scene.physicsEnabled=false
 obstacle(0,-.03,-2.98,11,.20,6.36);obstacle(0,.03,4.1,11,.20,7.8)
 for(const c of colliders)obstacle(c.x,.70,c.z,c.w,1.42,c.d)
 for(const x of [-5,5])obstacle(x,1.6,1,.18,3.2,14)
 obstacle(0,1.6,-5.67,10,3.2,.2)
 for(const c of colliders.filter(c=>c.z===7.5))obstacle(c.x,1.6,c.z,c.w,3.2,.22)
 for(const c of annexSolids){obstacle(c.x,c.y,c.z,c.w,c.h,c.d,c.yaw||0)}
 const ramp=visualSurface('solid spiral ramp',stairPositions,stairIndices,null,'stairIron',null,false);
 ramp.isVisible=false;ramp.name='solid';ramp.isFloor=true;
 const rampShape=new B.PhysicsShapeMesh(ramp,scene);rampShape.material={friction:.80,restitution:.025};rigid(ramp,rampShape,0);
 const tabletop=compound([cylinder(.72,.09,.59),cylinder(0,.08,.24),cylinder(.08,.64,.055)],.69)
 const legs=[]
 for(const x of [-.22,.22])for(const z of [-.2,.2])legs.push(boxShape(x,.23,z,.058,.46,.058))
 const chairShape=compound([...legs,boxShape(0,.49,0,.53,.08,.51),boxShape(0,.83,-.235,.53,.64,.06)],.56)
 const makeProps=()=>({saucepan:compound([cylinder(.008,.14,.15),boxShape(.235,.12,0,.23,.045,.048)],.59),plate:cylinder(.008,.039,.155),bottle:cylinder(.005,.34,.058),cloth:boxShape(0,.024,0,.23,.048,.19),coffee:cylinder(CUP_BASE,.145*CUP_SCALE,.085*CUP_SCALE),croissant:boxShape(0,.039,.046,.185,.078,.105),spoon:boxShape(0,.021,.015,.065,.042,.27),paper:boxShape(0,.02,0,.30,.04,.43),plant:cylinder(0,.35,.14),tray:cylinder(.01,.06,.31),broom:compound([cylinder(.07,1.15,.022),boxShape(0,.048,0,.30,.095,.08)],.82,.025)})
 const shapes=makeProps(),heldShapes=makeProps()
 // A newspaper flexes rather than forcing a seated person off balance.
 heldShapes.paper.dispose();heldShapes.paper=boxShape(0,.02,0,.15,.025,.20);
 for(const s of Object.values(heldShapes)){s.filterCollideMask=0xfffffffd;s.material={friction:.48,restitution:.24}}
 for(const s of Object.values(shapes))s.material={friction:.48,restitution:.24}
 // A wooden handle and brush do not behave like hard rubber. Keep the
 // material consistent on the compound and its release-grace twin.
 for(const broomShape of [shapes.broom,heldShapes.broom])broomShape.material={friction:.82,restitution:.025}
 for(const [i,f] of things.entries()){
  f.i=i;f.table=i<5;f.home=f.root.position.clone()
  if(i<15){
   f.home=here(f.x,f.z)
   if(f.table){for(const m of f.root.getChildMeshes())m.position.y-=.085}
  }else if(f.y<1&&f.y>.8){
   const table=tables[Number(f.id.slice(-1))]
   const offsets={coffee:[-.33,.19],spoon:[.05,-.34],croissant:[.29,.18],paper:[-.10,-.055]}
   const [x,z]=offsets[f.kind];f.home=V(table.x+x,table.home.y+.818,table.z+z)
  }
  f.shape=f.table?tabletop:i<15?chairShape:shapes[f.kind]
  if(i>=15)f.heldShape=heldShapes[f.kind]
  f.mass=f.table?7:i<15?2.7:({coffee:.36*CUP_SCALE**3,croissant:.12,spoon:.09,plant:1.8,paper:.14,tray:.85,broom:.48,saucepan:.8,plate:.35,bottle:.55,cloth:.12})[f.kind]
  f.homeRotation=f.kind==='broom'?Q.RotationYawPitchRoll(Math.PI/2,Math.PI/2,0):Q.RotationYawPitchRoll(f.ang||0,0,0);
  f.root.rotationQuaternion=f.homeRotation.clone()
 }
 ready=true;resetRoom()
}
function releaseBody(o){if(o.grip)letGo(o);if(o.pulledBy)letGo(o.pulledBy);if(o.links)freeRag(o);if(o.rb){o.rb.dispose();o.rb=null}}
function resetRoom(){
 enableKitchenDoor(false);setDoorPose(0);kitchenDoor.target=kitchenDoor.holdUntil=0;
 cafeAudio?.clearMotion();voiceQueue.length=voicePending.length=0;voiceSerial=0;lastRoomVoice=-10;wetSoundAt=-1000;wetTake=0;service=null;cleanJob=null;servedAt.clear();waitingSince.clear();
 for(const s of fragments)s.shard.dispose();fragments.length=0
 for(const d of coffeeEffects)d.mesh.dispose();coffeeEffects.length=0
 for(const a of allPeople()){
  a.cryTime=null;a.splashGesture=null;a.biteAt=null;a.jawOpen=0;a.lastNetBite=undefined;
  releaseBody(a);a.streetMode=null;a.streetSide=0;a.streetWait=0;a.streetLeaving=false;a.streetLeaveAt=190;a.streetExitSince=0;a.streetStandUntil=0;a.streetEntryGrace=0;a.streetArrival=false;a.freeUntil=0;a.busy=false;a.hard=false;a.seat=null;a.pose='stand';a.grip=null;a.pulledBy=null;a.hold=null;a.use=null;a.usePose=0;a.useStart=0;a.hit=0;a.lastShock=-1;a.jx=a.jz=a.stagger=a.noSit=a.inX=a.inZ=0;a.netJoints=null;for(const n of a.parts)n.rotationQuaternion=null;a.wishX=a.wishZ=0;a.goal=null;a.serviceReach=null;a.servicePath=null;a.sweepTarget=null;a.lastSweep=-1;a.furnitureTask=null;a.furnitureRetry=0;a.voiceMemory=null;a.splashMemory=null;a.customerOrdered=false;a.customerOrderTable=null;a.customerOrderUntil=0;a.waiterVisit=null;a.waiterChair=-1;a.waiterVisitSerial=0;a.waiterGreeted=false;a.callGesture=null
  a.root.rotationQuaternion=originQ()
 }
 held=null;accum=elapsed=seq=0;received=-1;ownerSim=false;streetClock=0;streetOffsets.fill(0);setCustomerAppearance(npcs[0],0)
 if(!ready)return
 for(const f of things){
  releaseBody(f);f.root.position.copyFrom(f.home);f.root.rotationQuaternion.copyFrom(f.homeRotation||Q.RotationYawPitchRoll(f.ang||0,0,0))
  f.flight=0;if(f.paperMotion)f.paperMotion.reading=false;f.tidyRetry=0;f.replaceAt=0;f.lastVoiceTip=-10;f.down=f.used=false;f.owner=f.goal=f.delivered=null;f.root.setEnabled(true);f.drinking=f.sipContact=false;f.sipRemaining=0;f.sipTempo=1;f.lastCarry=null;f.holdVelocity=null;paperOpen(f,false);coffeeReset(f);croissantBites(f,0)
  if(f.i<15){f.x=f.home.x;f.z=f.home.z}
 }
 npcs.forEach((a,i)=>{[a.x,a.z]=spots[i];a.root.setEnabled(true);a.root.position.set(a.x,a.z<.2?.07:.13,a.z);a.mind=null;if(!a.waiter){a.seat=chairs[0];a.pose='sit'}});resetPigeonNetwork()
}
function syncAuthority(){
 const run=authority()
 if(run===ownerSim)return
 ownerSim=run;enableKitchenDoor(run)
 // Pre-existing rendered spills (notably guest interpolation and reloads)
 // are visual only after authority changes. Do not replay a prior incident.
 for(const d of coffeeEffects){d.reactive=false;d.reactionVolume=0}
 for(const f of props)if(f.liquid){f.liquid.reactionBudget=0;f.liquid.reactionAt=-10}
 for(const f of things){releaseBody(f);if(run&&!f.used&&!f.owner)makeItemBody(f)}
 for(const a of allPeople()){releaseBody(a);if(run){endUse(a);a.usePose=0}}
 if(run)resetPigeonNetwork(true)
 if(run)for(const f of props)f.drinking=f.sipContact=false
}
function sit(a,c){
 if(a.noSit>elapsed||!c||c.down||people().some(other=>other.seat===c)||Math.abs(c.root.position.y-a.root.position.y)>.65||dist(a.x,a.z,c)>1.35)return
 a.seat=c;a.pose='sit';a.sitStart=elapsed;a.settled=false;a.chairTouch=-1;newWaiterVisit(a,c);
 // An undisturbed chair supports the customer's controlled sit instead of
 // skating under his shins. Same wake-on-contact mechanism as occupied
 // chairs; an actual push, grab or approaching player wakes it immediately.
 if(a.streetArrival&&c.rb&&c.rb.getLinearVelocity().lengthSquared()<.02&&c.rb.getAngularVelocity().lengthSquared()<.05&&typeof hk.setActivationControl==='function'&&!restingThreat(c,people().filter(p=>p!==a),furnitureCenter(c),.92)){
  c.rb.setLinearVelocity(V());c.rb.setAngularVelocity(V());hk.setActivationControl(c.rb,B.PhysicsActivationControl.ALWAYS_INACTIVE);c.restLocked=true
 }
}
function canSit(a,c){
 return !a.hard&&!a.grip&&!a.pulledBy&&!a.busy&&!a.hold?.startsWith("person:")&&!a.hold?.startsWith("piece:")&&a.noSit<=elapsed&&chairs.includes(c)&&!c.down&&!c.pulledBy&&!c.owner&&Math.abs(c.root.position.y-a.root.position.y)<.65&&dist(a.x,a.z,c)<=1.35&&!people().some(other=>other.seat===c)
}
function chairFor(a){
 if(a.seat)return a.seat;
 let best=null,score=Infinity;
 for(const c of chairs)if(canSit(a,c)){
  const dx=c.x-a.x,dz=c.z-a.z,d=Math.hypot(dx,dz),s=d-.15*(dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw))/Math.max(.01,d);
  if(s<score){best=c;score=s}
 }
 return best
}
function heldProp(a){return props.find(f=>f.owner===a.id&&!f.used)}
function endUse(a){a.use=null;a.useStart=0;a.sweepTarget=null}
function startSweep(a,x,z){
 if(a.seat||a.hard||a.pulledBy||a.grip||a.use||heldProp(a)?.kind!=='broom')return false;
 if(!Number.isFinite(x)||!Number.isFinite(z)){x=a.x+Math.sin(a.yaw)*.63;z=a.z+Math.cos(a.yaw)*.63}
 a.use='sweep';a.useStart=elapsed;a.lastSweep=-1;a.sweepTarget=[x,z];a.usePose=0;return true
}
// The mouth opens ahead of contact. Closing on food triggers three smaller,
// asymmetric chews that can continue after the final bite leaves the hand.
function biteMotion(a,dt){
 const now=ownerSim?elapsed:streetClock;
 const age=now-(a.biteAt??-100);
 const phase=ownerSim?(elapsed-a.useStart)%1.85:(a.netBitePhase||0);
 const open=a.use==='eat'&&!a.hard&&age>.55?
   clamp((phase-.23)/.31,0,1)*clamp((.86-phase)/.16,0,1):0;
 const t=clamp((age-.115)/1.1,0,1);
 const chew=Math.sin(t*Math.PI*3)**2*(1-.4*t);
 const cryAge=streetClock-(a.cryTime??-100);
 const cry=cryAge>=0&&cryAge<1.04?Math.min(1,cryAge*16,(1.04-cryAge)*4)*(.89+.11*Math.sin(cryAge*22)):0;
 const target=a.hard?0:Math.max(open,chew*.24,cry);
 a.jawOpen=(a.jawOpen||0)+(target-(a.jawOpen||0))*(1-Math.exp(-dt*33));
 if(a.fingers){
  const item=a.hold&&props.find(p=>p.id===a.hold),amount=item?.kind==='croissant'?.74:item?.kind==='coffee'?.44:item?.kind==='paper'?.20:item?.kind==='bottle'?.53:0;
  a.fingers.rotation.z+=(-amount-a.fingers.rotation.z)*(1-Math.exp(-dt*18));
  if(a.leftFingers)a.leftFingers.rotation.z+=((item?.kind==='paper'&&a.use==='read'?.23:0)-a.leftFingers.rotation.z)*(1-Math.exp(-dt*18))
 }
 if(a.jaw){
  a.jaw.rotation.x=.156*a.jawOpen;
  a.jaw.rotation.y=.032*Math.sin(t*6*Math.PI)*chew
 }
}
function noteBite(a){
 a.biteAt=ownerSim?elapsed:streetClock;
 cafeAudio?.effect('crunch',a.x,a.z,.43)
}
function drinkAge(a){return (elapsed-a.useStart)/(a.drinkTempo||1)}
function stepUse(a,dt,speed){
 const p=a.use&&heldProp(a);
 if(a.use&&(!p||a.hard||a.pulledBy||a.grip||speed>.15))endUse(a);
 const age=a.use==='drink'?drinkAge(a):elapsed-(a.useStart||0);
 if(a.use==='pour'&&age>=2.05)endUse(a);
 if(a.use==='drink'&&age>=2.82)endUse(a);
 if(a.use==='sweep'&&age>=2.8)endUse(a);
 if(a.use==='eat'&&age>=a.eatDuration)endUse(a);
 const bitePhase=age%1.85;
 const goal=a.use==='pour'?clamp(Math.min(age/.82,(2.05-age)/.55),0,1):a.use==='read'||a.use==='sweep'?1:a.use==='drink'?Math.min(1,Math.max(0,age/.68),Math.max(0,(2.82-age)/.66)):a.use==='eat'?Math.min(1,Math.max(0,bitePhase/.52),Math.max(0,(1.42-bitePhase)/.62)):0;
 a.usePose=(a.usePose||0)+(goal-(a.usePose||0))*(1-Math.exp(-dt*12));
 if(a.usePose<.001)a.usePose=0
}
function stand(a){
 if(!a.seat)return
 if(a.use==='drink')endUse(a);a.seat=null;a.pose='stand';a.settled=false;a.noSit=elapsed+.8;newWaiterVisit(a,null);waitingSince.delete(a.id);servedAt.delete(a.id)
}
let shapes
function ragShapes(){
 const capsule=(y,end,r)=>new B.PhysicsShapeCapsule(V(0,y,0),V(0,end,0),r,scene)
 return {
  torso:capsule(.97,1.32,.18),head:capsule(.13,.19,.145),
  arm:capsule(-.07,-.28,.069),fore:capsule(-.062,-.20,.059),
  thigh:capsule(-.085,-.29,.085),
  calf:compound([capsule(-.076,-.37,.068),boxShape(0,-.42,.045,.16,.12,.27)],.61)
 }
}
function freeRag(a){
 if(!a.links)return
 for(const l of a.links)l.joint.dispose()
 for(const l of a.links){l.b.dispose();l.n.dispose()}
 a.links=null
 for(const part of a.parts)part.rotationQuaternion=null
}
function buildPerson(a){
 if(!shapes){shapes=ragShapes();shapes.fore.filterMembershipMask=2}
 const c=a.seat
 if(c)a.yaw=c.root.rotationQuaternion.toEulerAngles().y
 a.root.position.copyFrom(c?c.root.position:here(a.x,a.z,a.goal?.p.y??a.root.position.y))
 a.root.position.y+=c?-.26:.005
 a.root.rotationQuaternion=Q.RotationYawPitchRoll(a.yaw,0,0)
 a.rb=rigid(a.root,shapes.torso,17)
 a.support=a.chairTouch=-1;a.sitStart=elapsed;a.settled=!!c;a.readyTime=0
 const contact=e=>{
  if(e.collidedAgainst===a.seat?.rb)a.chairTouch=elapsed
  if(e.collidedAgainst.transformNode.name==='solid'||e.collidedAgainst===a.seat?.rb||e.point?.y<a.root.position.y+.87)a.support=elapsed
 }
 function listen(b,link){
  b.setCollisionCallbackEnabled(true)
  b.getCollisionObservable().add(e=>{
   contact(e)
   if(link&&(e.collidedAgainst.transformNode.name==='solid'||e.collidedAgainst.furniture))link.touch=elapsed
  })
 }
 listen(a.rb)
 a.intent={x:0,z:0,time:0,phase:0,low:0,blocked:0,attempts:0,effort:0};a.retry=0
 a.climb=null;a.socialLook=null;a.nextStep=0;a.floor=levelFloor(a.root.position.x,a.root.position.z,a.root.position.y);a.feet=[{},{}];a.stride=0;a.walk=0;a.links=[]
 const torso={n:a.root,b:a.rb}
 function link(parent,part,shape,mass,angles,rotation){
  const pivot=part.position,n=new B.TransformNode('rag '+part.name,scene)
  n.position.copyFrom(parent.n.position.add(pivot.applyRotationQuaternion(parent.n.rotationQuaternion)))
  n.rotationQuaternion=parent.n.rotationQuaternion.multiply(rotation)
  const b=rigid(n,shape,mass)
  const limits=[[0,0],[0,0],[0,0],...angles].map(([minLimit,maxLimit],axis)=>({axis,minLimit,maxLimit}))
  const joint=new B.Physics6DoFConstraint({pivotA:pivot,pivotB:V(),axisA:V(1,0,0),axisB:V(1,0,0),perpAxisA:V(0,1,0),perpAxisB:V(0,1,0),collision:false},limits,scene)
  parent.b.addConstraint(b,joint)
  const l={n,b,joint,parent,part,touch:-1}
  listen(b,l)
  a.links.push(l)
  return l
 }
 link(torso,a.head,shapes.head,3,[[-.65,.65],[-.85,.85],[-.48,.48]],originQ())
 for(let i=0;i<2;i++){
  const side=i?1:-1
  const arm=link(torso,a.arms[i],shapes.arm,1.4,[[-2.6,1.3],[-1,1],side>0?[-.23,2.6]:[-2.6,.23]],Q.RotationYawPitchRoll(0,c?-.5:0,.17*side))
  link(arm,a.fore[i],shapes.fore,1,[[-2.35,.04],[0,0],[0,0]],Q.RotationYawPitchRoll(0,-.12,0))
  const thigh=link(torso,a.legs[i],shapes.thigh,3.5,[[-1.95,.78],[-.55,.55],[-.72,.72]],Q.RotationYawPitchRoll(0,c?-1.54:0,.03*side))
  link(thigh,a.shins[i],shapes.calf,2.1,[[-.04,2.36],[0,0],[0,0]],Q.RotationYawPitchRoll(0,c?1.54:0,0))
 }
}
function ragPose(a,dt){
 // Keep the same single soft contact shadow on the supporting surface even
 // while the physical torso rotates. A shadow parented to a ragdoll would
 // swivel upright or vanish, making a grounded get-up look like levitation.
 const p=a.root.position,q=a.root.rotationQuaternion;
 const up=q?V(0,1,0).applyRotationQuaternion(q):V(0,1,0),hip=p.add(up.scale(.88));
 const floor=levelFloor(hip.x,hip.z,hip.y-.88);
 const ground=a.rb&&Number.isFinite(a.floor)?Math.max(floor,a.floor):floor;
 a.shade.setEnabled(a.root.isEnabled());
 a.shade.position.set(hip.x,ground+.007,hip.z);
 a.shade.rotation.y=a.yaw;
 const spread=a.hard?clamp((.85-up.y)*1.1,0,1):0;
 a.shade.scaling.set(1+.25*spread,1,1+1.2*spread);
 if(!a.links&&!a.netJoints)return
 a.body.rotation.setAll(0);a.body.position.y=0
 if(a.links){
  for(const l of a.links)l.part.rotationQuaternion=l.parent.n.rotationQuaternion.conjugate().multiply(l.n.rotationQuaternion).normalize()
 }else if(a.netJoints){
  a.parts.forEach((part,i)=>{
   const target=Q.FromArray(a.netJoints,i*4).normalize()
   part.rotationQuaternion=part.rotationQuaternion?Q.Slerp(part.rotationQuaternion,target,1-Math.exp(-dt*17)):target
  })
 }
}
// Drive angular velocity towards a world-space target with bounded effort.
// Contacts and joint limits are solved afterwards by Havok.
function steer(b,q,target,strength,limit){
 const d=target.multiply(q.conjugate()),w=b.getAngularVelocity()
 const k=(d.w<0?-1:1)*Math.min(20,limit/Math.max(.001,Math.hypot(d.x,d.y,d.z)))
 w.x+=(k*d.x-w.x)*strength;w.y+=(k*d.y-w.y)*strength;w.z+=(k*d.z-w.z)*strength
 b.setAngularVelocity(w)
}
function fall(a){
 if(a.hard)return
 stand(a);a.hard=true;a.hit=a.lastShock=elapsed;a.readyTime=0;a.noSit=elapsed+3;a.recovery=null
 if(a.hold)act(a,'drop');
 if(reactVoice(a,'grunt',.49))queueWitness(a,'fall',a.x,a.z)
}
function tip(a,dx,dz,force,knock){
 if(!a.rb||a.hard)return
 const point=a.root.position.add(V(0,1.48,0).applyRotationQuaternion(a.root.rotationQuaternion))
 const j=Math.min(knock?16:3,force*(knock?9:3))
 a.rb.applyImpulse(V(dx*j,0,dz*j),point)
 a.lastShock=elapsed
 if(knock)fall(a)
 else if(force>.64)reactVoice(a,a.waiter?'irritation':'gasp',.42)
}
// Follow alternating sole targets. The stance target is fixed in world
// space until toe-off. Only impulses are applied to the lower leg.
function stepLeg(a,l,index,hip,yaw,dx,dz,dt){
 const foot=a.feet[index],side=index?1:-1
 const t=(a.walk/(Math.PI*2)+index*.5)%1,air=t<.5
 const u=t*2,rate=a.cadence/Math.PI
 const sin=Math.sin(yaw),cos=Math.cos(yaw)
 const pos=l.n.position.add(V(0,-.42,.035).applyRotationQuaternion(l.n.rotationQuaternion))
 const spread=.115*side,reach=.54/rate
 const aim=V(hip.x+cos*spread+dx*reach,0,hip.z-sin*spread+dz*reach)
 const lift=air?Math.sin(Math.PI*u):0
 if(!foot.goal||air!==foot.air){
  foot.start=pos.clone();foot.goal=pos.clone();foot.air=air
 }
 if(air){
  B.Vector3.LerpToRef(foot.start,aim,u*u*(3-2*u),foot.goal)
 }
 const g=foot.goal
 g.y=(inAnnex(g.x,g.z)?levelFloor(g.x,g.z,hip.y-.88):Math.max(a.floor,g.z<.2?.07:.13))+.051+.21*lift*a.stride
 const vel=foot.prev?pos.subtract(foot.prev).scale(1/dt):V()
 foot.prev=pos
 const target=g.subtract(pos).scale(air?28:22)
 if(air)target.addInPlace(aim.subtract(foot.start).scale(6*u*(1-u)*rate))
 const impulse=target.subtract(vel).scale(.56)
 if(impulse.length()>3.7)impulse.normalize().scaleInPlace(3.7)
 l.b.applyImpulse(impulse,pos)
}

// Record how long the player has kept trying to make progress along the
// same heading. Changing direction invalidates a previous foothold.
function intent(a,dx,dz,v,dt){
 const m=a.intent,speed=Math.hypot(dx,dz)
 const ux=dx/Math.max(.001,speed),uz=dz/Math.max(.001,speed)
 if(speed<.12||ux*m.x+uz*m.z<.64){
  m.blocked=m.time=0;m.travel=0;m.request=0;m.origin=null;m.stuck=false
  if(a.climb){a.climb=null;a.nextStep=elapsed}
 }
 m.x=ux;m.z=uz;m.effort=Math.min(1,speed/2.2)
 if(speed<.12){m.effort=0;return}
 m.time+=dt
 // Measure actual progress over a sustained push, ignoring gait oscillation.
 if(!m.origin){m.origin={x:a.x,z:a.z};m.travel=m.request=0}
 m.travel+=dt;m.request+=speed*dt
 if(m.travel>=.5){
  const covered=(a.x-m.origin.x)*ux+(a.z-m.origin.z)*uz
  m.stuck=covered<m.request*.32
  m.origin=null
 }
 const advance=v.x*ux+v.z*uz
 m.blocked=clamp(m.blocked+dt*(advance<speed*.64?1:-1.6),0,.8)
}

// A reaching hand and opposite bent knee alternate. Contact changes a
// reach into a pull. In free flight only the joints change orientation.
function scramble(a,hip,up,alt,v,dt){
 const m=a.intent
 const low=clamp(Math.max((.91-up.y)*1.45,(.8-alt)*2.3),0,1)
 m.low=low
 if(!m.effort||!a.hard)return
 m.phase+=dt*(6+3.8*m.effort)
 const dir=V(m.x,0,m.z),center=hip.add(up.scale(.27))
 const effort=Math.sqrt(m.effort)
 const desired=(1.75-.61*low)*m.effort
 const traction=elapsed-a.support<.14
 if(traction){
  const delta=dir.scale(desired).subtract(V(v.x,0,v.z))
  const force=delta.scale(3.5)
  if(force.length()>4.1*effort)force.normalize().scaleInPlace(4.1*effort)
  a.rb.applyImpulse(force,center)
 }
 for(let i=0;i<2;i++){
  const arm=a.links[2+4*i],knee=a.links[7-4*i]
  const side=i?1:-1,beat=side*Math.sin(m.phase)
  const stroke=clamp(-beat,0,1)
  const push=elapsed-arm.touch<.1||elapsed-knee.touch<.1
  if(!push||!traction)continue
  const pull=dir.scale(stroke*low*effort*1.45)
  const planted=elapsed-arm.touch<.1?arm:knee
  planted.b.applyImpulse(pull.scale(-.62),planted.n.position)
  a.rb.applyImpulse(pull,center)
 }
}

// Sample the actual orientation of the rim, seat, back and feet. These
// points guide a reach, never a position correction or a new collider.
const rim=Array.from({length:10},(_,i)=>V(.565*Math.cos(i*Math.PI/5),.77,.565*Math.sin(i*Math.PI/5)))
rim.push(V(0,.06,0),V(0,.78,0))
const rails=[]
for(const x of [-.22,.22])for(const z of [-.20,.20]){
 rails.push(V(x,.05,z),V(x,.51,z))
 if(z<0)rails.push(V(x,1.12,z))
}
function purchase(f,hip,m){
 const p=f.root.position,q=f.root.rotationQuaternion
 let best=-Infinity,point=null
 for(const probe of f.table?rim:rails){
  const w=probe.applyRotationQuaternion(q).addInPlace(p)
  const x=w.x-hip.x,z=w.z-hip.z,along=x*m.x+z*m.z,across=Math.abs(x*m.z-z*m.x)
  if(along<-.18||along>.94||across>.54||w.y>hip.y+.81||w.y<hip.y-.76)continue
  const score=w.y-.56*across-.43*Math.abs(along-.29)
  if(score>best){best=score;point=w}
 }
 return point
}
function tryScramble(a,hip,ground){
 const m=a.intent
 if(!m.effort||m.time<.21||a.seat||a.pulledBy||a.grip||npcs.includes(a))return
 const step=a.climb
 if(step&&!step.rough)return
 if(!step&&(!m.stuck||m.blocked<.29||elapsed<a.retry||elapsed-a.support>.18))return
 let target=null,score=Infinity
 for(const f of pieces){
  if(!f.rb||dist(hip.x,hip.z,f)>(f.table?1.62:1.45))continue
  const point=purchase(f,hip,m)
  if(!point||point.y<ground+.13)continue
  const gap=Math.hypot(point.x-hip.x,point.z-hip.z)
  const moving=f.down||f.pulledBy||f.rb.getLinearVelocity().lengthSquared()>.23||f.rb.getAngularVelocity().lengthSquared()>.62
  if(!step&&m.blocked<.15&&!(moving&&gap<.64))continue
  if(!f.table&&people().some(o=>o!==a&&o.seat===f))continue
  const cost=gap+(step&&step.f===f?-.22:0)
  if(cost<score){target={f,point};score=cost}
 }
 if(!target||step&&elapsed-step.start>.8){
  if(step){a.climb=null;a.retry=elapsed+.10}
  return
 }
 const {f,point}=target
 const s=a.climb=step||{rough:true,start:elapsed,base:ground}
 if(!step){m.attempts++;a.nextStep=elapsed+.22}
 s.f=f;s.point=point;s.ux=m.x;s.uz=m.z;s.top=point.y
 s.tuck=clamp((point.y+.87-hip.y)*3,0,1)
 s.advance=clamp((hip.y-point.y+.2)*1.6,.36,1)
 // Loading a loose edge can dislodge it, pulling the climber off balance.
 if(elapsed-a.support<.14&&point.y>hip.y-.68){
  const arm=a.links[m.attempts%2?2:6]
  const hand=arm.n.position.add(V(0,-.21,0).applyRotationQuaternion(arm.n.rotationQuaternion))
  const gap=point.subtract(hand)
  if(gap.lengthSquared()<.19&&elapsed-arm.touch<.12){
   const push=V(-m.x,-1.75,-m.z).scale(m.effort)
   f.rb.applyImpulse(push,point)
   arm.b.applyImpulse(push.negate(),hand)
  }
 }
}

// A level surface can support a normal step. Less predictable supports
// go through tryScramble instead, where contact can knock them away.
const counter={table:false,bar:true,x:2.9,z:6.05}
function surface(f,x,z,pad=0){
 if(f.bar)return Math.abs(x-f.x)<=1.82+pad&&Math.abs(z-f.z)<=.575+pad?1.41:0
 const q=f.root.rotationQuaternion,p=f.root.position
 const up=V(0,1,0).applyRotationQuaternion(q)
 if(up.y<.88)return 0
 const dx=x-p.x,dz=z-p.z
 const h=p.y+((f.table?.81:.53)-dx*up.x-dz*up.z)/up.y
 const d=V(dx,h-p.y,dz).applyRotationQuaternion(q.conjugate())
 if(f.table)return Math.hypot(d.x,d.z)<.59+pad?h:0
 return Math.abs(d.x)<.265+pad&&d.z>-.18-pad&&d.z<.255+pad?h:0
}
function traverse(a,hip,dx,dz,dt){
 const floor=levelFloor(hip.x,hip.z,hip.y-.88),speed=Math.hypot(dx,dz)
 let ground=floor,nearest=null,best=2
 const free=(!a.hard||hip.y>floor+.65&&a.intent.effort>0)&&!a.seat&&!a.grip&&!a.hold&&!a.pulledBy&&!npcs.includes(a)
 const can=free&&a.intent.stuck&&a.intent.blocked>.29&&speed>.34&&elapsed>a.nextStep&&elapsed-a.support<.14
 for(const f of climbables){
  if(inAnnex(hip.x,hip.z)&&Math.abs((f.root?.position.y??.13)-floor)>1)continue;
  const x=f.x-hip.x,z=f.z-hip.z,d=Math.hypot(x,z)
  if(!f.bar&&d>1.45)continue
  const h=surface(f,hip.x,hip.z,.055)
  if(h&&hip.y>h+.38)ground=Math.max(ground,h)
  if(!can||h||a.climb||f.down||f.pulledBy)continue
  const reach=f.bar?.575:f.table?.59:.255
  const run=f.bar?Math.abs(z):d
  if(run>reach+(f.bar||f.table?.64:.84)||run<reach+.03||run-reach>best)continue
  if(f.bar&&Math.abs(x)>1.58)continue
  if((f.bar?z*dz:x*dx+z*dz)<run*speed*(f.bar?.86:.91))continue
  if(!f.bar){
   if(f.rb.getLinearVelocity().lengthSquared()>.23||f.rb.getAngularVelocity().lengthSquared()>.62)continue
   if(people().some(o=>o!==a&&(o.seat===f||dist(f.x,f.z,o)<(f.table?.74:.57))))continue
   if(!f.table&&(V(dx,0,dz).applyRotationQuaternion(f.root.rotationQuaternion.conjugate()).z>speed*.38))continue
  }
  const top=surface(f,f.bar?hip.x:f.x,f.z)
  if(!top||top<hip.y-.55||top>hip.y+.56)continue
  best=run-reach;nearest={f,top}
 }
 if(nearest){
  a.climb={...nearest,start:elapsed,base:ground,ux:dx/speed,uz:dz/speed}
  a.nextStep=elapsed+.96
  for(const foot of a.feet)foot.goal=foot.prev=null
 }
 const step=a.climb
 if(step&&!step.rough){
  const t=elapsed-step.start,f=step.f
  if(!free||f.down||f.pulledBy||t>1.02||speed<.18||dx*step.ux+dz*step.uz<0){
   a.climb=null
  }else{
   const top=surface(f,f.bar?hip.x:f.x,f.z)
   if(!top||ground>step.base+.18&&hip.y>top+.71){
    a.climb=null
   }else{
    step.top=top
    const clearance=hip.y-top
    step.tuck=clamp((.92-clearance)*3.8,0,1)
    step.advance=clamp((clearance-.18)*2.7,.12,1)
   }
  }
 }
 if(a.climb?.rough&&(!a.intent.effort||a.grip||a.pulledBy||a.seat))a.climb=null
 tryScramble(a,hip,ground)
 return ground
}

const climbables=[...pieces,counter]
const HAND_REACH=.245;
function handPoint(a,side,physical=true){
 const n=physical&&a.links?a.links[side?6:2].n:a.fore[side],local=V(0,-HAND_REACH,.008);
 if(physical&&a.links)return n.position.add(local.applyRotationQuaternion(n.rotationQuaternion));
 n.computeWorldMatrix(true);return B.Vector3.TransformCoordinates(local,n.getWorldMatrix())
}
function actorYaw(a){return a.root.rotationQuaternion?.toEulerAngles().y||a.yaw||0}
function mouthPoint(a,physical=true){
 const n=physical&&a.links?a.links[0].n:a.head,p=a.use==='eat'?V(0,.062,.158):V(0,.12,.115);
 if(physical&&a.links)return n.position.add(p.applyRotationQuaternion(n.rotationQuaternion));
 n.computeWorldMatrix(true);return B.Vector3.TransformCoordinates(p,n.getWorldMatrix())
}
function sipTilt(a,amount=a.usePose||0){return a.use==='drink'?(a.sipAngle||0):0}
function armAngles(a,side,target,yaw){
 const q=Q.RotationYawPitchRoll(yaw,0,0),s=a.links[side?5:1].n.position;
 const dir=target.subtract(s),length=dir.length(),d=clamp(length,.14,.35+HAND_REACH-.018);
 if(length<.001)return null;dir.scaleInPlace(1/length);
 const along=(.35*.35-HAND_REACH*HAND_REACH+d*d)/(2*d),height=Math.sqrt(Math.max(.00001,.35*.35-along*along));
 // Elbows bend naturally down/outward, leaving shoulder joints free to react.
 let bend=V(side?.27:-.27,-1,.04).applyRotationQuaternion(q);bend.subtractInPlace(dir.scale(B.Vector3.Dot(bend,dir)));
 if(bend.lengthSquared()<.001)bend=V(0,0,1).applyRotationQuaternion(q);bend.normalize();
 const elbow=s.add(dir.scale(along)).addInPlace(bend.scale(height)),end=s.add(dir.scale(d));
 const angles=v=>{v=v.normalize().applyRotationQuaternion(q.conjugate());return [Math.atan2(-v.z,-v.y),Math.asin(clamp(v.x,-.96,.96))]};
 return [angles(elbow.subtract(s)),angles(end.subtract(elbow))]
}
// A restrained, physically articulated signal for the waiter. This is
// independent of drink/eat/reading state; it never releases a held item.
function beginCallGesture(a){
 a.callGesture={at:elapsed,chair:a.seat}
}
function callGesturePose(a,item){
 const g=a.callGesture;
 if(!g)return null;
 const t=elapsed-g.at;
 if(t<0||t>=1.85||a.hard||a.pulledBy||a.grip||a.busy||!a.seat||a.seat!==g.chair){a.callGesture=null;return null}
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const amount=smooth(t/.48)*smooth((1.85-t)/.56);
 const wave=Math.sin(clamp((t-.48)/.8,0,1)*Math.PI*2)*amount;
 const twoHands=item&&(item.kind==='tray'||item.kind==='plant'||item.kind==='paper'&&a.use==='read');
 const waiter=npcs.find(n=>n.waiter),delta=waiter?Math.atan2(waiter.x-a.x,waiter.z-a.z)-a.yaw:0;
 const turn=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-.52,.52);
 // Busy hands stay where they are; a glance and small nod still signal.
 // Do not change the head target while a sip or bite needs mouth contact.
 return {amount,wave,side:twoHands?0:-1,turn:a.use==='drink'||a.use==='eat'?null:turn}
}
function pastryRotation(yaw,pose=0){return Q.RotationYawPitchRoll(yaw,-.22*pose,-.13*pose)}
function pastryGrip(){return V(.108,.051,.018).scale(.59)}
function pastryTip(f){return V(-.139+.104*(f.bites||0),.057,.069).scale(.59)}
function heldTargets(a,f,yaw){
 const q=Q.RotationYawPitchRoll(yaw,0,0),p=a.root.position,world=v=>p.add(v.applyRotationQuaternion(q));
 const reading=f.kind==='paper'&&a.use==='read',wide=reading||f.kind==='tray'||f.kind==='plant';
 let right=world(V(.22,a.seat?1.36:1.18,.35)),left=null;
 if(wide){const y=reading?1.37:(a.seat?1.31:1.22),z=reading?.39:.40;
  right=world(V(.23,y,z));left=world(V(-.23,y,z))
 }
 if(f.kind==='coffee'&&a.use==='pour'){
  const reach=clamp((a.usePose||0)*1.65,0,1);
  right=B.Vector3.Lerp(right,world(V(.12,1.62,.50)),reach);
  a.sipTarget=right
 }
 if(f.kind==='coffee'&&a.use==='drink'){
  const rot=Q.RotationYawPitchRoll(actorYaw(a),sipTilt(a),0),mouth=mouthPoint(a),lip=CUP_LIP,handle=CUP_GRIP;
  const target=mouth.add(handle.subtract(lip).applyRotationQuaternion(rot));
  right=B.Vector3.Lerp(right,target,a.usePose||0);a.sipTarget=right
 }
 if(f.kind==='croissant'&&a.use==='eat'){
  const rot=pastryRotation(yaw,a.usePose||0),target=mouthPoint(a).add(pastryGrip().subtract(pastryTip(a.eatCycle===Math.floor((elapsed-a.useStart)/1.85)?{bites:f.bites-1}:f)).applyRotationQuaternion(rot));
  // Lead the damped hand slightly to compensate for weight at full flexion.
  target.addInPlace(V(0,.024,-.021).applyRotationQuaternion(q));
  right=B.Vector3.Lerp(right,target,a.usePose||0);a.sipTarget=right
 }
 if(f.kind==='paper'&&!reading)right=world(V(.27,1.07,.20));
 if(['spoon','saucepan','bottle','cloth'].includes(f.kind))right=world(V(.23,1.14,.28));
 if(f.kind==='broom'){
  const wave=a.use==='sweep'?Math.sin((elapsed-a.useStart)*Math.PI*2.7):0;
  right=world(a.use==='sweep'?V(.19+.22*wave,.89,.47):V(.30,1.13,.26));
 }
 if(a.serviceReach)right=a.serviceReach;
 return {right:armAngles(a,1,right,yaw),left:left&&armAngles(a,0,left,yaw)}
}
// A fallen character first folds the legs and braces on hands/knees, then
// shifts over the feet and extends. Only a real, recent limb contact close
// to the supporting surface can advance the rise or supply vertical effort.
function recoveryPose(a,hip,up,alt,v,ground,dt){
 const r=a.recovery??={progress:0,contactTime:0,pitch:null};
 const contacts=[];
 for(const i of [2,4,6,8]){
  const l=a.links[i],foot=i===4||i===8;
  if(elapsed-l.touch>.13)continue;
  const end=l.n.position.add(V(0,foot?-.42:-.207,foot?.035:0).applyRotationQuaternion(l.n.rotationQuaternion));
  const low=foot?Math.min(end.y,l.n.position.y):end.y;
  if(low>ground+(foot?.22:.17)||low<ground-.24)continue;
  const sole=foot&&end.y<=ground+.18&&end.y>=ground-.12&&l.n.position.y-end.y>.18;
  contacts.push({l,end,foot,sole});
 }
 const age=elapsed-a.hit;
 // An actual strong collision breaks the brace rather than letting a person
 // rise through the next impact. Ordinary footfall jitter does not.
 if(age>.3&&a.previous&&Math.hypot(v.x-a.previous.x,v.z-a.previous.z)>1.35){
  r.progress=Math.min(r.progress,.25);r.contactTime=0;a.readyTime=0;
 }
 if(r.pitch===null&&age>.18){
  const heading=up.x*Math.sin(a.yaw)+up.z*Math.cos(a.yaw);
  r.pitch=heading<-.12?-.32:.82
 }
 const feet=contacts.filter(c=>c.foot).length,soles=contacts.filter(c=>c.sole).length;
 if(age>.40&&contacts.length){
  r.contactTime+=dt;
  // Start the weight transfer with any hand/knee support; later extension
  // needs at least one leg underneath the body.
  if(r.progress<.48||feet)r.progress=Math.min(1,r.progress+dt*(r.progress<.48?1.05:1.55));
 }else r.contactTime=Math.max(0,r.contactTime-dt*2);
 const t=clamp(r.progress,0,1),extend=clamp((t-.33)/.67,0,1);
 const smooth=extend*extend*(3-2*extend);
 // Do not pull the torso above the height reachable by the bent support
 // limbs. A lower centre of gravity is maintained until the feet engage.
 const goal=.42+.46*smooth,crouch=1-.94*smooth;
 const initial=r.pitch??.65,fold=clamp(t/.48,0,1);
 const pitch=(initial+(.47-initial)*fold)*(1-smooth);
 return {r,contacts,feet,soles,goal,crouch,pitch,smooth};
}
// Stairs respond to ordinary movement input. The reduced walking pace and
// modest tangent/radial balance assist only operate while on the narrow
// spiral, never create movement after the player releases the stick.
function stairMotion(a,dx,dz){
 const speed=Math.hypot(dx,dz);if(speed<.055||a.hard||a.seat||a.grip||a.pulledBy)return {x:dx,z:dz};
 const p=a.root.position,t=stairFraction(a.x,a.z),top=p.y>-.36&&a.x>1.55&&a.x<3.42&&a.z>7.88&&a.z<9.1,
  bottom=p.y< -2.23&&a.x>.65&&a.x<2.16&&Math.abs(a.z-STAIR.z)<.72;
 const on=t!==null&&Math.abs(p.y-stairPoint(t).y)<.44;
 if(!on&&!top&&!bottom)return {x:dx,z:dz};
 let pace=Math.min(speed,.78),ux=dx/speed,uz=dz/speed;
 if(on&&t>.025&&t<.975){
  const x=a.x-STAIR.x,z=a.z-STAIR.z,r=Math.hypot(x,z),rx=x/r,rz=z/r,tx=-rz,tz=rx;
  const along=ux*tx+uz*tz,radial=ux*rx+uz*rz;
  // A small inward correction supports the feet rather than forcing an
  // automatic route. The intended tangential direction controls ascent
  // or descent and opposite input reverses it immediately.
  if(Math.abs(along)>.20){
   const lateral=clamp(radial*.25+(STAIR.radius-r)*1.9,-.42,.42);
   ux=tx*Math.sign(along)+rx*lateral;uz=tz*Math.sign(along)+rz*lateral;
   pace*=clamp(Math.abs(along)*1.45,.44,1);
  } else {pace*=.46}
 }
 return {x:ux*pace,z:uz*pace}
}
// Sight of a nearby companion, bounded to the existing physical neck joint.
// A seated reader/sipper, a moving or unbalanced character and an NPC using
// a service reach always keep priority over a social glance. No new network
// fields: the existing articulated head quaternion is replicated as before.
function glanceClear(a,b){
 const dx=b.x-a.x,dz=b.z-a.z;
 for(const wall of colliders){
  if(Math.abs(wall.x-(a.x+b.x)/2)>Math.abs(dx)/2+wall.w/2||Math.abs(wall.z-(a.z+b.z)/2)>Math.abs(dz)/2+wall.d/2)continue;
  let lo=.10,hi=.90;
  for(const [o,d,c,w] of [[a.x,dx,wall.x,wall.w],[a.z,dz,wall.z,wall.d]]){
   if(Math.abs(d)<1e-6){if(Math.abs(o-c)>w/2){lo=1;hi=0;break}}else{const x=(c-w/2-o)/d,y=(c+w/2-o)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y))}
   if(hi<lo)break
  }
  if(hi>=lo)return false
 }
 return true
}
function socialGlance(a,company,dt,eligible){
 const g=a.socialLook??={yaw:0,pitch:0,goalYaw:0,goalPitch:0,next:0,target:null};
 if(!eligible){g.goalYaw=g.goalPitch=g.yaw=g.pitch=0;g.next=0;g.target=null;return g}
 if(elapsed>=g.next){
  g.next=elapsed+.14;
  let best=null,score=Infinity,heading=0,distance=0;
  const ay=a.links[0].n.position.y;
  for(const b of company){
   if(b===a||b.hard||b.streetMode||!b.links||!b.root.isEnabled())continue;
   const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
   if(d<.39||d>1.88||Math.abs(a.root.position.y-b.root.position.y)>.68)continue;
   const turn=Math.atan2(Math.sin(Math.atan2(dx,dz)-a.yaw),Math.cos(Math.atan2(dx,dz)-a.yaw));
   if(Math.abs(turn)>1.82)continue;
   const s=d+.18*Math.abs(turn)-(b===g.target?.17:0);
   if(s>=score||!glanceClear(a,b))continue;
   best=b;score=s;heading=turn;distance=d
  }
  g.target=best;
  g.goalYaw=best?clamp(heading,-.66,.66):0;
  g.goalPitch=best?clamp(Math.atan2(ay-best.links[0].n.position.y,Math.max(.42,distance)),-.27,.29):0
 }
 const blend=1-Math.exp(-dt*7.5);
 g.yaw+=(g.goalYaw-g.yaw)*blend;g.pitch+=(g.goalPitch-g.pitch)*blend;
 return g
}
function drive(a,dt,company=people()){
 if(!a.rb)buildPerson(a)
 const b=a.rb,q=a.root.rotationQuaternion,p=a.root.position,v=b.getLinearVelocity()
 const up=V(0,1,0).applyRotationQuaternion(q),hip=p.add(up.scale(.88))
 if(a.grip){
  const point=pointOf(a.grip.target,a.grip.offset)
  a.yaw=Math.atan2(point.x-a.x,point.z-a.z)
 }
 const movement=stairMotion(a,a.wishX||0,a.wishZ||0);
 const nearDoor=a.root.position.y>-.4&&Math.abs(a.x-(KD.x+KD.w*.5))<.70&&Math.abs(a.z-KD.z)<1.12&&(a.z-KD.z)*movement.z<0;
 const pace=Math.hypot(movement.x,movement.z);if(nearDoor&&Math.abs(kitchenDoor.angle)<1.05&&pace>1.1){movement.x*=1.1/pace;movement.z*=1.1/pace}
 const speed=Math.hypot(movement.x,movement.z);
 if(speed>.08&&inShaft(a.x,a.z))a.yaw=Math.atan2(movement.x,movement.z)
 stepUse(a,dt,speed);
 if(a.seat&&speed>.1)stand(a)
 if(up.y<.59)fall(a)
 let c=a.seat,dx=movement.x,dz=movement.z,weight=0
 if(a.grip){dx*=.68;dz*=.68}
 if(a.pulledBy&&!a.hard){dx*=.58;dz*=.58}
 if(a.hold?.startsWith('plant')){dx*=.75;dz*=.75}
 if(c){
  const cq=c.root.rotationQuaternion,offset=hip.subtract(c.root.position).applyRotationQuaternion(cq.conjugate())
  const d=Math.hypot(offset.x,offset.z)
  if(c.down||a.settled&&(c.rb.getLinearVelocity().lengthSquared()>1.35||c.rb.getAngularVelocity().lengthSquared()>6)||a.settled&&d>.32){
   fall(a);c=null
  }else{
   a.yaw=cq.toEulerAngles().y
   const back=offset.z<-.12&&Math.abs(offset.x)<.48&&!a.settled
   const side=offset.x<0?-1:1
   const target=V(back?side*.59:0,0,back?0:.012+clamp((Math.abs(offset.x)-.06)*.8,0,.245)).applyRotationQuaternion(cq)
   const arriving=a.streetArrival&&!a.settled;
   const gain=a.settled?1.25:arriving?Math.min(2.6,.58/Math.max(.01,d)):Math.min(4.4,.92/Math.max(.01,d));
   const ex=c.x+target.x-hip.x,ez=c.z+target.z-hip.z;
   const error=Math.hypot(ex,ez);
   const correction=a.settled?Math.max(0,(error-.035)/Math.max(.001,error)):1;
   dx=ex*gain*correction;dz=ez*gain*correction
   weight=arriving?clamp((.62-d)*2.6,0,1):clamp((.93-d)*3.3,0,1)
   if(!a.settled&&Math.abs(Math.sin((q.toEulerAngles().y-a.yaw)/2))>.16){dx=dz=0}
   if(!a.settled&&d<.19&&Math.abs(offset.y-.62)<.07&&elapsed-a.chairTouch<.13){
    a.settled=true

   }
   if(!a.settled&&elapsed-a.sitStart>(arriving?7:4)){stand(a);c=null;weight=0}
  }
 }
 intent(a,dx,dz,v,dt)
 const ground=traverse(a,hip,dx,dz,dt),alt=hip.y-ground,step=a.climb
 a.floor=ground
 if(step){
  const pace=clamp(speed,1.38,1.78)*step.advance
  dx=step.ux*pace;dz=step.uz*pace
 }
 const age=elapsed-a.hit
 // Re-engage balance only after contact. A fresh impact interrupts the effort.
 let recovery=null;
 if(a.hard){
  // A deliberate high-counter scramble naturally includes a temporary fall
  // while the body is still finding purchase. Preserve that locomotion
  // controller, rather than treating the climb itself as a floor get-up.
  const towardCounter=!npcs.includes(a)&&Math.abs(hip.x-counter.x)<1.75&&Math.abs(hip.z-counter.z)<1.45&&
   (counter.z-hip.z)*dz>0&&Math.abs(dz)>.35;
  if(!step&&!(a.intent.effort&&towardCounter))recovery=recoveryPose(a,hip,up,alt,v,ground,dt);
  scramble(a,hip,up,alt,v,dt)
  const driveScale=1-.48*a.intent.low
  dx*=driveScale;dz*=driveScale
  if(age>.8&&up.y>.965&&alt>.775&&alt<1.05&&(recovery?recovery.r.progress>.88&&recovery.soles&&Math.abs(v.y)<.55:Math.abs(v.y)<.7&&elapsed-a.support<.16))a.readyTime+=dt
  else a.readyTime=0
  if(a.readyTime>.12){a.hard=false;a.lastShock=elapsed;a.jx=a.jz=0;a.recovery=null;recovery=null}
 }
 const m=a.intent,trying=a.hard&&m.effort>0
 const balance=clamp((age-.67)*2,0,1)
 const strength=a.hard?(trying?Math.max(.16+.18*m.effort,balance):balance):1
 const supported=elapsed-a.support<.19
 if(strength>0){
  const crouch=recovery?recovery.crouch:a.hard?clamp((1-up.y)*1.6+(.77-alt),0,1):0
  const rate=(a.stagger>elapsed?.035:a.hard?.075:.19)*strength
  const effort=a.waiter&&a.furnitureTask&&a.grip?.target===a.furnitureTask.f&&!a.hard?.07:0;
  const goal=recovery?recovery.goal:.88-effort-.26*(c?clamp(1-Math.hypot(c.x-hip.x,c.z-hip.z)*4,0,1):0)-.29*crouch
  const lift=clamp((goal-alt)*10+.48,-1.3,2.2)
  const assist=recovery?!!recovery.contacts.length:supported||alt<.3||!!step&&!step.rough
  if(step&&(!step.rough||supported||elapsed-step.start<.23)){
   const rise=clamp((step.top+.97-hip.y)*7,-.8,step.f.bar?4.4:3.5)
   b.applyImpulse(V(0,clamp((rise-v.y)*9,-4,step.rough?18:26),0),p.add(up.scale(1.15)))
  }
  if(assist){
   const dodge=a.hard&&!trying&&age>2.3&&alt<.7?.7:0
   const vertical=step?0:recovery?clamp((lift-v.y)*strength*4.2,-1.8,7.5):clamp(lift-v.y,-1.8,2)*strength*6;
   // The extension reaction is applied only while braced. Load the planted
   // limbs in the opposite direction, so they do not lift with the torso.
   if(recovery&&vertical>0){
    const supports=recovery.feet?recovery.contacts.filter(c=>c.foot):recovery.contacts;
    const load=vertical*.10/supports.length;
    for(const contact of supports)contact.l.b.applyImpulse(V(0,-load,0),contact.end)
   }
   b.applyImpulse(V((dx+dodge*Math.cos(age*2)-v.x)*rate*(a.pulledBy?4:25),vertical,(dz+dodge*Math.sin(age*2)-v.z)*rate*(a.pulledBy?4:25)),p.add(up.scale(1.145)))
  }
  const yaw=a.yaw,pace=Math.hypot(dx,dz)
  const moving=!c&&(!a.hard||trying&&m.low<.31)&&pace>.08
  const travel=Math.min(pace,.4+Math.hypot(v.x,v.z))
  a.stride+=(moving?Math.min(1,travel/1.65)-a.stride:-a.stride)*.24
  a.cadence=5.1+3.35*travel
  if(moving)a.walk+=dt*a.cadence
  else {a.walk=0;a.feet[0].goal=a.feet[1].goal=null}
  const swing=a.stride,roll=Math.cos(a.walk)*swing
  const crawl=trying?m.low*(1-.66*balance):0
  let brace=0
  if(m.effort&&!step&&!a.hard&&!c&&!a.hold){
   for(const f of climbables){
    const x=f.bar?clamp(hip.x,1.1,4.7)-hip.x:f.x-hip.x,z=f.z-hip.z
    const depth=x*m.x+z*m.z,side=Math.abs(x*m.z-z*m.x)
    if(depth>0&&side<(f.table?.77:.49))brace=Math.max(brace,clamp(((f.table||f.bar?1.35:1.04)-depth)*3,0,1))
   }
  }
  const pitch=recovery?recovery.pitch+crawl*.38:brace*.17+(step?.18*step.tuck:0)+crawl*.87+crouch*.48+weight*.05+swing*.12+effort*1.7
  steer(b,q,Q.RotationYawPitchRoll(yaw+.105*roll,pitch,.065*roll),strength*(a.stagger>elapsed?.09:.36),a.hard?4:7)
  a.sipTarget=null;
  const item=a.hold&&!a.grip&&!a.hard&&!step?heldProp(a):null;let targets=item?heldTargets(a,item,yaw):a.waiter&&a.furnitureTask&&a.grip&&!a.hard&&!step?furnitureHands(a,yaw):a.serviceReach&&!a.hard&&!step?{right:armAngles(a,1,a.serviceReach,yaw)}:null;
  // Retract the empty palm towards the chest before lowering it past
  // a tabletop. Returning directly from the last bite sweeps cups away.
  if(!targets&&c&&!a.hold&&!a.hard&&a.biteAt!=null&&elapsed-a.biteAt<1.1){
   const t=clamp((elapsed-a.biteAt)/.85,0,1);
   const rest=V(.23,1.31,.16).applyRotationQuaternion(Q.RotationYawPitchRoll(yaw,0,0)).add(a.root.position);
   targets={right:armAngles(a,1,B.Vector3.Lerp(mouthPoint(a),rest,t*t*(3-2*t)),yaw)}
  }
  const signal=callGesturePose(a,item);
  const reaction=a.splashGesture,shockAge=reaction?elapsed-reaction.at:9;
  const shock=!a.hard&&!step&&!a.grip&&!a.pulledBy&&shockAge>=0&&shockAge<1.25?
   Math.min(1,shockAge*13,(1.25-shockAge)*2.5):0;
  if(reaction&&shockAge>=1.25)a.splashGesture=null;
  if(shock&&!targets?.left){
   // Aim the unoccupied palm toward the near temple. A bounded physical
   // reach, rather than an angle-only pose, makes the surprise visible.
   const sideQ=Q.RotationYawPitchRoll(yaw,0,0);
   const guard=a.links[0].n.position.add(V(-.25,.11,.20).applyRotationQuaternion(sideQ));
   const rest=a.root.position.add(V(-.23,1.16,.16).applyRotationQuaternion(sideQ));
   const point=B.Vector3.Lerp(rest,guard,shock),aim=armAngles(a,0,point,yaw);
   if(aim){
    targets={...targets,left:aim};
    const l=a.links[2],hand=handPoint(a,0),vel=l.b.getLinearVelocity().add(B.Vector3.Cross(l.b.getAngularVelocity(),hand.subtract(l.n.position)));
    const force=point.subtract(hand).scale(230).subtract(vel.subtract(b.getLinearVelocity()).scale(18));
    if(force.lengthSquared()>37*37)force.normalize().scaleInPlace(37);
    const impulse=force.scale(dt);l.b.applyImpulse(impulse,hand);b.applyImpulse(impulse.scale(-1),a.links[1].n.position)
   }
  }
  // A small damped physical hand motor corrects the angular solver when
  // the elbow is deeply flexed. No arm or cup teleport; contacts persist.
  if(a.sipTarget&&(a.use==='drink'||a.use==='eat'||a.use==='pour')){
   const fore=a.links[6],hand=handPoint(a,1),gap=a.sipTarget.subtract(hand);
   const v=fore.b.getLinearVelocity().add(B.Vector3.Cross(fore.b.getAngularVelocity(),hand.subtract(fore.n.position)));
   const motion=v.subtract(b.getLinearVelocity());
   const force=gap.scale(a.use==='eat'?340:160).subtract(motion.scale(a.use==='eat'?22:15));
   if(force.lengthSquared()>60*60)force.normalize().scaleInPlace(60);
   const impulse=force.scale(dt);fore.b.applyImpulse(impulse,hand);b.applyImpulse(impulse.scale(-1),a.links[5].n.position);
  }
  const glance=socialGlance(a,company,dt,!a.hard&&!step&&!a.grip&&!a.pulledBy&&!a.use&&!a.serviceReach&&!signal&&!shock&&!moving&&(!c||a.settled)&&a.mind?.mode!=='inspect'&&Math.hypot(v.x,v.z)<.30);
  for(let i=0;i<a.links.length;i++){
   const l=a.links[i],right=i>4,side=right?1:-1
   const phase=-Math.cos(a.walk+.55)*side*swing*(a.grip?(dx*Math.sin(yaw)+dz*Math.cos(yaw))/Math.max(.1,pace):1),raise=Math.max(0,-Math.sin(a.walk)*side)*swing
   let x=0,z=0
   switch((i-1)%4){
    case 0:x=-.72*phase-.48*weight-.86*crouch-(right&&a.hold?.94:0);z=side*(.12+.35*crouch);break
    case 1:x=-.72*phase-.83*weight-1.27*crouch-(right&&a.hold?1.2:.18+.32*swing);z=.16*side;break
    case 2:x= .44*phase-.87*raise-1.53*weight-1.09*crouch-.055;z=.055*side;break
    case 3:x= .34*phase+.81*raise+.08+.76*crouch;z=.04*side;break
   }
   if(c&&a.settled&&(i===4||i===8)){x=.04;z=.025*side}
   if((i===1||i===2||i===5||i===6)&&!step&&!a.hard&&!c){
    const elbow=i===2||i===6
    const swingAngle=-.95*phase+.16*side*Math.sin(a.walk+.5)*swing
    x=swingAngle-(elbow?.2+.54*swing+.25*Math.max(0,phase):0)
    z=side*(.1+.16*Math.abs(phase))
    x+=brace*((elbow?-1.28:-.94)-x)

   }
   if(recovery&&i>0){
    const low=1-recovery.smooth;
    if((i-1)%4===0){x=-.91*low;z=side*(.16+.25*low)}
    if((i-1)%4===1){x=-1.14*low-.18;z=side*.12}
    if((i-1)%4===2)x=-1.12*low-.055;
    if((i-1)%4===3)x=.18+1.08*low;
   }
   if(crawl>0&&i>0){
    const beat=side*Math.sin(m.phase)
    const targets=[-1.92-.8*beat,-2.1-.62*beat,-.58+.83*beat,.83+.65*beat]
    x+=(targets[(i-1)%4]-x)*crawl
    z+=side*.21*crawl
   }
   if(a.grip&&(i===5||i===6)){
    const reach=pointOf(a.grip.target,a.grip.offset).subtract(a.links[5].n.position)
    x=clamp(Math.atan2(-Math.hypot(reach.x,reach.z),-reach.y),-2,-.28)+(i===5?.13:-.13)
    z=-.22
   }
   if(step&&i>0){
    const t=step.tuck
    const reach=step.rough?side*Math.sin(m.phase+6*(elapsed-step.start))*.44:0
    switch((i-1)%4){
     case 0:x=-1.17*t-reach;break
     case 1:x=-1.38*t-reach;break
     case 2:x=-(right?1.52:1.21)*t+reach;break
     case 3:x=(right?.32:.91)*t;break
    }
   }
   if(a.usePose&&!a.hard&&!step&&i===0)x+=(a.use==='read'?.24:a.use==='drink'?.21:a.use==='eat'?.09:0)*a.usePose;
   const aim=i===1?targets?.left?.[0]:i===2?targets?.left?.[1]:i===5?targets?.right?.[0]:i===6?targets?.right?.[1]:null;
   if(aim){x=aim[0];z=aim[1]}
   if(!step&&moving&&(i===4||i===8))stepLeg(a,l,i===4?0:1,hip,yaw,dx,dz,dt)
   let facing=yaw
   if(i===0){facing+=glance.yaw;x+=glance.pitch}
   if(i===0&&a.mind?.mode==='inspect'&&a.mind.look){
    const look=a.mind.look,delta=Math.atan2(look.x-a.x,look.z-a.z)-yaw
    facing+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-.73,.73)
    if(look.hard||look.down)x=.27
   }
   let target=Q.RotationYawPitchRoll(facing,x,z)
   if(shock&&i===0){
    const turn=reaction.turn||.36;
    target=Q.Slerp(target,Q.RotationYawPitchRoll(yaw-turn*.42,-.28,-Math.sign(turn)*.10),shock)
   }
   if(signal&&i===0&&signal.turn!==null){
    target=Q.Slerp(target,Q.RotationYawPitchRoll(yaw+signal.turn,-.055+.13*signal.wave,0),signal.amount)
   }
   if(signal&&signal.side===-1&&(i===1||i===2)&&!aim){
    // Elbow bent, hand at cheek height and away from the table. Derive
    // forearm rotation from shoulder using the elbow's physical hinge.
    const raised=Q.RotationYawPitchRoll(yaw,-1.76,-.43-.10*signal.wave)
    const gesture=i===1?raised:raised.multiply(Q.RotationAxis(V(1,0,0),-1.12+.11*signal.wave));
    target=Q.Slerp(target,gesture,signal.amount)
   }
   steer(l.b,l.n.rotationQuaternion,target,Math.max(crawl*.43,strength*(aim?.76:c?.65:moving?.62:.38)),aim||c||moving?12:8)
  }
 }
 a.previous=b.getLinearVelocity();a.inX=a.previous.x;a.inZ=a.previous.z
}
function resolvePeople(dt){
 const actors=people()
 for(const a of actors){
  const v=a.rb.getLinearVelocity(),q=a.root.rotationQuaternion,hip=a.root.position.add(V(0,.88,0).applyRotationQuaternion(q))
  a.x=hip.x;a.z=hip.z;a.vx=v.x;a.vz=v.z
  if(a.hard||elapsed-a.lastShock<.5)continue
  const jx=v.x-a.previous.x,jz=v.z-a.previous.z
  const decay=Math.exp(-dt/.08)
  a.jx=a.jx*decay+jx;a.jz=a.jz*decay+jz
  const force=Math.hypot(a.jx,a.jz)
  if(force<.12)continue
  const dx=a.jx/force,dz=a.jz/force
  if(a.grip||a.pulledBy)continue
  const hit=actors.find(o=>o!==a&&Math.abs(a.root.position.y-o.root.position.y)<.88&&dist(a.x,a.z,o)<.74&&(a.x-o.x)*dx+(a.z-o.z)*dz>.15)
  if(hit){
   const into=-(a.inX*dx+a.inZ*dz)
   const severity=Math.max(force,(into+hit.inX*dx+hit.inZ*dz)*.72)
   if(severity<.37)continue
   const knock=severity>(into>1.18?1.68:.88)&&Math.abs((a.x-hit.x)*(a.inZ-hit.inZ)-(a.z-hit.z)*(a.inX-hit.inX))<.58
   tip(a,dx,dz,severity,knock)
   if(!knock)a.stagger=elapsed+.24
   a.jx=a.jz=0
  }else if(Math.hypot(jx,jz)>1.24)fall(a)
 }
}
// A large-object grip stores the contact in the target's own frame so
// pulling an edge can turn or tip the target. Both bodies feel the pull.
const heavy=f=>!!f&&(!!f.parts||f.i<15)
const label=f=>f.parts?'person':f.table?'table':f.i<15?'chair':f.kind
const gripID=f=>f.parts?'person:'+f.id:'piece:'+f.i
function anchor(a,f){
 const q=f.root.rotationQuaternion
 const d=V(a.x-f.root.position.x,0,a.z-f.root.position.z).applyRotationQuaternion(q.conjugate())
 if(f.parts)return V(clamp(d.x,-.135,.135),1.21,clamp(d.z,-.13,.13))
 if(f.table){
  const r=.54/Math.max(.01,Math.hypot(d.x,d.z))
  return V(d.x*r,.76,d.z*r)
 }
 return V(clamp(d.x,-.21,.21),d.z<.05?1.02:.535,d.z<.05?-.235:.19)
}
function pointOf(f,offset){return f.root.position.add(offset.applyRotationQuaternion(f.root.rotationQuaternion))}
function letGo(a){
 if(!a.grip)return
 const f=a.grip.target
 if(f.pulledBy===a)f.pulledBy=null
 a.grip=null;a.hold=null
 if(a===local)held=null
}
function catchObject(a,f,preferredOffset){
 if(f.freeUntil>elapsed||!f.rb||a===f||a.hold||a.pulledBy||f.pulledBy||f.grip||a.seat===f)return
 const offset=preferredOffset||anchor(a,f),point=pointOf(f,offset)
 if(Math.hypot(a.x-point.x,a.z-point.z)>1.22||point.y<a.root.position.y-.55||point.y>a.root.position.y+2.0)return
 wakeRest(f);stand(a);a.grip={target:f,x:f.x,z:f.z,offset,since:elapsed};a.hold=gripID(f);f.pulledBy=a
 if(a===local)held=f;
 if(f.parts)reactVoice(f,'irritation',.44)
}
function pull(a,dt){
 const grip=a.grip,f=grip.target
 if(!f.rb||!a.links||a.hard){letGo(a);return}
 const point=pointOf(f,grip.offset),fore=a.links[6]
 const hand=fore.n.position.add(V(0,-.207,0).applyRotationQuaternion(fore.n.rotationQuaternion))
 const gap=point.subtract(hand),length=gap.length(),time=elapsed-grip.since
 if(a.waiter&&a.furnitureTask?.f===f){
  // The worker has a two-handed hold, including low edges of tipped items.
  // Ordinary hand tension is still applied; only release if truly out of reach.
  if(dist(a.x,a.z,furnitureCenter(f))>1.46){letGo(a);return}
 }else if(length>1.85||time>.6&&length>1.03){letGo(a);return}
 const motion=grip.last?gap.subtract(grip.last).scale(1/dt):V()
 grip.last=gap
 const impulse=gap.scale(9).addInPlace(motion.scale(.47))
 const limit=Math.min(1,time*4)*(f.parts?2.6:(a.furnitureTask?.f===f ? .065 : 1.8))
 if(impulse.length()>limit)impulse.normalize().scaleInPlace(limit)
 fore.b.applyImpulse(impulse,hand)
 f.rb.applyImpulse(impulse.negate(),point)
}
// Select one visible nearby object along the camera's horizontal look direction.
const highlightMaterials=new Map()
let highlighted=null,highlightMeshes=[]
function clearSelection(){
 for(const [m,original] of highlightMeshes)if(!m.isDisposed())m.material=original
 highlighted=null;highlightMeshes=[];selected=null
}
function highlight(f){
 if(f===highlighted)return
 clearSelection();highlighted=selected=f
 if(!f)return
 for(const m of f.root.getChildMeshes(false)){
  if(!m.material||m===f.shade||m.name.includes('contact shadow')||!m.isEnabled())continue
  const original=m.material
  let bright=highlightMaterials.get(original)
  if(!bright){
   bright=original.clone(original.name+' · focus');bright.unfreeze?.()
   if(bright.diffuseColor)bright.diffuseColor.scaleInPlace(1.4)
   if(bright.emissiveColor)bright.emissiveColor.scaleInPlace(1.4)
   highlightMaterials.set(original,bright)
  }
  highlightMeshes.push([m,original]);m.material=bright
 }
}
// Both look and tap use exactly the same range/availability rules.
function eligibleNearby(){
 if(local.hard||local.busy||local.pulledBy||held&&local.seat)return []
 const list=[]
 for(const f of [...things,...people()]){
  if(f===local||f.busy||f.hold?.startsWith("person:")||f.hold?.startsWith("piece:")||f.owner||f.used||f.pulledBy||f.grip||local.seat===f||!f.root.isEnabled())continue
  if(held&&(!chairs.includes(f)||!canSit(local,f)))continue
  const big=heavy(f),p=big?pointOf(f,anchor(local,f)):f.kind==='broom'?pointOf(f,V(0,.55,0)):f.root.position
  const x=p.x-local.x,z=p.z-local.z,d=Math.hypot(x,z)
  if(d>(big?1.04:1.18)||d<.045||p.y<local.root.position.y-.36||p.y>local.root.position.y+1.92)continue
  // A transparent camera wall still prevents reaching an item through it.
  if(colliders.some(c=>c.z<.15||c.z>7.3||Math.abs(c.x)>4.8 ? [0.25,.5,.75].some(t=>Math.abs(local.x+x*t-c.x)<c.w/2&&Math.abs(local.z+z*t-c.z)<c.d/2):false))continue
  if(inAnnex(local.x,local.z)&&doorRay(local.root.position.add(V(0,1,0)),p,.97))continue;
  if(inAnnex(local.x,local.z)&&annexSolids.some(c=>!c.floor&&c.h>1.6&&overlaps(local.root.position.add(V(0,1,0)),p,[V(c.x-c.w/2,c.y-c.h/2,c.z-c.d/2),V(c.x+c.w/2,c.y+c.h/2,c.z+c.d/2)],0,.97)))continue;
  list.push({f,big,x,z,d})
 }
 return list
}
function nearby(eligible=eligibleNearby()){
 const list=[],sin=Math.sin(angle),cos=Math.cos(angle)
 for(const {f,big,x,z,d} of eligible){
  const forward=x*sin+z*cos,side=Math.abs(x*cos-z*sin)
  if(forward<=0||side>forward*.44)continue
  list.push({f,score:side/Math.max(.01,forward)+d*.065+(big?.10:0)})
 }
 return list.sort((a,b)=>a.score-b.score).map(o=>o.f)
}
let tapped=null;
function tapTarget(ray){
 const eligible=eligibleNearby(),roots=new Map(eligible.map(({f})=>[f.root,f]));
 if(!roots.size)return null;
 const hit=scene.pickWithRay(ray,m=>{
  if(!m.isEnabled()||!m.isVisible||m.visibility<.15||!m.material||m.material.alpha<.12||m.name.includes('shade')||m.name.includes('shadow')||m.name.includes('pigeon')||m.name.includes('coffee puddle')||m.name==='falling coffee')return false;
  for(let p=m;p;p=p.parent)if(p===local.root)return false;
  return true
 },false)
 if(!hit?.hit)return null;
 for(let p=hit.pickedMesh;p;p=p.parent)if(roots.has(p))return roots.get(p)
 return null
}
function canvasPoint(x,y){
 if(window.CafeViewport)return window.CafeViewport.point(x,y,canvas);
 const rect=canvas.getBoundingClientRect();return {x:x-rect.left,y:y-rect.top}
}
function selectAt(x,y){
 if(!playing)return;
 const at=canvasPoint(x,y);
 const ray=scene.createPickingRay(at.x,at.y,B.Matrix.Identity(),camera);
 tapped=tapTarget(ray);
 contextualActions()
}

function gripTransform(f,a,physical=true){
 const right=handPoint(a,1,physical),yaw=actorYaw(a),reading=f.kind==='paper'&&a.use==='read',wide=reading||f.kind==='tray'||f.kind==='plant';
 let rot,point=right,grip=V(0,.03,0),scale=1;
 if(wide){
  const left=handPoint(a,0,physical),line=right.subtract(left),span=line.length(),horizontal=Math.hypot(line.x,line.z);
  const side=V(Math.cos(yaw),0,-Math.sin(yaw)),aligned=horizontal>.12&&B.Vector3.Dot(line,side)>.08;
  const direction=aligned?Math.atan2(-line.z,line.x):yaw,roll=aligned?clamp(Math.atan2(line.y,horizontal),-.2,.2):0;
  rot=Q.RotationYawPitchRoll(direction,reading?-1.02:0,roll);
  point=B.Vector3.Center(left,right);grip=reading?V(0,.025,-.145):V(0,f.kind==='plant'?.13:.022,0);
  if(reading)scale=clamp(span/.46,.78,1.18)
 }else if(f.kind==='coffee'){
  const e=a.root.rotationQuaternion?.toEulerAngles()||V(),drinking=a.use==='drink';
  const pour=clamp(((a.usePose||0)-.58)/.42,0,1);
  const steady=steadyCupCarry(a),factor=steady?.25:.48,limit=steady?.105:.18;
  rot=Q.RotationYawPitchRoll(yaw,a.use==='pour'?1.93*pour:drinking?sipTilt(a):clamp(e.x*factor,-limit,limit),clamp(e.z*factor,-limit,limit));grip=CUP_GRIP
 }else if(f.kind==='croissant'){
  rot=pastryRotation(yaw,a.use==='eat'?a.usePose||0:0);grip=pastryGrip()
 }else if(f.kind==='paper'){
  rot=Q.RotationYawPitchRoll(yaw,a.id.startsWith('npc')&&a.seat&&!a.use?0:-1.08,a.id.startsWith('npc')&&a.seat&&!a.use?0:.1);grip=V(.10,.014,-.12)
 }else if(f.kind==='saucepan'){
  rot=Q.RotationYawPitchRoll(yaw+Math.PI/2,0,0);grip=V(.29,.123,0)
 }else if(f.kind==='bottle'){
  rot=Q.RotationYawPitchRoll(yaw,0,0);grip=V(0,.16,0)
 }else if(f.kind==='plate'){
  rot=Q.RotationYawPitchRoll(yaw,0,0);grip=V(.14,.031,0)
 }else if(f.kind==='spoon'){
  rot=Q.RotationYawPitchRoll(yaw,-.20,0);grip=V(0,.02,-.07)
 }else if(f.kind==='broom'){
  // A constant-size broom is always attached to the actual palm, never
  // a stretched visual that appears only during a cleaning task.
  const sweeping=a.use==='sweep'&&a.sweepTarget,lowering=a.waiter&&a.serviceReach&&!sweeping;
  const gripHeight=sweeping||lowering?1.08:.91;
  grip=V(0,gripHeight,0);
  let dir=V(-.10,1,-.16).applyRotationQuaternion(Q.RotationYawPitchRoll(yaw,0,0)).normalize();
  if(sweeping){
   const [x,z]=a.sweepTarget,floor=levelFloor(x,z,a.root.position.y)+.005;
   const wave=Math.sin((physical||ownerSim?elapsed-a.useStart:performance.now()/1000)*Math.PI*2.7);
   const b=V(x+Math.cos(yaw)*wave*.22,floor+.02,z-Math.sin(yaw)*wave*.22);
   const v=right.subtract(b),horizontal=Math.hypot(v.x,v.z),dy=clamp((right.y-floor-.02)/gripHeight,.25,1),r=Math.sqrt(Math.max(0,1-dy*dy));
   dir=horizontal>.001?V(v.x/horizontal*r,dy,v.z/horizontal*r):V(0,1,0)
  }
  const axis=B.Vector3.Cross(V(0,1,0),dir),tilt=axis.lengthSquared()<.00001?originQ():Q.RotationAxis(axis.normalize(),Math.acos(clamp(dir.y,-1,1)));
  rot=tilt.multiply(Q.RotationYawPitchRoll(yaw,0,0))
 }else rot=Q.RotationYawPitchRoll(yaw,0,0);
 return {position:point.subtract(grip.applyRotationQuaternion(rot)),rotation:rot,scale}
}
function carry(f,a,dt){
 let g=gripTransform(f,a,true);
 if(f.kind==='coffee'){
  const age=drinkAge(a),mouth=mouthPoint(a),lip=g.position.add(CUP_LIP.applyRotationQuaternion(g.rotation));
  const near=B.Vector3.Distance(lip,mouth)<.14,active=a.use==='drink'&&age>=.68&&age<=1.98;
  const tilt=near&&active&&f.sipRemaining>0&&f.liquid.fill>.001?-clamp(.12+1.30*(1-f.liquid.fill),.28,1.4):0;
  a.sipAngle=(a.sipAngle||0)+(tilt-(a.sipAngle||0))*(1-Math.exp(-dt*12));
  g=gripTransform(f,a,true)
 }
 const carryPoint=f.kind==='broom'?g.position.add((f.tidyCenter||V(0,.25,0)).applyRotationQuaternion(g.rotation)):g.position;
 const previous=f.lastCarry;
 f.root.position.copyFrom(g.position);f.root.rotationQuaternion.copyFrom(g.rotation);
 if(previous){f.holdVelocity=carryPoint.subtract(previous).scale(1/Math.max(.001,dt));if(f.holdVelocity.length()>4.5)f.holdVelocity.normalize().scaleInPlace(4.5)}
 else {f.holdVelocity=V();if(f.liquid){f.liquid.v.setAll(0);f.liquid.slosh.setAll(0)}}
 f.lastCarry=carryPoint.clone();
 if(f.kind==='croissant'&&a.use==='eat'){
  const age=elapsed-a.useStart,cycle=Math.floor(age/1.85),phase=age%1.85;
  const bitePoint=g.position.add(pastryTip(f).applyRotationQuaternion(g.rotation));
  if(cycle!==a.eatCycle&&phase>=.71&&phase<=1.12&&(a.usePose||0)>.67&&B.Vector3.Distance(bitePoint,mouthPoint(a))<.065){
   a.eatCycle=cycle;noteBite(a);croissantBites(f,(f.bites||0)+1);
   if(f.bites===3){
    // Explicitly consume the same finite-stock item. It is not another
    // break/replacement event; dropping part of a pastry remains possible.
    f.used=true;f.owner=null;f.replaceAt=0;f.delivered=null;f.lastCarry=f.holdVelocity=null;f.root.setEnabled(false);
    a.hold=null;endUse(a);if(a===local)held=null;return
   }
  }
 }
 if(f.kind==='broom'&&a.use==='sweep'&&a.sweepTarget&&elapsed-a.lastSweep>.27){
  const p=f.root.position,ground=levelFloor(p.x,p.z,p.y);
  if(p.y<ground+.22&&p.y>ground-.25&&Math.hypot(p.x-a.x,p.z-a.z)<1.25){
   a.lastSweep=elapsed;const count=clearMessAt(p.x,p.z,.52,ground);
   if(count)send('clean',{by:id,x:p.x,z:p.z,y:ground})
  }
 }
 f.drinking=f.sipContact=false;
 if(f.kind==='coffee'&&a.use==='drink'&&!a.hard&&!a.pulledBy&&!a.grip){
  const age=drinkAge(a),lip=g.position.add(CUP_LIP.applyRotationQuaternion(g.rotation)),gap=B.Vector3.Distance(lip,mouthPoint(a));
  f.sipContact=age>=.68&&age<=2.34&&gap<.15;
  f.drinking=f.sipContact&&age<=1.98&&gap<.125&&Math.abs(a.sipAngle||0)>.16
 }
}
function heldVisual(f,a){
 const g=gripTransform(f,a,false);
 f.root.position.copyFrom(g.position);f.root.rotationQuaternion.copyFrom(g.rotation);
 if(f.openPaper)f.openPaper.scaling.x=g.scale
}
function releaseHeld(f){
 if(f.openPaper&&f.owner&&!f.used){
  f.flight=1.6;f.paperMotion.descending=false;paperSound(f,.52)
 }
 // The exact last visible grip location becomes the dynamic body's origin.
 // Carry velocity is inherited on drops and on disconnects/falls.
 f.owner=null;f.drinking=f.sipContact=false;f.sipRemaining=0;paperOpen(f,false);
 if(!f.used&&!f.rb){
  if(f.kind==='broom'){
   const base=f.root.position,ground=levelFloor(base.x,base.z,base.y),lowest=objectLowest(f);
   // The held brush can graze the floor during a sweep; do not create a
   // rigid body already penetrating the pavement and catapult it upward.
   if(lowest<ground+.005)base.y+=ground+.005-lowest;
   makeItemBody(f,true);
   if(f.holdVelocity){
    const v=f.holdVelocity.clone();v.y=clamp(v.y,-1.25,.25);
    const horizontal=Math.hypot(v.x,v.z);if(horizontal>1.65){v.x*=1.65/horizontal;v.z*=1.65/horizontal}
    f.rb.setLinearVelocity(v)
   }
  }else{makeItemBody(f);if(f.holdVelocity)f.rb.setLinearVelocity(f.holdVelocity)}
 }
 f.lastCarry=null;f.holdVelocity=null
}
function request(op,f){
 if(authority())act(local,op,f)
 else send('act',{by:id,op,i:f?.i,person:f?.parts?f.id:undefined,visit:op==='callWaiter'||op.startsWith('order')?local.waiterVisitSerial:undefined})
}
function act(a,op,f){
 if(a?.pulledBy&&op==='escape'){letGo(a.pulledBy);a.freeUntil=elapsed+1.5;return}
 if(!a||a.hard&&op!=='drop')return
 if(op==='stand'){stand(a);return}
 if(op==='callWaiter'){callWaiter(a);return}
 if(['orderCoffee','orderCroissant','orderBoth'].includes(op)){acceptOrder(a,op);return}
 if(op==='sit'){if(!a.seat&&canSit(a,f))sit(a,f);return}
 if(op==='sweep'){if(!Math.hypot(a.wishX||0,a.wishZ||0)||Math.hypot(a.wishX||0,a.wishZ||0)<.15)startSweep(a);return}
 if(op==='read'||op==='pour'||op==='drink'||op==='eat'||op==='stopRead'){
  if(a.grip||a.pulledBy)return;
  const item=heldProp(a);
  if(op==='stopRead'){if(a.use==='read')endUse(a);return}
  if(!item||a.use||Math.hypot(a.wishX||0,a.wishZ||0)>.15)return;
  if(op==='read'&&item.kind==='paper'||(op==='drink'||op==='pour')&&item.kind==='coffee'&&item.liquid.fill>.001||op==='eat'&&item.kind==='croissant'&&(item.bites||0)<3){
   a.use=op;a.useStart=elapsed;a.usePose=0;a.sipAngle=0;if(op==='drink'){a.drinkTempo=a.id.startsWith('npc')?1.68:1;item.sipTempo=a.drinkTempo;item.sipRemaining=.26;}if(op==='eat'){a.eatCycle=-1;a.eatDuration=(3-(item.bites||0))*1.85}
  }
  return
 }
 if(a.grip){
  if(op==='drop'){
   const f=a.grip.target
   letGo(a)
  }
  return
 }
 if(op==='grab'){
  if(heavy(f)){catchObject(a,f);return}
  if(!f||f.i<15||a.hold||f.owner||f.used||f.root.position.y<a.root.position.y-.5||f.root.position.y>a.root.position.y+1.95||dist(a.x,a.z,f.kind==='broom'?pointOf(f,V(0,.55,0)):f.root.position)>1.55)return
  endUse(a);releaseBody(f);f.lastCarry=null;f.holdVelocity=null;f.delivered=null;a.hold=f.id;f.owner=a.id;if(f.openPaper){f.flight=0;paperSound(f,.45)}if(a===local)held=f;return
 }
 const p=props.find(o=>o.owner===a.id)
 if(!p)return
 if(op!=='drop')return
 endUse(a);releaseHeld(p)
 a.hold=null;if(a===local)held=null
}
// Contact callbacks flag impacts. Dispose bodies only after Havok has
// finished resolving the step, and replicate the break as object state.
const fragments=[]
const fragile=f=>f.kind==='coffee'||f.kind==='plant'
function makeItemBody(f,released=false){
 const broom=f.kind==='broom';
 f.rb=rigid(f.root,broom&&released?f.heldShape:f.shape,f.mass);
 f.restLocked=false;f.quietTime=0;f.releaseGrace=broom&&released?elapsed+.20:0;
 if(f.i<15){f.rb.furniture=true;f.tidyCenter=f.rb.getMassProperties().centerOfMass}
 if(broom){
  const mass=f.rb.getMassProperties();f.tidyCenter=mass.centerOfMass;
  // Slender compound shapes can generate enormous roll from a tiny
  // hand/ground contact. A modest inertia floor approximates the bristles.
  mass.inertia.y=Math.max(.012,mass.inertia.y);
  f.rb.setMassProperties(mass);f.rb.setAngularDamping(2.35);f.rb.setLinearDamping(.38)
 }
 if(!fragile(f))return
 f.crack=false;f.dropSpeed=0
 f.rb.setCollisionCallbackEnabled(true)
 f.rb.getCollisionObservable().add(e=>{
  if(!f.owner&&e.collidedAgainst.transformNode.isFloor&&f.dropSpeed>2)f.crack=true
 })
}
function scatter(f,p){
 if(f.liquid){coffeeDrip(f,f.liquid.fill);f.liquid.fill=0;f.liquid.mesh.setEnabled(false)}
 cafeAudio?.effect('break',p.x,p.z,.57)
 const floor=levelFloor(p.x,p.z,p.y)
 for(let i=0;i<7;i++){
  if(fragments.length>=56){fragments[0].shard.dispose();fragments.shift()}
  const angle=(i+.18*f.i)*2.4,r=.44+(i%4)*.33,scale=f.kind==='coffee'?CUP_SCALE:1
  const shard=box('chip',p.x,floor+.05,p.z,(.045+.014*(i%3))*scale,.022*scale,.085*scale,f.kind==='coffee'?'white':i<5?'oak':'leaf',null,V(0,angle,0),false)
  fragments.push({shard,floor,v:V(Math.sin(angle)*r,.72+.24*(i%5),Math.cos(angle)*r),life:120})
 }
}
function updateChips(dt){
 for(let i=fragments.length-1;i>=0;i--){
  const s=fragments[i],p=s.shard.position
  s.life-=dt
  if(s.life<=0){s.shard.dispose();fragments.splice(i,1);continue}
  if(s.life<.5)s.shard.scaling.y=.022*s.life*2
  if(s.still)continue
  s.v.y-=9.81*dt;p.addInPlace(s.v.scale(dt));s.shard.rotation.x+=dt*9
  if(p.y<s.floor+.012){
   p.y=s.floor+.012;s.v.y*=-.29;s.v.x*=.54;s.v.z*=.54
   if(s.v.y<.33){s.still=true;s.shard.rotation.x=0}
  }
 }
}
function breakItem(f){
 f.crack=false;f.used=true;f.delivered=null;f.replaceAt=elapsed+15
 scatter(f,f.root.position);queueWitness(null,'break',f.root.position.x,f.root.position.z);releaseBody(f);f.root.setEnabled(false)
}
function replenish(f){
 // Leave the mess where it fell. A replacement comes from the counter.
 if(!f.replaceAt||elapsed<f.replaceAt)return
 f.replaceAt=elapsed+2
 for(const [x,z] of [[1.34,6.36],[1.84,6.36],[2.34,6.40],[2.84,6.40],[3.28,6.40],[4.30,5.86],[4.48,6.40]]){
  const p=V(x,1.425,z)
  if(props.some(o=>!o.used&&B.Vector3.DistanceSquared(p,o.root.position)<.17)||people().some(a=>dist(x,z,a)<.58))continue
  f.used=false;f.replaceAt=0;f.root.position.copyFrom(p);f.root.rotationQuaternion=originQ()
  f.root.setEnabled(true);coffeeReset(f);makeItemBody(f);return
 }
}

// Minimum world-space height of the actual collision shapes. Rest
// stabilization is limited to floor-supported bodies, never suspended
// furniture, objects on a player, or a moving/held item.
function objectLowest(f){
 const p=f.root.position,q=f.root.rotationQuaternion;
 const xx=2*(q.x*q.y+q.z*q.w),yy=1-2*(q.x*q.x+q.z*q.z),zz=2*(q.y*q.z-q.x*q.w);
 const ax=Math.abs(xx),ay=Math.abs(yy),az=Math.abs(zz),rad=Math.sqrt(Math.max(0,1-yy*yy));
 const boxBottom=(x,y,z,w,h,d)=>xx*x+yy*y+zz*z-(ax*w+ay*h+az*d)/2;
 const cylBottom=(y,h,r)=>Math.min(yy*y,yy*(y+h))-rad*r;
 let bottom;
 if(f.kind==='broom')bottom=Math.min(cylBottom(.07,1.15,.022),boxBottom(0,.048,0,.30,.095,.08));
 else if(f.table)bottom=Math.min(cylBottom(.72,.09,.59),cylBottom(0,.08,.24),cylBottom(.08,.64,.055));
 else bottom=Math.min(boxBottom(0,.23,0,.498,.46,.458),boxBottom(0,.49,0,.53,.08,.51),boxBottom(0,.83,-.235,.53,.64,.06));
 return p.y+bottom
}
const restLinear=V(),restAngular=V(),restZero=V();
function quietSeatedSupport(f,actors){
 if(f.kind==='broom'||f.down)return false;
 return actors.some(a=>a.seat&&(a.settled||a.streetArrival&&a.seat===f)&&!a.hard&&!a.grip&&!a.pulledBy&&
  Math.hypot(a.wishX||0,a.wishZ||0)<.08&&(a.seat===f||f.table&&dist(f.x,f.z,a.seat)<1.4))
}
function restingThreat(f,actors,center,radius){
 if(f.pulledBy||actors.some(a=>a.furnitureTask?.f===f))return true;
 if(actors.some(a=>dist(center.x,center.z,a)<radius+.18&&(a.grip||a.pulledBy||a.hard||
  Math.hypot(a.wishX||0,a.wishZ||0)>.055||!a.seat&&Math.hypot(a.vx||0,a.vz||0)>.14)))return true;
 for(const other of pieces){
  if(other===f||!other.rb||dist(center.x,center.z,other)>radius+(other.table?.60:.34))continue;
  if(other.pulledBy||other.rb.getLinearVelocity().lengthSquared()>.13*.13||other.rb.getAngularVelocity().lengthSquared()>.35*.35)return true
 }
 // A dropped/rolling object can strike a resting piece without a nearby
 // character. Check only potentially contacting dynamic props.
 for(const other of props){
  if(other===f||!other.rb||other.owner||other.used||dist(center.x,center.z,other.root.position)>radius+.30)continue;
  if(other.rb.getLinearVelocity().lengthSquared()>.40*.40)return true
 }
 return false
}
function wakeRest(f){
 if(!f.restLocked||!f.rb)return;
 f.restLocked=false;f.quietTime=0;
 hk.setActivationControl(f.rb,B.PhysicsActivationControl.SIMULATION_CONTROLLED)
}
function wakeSeatedFurniture(actors){
 for(const f of pieces)if(f.restLocked&&(!quietSeatedSupport(f,actors)||restingThreat(f,actors,furnitureCenter(f),f.table?1.18:.92)))wakeRest(f)
}
function stabilizeRest(f,actors,dt){
 if(!f.rb||f.owner||f.used||f.pulledBy||actors.some(a=>a.furnitureTask?.f===f)){
  f.quietTime=0;return
 }
 const broom=f.kind==='broom',body=f.rb,p=f.root.position;
 if(f.restLocked)return;
 if(broom&&f.releaseGrace&&elapsed>=f.releaseGrace){body.shape=f.shape;f.releaseGrace=0}
 body.getLinearVelocityToRef(restLinear);body.getAngularVelocityToRef(restAngular);
 const horizontal=restLinear.x*restLinear.x+restLinear.z*restLinear.z,spin=restAngular.lengthSquared();
 // Keep ordinary collision and deliberate pushes completely dynamic.
 // Only a small sustained drift on a supporting surface may be arrested.
 if(horizontal>.075*.075||Math.abs(restLinear.y)>.065||spin>.20*.20||Math.abs(objectLowest(f)-levelFloor(p.x,p.z,p.y))>.045){
  f.quietTime=0;return
 }
 const seated=quietSeatedSupport(f,actors);
 if(!seated&&horizontal<1e-8&&spin<1e-7&&Math.abs(restLinear.y)<.0001){f.quietTime=0;return}
 const center=broom?pointOf(f,f.tidyCenter||V(0,.25,0)):furnitureCenter(f);
 const radius=broom?1.65:f.table?1.18:.92;
 if(restingThreat(f,actors,center,radius)){f.quietTime=0;return}
 f.quietTime=(f.quietTime||0)+dt;
 if(f.quietTime<.32)return;
 // Coulomb-like dead zone for solver jitter. The body remains dynamic;
 // the very next real impact or grab resumes normal physics immediately.
 if(horizontal>1e-8||Math.abs(restLinear.y)>.0001)body.setLinearVelocity(restZero);
 if(spin>1e-7)body.setAngularVelocity(restZero);
 // The ragdoll seat/leg solver produces minute position corrections even
 // with zero velocity. Let only a quiet occupied chair and its nearby
 // table sleep fully; re-activate before any real incoming contact.
 // This is not a static body or a saved transform, and explicit grabs
 // and approaching movers unlock it immediately.
 if(seated&&typeof hk.setActivationControl==='function'){
  hk.setActivationControl(body,B.PhysicsActivationControl.ALWAYS_INACTIVE);f.restLocked=true
 }
}
function simulate(dt){
 elapsed+=dt;streetClock+=dt
 clientStreetStep(dt);
 const actors=people();
 stepKitchenDoor(actors,dt);wakeSeatedFurniture(actors);
 for(const a of actors)drive(a,dt,actors)
 for(const a of actors){if(a.grip)pull(a,dt);if(a.furnitureTask)furnitureAssist(a,dt)}
 for(const p of props)if(p.flight)driftPaper(p,dt);
 for(const p of props)if(p.rb&&fragile(p)&&!p.owner)p.dropSpeed=-p.rb.getLinearVelocity().y
 world._step(dt)
 for(const f of pieces)stabilizeRest(f,actors,dt);
 if(roomBroom.rb&&!roomBroom.owner)stabilizeRest(roomBroom,actors,dt);
 for(const f of pieces){
  const was=f.down;locate(f);
  if(f.down&&!was&&Math.hypot(f.x,f.z)<9&&f.rb.getAngularVelocity().lengthSquared()>.9&&elapsed-(f.lastVoiceTip??-10)>5){
   f.lastVoiceTip=elapsed;queueWitness(null,'break',f.x,f.z)
  }
 }
 resolvePeople(dt);tickVoices()

 for(const p of props){
  if(p.used){replenish(p);continue}
  if(p.owner){const a=people().find(o=>o.id===p.owner);if(a?.links)carry(p,a,dt);else releaseHeld(p)}
  if(!p.owner&&!p.rb)releaseHeld(p);
  if(p.liquid)coffeeStep(p,dt)
  if(!p.rb||p.owner)continue
  if(p.crack){breakItem(p);continue}
  const v=p.root.position
  if(v.y< -3.4||Math.abs(v.x)>5.2||v.z< -5.8||v.z>12.55){releaseBody(p);v.set(0,1,-1);makeItemBody(p)}

 }
}
function locate(f){
 const v=f.root.position,q=f.root.rotationQuaternion
 f.x=v.x;f.z=v.z;f.down=1-2*(q.x*q.x+q.z*q.z)<.76
}

function pass(x,z){if(x< -4.75||x>4.75||z< -5.3||z>7.03)return false;return !colliders.some(c=>Math.abs(x-c.x)<c.w/2+.21&&Math.abs(z-c.z)<c.d/2+.21)}
function advance(a,dx,dz){if(pass(a.x+dx,a.z))a.x+=dx;if(pass(a.x,a.z+dz))a.z+=dz}
const PUBLIC_CAFE='CAFE', CHANNEL_PREFIX='we-are-still-alive-cafe-v023:';
let playing=false,room='',channel=null,client=null,online=false,players=[],host='',id='',start=0,held=null,selected=null,camYaw=0,joy={x:0,y:0},keys={},moveId=null,origin=[0,0],lastNet=0,lastState=0;
let spawned=false,forceFullFrame=false
// One bounded checkpoint per shared café. The short server lease and its
// unbroadcast capability prevent stale former hosts overwriting newer state.
let worldSave=null;
const WORLD_SAVE_EVERY=4000,WORLD_LEASE_MS=28000;
const confirmedLease=(data,requestTime)=>Number.isFinite(data?.expires_at)?Number(data.expires_at)-1000:requestTime+WORLD_LEASE_MS;
const persistentRoom=code=>/^(CAFE|(?:TEST|OPEN|SOCIAL|SERVE|VOICE|PERSIST)[A-Z0-9]{1,24})$/.test(code);
function showJoined(){if(!playing)return;$('menu').hidden=true;$('hud').hidden=false;$('enter').disabled=false;$('status').textContent=''}
const saveKey=f=>f.id||'piece:'+f.i;
const vectorRow=v=>[v.x,v.y,v.z].map(n=>Math.round(n*1000));
const validVector=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isInteger(n)&&Math.abs(n)<32000);
const readVector=v=>V(...v.map(n=>n/1000));
function cafeSnapshot(){
 const objects=things.map(f=>{
  const o={key:saveKey(f),pose:pack(f),used:!!f.used,replace:Math.max(0,Math.min(60,(f.replaceAt||0)-elapsed))};
  if(f.liquid){o.fill=Math.round(f.liquid.fill*1000);o.drunk=Math.round(f.liquid.drunk*1000)}
  if(Number.isFinite(f.bites))o.bites=f.bites;
  return o
 });
 // Persist settled physical mess. Mid-air effects and actor identities are
 // transient; held items retain their actual last position but not ownership.
 return {version:1,objects,npcs:npcs.map(a=>({id:a.id,x:a.x,z:a.z,yaw:a.yaw,seat:a.seat?.i??-1,customerOrdered:!!a.customerOrdered,customerOrderTable:a.customerOrderTable??null,customerOrderRemaining:Math.max(0,Math.min(120,(a.customerOrderUntil||0)-elapsed)),street:a.waiter?undefined:customerStreetState(a)})),
  puddles:coffeeEffects.filter(d=>d.puddle&&d.life>0).slice(0,36).map(d=>({p:vectorRow(d.mesh.position),size:d.size,volume:d.volume,life:d.life,support:d.support?saveKey(d.support):null,local:d.local?vectorRow(d.local):null,diameter:d.mesh.scaling.x})),
  chips:fragments.filter(d=>d.still&&d.life>0).slice(0,56).map(d=>({p:vectorRow(d.shard.position),size:vectorRow(d.shard.scaling),yaw:d.shard.rotation.y,life:d.life,material:d.shard.material.name}))
 }
}
function restoreCafeWorld(state){
 if(!state||state.version!==1||!Array.isArray(state.objects))return false;
 const byKey=new Map(things.map(f=>[saveKey(f),f]));
 for(const o of state.objects.slice(0,150)){
  const f=byKey.get(o?.key),r=o?.pose;
  if(!f||!Array.isArray(r)||r.length!==7||!r.every(n=>Number.isInteger(n)&&Math.abs(n)<32000)||Math.abs(r[0])>10000||r[1]< -3400||r[1]>6000||Math.abs(r[2])>13000||Math.hypot(...r.slice(3))<500)continue;
  releaseBody(f);f.root.position.copyFrom(readVector(r.slice(0,3)));f.root.rotationQuaternion.set(...r.slice(3).map(n=>n/1000)).normalize();
  f.flight=0;f.owner=null;f.goal=null;f.used=!!o.used;f.replaceAt=f.used&&Number(o.replace)>0?elapsed+clamp(Number(o.replace),.01,60):0;f.root.setEnabled(!f.used);paperOpen(f,false);
  if(f.i<15)locate(f);
  if(f.liquid){if(Number.isFinite(o.fill))f.liquid.fill=clamp(o.fill/1000,0,1);if(Number.isFinite(o.drunk))f.liquid.drunk=clamp(o.drunk/1000,0,1);coffeeUpdate(f,0,true)}
  if(typeof croissantBites==='function'&&Number.isInteger(o.bites)&&f.kind==='croissant')croissantBites(f,clamp(o.bites,0,3))
 }
 for(const d of coffeeEffects)d.mesh.dispose();coffeeEffects.length=0;
 for(const d of fragments)d.shard.dispose();fragments.length=0;
 for(const d of Array.isArray(state.puddles)?state.puddles.slice(0,36):[]){
  if(!validVector(d?.p)||!Number.isFinite(d.diameter)||d.diameter<=0||d.diameter>.3)continue;
  const p=readVector(d.p),support=byKey.get(d.support)||null;
  if(support&&!validVector(d.local))continue;
  const mesh=cyl('coffee puddle',p.x,p.y,p.z,d.diameter,.004,d.diameter*.8,coffeeStainMaterial,null,null,false);
  coffeeEffects.push({mesh,puddle:true,support,local:support?readVector(d.local):null,size:clamp(Number(d.size)||.01,.005,.04),volume:clamp(Number(d.volume)||0,0,1),life:clamp(Number(d.life)||1,1,120),v:V(),personHit:true});
 }
 for(const d of Array.isArray(state.chips)?state.chips.slice(0,56):[]){
  if(!validVector(d?.p)||!validVector(d.size)||!['white','oak','leaf'].includes(d.material))continue;
  const p=readVector(d.p),v=readVector(d.size);
  if(v.x<=0||v.y<=0||v.z<=0||Math.max(v.x,v.y,v.z)>.25)continue;
  const shard=box('chip',p.x,p.y,p.z,v.x,v.y,v.z,d.material,null,V(0,Number(d.yaw)||0,0),false);
  fragments.push({shard,still:true,floor:p.y-.012,v:V(),life:clamp(Number(d.life)||1,1,120)})
 }
 held=null;for(const a of allPeople()){a.hold=null;endUse(a)}
 for(const row of Array.isArray(state.npcs)?state.npcs.slice(0,4):[]){
  const a=npcs.find(n=>n.id===row?.id);
  if(!a)continue;
  a.customerOrdered=row.customerOrdered===true;
  a.customerOrderTable=Number.isInteger(row.customerOrderTable)&&tables.some(t=>t.i===row.customerOrderTable)?row.customerOrderTable:null;
  a.customerOrderUntil=elapsed+clamp(Number(row.customerOrderRemaining)||0,0,120);
  if(!a.waiter)restoreStreetRoster(a,row.street);
  if(restoreStreetState(a,row))continue;
  if(!a.waiter){a.streetMode=null;a.streetLeaving=!!row.street?.leaving;a.streetArrival=!!row.street?.arriving;a.streetSide=[1,-1].includes(row.street?.side)?row.street.side:0;a.streetExitSince=elapsed;
   a.streetLeaveAt=elapsed+clamp(Number.isFinite(row.street?.next)?row.street.next:190,0,280);a.root.setEnabled(true)}
  if(![row.x,row.z,row.yaw].every(Number.isFinite)||!pass(row.x,row.z))continue;
  a.x=row.x;a.z=row.z;a.yaw=row.yaw;a.seat=null;a.pose='stand';a.mind=null;
  const chair=chairs.find(c=>c.i===row.seat);
  if(chair&&!chair.down&&dist(a.x,a.z,chair)<1.35&&!npcs.some(n=>n!==a&&n.seat===chair)){a.seat=chair;a.pose='sit'}
  else if(!servicePass(a.x,a.z,a)){
   // Do not rebuild an NPC inside displaced furniture after reloading.
   const x=a.x,z=a.z;
   for(const radius of [.4,.7,1.0,1.4]){
    let found=false;
    for(let i=0;i<8;i++){const xx=x+Math.sin(i*Math.PI/4)*radius,zz=z+Math.cos(i*Math.PI/4)*radius;if(servicePass(xx,zz,a)){a.x=xx;a.z=zz;found=true;break}}
    if(found)break
   }
  }
 }
 return true
}
function worldSaveArgs(s,release,state){return {p_room:s.room,p_token:s.token,p_seq:++s.serial,p_state:state,p_release:release}}
function exitWorldLease(){
 const s=worldSave;if(!s||!s.canWrite)return;
 const args=worldSaveArgs(s,true,cafeSnapshot());s.lease=0;s.canWrite=false;s.closing=true;
 // A keepalive POST can finish even while Safari refreshes/navigates away.
 // The token and serial also make any in-flight older request harmless.
 if(typeof fetch==='function'){
  fetch(LC_CONFIG.url+'/rest/v1/rpc/cafe_world_checkpoint',{method:'POST',keepalive:true,headers:{apikey:LC_CONFIG.key,Authorization:'Bearer '+LC_CONFIG.key,'Content-Type':'application/json'},body:JSON.stringify(args)}).catch(()=>{})
 }else s.client.rpc('cafe_world_checkpoint',args).then(()=>{},()=>{});
}
function tickWorldSave(){
 const s=worldSave;if(!s||s.closing||!online||host!==id||!players.includes(id)||s.pending||Date.now()<s.next)return;
 const now=Date.now(),active=!!s.canWrite;
 s.pending=true;s.next=now+(active?WORLD_SAVE_EVERY:1000);
 const args=active?worldSaveArgs(s,false,cafeSnapshot()):{p_room:s.room,p_token:s.token};
 const name=active?'cafe_world_checkpoint':'cafe_world_claim';
 s.client.rpc(name,args).then(({data,error})=>{
  s.pending=false;
  if(worldSave!==s||s.closing||host!==id){
   // A claim can finish after this visitor has already left or another
   // visitor has won Presence election. Release without changing the world.
   if(!active&&data?.acquired)s.client.rpc('cafe_world_checkpoint',{p_room:s.room,p_token:s.token,p_seq:(data.serial||0)+1,p_state:null,p_release:true}).then(()=>{},()=>{});
   return
  }
  if(error){s.next=Date.now()+1500;console.warn('Café checkpoint unavailable',error.message);return}
  if(active){
   if(data?.saved){s.lease=confirmedLease(data,now);s.revision=data.revision}
   else {s.lease=0;s.canWrite=false;s.owned=false;s.haveFrame=false;s.next=Date.now()+1000}
  }else if(data?.acquired){
   s.serial=data.serial||0;s.revision=data.revision;
   if(!s.haveFrame&&!s.owned)restoreCafeWorld(data.state);
   // A promoted guest already has the live world, including active owners.
   // Never replace that with an older disk checkpoint during a handover.
   s.owned=true;s.canWrite=true;s.lease=confirmedLease(data,now);s.next=Date.now();
   if(!start)start=Date.now();forceFullFrame=true;syncAuthority();showJoined()
  }
 },()=>{s.pending=false;s.next=Date.now()+1500})
}
function send(event,payload){if(channel&&online)channel.send({type:'broadcast',event,payload})}
function pack(f){
 const p=f.root.position,q=f.root.rotationQuaternion
 return [p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(n=>Math.round(n*1000))
}
function follow(f,p){
 if(!Array.isArray(p)||p.length<7||!p.slice(0,7).every(n=>Number.isFinite(n)&&Math.abs(n)<32000))return
 f.goal={p:V(p[0]/1000,p[1]/1000,p[2]/1000),q:new Q(...p.slice(3,7).map(n=>n/1000)).normalize()}
}
function smooth(f,k){
 if(!f.goal)return
 const n=f.root
 B.Vector3.LerpToRef(n.position,f.goal.p,k,n.position)
 Q.SlerpToRef(n.rotationQuaternion,f.goal.q,k,n.rotationQuaternion);
 if(Number.isInteger(f.i)){
  if(B.Vector3.DistanceSquared(n.position,f.goal.p)<.000004)n.position.copyFrom(f.goal.p);
  if(Math.abs(Q.Dot(n.rotationQuaternion,f.goal.q))>.9999995)n.rotationQuaternion.copyFrom(f.goal.q)
 }
}
function getPlayer(uid){
 if(uid===id)return local
 if(!remote.has(uid)){
  const a=actor(uid,parseInt(uid.slice(0,3),16)%9,...spawn[Math.max(0,players.indexOf(uid))])
  a.root.rotationQuaternion=originQ();remote.set(uid,a)
 }
 return remote.get(uid)
}
function listen(ch){
 ch.on('broadcast',{event:'drive'},({payload:p})=>{
  if(!p||host!==id||!players.includes(p.by)||p.by===id||![p.x,p.z,p.yaw].every(Number.isFinite))return
  const a=getPlayer(p.by);a.wishX=clamp(p.x,-2.3,2.3);a.wishZ=clamp(p.z,-2.3,2.3);if(!a.seat)a.yaw=p.yaw;a.seen=performance.now()
 })
 ch.on('broadcast',{event:'act'},({payload:p})=>{
  if(!p||host!==id||!players.includes(p.by)||!start)return
  if(!['drop','escape','grab','sit','stand','read','stopRead','drink','pour','eat','sweep','orderCoffee','orderCroissant','orderBoth','callWaiter'].includes(p.op))return
  const actor=getPlayer(p.by);
  if((p.op==='callWaiter'||p.op.startsWith('order'))&&Number.isInteger(p.visit)&&p.visit!==actor.waiterVisitSerial)return;
  act(actor,p.op,p.op==='grab'&&p.person?people().find(a=>a.id===p.person):Number.isInteger(p.i)?things[p.i]:null)
 })
 ch.on('broadcast',{event:'clean'},({payload:p})=>{
  if(!p||p.by!==host||host===id||![p.x,p.z].every(Number.isFinite)||Math.abs(p.x)>5.5||p.z< -5.8||p.z>12.55)return;
  const y=Number.isFinite(p.y)?p.y:.13;if(y< -3||y>.30)return;clearMessAt(p.x,p.z,.62,y)
 })
 ch.on('broadcast',{event:'frame'},({payload:p})=>{
  if(!p||p.by!==host||host===id||!Number.isFinite(p.seq)||!Array.isArray(p.objects)||!Array.isArray(p.actors))return
  const first=received<0
  if(first&&worldSave&&!p.full)return;
  if(first&&Number.isFinite(p.start)&&p.start)start=p.start
  if(!start||p.seq<=received)return
  if(first)syncAuthority()
  received=p.seq
  if(Number.isFinite(p.kitchenDoor)&&Math.abs(p.kitchenDoor)<=1500){kitchenDoor.target=p.kitchenDoor/1000;if(first)setDoorPose(kitchenDoor.target)}
  if(worldSave)worldSave.haveFrame=true;if(first)showJoined();
  for(const row of p.objects){
   if(!Array.isArray(row)||!Number.isInteger(row[0]))continue
   const f=things[row[0]];if(!f)continue
   follow(f,row.slice(1))
   if(first&&f.goal){f.root.position.copyFrom(f.goal.p);f.root.rotationQuaternion.copyFrom(f.goal.q);if(f.i<15)locate(f)}
   if(!first&&fragile(f)&&f.goal&&!!row[8]!==f.used){
    if(row[8]){scatter(f,f.goal.p);f.replaceAt=elapsed+15}
    else {f.root.position.copyFrom(f.goal.p);f.replaceAt=0}
   }
   if(f.openPaper){
    if(!first&&f.owner!==row[9])paperSound(f,.45);
    f.flight=Number.isFinite(row[10])?clamp(row[10]/1000,0,1.6):0
   }
   f.used=!!row[8];f.owner=row[9];f.root.setEnabled(!f.used);
   if(f.kind==='croissant'&&Number.isInteger(row[10])&&row[10]>=0&&row[10]<=3)croissantBites(f,row[10])
   if(f.liquid&&Number.isInteger(row[10])&&row[10]>=0&&row[10]<=1000){
    const fill=row[10]/1000,l=f.liquid,drunk=Number.isInteger(row[11])&&row[11]>=0&&row[11]<=1000?row[11]/1000:l.drunk;
    const spilled=Math.max(0,l.fill-fill-Math.max(0,drunk-l.drunk));
    if(!first&&!f.used&&spilled>0)coffeeDrip(f,spilled,false);
    if(fill>l.fill+.05){l.slosh.set(0,0,0);l.budget=0}
    l.fill=fill;l.drunk=drunk
   }
  }
  held=props.find(p=>p.owner===id)||null
  for(const row of p.actors){
   if(!Array.isArray(row))continue
   const a=npcs.find(n=>n.id===row[0])||(players.includes(row[0])&&getPlayer(row[0]))
   if(!a)continue
   follow(a,row.slice(1));if(first&&a.goal){a.root.position.copyFrom(a.goal.p);a.root.rotationQuaternion.copyFrom(a.goal.q)}if(a!==local)a.yaw=row[8]
   a.netBitePhase=Number.isFinite(row[24])?row[24]/1000:0;
   if(Number.isFinite(row[25])&&a.lastNetBite!==row[25]&&a.lastNetBite!==undefined)noteBite(a);
   a.lastNetBite=row[25];
   a.vx=row[9];a.vz=row[10];a.hard=!!row[11];a.seat=pieces[row[12]]||null;a.pose=a.seat?'sit':'stand';a.hold=row[13];a.busy=!!row[16];a.use=['read','drink','pour','eat','sweep'].includes(row[17])?row[17]:null;a.sweepTarget=a.use==='sweep'&&Array.isArray(row[20])&&row[20].length===2&&row[20].every(Number.isFinite)?row[20]:null;a.usePose=Number.isFinite(row[18])?clamp(row[18]/1000,0,1):0;a.sipAngle=Number.isFinite(row[19])?clamp(row[19]/1000,-1.4,0):0;a.netJoints=Array.isArray(row[14])&&row[14].length===36&&row[14].every(Number.isFinite)?row[14]:null;
   if(a.seat&&['first','called','visited'].includes(row[21])&&Number.isInteger(row[22])&&row[22]>=0){
    a.waiterChair=a.seat.i;a.waiterVisit=row[21];a.waiterVisitSerial=row[22]
   }else if(!a.seat){a.waiterChair=-1;a.waiterVisit=null}
   if(typeof row[23]==='boolean')a.waiterGreeted=row[23];

   
   
  }
  const street=npcs.find(n=>!n.waiter);
  if(street&&p.clientStreet){
   const s=p.clientStreet, reappearing=street.streetMode==='away'&&s.mode==='inbound';restoreStreetRoster(street,s);if(reappearing&&street.goal){street.root.position.copyFrom(street.goal.p);street.root.rotationQuaternion.copyFrom(street.goal.q);street.x=street.goal.p.x;street.z=street.goal.p.z}const mode=['outbound','away','inbound'].includes(s.mode)?s.mode:null;
   street.streetMode=mode;street.streetSide=[1,-1].includes(s.side)?s.side:0;street.streetWait=elapsed+clamp(Number(s.wait)||0,0,45);
   street.streetLeaveAt=elapsed+clamp(Number(s.next)||0,0,280);street.streetLeaving=!mode&&!!s.leaving;street.streetArrival=!mode&&!!s.arriving;
   street.root.setEnabled(mode!=='away');if(mode){street.seat=null;street.netJoints=null;street.pose='stand'}
   if(p.customerOrdered===false){street.customerOrdered=false;street.customerOrderTable=null;street.customerOrderUntil=0}
  }
  if(Array.isArray(p.birds))receiveBirdFrame(p.birds,first);
  if(p.customerOrdered===true){const customer=npcs.find(n=>!n.waiter);if(customer){customer.customerOrdered=true;if(Number.isInteger(p.customerOrderTable)&&tables.some(t=>t.i===p.customerOrderTable)){customer.customerOrderTable=p.customerOrderTable;customer.customerOrderUntil=elapsed+clamp(Number(p.customerOrderRemaining)||0,0,120)}}}
  if(p.service&&typeof p.service.customer==='string'&&Number.isInteger(p.service.chair)&&Number.isInteger(p.service.table)&&['approach','offer','stock','machine','positionCup','brew','deliver','place'].includes(p.service.phase)){
   service={...p.service,until:elapsed+clamp(Number(p.service.remaining)||0,0,90),since:elapsed-clamp(Number(p.service.age)||0,0,90)}
  }else service=null;
  if(!first&&Array.isArray(p.voices)&&(!Number.isFinite(p.voicesAt)||Math.abs(Date.now()-p.voicesAt)<3000))for(const event of p.voices.slice(0,6))playVoice(event);
  if(local.hold&&!held)held=[...pieces,...people()].find(o=>gripID(o)===local.hold)||null
 })
}
// Replan at a low rate. Score short detours against current furniture,
// other people and the doorway, leaving the solver in charge of contact.
function approach(a,x,z,speed,stop=.38){
 if((z>.3&&a.z<-.28)||(z<-.3&&a.z>.28)){x=0;z=z>0?.55:-.55;stop=.12}
 const d=Math.hypot(x-a.x,z-a.z)
 a.yaw=Math.atan2(x-a.x,z-a.z)
 if(d<stop)return true
 let best=-100
 for(const turn of [0,.56,-.56,1.12,-1.12,1.65,-1.65,2.3,-2.3,Math.PI]){
  const yaw=a.yaw+turn,sx=Math.sin(yaw),sz=Math.cos(yaw)
  let score=Math.cos(turn)*1.6+.35*Math.cos(yaw-(a.route??a.yaw))
  for(const r of [.32,.69,1.02]){
   const px=a.x+sx*r,pz=a.z+sz*r
   if(!pass(px,pz)){score-=5/r;break}
   for(const f of pieces){
    const gap=dist(px,pz,f)-(f.table?.9:.57)
    if(gap<0)score+=gap*6/r
   }
   for(const o of people())if(o!==a)score-=Math.max(0,.77-dist(px,pz,o))*4/r
  }
  if(score>best){best=score;a.routeBest=yaw}
 }
 a.route=a.yaw=a.routeBest
 a.wishX=Math.sin(a.yaw)*speed;a.wishZ=Math.cos(a.yaw)*speed
 return false
}
// Service uses the same fixed .26m grid and neighbour ordering, but stamps
// the few moving circular obstacles into a static wall mask. Rechecking every
// collider and allocating a fresh actor array for each of 1776 cells caused
// periodic main-thread spikes, especially while a waiter carried an order.
function servicePass(x,z,a,actors=people()){
 if(!pass(x,z))return false;
 for(const f of pieces){
  const c=f.down&&a.furnitureTask&&a.furnitureTask.f!==f?furnitureCenter(f):f;
  const r=f.down?(f.table?.72:.53):(f.table?.79:.46);
  if((!f.down||c!==f)&&(x-c.x)**2+(z-c.z)**2<r*r)return false
 }
 for(const o of actors)if(o!==a&&!o.hard&&(x-o.x)**2+(z-o.z)**2<.44*.44)return false;
 return true
}
const serviceGrid={step:.26,x0:-4.68,z0:-5.18,nx:37,nz:48};
const serviceNeighbours=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
function serviceRoute(a,x,z){
 const {step,x0,z0,nx,nz}=serviceGrid,N=nx*nz;
 const X=i=>x0+(i%nx)*step,Z=i=>z0+Math.floor(i/nx)*step;
 // Walls are immutable after world construction. The cached mask is only
 // used by this route planner; current furniture/people are stamped afresh.
 if(!serviceGrid.base){
  const base=new Uint8Array(N);for(let i=0;i<N;i++)base[i]=+pass(X(i),Z(i));
  serviceGrid.base=base;serviceGrid.open=new Uint8Array(N);serviceGrid.prev=new Int16Array(N);serviceGrid.queue=new Int16Array(N)
 }
 const {open,prev,queue}=serviceGrid;open.set(serviceGrid.base);prev.fill(-2);
 const stamp=(x,z,r)=>{
  const x1=Math.max(0,Math.floor((x-r-x0)/step)),x2=Math.min(nx-1,Math.ceil((x+r-x0)/step));
  const z1=Math.max(0,Math.floor((z-r-z0)/step)),z2=Math.min(nz-1,Math.ceil((z+r-z0)/step));
  for(let iz=z1;iz<=z2;iz++){const dz=z0+iz*step-z,dz2=dz*dz;
   for(let ix=x1;ix<=x2;ix++){const dx=x0+ix*step-x;if(dx*dx+dz2<r*r)open[iz*nx+ix]=0}
  }
 };
 for(const f of pieces){
  if(!f.down)stamp(f.x,f.z,f.table?.79:.46);
  else if(a.furnitureTask&&a.furnitureTask.f!==f){const c=furnitureCenter(f);stamp(c.x,c.z,f.table?.72:.53)}
 }
 for(const o of people())if(o!==a&&!o.hard)stamp(o.x,o.z,.44);
 let start=-1,goal=-1,ds=Infinity,dg=Infinity;
 for(let i=0;i<N;i++){
  if(!open[i])continue;
  const px=X(i),pz=Z(i),s=(px-a.x)**2+(pz-a.z)**2,g=(px-x)**2+(pz-z)**2;
  if(s<ds){ds=s;start=i}if(g<dg){dg=g;goal=i}
 }
 if(start<0||goal<0||dg>.45)return [];
 queue[0]=start;let count=1;prev[start]=-1;
 for(let k=0;k<count&&prev[goal]===-2;k++){
  const i=queue[k],cx=i%nx,cz=Math.floor(i/nx);
  for(const [dx,dz] of serviceNeighbours){
   if(cx+dx<0||cx+dx>=nx||cz+dz<0||cz+dz>=nz)continue;
   const j=i+dx+dz*nx;if(!open[j]||prev[j]!==-2)continue;
   if(dx&&dz&&(!open[i+dx]||!open[i+dz*nx]))continue;
   prev[j]=i;queue[count++]=j
  }
 }
 if(prev[goal]===-2)return [];
 const path=[];for(let j=goal;j!==-1;j=prev[j])path.push([X(j),Z(j)]);
 return path.reverse()
}
function serviceWalk(a,x,z,speed=.95,stop=.29){
 const d=Math.hypot(x-a.x,z-a.z);
 if(d<=stop){a.servicePath=null;a.wishX=a.wishZ=0;return true}
 const actors=people();const clear=(px,pz)=>{const d=Math.hypot(px-a.x,pz-a.z);for(let t=.17;t<d;t+=.16)if(!servicePass(a.x+(px-a.x)*t/d,a.z+(pz-a.z)*t/d,a,actors))return false;return true};
 let tx=x,tz=z;
 if(!clear(x,z)){
  let nav=a.servicePath;
  if(!nav||elapsed>=nav.next||Math.hypot(x-nav.x,z-nav.z)>.28){nav=a.servicePath={x,z,next:elapsed+1.1,path:serviceRoute(a,x,z)}}
  if(nav.path.length){let found=false;
   for(let j=nav.path.length-1;j>=0;j--){const [px,pz]=nav.path[j];if(Math.hypot(px-a.x,pz-a.z)>.11&&clear(px,pz)){tx=px;tz=pz;found=true;break}}
   if(!found){const p=nav.path.find(([px,pz])=>Math.hypot(px-a.x,pz-a.z)>.13);if(p)[tx,tz]=p}
  }else {if(a.furnitureTask||a.id.startsWith('npc')&&!a.waiter){a.wishX=a.wishZ=0;return false}return approach(a,x,z,Math.min(speed,.72),stop)}
 }
 const heading=Math.atan2(tx-a.x,tz-a.z),v=Math.min(speed,Math.max(.30,d*1.6));
 a.yaw=heading;a.wishX=Math.sin(heading)*v;a.wishZ=Math.cos(heading)*v;return false
}
// Service depends on the actual displaced furniture, not original slots.
 // The same finite segment test rejects a conversation through a solid wall.
function serviceLine(ax,az,bx,bz){
 const dx=bx-ax,dz=bz-az;
 for(const o of colliders){
  let lo=0,hi=1;
  for(const [p,d,c,r] of [[ax,dx,o.x,o.w/2+.015],[az,dz,o.z,o.d/2+.015]]){
   if(Math.abs(d)<.00001){if(Math.abs(p-c)>r){lo=2;break}}
   else {const a=(c-r-p)/d,b=(c+r-p)/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(hi<lo)break}
  }
  if(hi>=lo&&hi>0&&lo<1)return false
 }
 return true
}
function tableOfChair(c){
 if(!c||c.down)return null;
 return tables.filter(t=>!t.down&&dist(c.x,c.z,t)<SERVICE_TABLE_REACH&&serviceLine(c.x,c.z,t.x,t.z)).sort((a,b)=>dist(c.x,c.z,a)-dist(c.x,c.z,b))[0]
}
function orderCustomer(){return service&&people().find(a=>a.id===service.customer)}
function orderTable(){return service&&things[service.table]}
function orderItem(){return service&&things[service.item]}
function stockReady(p,bit){return !!p&&!p.used&&!p.owner&&p.root.position.x>1.05&&p.root.position.x<4.45&&p.root.position.z>5.50&&p.root.position.z<6.45&&p.root.position.y>1.25&&p.root.position.y<1.65&&p.kind===(bit===COFFEE_ORDER?'coffee':'croissant')&&(bit===COFFEE_ORDER?p.liquid.fill<.03:!(p.bites||0))}
function stockFor(bit){return props.find(p=>stockReady(p,bit))
}
// Each human café visit admits one spontaneous greeting, even if the
// guest stands or changes chairs. After that only an explicit call creates another
// request. Seating serials validate offers only; once accepted, an order
// belongs to the original physical table, not to the customer's pose.
function newWaiterVisit(a,c){
 if(a.id.startsWith('npc'))return;
 a.waiterVisitSerial=(a.waiterVisitSerial||0)+1;
 a.waiterChair=c?.i??-1;a.waiterVisit=c?(a.waiterGreeted?'visited':'first'):null;
}
function waiterVisitState(a){
 if(!a||a.id.startsWith('npc')||!a.seat)return null;
 if(a.waiterChair!==a.seat.i||!['first','called','visited'].includes(a.waiterVisit))newWaiterVisit(a,a.seat);
 return a.waiterVisit
}
function acceptedService(s=service){
 return !!s&&['stock','machine','positionCup','brew','deliver','place'].includes(s.phase)
}
function hasService(a){
 if(!a||!service||service.customer!==a.id)return false;
 // While preparing or delivering, the waiter remembers who ordered and
 // which table they chose. Standing, a fall, or another seat is not a cancellation.
 if(acceptedService())return true;
 return service.chair===a.seat?.i&&
  (a.id.startsWith('npc')||!Number.isInteger(service.visit)||service.visit===a.waiterVisitSerial)
}
function wantsService(a,waiter){
 if(a===waiter||!a.seat||a.hard||a.pulledBy||!tableOfChair(a.seat))return false;
 if(a.id.startsWith('npc'))return !!customerNeedsOrder(a);
 const state=waiterVisitState(a);return state==='first'||state==='called'
}
function callWaiter(a){
 if(!authority()||!a||a.id.startsWith('npc')||!a.seat||a.hard||a.pulledBy||a.busy||!tableOfChair(a.seat)||
    waiterVisitState(a)!=='visited'||hasService(a))return false;
 a.waiterVisit='called';servedAt.delete(a.id);waitingSince.set(a.id,elapsed-2.2);beginCallGesture(a);return true
}
function markWaiterGreeting(){
 const a=orderCustomer();
 if(a&&!a.id.startsWith('npc')&&hasService(a)){waiterVisitState(a);a.waiterVisit='visited';a.waiterGreeted=true}
}
function physicalOffer(a,waiter,range=OFFER_REACH){
 return !!(a&&waiter&&a.seat&&!a.hard&&!a.pulledBy&&!waiter.hard&&!waiter.pulledBy&&dist(a.x,a.z,waiter)<range&&serviceLine(a.x,a.z,waiter.x,waiter.z))
}
function serviceOffer(a){
 const waiter=npcs.find(n=>n.waiter);
 if(!hasService(a)||service.phase!=='offer'||a.hard||a.pulledBy)return false;
 // A replicated authoritative offer must not flicker because a guest's
 // interpolated positions or stock meshes are several frames behind.
 if(!authority()&&typeof service.offerReady==='boolean')return service.offerReady;
 return physicalOffer(a,waiter)
}
function availableOrderMask(){return (stockFor(COFFEE_ORDER)?1:0)|(stockFor(CROISSANT_ORDER)?2:0)}
function orderMask(a){
 if(!serviceOffer(a))return 0;
 return !authority()&&Number.isInteger(service.available)?service.available&3:availableOrderMask()
}
function acceptOrder(a,op){
 if(!authority()||!serviceOffer(a))return false;
 const mask=op==='orderBoth'?3:op==='orderCoffee'?1:2;
 if((orderMask(a)&mask)!==mask)return false;
 markWaiterGreeting();
 const table=orderTable(),chair=things[service.chair];
 service.side=table&&chair?Math.atan2(chair.x-table.x,chair.z-table.z):0;
 service.mask=mask;service.item=-1;service.phase='stock';service.since=elapsed;service.until=elapsed+40;
 const waiter=npcs.find(n=>n.waiter);waiter.servicePath=null;return true
}
function servicePhase(phase,timeout=35){
 service.phase=phase;service.since=elapsed;service.until=elapsed+timeout;
 if(phase==='offer')markWaiterGreeting();
 const waiter=npcs.find(n=>n.waiter);waiter.servicePath=null;waiter.serviceReach=null
}
function finishService(a,waiter){
 if(a&&hasService(a))servedAt.set(a.id,elapsed+(service?.phase==='approach'||service?.phase==='offer'?5:22));
 if(waiter.hold&&orderItem()?.owner===waiter.id)act(waiter,'drop');
 waiter.serviceReach=null;waiter.servicePath=null;service=null
}
function servicePosition(a,t,c,serving=false){
 const base=serving&&Number.isFinite(service?.side)?service.side:Math.atan2(c.x-t.x,c.z-t.z);
 // Once the order is placed the destination is the table, even if no one
 // is sitting there. Do not plan a route against the customer's new position.
 const customer=serving?t:orderCustomer()||c;
 const candidates=[];
 const add=(x,z)=>{
  const gap=dist(x,z,customer);
  if(servicePass(x,z,a)&&(serving||gap<OFFER_ENTER-.12&&serviceLine(x,z,customer.x,customer.z)))candidates.push([x,z,Math.hypot(x-a.x,z-a.z)+gap*(serving?.45:.8)])
 };
 for(const offset of [1.02,-1.02,1.45,-1.45,1.85,-1.85,Math.PI]){
  const radius=serving?.96:1.11,x=t.x+Math.sin(base+offset)*radius,z=t.z+Math.cos(base+offset)*radius;
  add(x,z)
 }
 // A moved chair may no longer admit any of the fixed table-side spots.
 // Search immediately beside the actual seated person as well.
 if(!serving)for(const radius of [.79,1.02,1.25])for(let i=0;i<12;i++){
  const angle=base+i*Math.PI/6;
  add(customer.x+Math.sin(angle)*radius,customer.z+Math.cos(angle)*radius)
 }
 candidates.sort((a,b)=>a[2]-b[2]);
 return candidates[0]?.slice(0,2)||null
}
function tableSurface(t,a,f){
 const angle=Math.atan2(a.x-t.x,a.z-t.z);
 const offsets=[0,.62,-.62,1.25,-1.25,Math.PI];
 for(const d of offsets){
  const x=t.x+Math.sin(angle+d)*.38,z=t.z+Math.cos(angle+d)*.38;
  if(props.some(p=>p!==f&&!p.used&&!p.owner&&Math.abs(p.root.position.y-t.root.position.y-.81)<.22&&Math.hypot(x-p.root.position.x,z-p.root.position.z)<.20))continue;
  return V(x,t.root.position.y+.819-(f.kind==='coffee'?.035:0),z)
 }
 return V(t.x+Math.sin(angle)*.46,t.root.position.y+.83,t.z+Math.cos(angle)*.46)
}
function placeService(a,f,p){
 if(f.owner!==a.id||dist(a.x,a.z,p)>1.45||B.Vector3.Distance(f.root.position,p)>.70)return false;
 // The extended hand reaches the counter/table; release the real item upright
 // on the surface with its rigid body restored. It remains movable by anyone.
 f.root.position.copyFrom(p);f.root.rotationQuaternion.copyFrom(originQ());
 f.holdVelocity=V();releaseHeld(f);a.hold=null;return true
}
function serveCustomer(waiter){
 if(!service){
  if(waiter.hold||waiter.grip||waiter.pulledBy)return false;
  const pending=people().filter(c=>wantsService(c,waiter));
  for(const c of pending)if(!waitingSince.has(c.id))waitingSince.set(c.id,elapsed);
  pending.sort((a,b)=>Number(a.id.startsWith('npc'))-Number(b.id.startsWith('npc'))||(waitingSince.get(a.id)||0)-(waitingSince.get(b.id)||0));
  for(const c of pending){
   if((waiterVisitState(c)!=='called'&&elapsed-waitingSince.get(c.id)<2.2)||(servedAt.get(c.id)||0)>elapsed)continue;
   service={customer:c.id,chair:c.seat.i,visit:c.waiterVisitSerial??null,table:tableOfChair(c.seat).i,phase:'approach',mask:0,item:-1,since:elapsed,until:elapsed+35};break
  }
  if(!service)return false
 }
 const c=orderCustomer(),t=orderTable(),chair=things[service.chair],accepted=acceptedService();
 // A conversation still requires the same seat/visit and a nearby intact
 // table. Do not apply these conversational checks once a meal was accepted.
 if(!t||elapsed>service.until||!accepted&&(!c||!chair||!hasService(c)||c.seat!==chair||c.hard||t.down||chair.down||dist(t.x,t.z,chair)>SERVICE_TABLE_REACH+.10)){finishService(c,waiter);return false}
 waiter.mind.mode='service';let phase=service.phase,f=orderItem();
 // A waiter cannot set dishes on a fallen tabletop. Preparation can still
 // proceed; delivery waits for the real table to become usable again.
 if(accepted&&t.down&&(phase==='deliver'||phase==='place')){
  waiter.wishX=waiter.wishZ=0;waiter.serviceReach=null;
  if(phase==='place')servicePhase('deliver',45);
  return true
 }
 if(phase==='approach'||phase==='deliver'){
  if(phase==='deliver'&&f?.owner!==waiter.id){finishService(c,waiter);return false}
  // Do not wait for an arbitrary waypoint once he is already close enough
  // to talk. Conversely, never open an offer from the opposite end of the table.
  if(phase==='approach'&&physicalOffer(c,waiter,OFFER_ENTER)){
   waiter.wishX=waiter.wishZ=0;waiter.yaw=Math.atan2(c.x-waiter.x,c.z-waiter.z);servicePhase('offer',30);return true
  }
  const pos=servicePosition(waiter,t,chair||t,phase==='deliver');
  if(!pos){waiter.wishX=waiter.wishZ=0;return true}
  if(!serviceWalk(waiter,...pos,.94,phase==='deliver'?.18:.20))return true;
  waiter.yaw=Math.atan2(t.x-waiter.x,t.z-waiter.z);
  if(phase==='approach'){
   if(physicalOffer(c,waiter)){waiter.yaw=Math.atan2(c.x-waiter.x,c.z-waiter.z);servicePhase('offer',30)}
  }else servicePhase('place',4);
  return true
 }
 if(phase==='offer'){
  waiter.wishX=waiter.wishZ=0;
  if(!physicalOffer(c,waiter)){servicePhase('approach',20);return true}
  waiter.yaw=Math.atan2(c.x-waiter.x,c.z-waiter.z);
  if(!availableOrderMask()){
   service.emptySince??=elapsed;
   if(elapsed-service.emptySince>3){finishService(c,waiter);return false}
  }else service.emptySince=null;
  return true
 }
 if(phase==='stock'){
  const bit=service.mask&1?1:2;
  if(!stockReady(f,bit)){f=stockFor(bit);service.item=f?.i??-1}
  if(!f){finishService(c,waiter);return false}
  const p=f.root.position;
  if(!serviceWalk(waiter,p.x,5.16,.96,.26))return true;
  waiter.yaw=Math.atan2(p.x-waiter.x,p.z-waiter.z);
  act(waiter,'grab',f);
  if(f.owner===waiter.id)servicePhase(bit===1?'machine':'deliver',45);
  return true
 }
 if(phase==='machine'){
  if(f?.owner!==waiter.id){finishService(c,waiter);return false}
  if(!serviceWalk(waiter,3.66,5.16,.88,.24))return true;
  waiter.yaw=0;servicePhase('positionCup',4);return true
 }
 if(phase==='positionCup'){
  if(f?.owner!==waiter.id){finishService(c,waiter);return false}
  waiter.yaw=0;waiter.serviceReach=COFFEE_SPOT.add(CUP_GRIP);
  if(elapsed-service.since>.72&&placeService(waiter,f,COFFEE_SPOT)){servicePhase('brew',BREW_SECONDS+3)}
  return true
 }
 if(phase==='brew'){
  if(!f||f.used||f.owner||B.Vector3.Distance(f.root.position,COFFEE_SPOT)>.30){finishService(c,waiter);return false}
  waiter.yaw=0;waiter.serviceReach=V(3.84,1.61,5.68);
  f.liquid.fill=Math.max(f.liquid.fill,CUP.full*clamp((elapsed-service.since)/BREW_SECONDS,0,1));
  if(elapsed-service.since>=BREW_SECONDS){act(waiter,'grab',f);if(f.owner===waiter.id)servicePhase('deliver',45)}
  return true
 }
 if(phase==='place'){
  if(!f||f.owner!==waiter.id){finishService(c,waiter);return false}
  const p=tableSurface(t,waiter,f);
  waiter.yaw=Math.atan2(p.x-waiter.x,p.z-waiter.z);waiter.serviceReach=p.add(f.kind==='coffee'?CUP_GRIP:V(0,.07,0));
  if(elapsed-service.since>.72&&placeService(waiter,f,p)){
   f.delivered=service.customer;service.mask&=~(f.kind==='coffee'?1:2);service.item=-1;
   if(service.mask)servicePhase('stock',45);else finishService(c,waiter)
  }
  return true
 }
 return false
}
// A visible sweeping task consumes existing mess, not an instant global
// reset. Dirty patches and fragments are bounded and await a free waiter.
function clearMessAt(x,z,radius=.62,ground=levelFloor(x,z,.13)){
 let count=0;
 for(let i=coffeeEffects.length-1;i>=0;i--){const d=coffeeEffects[i],p=d.mesh.position;
  if(d.puddle&&!d.support&&Math.abs(p.y-ground)<.23&&Math.hypot(p.x-x,p.z-z)<radius){d.mesh.dispose();coffeeEffects.splice(i,1);count++}
 }
 for(let i=fragments.length-1;i>=0;i--){const f=fragments[i],p=f.shard.position;
  if(f.still&&Math.abs(p.y-ground)<.23&&Math.hypot(p.x-x,p.z-z)<radius){f.shard.dispose();fragments.splice(i,1);count++}
 }
 return count
}
function messNear(x,z){
 return coffeeEffects.some(d=>d.puddle&&!d.support&&d.mesh.position.y<.28&&Math.hypot(d.mesh.position.x-x,d.mesh.position.z-z)<.45)||fragments.some(f=>f.still&&Math.hypot(f.shard.position.x-x,f.shard.position.z-z)<.45)
}
function cancelCleaning(a){
 if(!cleanJob&&roomBroom.owner!==a.id)return;
 if(a.use==='sweep')endUse(a);
 if(roomBroom.owner===a.id)act(a,'drop'); // stays as an actual physical object
 cleanJob=null;a.serviceReach=null;a.servicePath=null
}
function cleanupTarget(a){
 const spots=[];
 for(const f of fragments)if(f.still&&f.shard.position.y>-.25&&f.shard.position.z<7.3&&dist(a.x,a.z,f.shard.position)<5.5){const p=f.shard.position;spots.push({x:p.x,z:p.z,score:dist(a.x,a.z,p)-1.9})}
 for(const d of coffeeEffects)if(d.puddle&&!d.support&&d.mesh.position.y>-.25&&d.mesh.position.y<.28&&d.mesh.position.z<7.3&&dist(a.x,a.z,d.mesh.position)<5){const p=d.mesh.position;spots.push({x:p.x,z:p.z,score:dist(a.x,a.z,p)})}
 spots.sort((a,b)=>a.score-b.score);return spots[0]
}
function cleaningPhase(phase,seconds=30){
 cleanJob.phase=phase;cleanJob.start=elapsed;cleanJob.until=elapsed+seconds;
 const a=npcs.find(n=>n.waiter);a.serviceReach=null;a.servicePath=null
}
function messTask(a){
 if(a.grip||a.pulledBy||a.hold&&roomBroom.owner!==a.id)return false;
 if(roomBroom.owner&&roomBroom.owner!==a.id){cleanJob=null;return false} // respect players' possession
 if(!cleanJob){
  if(elapsed<(a.mind.nextCleanScan||0)&&roomBroom.owner!==a.id)return false;
  a.mind.nextCleanScan=elapsed+2.5+(Math.sin(elapsed*.7)+1)*1.6;
  const p=cleanupTarget(a);
  if(!p){if(roomBroom.owner===a.id)cleanJob={phase:'return',until:elapsed+35,start:elapsed};else return false}
  else cleanJob={x:p.x,z:p.z,phase:roomBroom.owner===a.id?'approach':'fetch',until:elapsed+35,start:elapsed,tries:0}
 }
 const j=cleanJob;
 if(elapsed>j.until){cancelCleaning(a);a.mind.nextCleanScan=elapsed+12;return false}
 a.mind.mode='clean';
 if(j.phase==='fetch'){
  if(!messNear(j.x,j.z)){cancelCleaning(a);return false}
  const p=roomBroom.root.position,center=p.add(V(0,.58,0).applyRotationQuaternion(roomBroom.root.rotationQuaternion));
  // Reach the shaft itself when it lies sideways, rather than grabbing it
  // remotely. The ordinary inventory action supplies the same object.
  const theta=Math.atan2(a.x-center.x,a.z-center.z);let goal=null;
  for(const d of [0,.75,-.75,1.5,-1.5,Math.PI]){
   const x=center.x+Math.sin(theta+d)*.55,z=center.z+Math.cos(theta+d)*.55;
   if(servicePass(x,z,a)){goal=[x,z];break}
  }
  if(!goal)return true;
  if(!serviceWalk(a,...goal,.88,.28))return true;
  a.yaw=Math.atan2(center.x-a.x,center.z-a.z);
  act(a,'grab',roomBroom);if(roomBroom.owner===a.id)cleaningPhase('approach',32);
  return true
 }
 if(roomBroom.owner!==a.id){cancelCleaning(a);return false}
 if(j.phase==='return'){
  // Carry it back to the same storage corner, lower it, and physically release.
  const h=roomBroom.home,x=h.x+.35,z=h.z-.42;
  if(!serviceWalk(a,x,z,.85,.32))return true;
  a.yaw=Math.atan2(h.x-a.x,h.z-a.z);
  cleaningPhase('setDown',3);return true
 }
 if(j.phase==='setDown'){
  a.yaw=Math.atan2(roomBroom.home.x-a.x,roomBroom.home.z-a.z);
  a.serviceReach=V(a.x+Math.sin(a.yaw)*.27,.90,a.z+Math.cos(a.yaw)*.27);
  if(elapsed-j.start>.82){act(a,'drop');cancelCleaning(a);a.mind.nextCleanScan=elapsed+3.8;return false}
  return true
 }
 if(j.phase==='approach'){
  if(!messNear(j.x,j.z)){cleaningPhase('return',35);return true}
  const angle=Math.atan2(a.x-j.x,a.z-j.z),choices=[];
  for(const offset of [0,.7,-.7,1.4,-1.4,Math.PI]){
   const x=j.x+Math.sin(angle+offset)*.58,z=j.z+Math.cos(angle+offset)*.58;
   if(servicePass(x,z,a))choices.push([x,z])
  }
  if(!choices.length)return true;
  if(!serviceWalk(a,...choices[0],.78,.20))return true;
  a.yaw=Math.atan2(j.x-a.x,j.z-a.z);a.wishX=a.wishZ=0;
  if(Math.hypot(a.vx,a.vz)>.28)return true;
  if(startSweep(a,j.x,j.z))cleaningPhase('sweep',5);
  return true
 }
 if(j.phase==='sweep'){
  a.yaw=Math.atan2(j.x-a.x,j.z-a.z);a.wishX=a.wishZ=0;
  if(a.use==='sweep')return true;
  if(messNear(j.x,j.z)&&j.tries++<1){cleaningPhase('approach',14);return true}
  const next=cleanupTarget(a);
  if(next&&dist(j.x,j.z,next)<1.6&&!messNear(j.x,j.z)){j.x=next.x;j.z=next.z;j.tries=0;cleaningPhase('approach',20)}
  else cleaningPhase('return',35);
  return true
 }
 return false
}
// The waiter tidies physical furniture, not its stored transform. Only the
// host calls this task. No occupied piece or live player's grip is overridden.
function furnitureBusy(f,a){
 if(!f.rb||!f.root.isEnabled()||f.pulledBy&&f.pulledBy!==a)return true;
 return people().some(o=>o!==a&&(o.seat===f||o.grip?.target===f||!o.id.startsWith('npc')&&dist(o.x,o.z,f)<.78&&Math.hypot(o.vx||0,o.vz||0)>.35||
  f.table&&o.seat&&Math.hypot(o.seat.x-f.x,o.seat.z-f.z)<1.35));
}
function furnitureDisplaced(f){
 return f.down||Math.hypot(f.x-f.home.x,f.z-f.home.z)>(f.table?.70:.44);
}
function cancelFurnitureTask(a,retry=8){
 const task=a.furnitureTask;if(!task)return;
 if(a.grip?.target===task.f)letGo(a);
 a.furnitureTask=null;a.wishX=a.wishZ=0;a.servicePath=null;a.serviceReach=null;
 a.furnitureRetry=elapsed+.7;
 if(furnitureDisplaced(task.f))task.f.tidyRetry=elapsed+retry;
 if(retry>=16)reactVoice(a,'irritation',.31)
}
function furnitureHands(a,yaw){
 const f=a.grip.target,offset=a.grip.offset,right=pointOf(f,offset);
 const side=V(Math.cos(yaw),0,-Math.sin(yaw)),left=right.subtract(side.scale(f.table?.34:.26));
 return {right:armAngles(a,1,right,yaw),left:armAngles(a,0,left,yaw)}
}
function furnitureFloor(f){return levelFloor(f.x,f.z,f.root.position.y)}
function furnitureCenter(f){const c=f.tidyCenter||V(0,f.table?.52:.51,0);return pointOf(f,c)}
function handleEdge(a,f){
 const legal=f.table?[V(.52,.76,0),V(-.52,.76,0),V(0,.76,.52),V(0,.76,-.52),V(0,.12,0)]:[V(-.20,.98,-.235),V(.20,.98,-.235),V(-.20,.53,.19),V(.20,.53,.19),V(0,.50,-.22)];
 const hand=a.root.position.add(V(0,.98,0));
 legal.sort((v,w)=>B.Vector3.DistanceSquared(pointOf(f,v),hand)-B.Vector3.DistanceSquared(pointOf(f,w),hand));
 return legal[0]
}
// Guided two-handed handling in three stages: stand the piece up, move it,
// then put it down and check its balance. Every correction goes through
// its existing dynamic body, so collisions and interruptions still matter.
function furnitureAssist(a,dt){
 const task=a.furnitureTask,f=task?.f;
 if(!f?.rb||a.hard||a.pulledBy||f.pulledBy&&f.pulledBy!==a||dist(a.x,a.z,furnitureCenter(f))>1.46)return;
 if(a.grip?.target!==f)return;
 if(furnitureBusy(f,a))return;
 const q=f.root.rotationQuaternion,p=f.root.position,up=V(0,1,0).applyRotationQuaternion(q),v=f.rb.getLinearVelocity();
 const floor=furnitureFloor(f),center=furnitureCenter(f),centerOffset=center.subtract(p),centerGoal=task.phase==='right'?floor+(f.table?.77:.69):floor+centerOffset.y+(task.phase==='move'?.095:.008);
 // Lift enough to free trapped legs. A bounded controller (not transform
 // writes) uses the same rotational steering as the physical characters.
 const rot=task.phase==='right'||task.phase==='settle'||Math.hypot(f.x-f.home.x,f.z-f.home.z)<.40?f.homeRotation:Q.RotationYawPitchRoll(q.toEulerAngles().y,0,0);
 steer(f.rb,q,rot,task.phase==='settle'?.13:.22,task.phase==='right'?3.2:2.45);
 const ySpeed=clamp((centerGoal-center.y)*5,-.65,.85);
 const gravity=task.phase==='settle'?Math.max(0,9.81*(1-(elapsed-task.lowerStart)/1.0)):9.81;
 const fy=clamp(gravity+(ySpeed-v.y)*8,-6,18);
 let vx=0,vz=0;
 if(task.phase==='move'&&task.moveGoal){
  const dx=task.moveGoal[0]-p.x,dz=task.moveGoal[1]-p.z,d=Math.hypot(dx,dz);
  if(d>.035){const speed=Math.min(.62,d*2.7);vx=dx/d*speed;vz=dz/d*speed}
  // Slow down if his hands cannot follow the load.
  if(dist(a.x,a.z,f)>1.18)vx=vz=0
 }
 const horizontal=task.phase==='settle'?8:6.5;
 f.rb.applyImpulse(V(clamp((vx-v.x)*horizontal,-5,5),fy,clamp((vz-v.z)*horizontal,-5,5)).scale(f.mass*dt),center)
}
function furnitureStance(a,f,task){
 const p=furnitureCenter(f),base=Math.atan2(a.x-p.x,a.z-p.z);
 const homeAngle=Math.atan2(f.home.x-p.x,f.home.z-p.z),radius=f.table?.90:.66;
 // A stable accessible stance; do not reselect every AI tick.
 const angles=[base,base+.65,base-.65,base+1.3,base-1.3,homeAngle,homeAngle+1.6,homeAngle-1.6,base+Math.PI];
 for(let n=0;n<angles.length;n++){
  const ang=angles[(n+(task.attempt||0))%angles.length],x=p.x+Math.sin(ang)*radius,z=p.z+Math.cos(ang)*radius;
  if(servicePass(x,z,a)&&!pieces.some(o=>o!==f&&o.down&&dist(x,z,furnitureCenter(o))<(o.table?.60:.39)))return [x,z]
 }
 return null
}
function furnitureHomeClear(f,x,z,allowEscape=false){
 if(!pass(x,z))return false;
 for(const o of pieces){
  if(o===f||!o.root.isEnabled())continue;
  const c=o.down?furnitureCenter(o):o;
  const radius=(f.table?.54:.26)+(o.table?.54:.26)+(o.down?.14:0);
  const d=Math.hypot(x-c.x,z-c.z);
  if(d<radius&&!(allowEscape&&d>Math.hypot(f.x-c.x,f.z-c.z)+.035))return false
 }
 return true
}
function waiterFurnitureTask(a){
 if(!a.waiter||a.hard||a.pulledBy||a.seat){cancelFurnitureTask(a);return false}
 let task=a.furnitureTask;
 if(task&&(furnitureBusy(task.f,a)||elapsed>task.deadline||a.hold&&!a.grip)){
  cancelFurnitureTask(a);return false
 }
 if(!task){
  if(elapsed<(a.furnitureRetry||0)||a.hold)return false;
  a.furnitureRetry=elapsed+1.4;
  // Right the fallen pieces before relocating upright furniture; a table
  // cannot be returned through other pieces still lying on the floor.
  const f=pieces.filter(f=>!furnitureBusy(f,a)&&furnitureDisplaced(f)&&elapsed>=(f.tidyRetry||0)&&
   f.rb.getLinearVelocity().lengthSquared()<.25&&f.rb.getAngularVelocity().lengthSquared()<.6)
   .sort((f,g)=>dist(a.x,a.z,f)+(f.down?-2.4:0)-(dist(a.x,a.z,g)+(g.down?-2.4:0)))[0];
  if(!f)return false;
  task=a.furnitureTask={f,phase:'approach',deadline:elapsed+38,progressAt:elapsed,metric:Infinity,attempt:0};
 }
 const f=task.f,p=f.root.position,q=f.root.rotationQuaternion;
 a.mind&&(a.mind.mode='tidyFurniture');
 const dx=f.home.x-p.x,dz=f.home.z-p.z,remaining=Math.hypot(dx,dz);
 const up=V(0,1,0).applyRotationQuaternion(q);
 if(task.phase==='approach'){
  if(!task.stance||Math.hypot(p.x-task.ox,p.z-task.oz)>.33||elapsed-task.progressAt>4.5){
   if(task.stance){task.attempt++;a.servicePath=null}
   if(task.attempt>5){cancelFurnitureTask(a,16);return false}
   task.stance=furnitureStance(a,f,task);task.ox=p.x;task.oz=p.z;task.progressAt=elapsed
  }
  if(!task.stance){cancelFurnitureTask(a);return false}
  const center=furnitureCenter(f),edge=handleEdge(a,f),hand=pointOf(f,edge),gap=dist(a.x,a.z,center);
  const close=gap<(f.table?1.12:.93)&&dist(a.x,a.z,hand)<.95;
  if(!close&&!serviceWalk(a,...task.stance,.90,.19))return true;
  a.yaw=Math.atan2(p.x-a.x,p.z-a.z);a.wishX=a.wishZ=0;
  catchObject(a,f,edge);
  if(a.grip?.target===f){
   task.phase=up.y<.94?'right':'move';task.progressAt=elapsed;task.metric=Infinity;a.servicePath=null;
   task.side=Math.atan2(a.x-p.x,a.z-p.z)
  }
  return true
 }
 if(task.phase!=='settle'&&a.grip?.target!==f){
  task.phase='approach';task.stance=null;task.progressAt=elapsed;return true
 }
 a.yaw=Math.atan2(p.x-a.x,p.z-a.z);
 if(task.phase==='right'){
  a.wishX=a.wishZ=0;
  if(up.y>.965&&Math.abs(f.rb.getAngularVelocity().length())<1.2){task.phase='move';task.progressAt=elapsed;task.metric=Infinity;a.grip.offset=handleEdge(a,f)}
  else if(elapsed-task.progressAt>5){cancelFurnitureTask(a,12);return false}
  return true
 }
 if(task.phase==='move'){
  if(up.y<.79){task.phase='right';task.progressAt=elapsed;return true}
  // If a neighbouring fallen object occupies the home, lower this one
  // upright where it stands. Address the obstruction before retrying.
  const blocked=!furnitureHomeClear(f,f.home.x,f.home.z);
  // Prefer a nearby temporary parking location when the original place
  // is unavailable. Never settle while overlapping another piece.
  if(blocked&&!task.park){
   const candidates=[];
   for(const radius of [.48,.83,1.18])for(let k=0;k<10;k++){
    const angle=k*Math.PI/5,x=p.x+Math.sin(angle)*radius,z=p.z+Math.cos(angle)*radius;
    if(furnitureHomeClear(f,x,z)&&people().every(o=>o===a||dist(x,z,o)>(f.table?.85:.52)))candidates.push([x,z,Math.hypot(x-f.home.x,z-f.home.z)+radius*.45])
   }
   candidates.sort((a,b)=>a[2]-b[2]);task.park=candidates[0]||[p.x,p.z,0]
  }
  if(!blocked)task.park=null;
  const gx=task.park?.[0]??f.home.x,gz=task.park?.[1]??f.home.z,travel=Math.hypot(gx-p.x,gz-p.z);
  if(travel<.20){
   task.phase='settle';task.lowerStart=elapsed;task.settle=elapsed+2.8;task.moveGoal=null;return true
  }
  if(elapsed-task.progressAt>3.5){
   if(travel>task.metric-.10){task.phase='settle';task.lowerStart=elapsed;task.settle=elapsed+2.8;task.moveGoal=null;return true}
   task.metric=travel;task.progressAt=elapsed
  }
  // Small local detours around neighbouring pieces, instead of pushing
  // straight through them. Keep the waiter on the outside of the load.
  const angle=Math.atan2(gx-p.x,gz-p.z),step=Math.min(.44,travel);
  task.moveGoal=null;
  for(const off of [0,.55,-.55,1.1,-1.1,1.57,-1.57]){
   const x=p.x+Math.sin(angle+off)*step,z=p.z+Math.cos(angle+off)*step;
   if(furnitureHomeClear(f,x,z,true)){task.moveGoal=[x,z];break}
  }
  if(!task.moveGoal){a.wishX=a.wishZ=0;return true}
  const base=task.side,radius=f.table?.91:.73;
  const next=task.moveGoal;
  let choice=null;
  // Walk beside the object, not in its intended path. A small delay gives
  // the waiter space before moving the object into his own feet.
  const ux=next[0]-p.x,uz=next[1]-p.z;
  for(const off of [0,.65,-.65,1.3,-1.3,Math.PI]){
   const heading=base+off,x=p.x+Math.sin(heading)*radius,z=p.z+Math.cos(heading)*radius;
   const xx=x+ux,zz=z+uz;
   if(servicePass(xx,zz,a)&&servicePass(x,z,a)&&Math.hypot(x-next[0],z-next[1])>(f.table?.69:.45)){
    choice=[xx,zz,heading];break
   }
  }
  if(choice){
   const ax=choice[0]-a.x,az=choice[1]-a.z,d=Math.hypot(ax,az);
   task.side=choice[2];
   if(d>.12){const speed=Math.min(1.2,d*2.8);a.wishX=ax/d*speed;a.wishZ=az/d*speed}
   else a.wishX=a.wishZ=0;
   if(Math.hypot(a.x-next[0],a.z-next[1])<(f.table?.76:.54))task.moveGoal=null
  }else {task.moveGoal=null;a.wishX=a.wishZ=0}
  return true
 }
 if(task.phase==='settle'){
  if(dist(a.x,a.z,f)>1.6||elapsed>=task.settle){cancelFurnitureTask(a,remaining<.40?2:6);return false}
  if(elapsed-task.lowerStart<1.25){
   const back=dist(a.x,a.z,f)<(f.table?.98:.76)?.22:0;
   a.wishX=-Math.sin(a.yaw)*back;a.wishZ=-Math.cos(a.yaw)*back;return true
  }
  if(a.grip?.target===f)letGo(a);
  const gap=dist(a.x,a.z,f),back=gap<(f.table?.95:.80)?.52:0;
  a.wishX=-Math.sin(a.yaw)*back;a.wishZ=-Math.cos(a.yaw)*back;
  a.serviceReach=back?null:pointOf(f,handleEdge(a,f));
  return true
 }
 return false
}
// A seated customer is not a roaming obstacle. His actual table and carried
// objects drive a quiet sequence of short activities and ordinary pauses.
function customerState(a){
 const m=a.mind??={next:0,seen:new Map(),mode:'rest'};
 return m.customer??={next:elapsed+3,orderAfter:elapsed+12,readAfter:elapsed+7,readUntil:0,placing:null,seatRetry:0,table:null,avoid:new Map()};
}
function customerTableItems(a,t){
 if(!t||t.down)return [];
 const shared=people().some(o=>o!==a&&!o.id.startsWith('npc')&&o.seat&&tableOfChair(o.seat)===t);
 const home=chairs[0]===a.seat;
 return props.filter(f=>{
  if(f.used||f.owner||!f.rb||!['coffee','croissant','paper'].includes(f.kind))return false;
  if(f.delivered&&f.delivered!==a.id)return false;
  if(shared&&!f.delivered&&!(home&&['coffee0','bread0','paper0'].includes(f.id)))return false;
  const p=f.root.position,h=surface(t,p.x,p.z);
  return !!h&&Math.abs(p.y-h)<.18&&dist(a.x,a.z,p)<1.25&&f.rb.getLinearVelocity().lengthSquared()<.15
 })
}
function customerNeedsOrder(a){
 if(a.waiter||a.streetLeaving||a.streetMode||!a.id.startsWith('npc')||!a.seat||!a.settled||a.hard||a.hold||a.use)return 0;
 const m=customerState(a);
 const table=tableOfChair(a.seat);
 if(!table||elapsed<m.orderAfter||(a.customerOrderTable===table.i&&elapsed<(a.customerOrderUntil||0)))return 0;
 const items=customerTableItems(a,table);
 // Do not monopolize finite stock by continually ordering while food or
 // coffee from the last visit remains on the table.
 if(items.some(f=>f.kind==='coffee'&&f.liquid.fill>.06||f.kind==='croissant'&&(f.bites||0)<3))return 0;
 // Prefer a first leisurely look at the paper, but a paper that cannot
 // be reached must never block a future order indefinitely.
 if(!m.readOnce&&elapsed<m.orderAfter+35&&items.some(f=>f.kind==='paper'))return 0;
 let mask=0;
 // Keep the final item in each finite service stock for a human customer.
 if(props.filter(f=>stockReady(f,COFFEE_ORDER)).length>1)mask|=1;
 if(props.filter(f=>stockReady(f,CROISSANT_ORDER)).length>1)mask|=2;
 return mask
}
const STREET_EXIT_X=4.61,STREET_EXIT_Z=-5.02,STREET_FAR_X=21.0;
const STREET_ROSTER=5;
let streetClock=0;
const streetOffsets=Array(STREET_ROSTER).fill(0);
function setCustomerAppearance(a,i){
 if(!a||!Number.isInteger(i)||i<0||i>=STREET_ROSTER)return;
 streetWalkers[i]?.root.setEnabled(false);
 if(a.appearance===i)return;
 a.appearance=i;a.style=[2,1,3,4,6][i];
 if(humanModels?.ready)humanModels.restyle(a);
 else {
  // Network/texture failures use the same procedural actor fallback as
  // players. Re-dress only while the visitor is offscreen or being restored.
  releaseBody(a);
  const old=a.body,replacement=actor('street fallback',a.style,a.x,a.z,false,i);
  replacement.body.parent=a.root;
  for(const key of ['body','head','arms','fore','legs','shins','parts'])a[key]=replacement[key];
  old.dispose();replacement.root.dispose();
 }
}
function restoreStreetRoster(a,s){
 if(!s)return;
 if(Number.isInteger(s.person)&&s.person>=0&&s.person<STREET_ROSTER)setCustomerAppearance(a,s.person);
 if(Number.isFinite(s.clock)&&s.clock>=0&&s.clock<1e9)streetClock=s.clock;
 if(Array.isArray(s.offsets)&&s.offsets.length===STREET_ROSTER&&s.offsets.every(n=>Number.isFinite(n)&&Math.abs(n)<1e9))s.offsets.forEach((n,i)=>streetOffsets[i]=n);
}

function customerStreetState(a){
 return {mode:a.streetMode||null,side:a.streetSide||0,wait:Math.max(0,Math.min(45,(a.streetWait||0)-elapsed)),
  next:Math.max(0,Math.min(280,(a.streetLeaveAt||190)-elapsed)),leaving:!!a.streetLeaving,arriving:!!a.streetArrival,person:a.appearance??0,clock:+streetClock.toFixed(2),offsets:streetOffsets.map(n=>+n.toFixed(2))}
}
function restoreStreetState(a,row){
 if(a.waiter)return false;
 const s=row.street;
 if(!s||!['outbound','away','inbound'].includes(s.mode)||![1,-1].includes(s.side)||![row.x,row.z,row.yaw].every(Number.isFinite)||
  row.x*s.side<STREET_EXIT_X-.45||Math.abs(row.x)>STREET_FAR_X+.25||row.z< -6.9||row.z>STREET_EXIT_Z+.65)return false;
 releaseBody(a);a.streetMode=s.mode;a.streetSide=s.side;a.streetWait=elapsed+clamp(Number(s.wait)||0,0,45);
 a.streetLeaveAt=elapsed+clamp(Number(s.next)||0,0,280);a.streetLeaving=false;
 a.x=row.x;a.z=row.z;a.yaw=row.yaw;a.root.position.set(a.x,.071,a.z);a.root.rotationQuaternion=Q.RotationYawPitchRoll(a.yaw,0,0);
 a.root.setEnabled(s.mode!=='away');a.seat=null;a.pose='stand';a.hold=null;a.mind=null;a.netJoints=null;return true
}
function beginStreetDeparture(a,side){
 if(a.hold||a.grip||a.pulledBy||a.hard||a.seat||service?.customer===a.id)return false;
 releaseBody(a);a.streetMode='outbound';a.streetSide=side;a.streetLeaving=false;a.streetArrival=false;a.streetExitSince=0;a.netJoints=null;
 a.x=a.root.position.x;a.z=a.root.position.z;a.yaw=side*Math.PI/2;
 a.root.rotationQuaternion=Q.RotationYawPitchRoll(a.yaw,0,0);a.root.position.y=.071;a.wishX=a.wishZ=0;a.vx=side*.95;a.vz=0;
 return true
}
function clientStreetStep(dt){
 const a=npcs.find(n=>!n.waiter);if(!a?.streetMode)return;
 if(a.streetMode==='away'){
  if(elapsed<a.streetWait)return;
  // Wait for the next real pedestrian to be approaching on the café-side
  // pavement. Its exact model and position transfer to the single physical
  // visitor slot; the background copy is suppressed for the whole visit.
  const next=((a.appearance??0)+1)%STREET_ROSTER,p=streetRoute(streetPatterns[next],streetClock+streetOffsets[next]);
  if(!p||p.z< -7||p.x*p.dir> -7.2)return;
  const old=a.appearance??0;
  // The departing person rejoins street traffic from its far end after a
  // pause, not by reappearing halfway along a visible pavement.
  const oldPattern=streetPatterns[old];
  streetOffsets[old]=-streetClock-oldPattern.phase+42/oldPattern.speed+.1;
  a.streetSide=-p.dir;a.streetMode='inbound';setCustomerAppearance(a,next);a.voiceMemory=null;a.splashMemory=null;servedAt.delete(a.id);waitingSince.delete(a.id);
  a.x=p.x;a.z=p.z;a.yaw=p.yaw;a.walk=p.phase*2*Math.PI*(.82+p.speed*.24);a.root.position.set(a.x,.071,a.z);
  a.root.rotationQuaternion=Q.RotationYawPitchRoll(a.yaw,0,0);a.root.setEnabled(true);a.goal=null;
 }
 const direction=a.streetSide,outbound=a.streetMode==='outbound',goal=direction*(outbound?STREET_FAR_X:STREET_EXIT_X),
  // Turn in from the outer walkway at the end of the terrace. Stay outside
  // player physics until crossing the genuine boundary.
  goalZ=outbound?STREET_EXIT_Z:Math.abs(a.x)>6.5?a.z:STREET_EXIT_Z,
  dx=goal-a.x,dz=goalZ-a.z;
 // The regular customer's walk is continuous through the boundary. The
 // exterior leg uses this same character, without another physics body.
 const d=Math.hypot(dx,dz),v=outbound?.98:streetPatterns[a.appearance??0].speed;
 if(d<.055){
  if(outbound){a.streetMode='away';a.streetWait=elapsed+24+(Math.abs(direction*13+Math.round(elapsed))%12);a.vx=a.vz=0;a.root.setEnabled(false)}
  else {
   // Do not materialize inside someone standing at the entrance.
   if(people().some(o=>o!==a&&Math.hypot(o.x-goal,o.z-STREET_EXIT_Z)<.70)){a.vx=a.vz=0;return}
   a.streetMode=null;a.streetLeaving=false;a.streetExitSince=0;a.streetEntryGrace=elapsed+1.15;a.streetArrival=true;
   a.x=goal;a.z=STREET_EXIT_Z;a.root.position.set(a.x,.071,a.z);a.yaw=-direction*Math.PI/2;a.root.setEnabled(true);
   a.customerOrdered=false;a.customerOrderTable=null;a.customerOrderUntil=0;a.streetLeaveAt=elapsed+185+(Math.round(elapsed)%45);
   a.mind=null;a.seat=null;a.pose='stand';a.goal=null;a.vx=a.vz=a.wishX=a.wishZ=0;a.netJoints=null
  }
  return
 }
 const pace=Math.min(v,d/dt);a.vx=dx/d*pace;a.vz=dz/d*pace;a.x+=a.vx*dt;a.z+=a.vz*dt;a.yaw=Math.atan2(a.vx,a.vz);
 a.root.position.set(a.x,.071,a.z);a.root.rotationQuaternion=Q.RotationYawPitchRoll(a.yaw,0,0)
}
function clientVisit(a,mind){
 if(a.streetMode)return true;
 if(a.streetEntryGrace>elapsed){a.wishX=-a.streetSide*.68;a.wishZ=.14;a.yaw=Math.atan2(a.wishX,a.wishZ);return true}
 if(!a.streetLeaveAt)a.streetLeaveAt=elapsed+190;
 if(!a.streetLeaving&&elapsed<a.streetLeaveAt)return false;
 // Finish the genuine drink, meal or paper first. Never discard a
 // possession or leave during an outstanding order.
 if(a.hold||a.use||a.hard||a.grip||a.pulledBy||service?.customer===a.id)return false;
 if(!a.streetLeaving){
  a.streetLeaving=true;a.streetSide=a.x<0?-1:1;a.streetExitSince=elapsed;a.streetStandUntil=elapsed+(a.seat?1.12:.15);stand(a);a.servicePath=null;
 }
 if(a.seat)stand(a);
 mind.mode='street departure';
 if(elapsed<(a.streetStandUntil||0)){a.wishX=a.wishZ=0;return true}
 const side=a.streetSide,x=side*STREET_EXIT_X,z=STREET_EXIT_Z;
 // Reach the open bit of pavement before turning along the curb. This
 // avoids passing through the terrace's decorative planters.
 if(a.z> -4.54&&elapsed-a.streetExitSince<=30){serviceWalk(a,side*2.6,-4.83,.68,.18);return true}
 if(serviceWalk(a,x,z,.72,.11)&&Math.hypot(a.x-x,a.z-z)<.17){
  if(!people().some(o=>o!==a&&!o.id.startsWith('npc')&&dist(a.x,a.z,o)<.75))beginStreetDeparture(a,side);
  return true
 }
 // A chaotic pile of tables may make one exit impassable. Try the other
 // side rather than pushing through it or vanishing.
 if(elapsed-a.streetExitSince>30){a.streetSide=-side;a.streetExitSince=elapsed;a.servicePath=null}
 return true
}
function calmCustomer(a,mind){
 if(clientVisit(a,mind))return;

 const m=customerState(a);
 a.wishX=a.wishZ=0;
 if(!a.seat){
  a.serviceReach=null;m.placing=null;m.place=null;m.placeSince=null;m.reading=false;if(a.use)endUse(a);
  if(elapsed<m.seatRetry)return;
  const vacant=c=>!c.down&&!c.pulledBy&&(m.avoid.get(c)||0)<=elapsed&&tableOfChair(c)&&!people().some(o=>o!==a&&(o.seat===c||!o.id.startsWith('npc')&&dist(c.x,c.z,o)<.73));
  if(a.streetArrival&&m.triedSeat){m.avoid.set(m.triedSeat,elapsed+35);m.triedSeat=null;m.chair=null;m.arrivalGoal=null;m.arrivalReady=0}
  if(!m.chair||!vacant(m.chair)){
   m.chair=chairs.filter(vacant).sort((l,r)=>dist(a.x,a.z,l)-dist(a.x,a.z,r))[0];
   m.seatSearchSince=elapsed;a.servicePath=null;m.arrivalGoal=null;m.arrivalReady=0
  }
  const c=m.chair;if(!c){m.seatRetry=elapsed+3;return}
  mind.mode='seat';
  if(!a.streetArrival&&dist(a.x,a.z,c)<1.10&&canSit(a,c)){sit(a,c);m.next=elapsed+3;return}
  const q=c.root.rotationQuaternion,options=a.streetArrival?[V(-.67,0,.10),V(.67,0,.10),V(-.67,0,-.17),V(.67,0,-.17)]:[V(-.65,0,-.39),V(.65,0,-.39),V(0,0,-.83)];
  let goal=a.streetArrival&&m.arrivalGoal&&servicePass(m.arrivalGoal.x,m.arrivalGoal.z,a)?m.arrivalGoal:null,best=goal?-1:Infinity;
  for(const v of options){
   const p=c.root.position.add(v.applyRotationQuaternion(q)),d=dist(a.x,a.z,p);
   if(servicePass(p.x,p.z,a)&&d<best){best=d;goal=p}
  }
  if(!goal||elapsed-(m.seatSearchSince??elapsed)>28){m.avoid.set(c,elapsed+35);m.chair=null;m.seatRetry=elapsed+2;return}
  // Follow the existing obstacle-aware grid; never deliberately push through
  // furniture when a route is obstructed. A failed path simply waits/retries.
  if(a.streetArrival){
   m.arrivalGoal=goal;
   if(serviceWalk(a,goal.x,goal.z,.56,.18)){
    a.wishX=a.wishZ=0;a.yaw=c.root.rotationQuaternion.toEulerAngles().y;
    m.arrivalReady||=elapsed+.50;
    if(elapsed>=m.arrivalReady&&Math.hypot(a.vx||0,a.vz||0)<.22&&canSit(a,c)){
     sit(a,c);m.triedSeat=c;m.next=elapsed+3;m.arrivalReady=0
    }
   } else m.arrivalReady=0;
  }else if(serviceWalk(a,goal.x,goal.z,.61,.22)&&canSit(a,c)){sit(a,c);m.next=elapsed+3}
  return
 }
 mind.mode='rest';
 // Let the physical chair settle before reaching for objects. A service
 // already in progress has priority over picking up another object.
 if(!a.settled)return;
 if(a.streetArrival){a.streetArrival=false;m.triedSeat=null;m.arrivalGoal=null;m.arrivalReady=0}
 const t=tableOfChair(a.seat);
 if(!t){
  // A displaced chair with no nearby table is not a useful café seat.
  m.lostTableAt??=elapsed;a.serviceReach=null;
  if(elapsed-m.lostTableAt>5){m.avoid.set(a.seat,elapsed+35);endUse(a);stand(a);m.chair=null;m.table=null;m.seatRetry=elapsed+1.4}
  return
 }
 m.lostTableAt=null;
 if(m.table!==t.i){
  m.table=t.i;m.readOnce=false;m.place=null;m.placeSince=null;m.next=elapsed+2;m.readAfter=elapsed+4;m.orderAfter=elapsed+8;
  // Legacy checkpoints used an irreversible ordered flag, never a timer.
  // Treat it as a recent visit only; a genuinely different table is free.
  if(a.customerOrdered&&a.customerOrderTable===null){a.customerOrderTable=t.i;a.customerOrderUntil=elapsed+80}
 }
 if(serviceOffer(a)){
  const mask=customerNeedsOrder(a)&orderMask(a);
  if(mask){act(a,mask===3?'orderBoth':mask===1?'orderCoffee':'orderCroissant');if(service?.mask){a.customerOrdered=true;a.customerOrderTable=t.i;a.customerOrderUntil=elapsed+120;m.orderAfter=elapsed+20}}
  return
 }
 if(service?.customer===a.id&&!a.hold)return;
 const item=heldProp(a);
 if(a.use){
  if(a.use==='read'&&elapsed>=m.readUntil){endUse(a);m.readOnce=true;m.placing=null;m.next=elapsed+.7;m.readAfter=elapsed+40}
  return
 }
 if(item&&m.placing===item){
  if(item.kind==='coffee'&&!m.placeAttempt)m.place=m.place&&surface(t,m.place.x,m.place.z)?m.place:tableSurface(t,a,item);
  else if(!m.place||!surface(t,m.place.x,m.place.z)){
   // Use the nearer, right-hand side of the table; crossing the chest to a
   // distant placement makes a seated physical elbow reach unreliable.
   const angle=Math.atan2(a.x-t.x,a.z-t.z);
   const offsets=[-.90,-.72,-.56,-.30,.28,0,.72],skip=(m.placeAttempt||0)%offsets.length;
   for(const d of [...offsets.slice(skip),...offsets.slice(0,skip)]){
    const x=t.x+Math.sin(angle+d)*.45,z=t.z+Math.cos(angle+d)*.45,h=surface(t,x,z);
    if(!h||props.some(f=>f!==item&&!f.used&&!f.owner&&Math.abs(f.root.position.y-h)<.22&&dist(x,z,f.root.position)<.18))continue;
    m.place=V(x,h-(item.kind==='coffee'?.035:0),z);break
   }
   m.place??=tableSurface(t,a,item)
  }
  const p=m.place;
  // Reach the physical support, then release the existing object from the
  // actual palm. No teleport, new prop, or invisible inventory storage.
  const g=gripTransform(item,a,true),offset=handPoint(a,1,true).subtract(g.position);
  a.serviceReach=p.add(offset).add(V(0,item.kind==='paper'?.26:.085,0));
  const at=item.root.position,h=surface(t,at.x,at.z),near=dist(p.x,p.z,at)<.34;
  const clear=!props.some(f=>f!==item&&!f.used&&!f.owner&&Math.abs(f.root.position.y-at.y)<.22&&dist(at.x,at.z,f.root.position)<.15);
  const base=h-(item.kind==='coffee'?.035:0);
  if(h&&near&&clear&&at.y>=base-.035&&at.y<base+.20&&(!item.holdVelocity||item.holdVelocity.lengthSquared()<.4)){
   act(a,'drop');a.serviceReach=null;m.placing=null;m.place=null;m.placeSince=null;m.placeAttempt=0;m.next=elapsed+4;m.readAfter=Math.max(m.readAfter,elapsed+8);
  }
  m.placeSince??=elapsed;
  if(elapsed-m.placeSince>4){m.place=null;m.placeSince=elapsed;m.placeAttempt=(m.placeAttempt||0)+1}
  return
 }
 a.serviceReach=null;
 if(elapsed<m.next)return;
 if(item){
  if(item.kind==='coffee'&&item.liquid.fill>.045){
   act(a,'drink',item);m.next=elapsed+6.0;return
  }
  if(item.kind==='croissant'&&(item.bites||0)<3){
   act(a,'eat',item);m.next=elapsed+7;return
  }
  if(item.kind==='paper'&&!m.reading){
   act(a,'read',item);m.reading=true;m.readUntil=elapsed+11;return
  }
  m.placing=item;m.place=null;m.placeSince=elapsed;m.placeAttempt=0;m.reading=false;return
 }
 m.reading=false;m.placing=null;m.place=null;
 const items=customerTableItems(a,t);
 const next=items.find(f=>f.kind==='coffee'&&f.liquid.fill>.045)||items.find(f=>f.kind==='croissant'&&(f.bites||0)<3)||elapsed>=m.readAfter&&!customerNeedsOrder(a)&&items.find(f=>f.kind==='paper');
 if(next){
  act(a,'grab',next);
  if(next.owner===a.id){m.next=elapsed+.60;return}
 }
 m.next=elapsed+2.0
}
function think(a,i){
 if(a.streetMode)return;
 const mind=a.mind??={next:0,until:elapsed+9+i*7,route:0,seen:new Map(),mode:'rest'}
 if(a.hard){if(a.waiter){cancelCleaning(a);cancelFurnitureTask(a)}a.serviceReach=null;mind.mode='fallen';mind.next=0;a.wishX=a.wishZ=0;return}
 if(elapsed<mind.next)return
 mind.next=elapsed+.17+i*.018
 a.wishX=a.wishZ=0
 if(a.pulledBy){
  if(a.waiter){cancelCleaning(a);cancelFurnitureTask(a)}
  const other=a.pulledBy
  if(mind.mode!=='struggle'){mind.escape=elapsed+.95+i*.23;mind.mode='struggle'}
  if(elapsed>mind.escape)act(a,'escape')
  else {a.yaw=Math.atan2(other.x-a.x,other.z-a.z);a.wishX=-Math.sin(a.yaw);a.wishZ=-Math.cos(a.yaw);return}
 }
 if(!a.waiter){calmCustomer(a,mind);return}
 if(mind.mode==='struggle'||mind.mode==='fallen'){
  mind.mode='retreat';mind.until=elapsed+2.3
  mind.safe=[a.x>0?.6:-.6,a.z>0?3.5:-3.8]
 }
 if(mind.mode==='retreat'&&elapsed<mind.until){approach(a,...mind.safe,1.18);return}
 let danger=null,incident=null
 for(const o of people()){
  if(o===a)continue
  const dx=a.x-o.x,dz=a.z-o.z,d=Math.hypot(dx,dz)
  if(d<1.95&&d>.15&&(dx*o.vx+dz*o.vz)/d>1.22)danger=o
  if(d<4.3&&(o.hard||o.pulledBy)&&!mind.seen.has(o)){mind.seen.set(o,true);incident=o}
  if(!o.hard&&!o.pulledBy)mind.seen.delete(o)
 }
 for(const f of pieces){
  if(f.down&&f!==a.furnitureTask?.f&&!mind.seen.has(f)&&dist(a.x,a.z,f)<4){mind.seen.set(f,true);incident=f}
  if(!f.down)mind.seen.delete(f)
  if(f.pulledBy&&f.pulledBy!==a&&dist(a.x,a.z,f)<1.55)danger=f
 }
 if(danger&&!a.seat){
  if(a.waiter){cancelCleaning(a);cancelFurnitureTask(a)}a.serviceReach=null;mind.mode='dodge'
  const side=a.x>=danger.x?1:-1
  approach(a,a.x+side*1.4,a.z+(a.z>danger.z?.7:-.7),1.48)
  return
 }
 if(a.waiter&&a.furnitureTask)incident=null
 if(incident&&mind.reactAfter!==undefined&&elapsed<mind.reactAfter)incident=null
 if(incident){
  if(a.waiter){cancelCleaning(a);cancelFurnitureTask(a)}a.serviceReach=null;mind.look=incident;mind.until=elapsed+(a.waiter?2.9:1.65);mind.reactAfter=elapsed+5
  mind.mode='inspect'
  if(a.seat&&dist(a.x,a.z,incident)<2.7)stand(a)
 }
 if(mind.mode==='inspect'&&elapsed<mind.until){
  const f=mind.look
  if(a.waiter){a.yaw=Math.atan2(f.x-a.x,f.z-a.z);if(!f.parts)mind.until=Math.min(mind.until,elapsed+.20)}
  else if(!a.seat)a.yaw=Math.atan2(f.x-a.x,f.z-a.z)
  return
 }
 if(mind.mode==='inspect'&&a.seat){mind.mode='rest';mind.until=elapsed+5}
 if(a.waiter){
  const waiting=people().filter(c=>wantsService(c,a)&&(servedAt.get(c.id)||0)<=elapsed);
  for(const c of people())if(!waiting.includes(c))waitingSince.delete(c.id);
  for(const c of waiting)if(!waitingSince.has(c.id))waitingSince.set(c.id,elapsed);
  // Finish a short lowering action before serving a newly seated customer.
  if(service||waiting.some(c=>waiterVisitState(c)==='called'||elapsed-waitingSince.get(c.id)>2.2)&&a.furnitureTask?.phase!=='settle'){cancelCleaning(a);cancelFurnitureTask(a);if(serveCustomer(a))return}
  if(a.furnitureTask&&waiterFurnitureTask(a))return
  if(cleanJob&&messTask(a))return
  if(waiterFurnitureTask(a))return
  if(messTask(a))return
  mind.arriveBy??=elapsed+10
  if(a.hold){
   mind.mode='return';
   const item=heldProp(a);
   if(!item){act(a,'drop');return}
   if(!mind.returnPlace||props.some(p=>p!==item&&!p.used&&!p.owner&&B.Vector3.DistanceSquared(p.root.position,mind.returnPlace)<.045)){
    const slots=[];for(const z of [5.51,5.93,6.36])for(const x of [1.31,1.65,1.99,2.33,2.67,3.01,3.35,4.28,4.53]){
     const p=V(x,1.42-(item.kind==='coffee'?.035:0),z);
     if(!props.some(o=>o!==item&&!o.used&&!o.owner&&B.Vector3.DistanceSquared(o.root.position,p)<.068))slots.push(p)
    }
    mind.returnPlace=slots[0]||null;mind.returnSince=0
   }
   const p=mind.returnPlace;
   if(p&&serviceWalk(a,p.x,5.13,.80,.25)){
    a.yaw=Math.atan2(p.x-a.x,p.z-a.z);a.serviceReach=p.add(item.kind==='coffee'?CUP_GRIP:V(0,.10,0));
    mind.returnSince||=elapsed;
    if(elapsed-mind.returnSince>.68&&placeService(a,item,p)){mind.cleanAfter=elapsed+4;mind.returnPlace=null;mind.returnSince=0;a.serviceReach=null}
   }
   if(elapsed>(mind.deliverBy||elapsed+1)&&a.hold){act(a,'drop');a.serviceReach=null;mind.cleanAfter=elapsed+5;mind.returnPlace=null}
   return
  }
  if(elapsed>(mind.cleanAfter||0)){
   const spill=props.find(p=>!p.used&&!p.owner&&!p.pulledBy&&['coffee','spoon','paper','croissant'].includes(p.kind)&&p.root.position.y>-.25&&p.root.position.z<7.3&&p.root.position.y<.33&&p.rb&&p.rb.getLinearVelocity().lengthSquared()<.1&&dist(a.x,a.z,p.root.position)<5)
     ||props.find(p=>p.kind==='coffee'&&!p.used&&!p.owner&&p.rb&&p.liquid.fill<.035&&p.root.position.z<5.3&&p.root.position.y>.65&&p.root.position.y<1.3&&dist(a.x,a.z,p.root.position)<4.3&&tables.some(t=>!t.down&&dist(t.x,t.z,p.root.position)<.58&&!people().some(o=>o.seat&&tableOfChair(o.seat)===t||o!==a&&dist(t.x,t.z,o)<1.45)))
   if(spill){
    if(mind.spill!==spill){mind.spill=spill;mind.giveUp=elapsed+7}
    mind.mode='tidy'
    if(approach(a,spill.root.position.x,spill.root.position.z,.98,.93)){act(a,'grab',spill);mind.deliverBy=elapsed+11}
    if(elapsed>mind.giveUp){mind.spill=null;mind.cleanAfter=elapsed+6}
    return
   }
  }
  const stops=[[.3,3.9],[1.64,1.31],[0,-1.75],[-1.66,-2.78],[-.33,.75],[-1.55,4.35],[1.14,4.86]]
  if(mind.mode==='pause'&&elapsed<mind.until)return
  mind.mode='serve'
  if(approach(a,...stops[mind.route],.83,.56)||elapsed>(mind.arriveBy??Infinity)){
   mind.route=(mind.route+1)%stops.length;mind.mode='pause';mind.until=elapsed+1.35;mind.arriveBy=elapsed+10
  }
  return
 }

}

const espressoStreamHeight=1.609-(COFFEE_SPOT.y+CUP.top),espressoStream=cyl('espresso flowing into cup',3.66,1.609-espressoStreamHeight/2,5.77,.011,espressoStreamHeight,.011,'coffee',null,null,false);espressoStream.setEnabled(false);
function tickWorld(dt,now){
 tickWorldSave();syncAuthority()
 if(ownerSim){
  for(const a of remote.values())if(now-a.seen>450)a.wishX=a.wishZ=0
  npcs.forEach(think)
  accum=Math.min(accum+dt,3*timestep)
  while(accum>=timestep){simulate(timestep);accum-=timestep}
 }else{
  streetClock+=dt;
  const k=1-Math.exp(-dt*17);setDoorPose(kitchenDoor.angle+(kitchenDoor.target-kitchenDoor.angle)*k);
  for(const f of things){smooth(f,k);if(f.i<15)locate(f)}
  for(const a of allPeople()){smooth(a,k);const hip=a.root.position.add(V(0,.88,0).applyRotationQuaternion(a.root.rotationQuaternion));a.x=hip.x;a.z=hip.z}
 }
 espressoStream.setEnabled(service?.phase==='brew'&&!npcs.find(n=>n.waiter)?.hard);
 updateChips(dt);coffeeEffectsTick(dt)
 const actors=people();
 for(const f of pieces)f.shade.position.set(f.x,levelFloor(f.x,f.z,f.root.position.y)+.007,f.z)
 for(const a of allPeople())if(a.root.isEnabled())pose(a,dt)
 for(const f of props){
  const a=f.owner&&actors.find(o=>o.id===f.owner);
  if(a&&!f.used)heldVisual(f,a);
  if(f.liquid)coffeeUpdate(f,dt);else if(f.openPaper)pagesTick(f,a,dt)
 }
 if(!online||!start||now-lastNet<112)return
 if(host===id&&!authority())return
 lastNet=now
 if(host!==id){send('drive',{by:id,x:local.wishX,z:local.wishZ,yaw:local.yaw});return}
 const full=forceFullFrame||seq%15===0,objects=[]
 for(const f of things){
  const row=[f.i,...pack(f),+!!f.used,f.owner||null];if(f.liquid)row.push(Math.round(f.liquid.fill*1000),Math.round(f.liquid.drunk*1000));else if(f.kind==='croissant')row.push(f.bites||0);else if(f.openPaper)row.push(Math.round((f.flight||0)*1000));const str=row.join(',')
  if(full||str!==f.prev){objects.push(row);f.prev=str}
 }
 forceFullFrame=false
 send('frame',{by:id,start,seq:++seq,full,objects,clientStreet:customerStreetState(npcs.find(a=>!a.waiter)),birds:birdFrame(),kitchenDoor:Math.round(kitchenDoor.angle*1000),customerOrdered:npcs.some(a=>!a.waiter&&a.customerOrdered),customerOrderTable:npcs.find(a=>!a.waiter)?.customerOrderTable??null,customerOrderRemaining:Math.max(0,Math.min(120,(npcs.find(a=>!a.waiter)?.customerOrderUntil||0)-elapsed)),voicesAt:Date.now(),voices:drainVoices(),service:service?{...service,available:service.phase==='offer'?availableOrderMask():0,offerReady:service.phase==='offer'&&physicalOffer(orderCustomer(),npcs.find(n=>n.waiter)),remaining:Math.max(0,service.until-elapsed),age:Math.max(0,elapsed-service.since)}:null,actors:allPeople().map(a=>[a.id,...pack(a),a.yaw,a.vx,a.vz,+!!a.hard,a.seat?.i??-1,a.hold,a.links?a.parts.flatMap(l=>(l.rotationQuaternion||originQ()).asArray().map(n=>+n.toFixed(3))):null,+!!a.settled,+!!a.pulledBy,a.use||null,Math.round((a.usePose||0)*1000),Math.round((a.sipAngle||0)*1000),a.use==='sweep'?a.sweepTarget:null,waiterVisitState(a),a.waiterVisitSerial||0,!!a.waiterGreeted,a.use==='eat'?Math.round(((elapsed-a.useStart)%1.85)*1000):0,a.biteAt==null?null:Math.round(a.biteAt*1000)])})
}

function reset(){worldSave=null;espressoStream.setEnabled(false);$('serviceActions').hidden=true;cancelInput();clearSelection();focus=null;lastView=0;moveId=null;joy={x:0,y:0};fingers.clear();angle=camYaw=0;elevation=pitch=.27;resetRoom();spawned=false;remote.forEach(a=>a.root.dispose());remote.clear();start=0;forceFullFrame=false;lastNet=0;lastState=0}
function begin(code=PUBLIC_CAFE){if(!ready||playing)return;players=[];updateOnlineCount();host='';room=code;id=crypto.randomUUID();reset();let style=parseInt(id.slice(0,3),16)%9;local.root.dispose();Object.assign(local,actor(id,style,...spawn[0]));local.root.rotationQuaternion=originQ();local.root.setEnabled(true);camYaw=0;playing=true;$('menu').hidden=true;$('hud').hidden=false;cafeAudio?.start();connect();updateOnlineCount()}
function back(){exitWorldLease();cafeAudio?.stop();playing=false;online=false;const old=channel;channel=null;if(old&&client)client.removeChannel(old);reset();local.root.setEnabled(false);local.shade.setEnabled(false);$('hud').hidden=true;$('menu').hidden=false;$('status').textContent='';$('enter').disabled=!ready;joy={x:0,y:0};keys={}}
function fail(msg){back();$('status').textContent=msg}
function connect(){if(!window.supabase||!window.LC_CONFIG){fail('The café is temporarily unavailable. Please try again.');return}client=window.supabase.createClient(LC_CONFIG.url,LC_CONFIG.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:12}}});
if(persistentRoom(room)){worldSave={client,room,token:crypto.randomUUID(),serial:0,revision:0,lease:0,next:0,pending:false,owned:false,canWrite:false,haveFrame:false,closing:false};$('menu').hidden=false;$('hud').hidden=true;$('enter').disabled=true;$('status').textContent='Opening the café…'}
channel=client.channel(CHANNEL_PREFIX+room,{config:{broadcast:{self:false},presence:{key:id}}});
const current=channel;channel.on('presence',{event:'sync'},()=>{
 if(channel!==current||!playing)return
 const state=current.presenceState(),before=players.join(',')
 players=Object.keys(state).sort((a,b)=>(state[a][0].joined||0)-(state[b][0].joined||0)||a.localeCompare(b));updateOnlineCount()
 if(players.indexOf(id)>=4){fail('The café is full. Please try again in a moment.');return}
 if(host===id&&host!==players[0]&&worldSave){exitWorldLease();worldSave.closing=false;worldSave.owned=false;worldSave.haveFrame=false;worldSave.next=0}
 if(host!==players[0]){received=-1;seq=0;forceFullFrame=true;voiceQueue.length=voicePending.length=0}
 host=players[0]
 if(before!==players.join(','))forceFullFrame=true
 if(!spawned&&players.includes(id)){spawned=true;let sp=spawn[players.indexOf(id)];if(sp){local.x=sp[0];local.z=sp[1]}}
 for(let [k,a] of remote)if(!players.includes(k)){if(authority())act(a,'drop');releaseBody(a);a.root.dispose();remote.delete(k);servedAt.delete(k);waitingSince.delete(k);for(let p of props)if(p.owner===k){p.owner=null;p.lastCarry=null;p.holdVelocity=null;paperOpen(p,false);if(ownerSim&&!p.used&&!p.rb)makeItemBody(p)}}
 if(players.includes(id)&&id===host){for(const uid of players)if(uid!==id)getPlayer(uid);if(worldSave)tickWorldSave();else if(!start)start=Date.now()}
})
listen(channel)
channel.subscribe(async(status)=>{if(channel!==current||!playing)return;if(status==='SUBSCRIBED'){online=true;await current.track({joined:Date.now()})}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){if(playing)fail('Connection interrupted. Please try entering again.')}});
}
$('enter').onclick=()=>begin();$('leave').onclick=back;let actionPointer=null
function release(){
 if(local.pulledBy||local.busy)request('escape')
 else if(held)request('drop')
}
function action(){
 if(!playing)return
 if(held||local.pulledBy||local.busy)release()
 else if(!local.hard&&selected)request('grab',selected)
}
function actionStart(e){
 if(!playing||actionPointer!==null||e.button>0)return
 e.preventDefault();actionPointer=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId)
 action()
}
function actionEnd(e){if(e.pointerId===actionPointer)actionPointer=null}
$('grab').addEventListener('pointerdown',actionStart)
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('grab').addEventListener(event,actionEnd)
$('grab').onclick=e=>{if(!e||e.detail===0&&!e.pointerType)action()}
function seatAction(){
 if(!playing)return;
 if(local.seat)request('stand');
 else if(selected&&canSit(local,selected))request('sit',selected)
}
function useAction(){
 if(!playing||local.hard||local.busy||local.pulledBy)return;
 if(local.use==='read'){request('stopRead');return}
 if(local.use)return;
 if(held?.kind==='broom')request('sweep',held);
 else if(held?.kind==='paper')request('read',held);
 else if(held?.kind==='coffee'&&held.liquid.fill>.001)request('drink',held);
 else if(held?.kind==='croissant'&&(held.bites||0)<3)request('eat',held)
}
$('pour').onclick=()=>{if(playing&&held?.kind==='coffee')request('pour',held)};
$('seatAction').onclick=seatAction;$('useAction').onclick=useAction;
$('callWaiter').onclick=()=>request('callWaiter');
for(const [button,op] of [['orderCoffee','orderCoffee'],['orderCroissant','orderCroissant'],['orderBoth','orderBoth']])$(button).onclick=()=>request(op);
function contextualActions(){
 const offered=serviceOffer(local),options=orderMask(local),serviceBar=$('serviceActions');
 const visit=waiterVisitState(local),caller=$('callWaiter'),canCall=!!(local.seat&&!local.hard&&!local.pulledBy&&!local.busy&&tableOfChair(local.seat));
 const called=visit==='called'&&!offered&&canCall;
 const idleCall=visit==='visited'&&!hasService(local)&&canCall;
 caller.hidden=!(called||idleCall);caller.disabled=called;
 if(!caller.hidden)setText('callWaiter',called?'Waiter called':'Call waiter');
 $('serviceLabel').hidden=!offered;
 setText('serviceLabel',offered&&!options?'Waiter: Out of stock':'Waiter:');
 $('orderCoffee').hidden=!(options&1);$('orderCroissant').hidden=!(options&2);$('orderBoth').hidden=options!==3;serviceBar.hidden=!offered&&caller.hidden;
 const seatButton=$('seatAction'),seatBar=$('chairActions'),useButton=$('useAction'),grab=$('grab'),bar=$('actions')
 const eligible=eligibleNearby();
 if(tapped&&!eligible.some(({f})=>f===tapped))tapped=null;
 highlight(tapped||nearby(eligible)[0]||null)
 const free=!local.hard&&!local.busy&&!local.pulledBy
 const sit=local.seat||selected&&canSit(local,selected)
 seatButton.hidden=!sit||!free
 // Standing by a chair with free hands: the chair's own actions share one
 // row. Sitting or holding something: keep the chair action separate.
 const seatInObject=!local.seat&&!held&&!!sit;
 const seatParent=seatInObject?bar:seatBar;
 if(seatButton.parentElement!==seatParent){
  if(seatInObject)bar.insertBefore?.(seatButton,useButton);
  else seatBar.appendChild?.(seatButton);
 }
 seatBar.hidden=seatButton.hidden||seatInObject;
 if(!seatButton.hidden)setText('seatAction',local.seat?'Stand':'Sit')
 const use=held?.kind==='broom'&&!local.seat?'Sweep':held?.kind==='paper'?'Read':held?.kind==='coffee'&&held.liquid.fill>.001?'Drink':held?.kind==='croissant'&&(held.bites||0)<3?'Eat':null
 useButton.hidden=!use||!free
 $('pour').hidden=!free||held?.kind!=='coffee'||held.liquid.fill<=.001;
 $('pour').disabled=!!local.use;
 useButton.disabled=local.use==='pour'||local.use==='drink'||local.use==='eat'||local.use==='sweep'
 if(!useButton.hidden)setText('useAction',local.use==='read'?'Stop reading':local.use==='drink'?'Drinking…':local.use==='eat'?'Eating…':local.use==='sweep'?'Sweeping…':use)
 const release=held||local.pulledBy||local.busy
 grab.hidden=!release&&(!selected||!free)
 if(!grab.hidden)setText('grab',release?(held&&!heavy(held)?'Put down':'Release'):heavy(selected)?'Grab':'Pick up')
 const subject=held||selected
 const name=subject?(label(subject)==='paper'?'Newspaper':label(subject)):release?'Person':''
 setText('contextName',name?name[0].toUpperCase()+name.slice(1)+':':'')
 bar.hidden=(!seatInObject||seatButton.hidden)&&useButton.hidden&&grab.hidden
}
function cancelInput(){
 fingers.clear();keys={};joy={x:0,y:0};moveId=actionPointer=lookId=null;tapped=null
}
const fingers=new Map()
if($('look').style){$('look').style.width='55%';$('look').style.height='100%';$('leave').style.zIndex='2'}
let pitch=.27,angle=0,elevation=.27,lookId=null
const CAMERA_RANGE=4.78,PORTRAIT_FOV=.92,LANDSCAPE_FOV=.76;
function gameFieldOfView(){
 const v=window.CafeViewport?.dimensions,w=v?.width||window.innerWidth,h=v?.height||window.innerHeight;
 return w>h?LANDSCAPE_FOV:PORTRAIT_FOV
}
const pad=$('look'),stick=$('move')
if(stick.style)stick.style.height='100%'
for(const zone of [stick,pad]){
 zone.addEventListener('pointerdown',e=>{
  if(!playing||e.button>0||fingers.size>=2)return
  const moving=zone===stick&&e.pointerType!=='mouse';
  if(moving?moveId!==null:lookId!==null)return
  e.preventDefault();zone.setPointerCapture(e.pointerId);
  const at=canvasPoint(e.clientX,e.clientY);
  const f={x:at.x,y:at.y,start:performance.now(),travel:0,multi:false};
  fingers.set(e.pointerId,f);
  if(moving){moveId=e.pointerId;origin=[at.x,at.y]}else lookId=e.pointerId;
  if(fingers.size>1)for(const other of fingers.values())other.multi=true
 })
 zone.addEventListener('pointermove',e=>{
  const f=fingers.get(e.pointerId);if(!f)return;
  e.preventDefault();
  const at=canvasPoint(e.clientX,e.clientY),dx=at.x-f.x,dy=at.y-f.y;
  f.x=at.x;f.y=at.y;f.travel+=Math.hypot(dx,dy);
  if(f.travel>=7)tapped=null;
  if(e.pointerId===moveId){
   const x=(at.x-origin[0])/36,y=(at.y-origin[1])/36,m=Math.max(1,Math.hypot(x,y));
   joy={x:x/m,y:y/m};return
  }
  if(e.pointerId===lookId&&f.travel>=7){camYaw+=dx*.0078;pitch=clamp(pitch+dy*.005,-.055,1.12)}
 })
 // iOS Safari's native gestures also need an explicit non-passive guard.
 for(const event of ['touchmove','touchend'])zone.addEventListener(event,e=>{if(playing)e.preventDefault()},{passive:false})
}
for(const event of ['gesturestart','gesturechange','gestureend','dblclick','contextmenu','selectstart'])document.addEventListener(event,e=>{if(playing)e.preventDefault()},{passive:false})
window.addEventListener('wheel',e=>{if(playing)e.preventDefault()},{passive:false})
function clear(e){
 if(e.pointerId===moveId){moveId=null;joy={x:0,y:0}}
 if(e.pointerId===lookId)lookId=null;
 const f=fingers.get(e.pointerId);fingers.delete(e.pointerId);
 if(f&&e.type==='pointerup'&&!f.multi&&f.travel<7&&performance.now()-f.start<300)selectAt(e.clientX,e.clientY)
}
let focus=null,lastView=0
function orbit(dt){
 const k=1-Math.exp(-18*dt)
 const lens=gameFieldOfView();
 // Orientation sets the lens, not the player. Keep the same orbit and
 // obstruction ray, preserving the existing portrait view exactly.
 camera.fov+=(lens-camera.fov)*(1-Math.exp(-dt*12));
 if(Math.abs(camera.fov-lens)<.0004)camera.fov=lens;
 angle+=(camYaw-angle)*k;elevation+=(pitch-elevation)*k
 const torso=V(0,1.16,0).applyRotationQuaternion(local.root.rotationQuaternion).addInPlace(local.root.position)
 const base=levelFloor(local.x,local.z,local.root.position.y),target=V(local.x,clamp(torso.y-.14,base+.49,base+2.52),local.z)
 if(!focus||B.Vector3.DistanceSquared(target,focus)>4)focus=target
 else B.Vector3.LerpToRef(focus,target,1-Math.exp(-14*dt),focus)
 const underground=base<-.35,inside=inAnnex(local.x,local.z);
 let range=inside?(underground?Math.max(2.85,CAMERA_RANGE+base*.72):3.75):CAMERA_RANGE;
 if(inside){
  const desired=V(focus.x-Math.sin(angle)*range*Math.cos(elevation),focus.y+range*Math.sin(elevation),focus.z-Math.cos(angle)*range*Math.cos(elevation));
  // The café counter and kitchen equipment are never made transparent.
  // Keep the eye on their near side if they interrupt the annex camera.
  const obstacles=[{x:2.9,y:.78,z:6.05,w:3.65,h:1.48,d:1.15},...annexSolids.filter(c=>!c.floor&&c.h<2.5&&c.y>-.25&&c.w>.45&&c.d>.40)];
  if(doorRay(focus,desired)){let lo=0,hi=1;for(let i=0;i<8;i++){let m=(lo+hi)/2;if(doorRay(focus,desired,m))hi=m;else lo=m}range=Math.min(range,Math.max(1.40,(lo-.06)*B.Vector3.Distance(focus,desired)))}
  for(const c of obstacles){
   const bounds=[V(c.x-c.w/2,c.y-c.h/2,c.z-c.d/2),V(c.x+c.w/2,c.y+c.h/2,c.z+c.d/2)];
   if(!overlaps(focus,desired,bounds,0,1))continue;
   let lo=0,hi=1;for(let i=0;i<8;i++){let m=(lo+hi)/2;if(overlaps(focus,desired,bounds,0,m))hi=m;else lo=m}
   range=Math.min(range,Math.max(1.8,(lo-.05)*B.Vector3.Distance(focus,desired)))
  }
 }
 const reach=range*Math.cos(elevation);
 camera.position.set(focus.x-Math.sin(angle)*reach,Math.max(base+.16,focus.y+range*Math.sin(elevation)),focus.z-Math.cos(angle)*reach)
 camera.setTarget(focus)
 fadeScreens(target,dt)
}
for(let el of [$('move'),$('look')])for(let type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,clear);
window.addEventListener('keydown',e=>{
 if(!playing)return
 keys[e.code]=true
 if(['Space','KeyE','KeyF','KeyR','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(!e.repeat&&(e.code==='KeyE'||e.code==='Space'))action();if(!e.repeat&&e.code==='KeyF')seatAction();if(!e.repeat&&e.code==='KeyR')useAction()
})
window.addEventListener('keyup',e=>delete keys[e.code])
window.addEventListener('blur',cancelInput)
// Street actors use the exact same anatomical asset pipeline, shared
// geometries/materials and joints as café actors. Only the visiting identity
// acquires a ragdoll. Five people, at most four background walkers at a time.
const streetPatterns=[
 {lane:-6.18,far:-12.42,dir:1,speed:1.01,phase:17.5,pause:7},
 {lane:-6.58,far:-11.90,dir:1,speed:.94,phase:18,pause:8},
 {lane:-6.13,far:-12.42,dir:1,speed:1.08,phase:21,pause:10},
 {lane:-6.54,far:-11.90,dir:-1,speed:.89,phase:12,pause:9},
 {lane:-6.18,far:-12.42,dir:1,speed:1.12,phase:5,pause:11}
];
const streetWalkers=[];
function initializeStreetWalkers(){
 for(const [i,p] of streetPatterns.entries()){
  const a=actor('street'+i,[2,1,3,4,6][i],0,p.lane,false,i);a.palette=p;
  a.root.setEnabled(false);streetWalkers.push(a)
 }
}
function streetRoute(p,time){
 const span=42,walkDuration=span/p.speed,period=walkDuration+p.pause,
  t=time+p.phase,cycle=Math.floor(t/period),phase=((t%period)+period)%period;
 if(phase>walkDuration)return null;
 // Walk around the block, alternating the two pavements. The visitor
 // is selected only on the near side, while moving toward the café.
 const dir=p.dir*(Math.abs(cycle)%2?-1:1),lane=Math.abs(cycle)%2?(dir>0?-12.42:-11.90):(dir>0?-6.13:-6.58);
 const x=dir*(-21+phase*p.speed),z=lane+.028*Math.sin(phase*.85);
 return {x,z,yaw:dir*Math.PI/2,dir,phase,speed:p.speed}
}
function streetWalkPose(w,gait,speed){
 const s=Math.sin(gait),c=Math.cos(gait),amp=Math.max(0,speed)*.49;
 w.body.rotation.set(.022*speed,0,.017*c*speed);w.head.rotationQuaternion=null;w.head.rotation.set(0,.12*Math.sin(gait*.09),0);
 for(let j=0;j<2;j++){
  const sign=j?1:-1,stride=s*sign;
  for(const part of [w.legs[j],w.shins[j],w.arms[j],w.fore[j]])part.rotationQuaternion=null;
  w.legs[j].rotation.set(stride*amp,0,0);w.shins[j].rotation.set(Math.max(0,-stride)*.62*speed,0,0);
  w.arms[j].rotation.set(-stride*amp*.76,0,sign*.08);w.fore[j].rotation.set(-.18-Math.max(0,stride)*.25,0,0)
 }
 const sole=j=>{const l=w.legs[j].rotation.x,k=l+w.shins[j].rotation.x;return .88-.37*Math.cos(l)-.482*Math.cos(k)-.044*Math.sin(k)};
 w.body.position.y=.004-Math.min(sole(0),sole(1));
}
function tickStreetWalkers(time){
 const eye=camera.position,visitor=npcs[0].appearance??0;
 for(const [i,w] of streetWalkers.entries()){
  const p=i===visitor?null:streetRoute(w.palette,time+streetOffsets[i]);
  const visible=!!p&&Math.hypot(p.x-eye.x,p.z-eye.z)<(mobileLight?14.5:22);
  w.root.setEnabled(visible);if(!visible)continue;
  w.x=p.x;w.z=p.z;w.yaw=p.yaw;w.root.position.set(p.x,.071,p.z);
  w.root.rotationQuaternion=Q.RotationYawPitchRoll(p.yaw,0,0);
  w.shade.position.set(p.x,.077,p.z);
  streetWalkPose(w,p.phase*2*Math.PI*(.82+p.speed*.24),p.speed)
 }
}
function hideStreetWalkers(){for(const w of streetWalkers)w.root.setEnabled(false)}
// Three low-poly birds on the terrace. Their few compact movement/feeding
// fields ride on the same existing host frame, with no extra writes.
const pigeons=[];
let pigeonSeed=2079;
function birdRandom(){pigeonSeed=(Math.imul(pigeonSeed,1664525)+1013904223)>>>0;return pigeonSeed/4294967296}
// Tailored axial lofts give the rock dove a continuous silhouette. Pigment
// bands are baked into the vertex colours rather than additional geometry
// or texture samples: folded wings do not have raised, floating decorations.
function birdLoft(name,parent,axis,rings,segments,tint){
 const pos=[],idx=[],cols=[],uv=[];
 const add=(xyz,t,j)=>{pos.push(...xyz);uv.push(0,0);const c=tint(t,j);cols.push(c.r,c.g,c.b,1)};
 for(let j=0;j<rings.length;j++){
  const [axisPos,r1,r2,centre2=0,centre1=0]=rings[j]
  for(let k=0;k<segments;k++){
   const t=k*2*Math.PI/segments,x=centre1+r1*Math.cos(t),v=centre2+r2*Math.sin(t)
   add(axis==='y'?[x,axisPos,v]:[x,v,axisPos],t,j)
  }
 }
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<segments;k++){
  const a=j*segments+k,b=j*segments+(k+1)%segments,c=a+segments,d=b+segments
  idx.push(...(axis==='y'?[a,b,c,b,d,c]:[a,c,b,b,c,d]))
 }
 const o=visualSurface(name,pos,idx,uv,'vertex',parent,false);
 o.setVerticesData(B.VertexBuffer.ColorKind,cols);return o
}
function birdCombine(node){
 const meshes=node.getChildMeshes(true);
 for(const m of meshes){
  if(!m.isVerticesDataPresent(B.VertexBuffer.ColorKind)){
   const c=m.material.diffuseColor,cols=new Float32Array(m.getTotalVertices()*4);
   for(let i=0;i<cols.length;i+=4)cols.set([c.r,c.g,c.b,1],i)
   m.setVerticesData(B.VertexBuffer.ColorKind,cols)
  }
  m.computeWorldMatrix(true)
 }
 const result=meshes.length===1?meshes[0]:B.Mesh.MergeMeshes(meshes,true,true,undefined,false,false);
 if(result){result.name=node.name+' mesh';result.material=mats.vertex;result.isPickable=false;result.setParent(node)}
}
function makePigeon(x,z,i){
 const root=new B.TransformNode('pigeon '+i,scene),body=new B.TransformNode('pigeon body pivot',scene);
 body.parent=root;body.position.y=-.024;
 const grey=color(i===1?'#a6a7a6':i===2?'#77838b':'#89949e'),
  slate=color(i===1?'#6c777e':'#4b5966'),dark=color('#37434e'),light=color('#acb4b8'),
  black=color('#333b42'),neckBase=color('#46555e'),green=color('#426c61'),violet=color('#725e7b');
 const mix=(a,b,t)=>B.Color3.Lerp(a,b,clamp(t,0,1));
 // Restrained dark mantle, longer pointed rump, and ample breast with
 // a continuous rounded underside instead of overlapping ball shapes.
 birdLoft('pigeon sculpted body',body,'z',[
  [-.173,.001,.001,.148],[-.144,.039,.030,.16],[-.106,.062,.054,.168],[-.055,.084,.077,.173],
  [.005,.092,.092,.176],[.058,.084,.087,.178],[.106,.058,.062,.182],[.137,.027,.035,.19],[.15,.001,.001,.19]
 ],12,(t,j)=>mix(mix(grey,light,Math.max(0,-Math.sin(t))*.14),slate,Math.max(0,Math.sin(t))*.52));
 // Folded tail: broad tapered rectrices with the rock dove's dark terminal
 // bar. A slight fan is readable without modelling individual strands.
 birdLoft('pigeon tapered tail',body,'z',[
  [-.276,.001,.001,.104],[-.269,.046,.009,.11],[-.253,.058,.012,.117],[-.230,.056,.014,.128],
  [-.215,.053,.012,.136],[-.188,.046,.016,.149],[-.15,.032,.017,.158],[-.115,.002,.002,.16]
 ],8,(t,j)=>mix(j<=2?black:j===3?slate:grey,slate,Math.max(0,-Math.sin(t))*.21));
 birdCombine(body);
 // One loft links the slender neck and small slate head; the green/violet
 // feathers belong to the neck surface, not an oversized coloured collar.
 const head=new B.TransformNode('pigeon neck pivot',scene);head.parent=body;head.position.set(0,.206,.087);
 birdLoft('pigeon neck and head',head,'y',[
  [-.061,.043,.039,-.015],[-.025,.051,.048,-.006],[.004,.042,.041,.003],
  [.031,.035,.037,.009],[.054,.037,.039,.019],[.079,.042,.047,.023],
  [.101,.036,.039,.020],[.116,.024,.030,.014],[.124,.001,.001,.009]
 ],12,(t,j)=>{
  const sheen=mix(green,violet,Math.max(0,Math.sin(t))*.63+.14*(j%2));
  return j<4?mix(neckBase,sheen,[.15,.58,.94,.61][j]):mix(slate,grey,i===1?.3:.09)
 });
 // Short, pointed grey-black bill and conspicuous pale cere.
 birdLoft('pigeon bill',head,'z',[
  [.055,.012,.012,.067],[.066,.011,.012,.065],[.082,.007,.006,.061],[.092,.001,.001,.059]
 ],8,()=>black);
 sph('pigeon light cere',0,.073,.065,.023,.017,.025,'pigeonCere',head);
 for(const side of [-1,1]){
  sph('pigeon amber iris',side*.039,.086,.042,.011,.016,.017,'pigeonEye',head);
  sph('pigeon black pupil',side*.044,.086,.043,.007,.010,.010,'pigeonBeak',head)
 }
 birdCombine(head);
 const wings=[],legs=[];
 for(const side of [-1,1]){
  const wing=new B.TransformNode('pigeon wing pivot',scene);wing.parent=body;wing.position.set(side*.057,.213,.049);
  // Tapered wing crosses receive the two black wing-bars as actual colour
  // bands, with a light shoulder and darker outer-flight feathers.
  const rows=[
   [-.245,.001,.001,-.076,.007],[-.224,.014,.019,-.075,.013],[-.192,.021,.030,-.06,.019],
   [-.162,.024,.045,-.044,.024],[-.149,.025,.049,-.037,.026],[-.134,.025,.051,-.031,.027],
   [-.12,.026,.055,-.024,.027],[-.106,.027,.058,-.018,.026],[-.092,.028,.059,-.013,.025],
   [-.077,.029,.058,-.010,.023],[-.060,.027,.054,-.008,.021],[-.024,.024,.040,-.003,.016],
   [.010,.013,.027,.001,.008],[.027,.001,.001,.001,.002]
  ].map(([z,x,y,cy,cx])=>[z,x,y,cy,cx*side])
  birdLoft('pigeon feathered folded wing',wing,'z',rows,10,(t,j)=>{
   let c=j<=2?mix(slate,dark,.65):j===4||j===5||j===8||j===9?mix(black,slate,.13):mix(grey,slate,j<4?.4:.04);
   // Baked soft shadows at feather overlaps add shape in the distance.
   return mix(c,slate,Math.max(0,-Math.sin(t))*.16)
  });
  birdCombine(wing); wings.push(wing);
  const leg=new B.TransformNode('pigeon foot pivot',scene);leg.parent=root;leg.position.set(side*.035,.097,.01);
  rod('pigeon pink tarsus',V(0,0,0),V(0,-.078,.011),.0075,'pigeonFoot',leg);
  for(const toe of [-1,0,1])rod('pigeon forward toe',V(0,-.078,.011),V(toe*.018,-.087,.043),.0039,'pigeonFoot',leg);
  rod('pigeon hind toe',V(0,-.078,.011),V(-side*.009,-.086,-.017),.0037,'pigeonFoot',leg);
  birdCombine(leg);legs.push(leg)
 }
 root.position.set(x,.07,z);root.scaling.setAll(i===1?1.03:.96+i*.02);
 const bird={root,body,head,wings,legs,mode:'idle',time:.2+i*.42,yaw:i*2.4,turn:i*2.4,gait:0,peck:0,speed:0};
 pigeons.push(bird);return bird
}
mat('pigeonBeak','#2d3439');mat('pigeonCere','#ddd8c9');mat('pigeonEye','#d68643');mat('pigeonFoot','#ac7779');
makePigeon(-1.85,-4.76,0);makePigeon(-.94,-5.07,1);makePigeon(.26,-4.65,2);
function birdClear(x,z,b){
 // Stay on the terrace pavement, avoiding bollards, fixed surroundings
 // and the current location of movable pieces (not their spawn points).
 if(x< -8.25||x>8.25||z>-.72||z< -5.46)return false;
 if(colliders.some(o=>Math.abs(x-o.x)<o.w*.5+.13&&Math.abs(z-o.z)<o.d*.5+.13))return false;
 if([-4.1,4.1].some(px=>Math.abs(x-px)<.50&&Math.abs(z+4.25)<.32))return false;
 if(pieces.some(o=>Math.hypot(x-o.root.position.x,z-o.root.position.z)<(o.table?.69:.40)))return false;
 return !pigeons.some(p=>p!==b&&Math.hypot(x-p.root.position.x,z-p.root.position.z)<.32);
}
function birdRoute(b,desired,distance){
 const p=b.root.position;
 for(const r of [0,.65,-.65,1.3,-1.3,2.0,-2.0,Math.PI]){
  const a=desired+r,dx=Math.sin(a)*distance,dz=Math.cos(a)*distance;
  if([.35,.7,1].every(t=>birdClear(p.x+dx*t,p.z+dz*t,b)))return [a,p.x+dx,p.z+dz]
 }
 return null
}
let hasBirdFrame=false;
const birdModes=['idle','walk','peck','flutter','seek','feed'];
function birdFrame(){return pigeons.map(b=>[...b.root.position.asArray().map(n=>Math.round(n*1000)),Math.round(b.yaw*1000),birdModes.indexOf(b.mode),Math.round(b.time*1000),Math.round((b.speed||0)*1000),Math.round((b.gait%(Math.PI*2))*1000)])}
function receiveBirdFrame(rows,first=false){
 if(rows.length!==pigeons.length)return;
 if(!rows.every(r=>Array.isArray(r)&&r.length===8&&r.every(Number.isFinite)&&Math.abs(r[0])<8500&&r[1]>=0&&r[1]<1500&&r[2]>-5600&&r[2]<-650&&r[4]>=0&&r[4]<birdModes.length))return;
 hasBirdFrame=true;
 for(let i=0;i<pigeons.length;i++){
  const b=pigeons[i],r=rows[i];b.net={p:V(r[0]/1000,r[1]/1000,r[2]/1000),yaw:r[3]/1000,mode:birdModes[r[4]],time:r[5]/1000,speed:r[6]/1000,gait:r[7]/1000};
  if(first){b.root.position.copyFrom(b.net.p);b.yaw=b.net.yaw}
 }
}
function resetPigeonNetwork(promoted=false){
 hasBirdFrame=false;for(const b of pigeons){b.net=null;b.foodTarget=null;b.feedTimer=0;b.afterMealFlight=0;if(promoted){b.mode='idle';b.root.position.y=.07;b.time=.8}}
}
function birdFood(f){
 if(!f||f.kind!=='croissant'||f.used||f.owner||!f.rb||(f.bites||0)>=3)return false;
 const p=f.root.position;return p.y<.26&&p.y>-.10&&p.z<-.72&&p.z> -5.46&&Math.abs(p.x)<5.0&&f.rb.getLinearVelocity().lengthSquared()<.12
}
function nearestBirdFood(b){
 let best=null,d=3.1;
 for(const f of props){if(!birdFood(f)||pigeons.some(o=>o!==b&&o.foodTarget===f))continue;const p=f.root.position,r=dist(b.root.position.x,b.root.position.z,p);if(r<d){d=r;best=f}}
 return best
}
function pigeonBite(b,f){
 if(!ownerSim||!authority()||!birdFood(f))return;
 croissantBites(f,(f.bites||0)+1);
 if(f.bites>=3){releaseBody(f);f.used=true;f.replaceAt=0;f.delivered=null;f.root.setEnabled(false);b.foodTarget=null;b.mode='idle';b.time=.65;b.afterMealFlight=streetClock+11.5+(birdRandom()*.9)}
}
function poseBird(b,dt){
 const p=b.root.position;b.root.rotation.y=b.yaw;
 const isFlutter=b.mode==='flutter',t=isFlutter?clamp(1-b.time/1.22,0,1):0,headBob=(b.mode==='walk'||b.mode==='seek')?.022*Math.sin(b.gait*2):0;
 const flap=isFlutter?Math.sin(t*Math.PI)*(.48+Math.sin(t*25*Math.PI)*.57):0,pitch=isFlutter?-.10*Math.cos(t*Math.PI):0;
 b.peck+=((b.mode==='peck'||b.mode==='feed'?1:0)-b.peck)*Math.min(1,dt*8);
 const dip=b.peck*Math.max(0,Math.cos(b.time*8))*.95;
 b.body.rotation.x=pitch+dip*.18;b.head.rotation.x=dip;b.head.position.z=.087+headBob+.04*dip;b.head.position.y=.206-.10*dip;
 b.body.position.y=-.024+.006*Math.abs(Math.sin(b.gait))*Math.min(1,b.speed*3);
 for(let i=0;i<2;i++){const sign=i===0?-1:1;b.wings[i].rotation.z=sign*(-.12+flap*2.15);b.legs[i].rotation.x=isFlutter?.65:Math.sin(b.gait+Math.PI*i)*Math.min(.65,b.speed*1.6)}
}
function tickPigeons(dt){
 if(!authority()&&hasBirdFrame){
  for(const b of pigeons){if(!b.net)continue;const n=b.net,k=1-Math.exp(-dt*13);B.Vector3.LerpToRef(b.root.position,n.p,k,b.root.position);b.yaw+=Math.atan2(Math.sin(n.yaw-b.yaw),Math.cos(n.yaw-b.yaw))*k;b.mode=n.mode;b.time=n.time;b.speed=n.speed;b.gait+=Math.atan2(Math.sin(n.gait-b.gait),Math.cos(n.gait-b.gait))*k;poseBird(b,dt)}
  return
 }

 for(const b of pigeons){
  const p=b.root.position;
  b.time-=dt;
  let threat=null,near=1.05;
  if(b.mode!=='flutter'){
   for(const a of people()){
    if(!a.root.isEnabled())continue;
    const d=Math.hypot(a.root.position.x-p.x,a.root.position.z-p.z);
    if(d<near){near=d;threat=a.root.position}
   }
   if(threat){
    const route=birdRoute(b,Math.atan2(p.x-threat.x,p.z-threat.z),1.6);
    if(route){
     b.mode='flutter';b.foodTarget=null;b.feedTimer=0;b.time=1.22;b.turn=route[0];b.fromX=p.x;b.fromZ=p.z;b.toX=route[1];b.toZ=route[2];b.speed=0
    }else{b.mode='idle';b.speed=0;b.foodTarget=null;b.time=.6}
   }
  }
  // A satisfied bird may relocate on its own after a quiet pause instead
  // of needing to be frightened into every short flight. Same bounded route,
  // wing pose and replicated flight state as a normal startled flutter.
  if(!threat&&b.mode!=='flutter'&&b.afterMealFlight&&streetClock>=b.afterMealFlight){
   const route=birdRoute(b,Math.PI,1.65);
   if(route){b.afterMealFlight=0;b.mode='flutter';b.foodTarget=null;b.feedTimer=0;b.time=1.22;b.turn=route[0];b.fromX=p.x;b.fromZ=p.z;b.toX=route[1];b.toZ=route[2];b.speed=0}
   else b.afterMealFlight=streetClock+2;
  }
  if(!threat&&b.mode!=='flutter'){
   if(!birdFood(b.foodTarget))b.foodTarget=null;
   if(!b.foodTarget&&b.time<=.25&&authority())b.foodTarget=nearestBirdFood(b);
   if(b.foodTarget){
    const f=b.foodTarget,dx=f.root.position.x-p.x,dz=f.root.position.z-p.z,d=Math.hypot(dx,dz);
    if(d<.29){if(b.mode!=='feed'||b.time<=0)b.time=1.5;b.mode='feed';b.turn=Math.atan2(dx,dz);b.speed=0;b.feedTimer=(b.feedTimer||0)+dt;if(b.feedTimer>1.55){b.feedTimer=0;pigeonBite(b,f)}}
    else {const route=birdRoute(b,Math.atan2(dx,dz),Math.min(.62,Math.max(.13,d-.20)));
     if(route){b.mode='seek';b.turn=route[0];b.time=.8;b.feedTimer=0}else{b.foodTarget=null;b.time=.35;b.mode='idle'}}
   }
  }
  if(b.time<=0){
   if(b.mode==='flutter'){p.set(b.toX,.07,b.toZ);b.mode='idle';b.time=.8+birdRandom()}
   else if(b.mode==='idle'&&birdRandom()<.63){b.mode='peck';b.time=.9+birdRandom()*1.2;b.gait=0}
   else{
    const route=birdRoute(b,b.yaw+(birdRandom()-.5)*3,.4+birdRandom()*.6);
    if(route){b.turn=route[0];b.mode='walk';b.time=1.5+birdRandom()}
    else {b.mode='idle';b.time=.4+birdRandom()}
   }
  }
  b.yaw+=Math.atan2(Math.sin(b.turn-b.yaw),Math.cos(b.turn-b.yaw))*Math.min(1,dt*7);
  b.root.rotation.y=b.yaw;
  if(b.mode==='flutter'){
   const t=clamp(1-b.time/1.22,0,1);
   p.x=b.fromX+(b.toX-b.fromX)*t;p.z=b.fromZ+(b.toZ-b.fromZ)*t;
   p.y=.07+.83*Math.sin(t*Math.PI);
  }else{
   p.y=.07;
   b.speed+=(b.mode==='walk'||b.mode==='seek'?.44-b.speed:-b.speed)*Math.min(1,dt*9);
   if(b.mode==='walk'||b.mode==='seek'){
    const nx=p.x+Math.sin(b.yaw)*b.speed*dt,nz=p.z+Math.cos(b.yaw)*b.speed*dt;
    if(birdClear(nx,nz,b)){p.x=nx;p.z=nz;b.gait+=dt*12}
    else{b.mode='idle';b.time=.25;b.speed=0}
   }
  }
  poseBird(b,dt);
 }
}
function updateOnlineCount(){const n=players.length;setText('onlineCount',n+' '+(n===1?'player':'players')+' online')}
// Shared weather is derived from the already replicated/persisted street
// clock. No new database rows, subscriptions, physics bodies or audio loops.
const WEATHER_PERIOD=960;
function weatherAt(clock){
 const p=((Number.isFinite(clock)?clock:0)%WEATHER_PERIOD+WEATHER_PERIOD)%WEATHER_PERIOD;
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 // A long overcast spell, clearing after the shower, then another front.
 const rain=p<200? .86+.07*Math.sin(p*.033):p<285?.86*(1-ease((p-200)/85)):p<700?0:p<815?.86*ease((p-700)/115):.86+.06*Math.sin((p-815)*.027);
 const wet=p<285?.94:p<410?.94*(1-ease((p-285)/125)):p<700?0:p<835?.94*ease((p-700)/135):.94;
 const cloud=p<225?1:p<365?1-ease((p-225)/140):p<675?0:p<805?ease((p-675)/130):1;
 return {rain,wet,cloud};
}
const weatherVisual={rain:null,pools:null,light:null,positions:null,drops:[],level:null,lastLight:-10,lastRain:-10,updates:0};
function buildWeather(){
 if(weatherVisual.rain)return;
 let rseed=12839;
 const wr=()=>((rseed=Math.imul(rseed,1664525)+1013904223>>>0)/4294967296);
 const n=mobileLight?144:420;
 const pos=new Float32Array(n*12),norm=new Float32Array(n*12),colors=new Float32Array(n*16),ids=[];
 for(let i=0;i<n;i++){
  // Rain only outside the frontage and the awning. Far drops provide depth;
  // the nearer area is deliberately denser than the far side of the road.
  const near=i<Math.floor(n*.73),x=(wr()-.5)*(near?13:30),z=near?-2.4-wr()*4.1:-6.5-wr()*5.6;
  weatherVisual.drops.push({x,z,phase:wr()*5.2,speed:5.3+wr()*2.8,len:.16+wr()*.27,w:.010+wr()*.012,near});
  for(let j=0;j<4;j++){norm[i*12+j*3+2]=1;colors.set([.64,.73,.80,j===0||j===3?.12:.65],i*16+j*4)}
  const a=i*4;ids.push(a,a+1,a+2,a,a+2,a+3)
 }
 const streaks=new B.Mesh('street rain · one batched mesh',scene),vd=new B.VertexData();
 vd.positions=pos;vd.normals=norm;vd.indices=ids;vd.colors=colors;vd.applyToMesh(streaks,true);
 const m=new B.StandardMaterial('rain streaks',scene);m.disableLighting=true;m.diffuseColor=new B.Color3(1,1,1);m.emissiveColor=new B.Color3(.66,.75,.83);m.specularColor=new B.Color3(0,0,0);m.backFaceCulling=false;m.alpha=.45;m.disableDepthWrite=true;
 streaks.material=m;streaks.isPickable=false;streaks.hasVertexAlpha=true;streaks.alwaysSelectAsActiveMesh=true;streaks.setEnabled(false);
 weatherVisual.rain=streaks;weatherVisual.positions=pos;
 // A single flat, feathered batch for rain-darkened pavement and small
 // shallow pools. Not a reflection pass or collision surface.
 const pp=[],pc=[],pi=[],pn=[];
 for(let i=0;i<(mobileLight?15:28);i++){
  const x=(wr()-.5)*21,z=-2.56-wr()*9.5,y=z>-6.75?.074:.005;
  const rx=.20+wr()*.62,rz=.09+wr()*.39,b=pp.length/3;
  pp.push(x,y,z);pn.push(0,1,0);pc.push(.35,.42,.48,.48);
  for(let k=0;k<10;k++){const a=2*Math.PI*k/10,ir=.77+wr()*.23;
   pp.push(x+Math.cos(a)*rx*ir,y,z+Math.sin(a)*rz*ir);pn.push(0,1,0);pc.push(.40,.48,.53,0);
   if(k)pi.push(b,b+k+1,b+k)
  }
  pi.push(b,b+1,b+10)
 }
 const pools=new B.Mesh('pavement rain sheen · one batch',scene),pv=new B.VertexData();
 pv.positions=pp;pv.normals=pn;pv.indices=pi;pv.colors=pc;pv.applyToMesh(pools);
 const pm=new B.StandardMaterial('wet pavement sheen',scene);pm.disableLighting=true;pm.diffuseColor=new B.Color3(.60,.69,.77);pm.emissiveColor=new B.Color3(.31,.38,.45);pm.specularColor=new B.Color3(0,0,0);pm.alpha=0;pm.backFaceCulling=false;pm.disableDepthWrite=true;
 pools.material=pm;pools.isPickable=false;pools.hasVertexAlpha=true;pools.setEnabled(false);
 weatherVisual.pools=pools;
 // One short-range, shadowless warm lamp replaces the lost sunlight during
 // the storm. Off entirely in dry weather. No post-processing added.
 const light=new B.PointLight('warm salon pendant',V(-3,2.43,2.35),scene);
 light.diffuse=new B.Color3(1,.78,.56);light.specular=new B.Color3(.15,.11,.075);light.range=5.2;light.intensity=0;light.setEnabled(false);weatherVisual.light=light;
 mats.road.unfreeze();mats.paving.unfreeze();
}
function updateWeather(clock,now,menu=false){
 if(!weatherVisual.rain)return;
 const w=weatherAt(clock),old=weatherVisual.level;
 if(!old||Math.abs(w.cloud-old.cloud)>.012||Math.abs(w.wet-old.wet)>.012||Math.abs(w.rain-old.rain)>.025||now-weatherVisual.lastLight>1500){
  const c=w.cloud,u=w.wet;
  scene.clearColor.set(.12+.23*c,.55-.12*c,.87-.36*c,1);
  scene.fogColor.set(.63-.22*c,.72-.23*c,.77-.20*c);
  scene.fogStart=32-20*c;scene.fogEnd=91-47*c;
  sky.intensity=.86-.27*c;sky.diffuse.set(.91-.16*c,.94-.12*c,1-.08*c);sky.groundColor.set(.43-.12*c,.30+.045*c,.22+.15*c);
  sun.intensity=.91-.74*c;sun.diffuse.set(1-.27*c,.83-.04*c,.63+.25*c);
  mats.road.diffuseColor.set(1-.32*u,1-.26*u,1-.22*u);
  mats.paving.diffuseColor.set(1-.24*u,1-.21*u,1-.17*u);
  mats.road.specularColor.set(.035+.14*u,.035+.15*u,.035+.16*u);
  mats.paving.specularColor.set(.035+.08*u,.035+.085*u,.035+.09*u);
  weatherVisual.light.intensity=(mobileLight?1.17:1.61)*c;weatherVisual.light.setEnabled(c>.03);
  weatherVisual.pools.setEnabled(u>.025);weatherVisual.pools.material.alpha=.68*u;
  weatherVisual.rain.setEnabled(w.rain>.025);weatherVisual.rain.material.alpha=.61*w.rain;
  weatherVisual.level=w;weatherVisual.lastLight=now;
 }
 // The menu is intentionally one static frame. While playing, only the
 // already-budgeted render updates a single small vertex buffer.
 if(w.rain<.025){weatherVisual.rain.setEnabled(false);return}
 if(menu&&weatherVisual.menuFrame)return;weatherVisual.menuFrame=menu;
 if(!menu&&now-weatherVisual.lastRain<30)return;
 const drops=weatherVisual.drops,p=weatherVisual.positions,t=clock;
 let forward=camera.getTarget().subtract(camera.position);const h=Math.hypot(forward.x,forward.z)||1;
 const rx=forward.z/h,rz=-forward.x/h;
 for(let i=0;i<drops.length;i++){
  const d=drops[i],fall=(d.phase+t*d.speed)%5.2,baseY=5.35-fall,drift=.095*fall,x=d.x+drift,z=d.z;
  const lo=Math.max(.08,baseY-d.len),hi=Math.max(lo,baseY);
  const a=i*12,wx=d.w*rx,wz=d.w*rz;
  // True world-space streaks, never screen overlays; occluded by the actual
  // façade, people and furniture. Short streaks taper at the falling end.
  p[a]=x-wx;p[a+1]=hi;p[a+2]=z-wz;p[a+3]=x+wx;p[a+4]=hi;p[a+5]=z+wz;p[a+6]=x+wx*.25+.095*d.len;p[a+7]=lo;p[a+8]=z+wz*.25;p[a+9]=x-wx*.25+.095*d.len;p[a+10]=lo;p[a+11]=z-wz*.25;
 }
 weatherVisual.rain.updateVerticesData(B.VertexBuffer.PositionKind,p,false,false);
 weatherVisual.lastRain=now;weatherVisual.updates++;
}

function setText(id,text){const el=$(id);if(el.textContent!==text)el.textContent=text}
function update(dt,now){if(!playing){hideStreetWalkers();camera.fov=PORTRAIT_FOV;fadeScreens(null,0);camera.position.set(4.7,1.8,-7.4);camera.setTarget(V(-1.2,1.6,.1));for(let a of npcs)pose(a,dt);updateWeather(0,now,true);return}
{let x=joy.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),z=-joy.y+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),l=Math.max(1,Math.hypot(x,z));x/=l;z/=l;let dx=x*Math.cos(angle)+z*Math.sin(angle),dz=z*Math.cos(angle)-x*Math.sin(angle);local.wishX=dx*2.2;local.wishZ=dz*2.2;if(Math.hypot(dx,dz)>.13)local.yaw=Math.atan2(dx,dz)
tickWorld(dt,now)
contextualActions()
}

tickPigeons(dt);
orbit(lastView?Math.min(.14,(now-lastView)/1000):dt);lastView=now;tickStreetWalkers(streetClock);updateWeather(streetClock,now)
cafeAudio?.update(now,local,people(),things,angle)

}
// Mobile uses a smaller framebuffer while retaining the full anatomical
// meshes and the same fixed-step Havok simulation. The quality floor adapts
// only downwards during a session; it never oscillates or raises device load.
const pixelBudget=mobileLight?200000:420000,minPixelBudget=mobileLight?120000:180000;
function innerArea(){const v=window.CafeViewport?.dimensions;return v?v.width*v.height:(window.innerWidth||844)*(window.innerHeight||390)}
function baseScale(){return Math.max(1,Math.sqrt(innerArea()/pixelBudget))}
function maxScale(){return Math.max(baseScale(),Math.sqrt(innerArea()/minPixelBudget))}
let quality=baseScale(),last=0,frameCost=0,frameInterval=0,frames=0,menuDirty=true,wasPlaying=false;
const perfStats={renders:0,gameRenders:0,menuRenders:0,lastAverageMs:0,lastIntervalMs:0};
engine.setHardwareScalingLevel(quality);
function frame(now){
 requestAnimationFrame(frame);if(document.hidden)return;
 if(playing!==wasPlaying){menuDirty=true;wasPlaying=playing;frameCost=frameInterval=frames=0}
 if(!playing&&ready&&!menuDirty)return;
 const interval=now-last;
 if(interval<(playing?32.3:150))return;
 const dt=Math.min(.055,interval/1000||.033);last=now;
 const t=performance.now();update(dt,now);scene.render(false);perfStats.renders++;
 if(!playing){perfStats.menuRenders++;menuDirty=!ready;return}
 perfStats.gameRenders++;frameCost+=performance.now()-t;frameInterval+=Math.min(150,interval);
 if(++frames===(mobileLight?45:120)){
  perfStats.lastAverageMs=frameCost/frames;perfStats.lastIntervalMs=frameInterval/frames;
  if((perfStats.lastAverageMs>23||perfStats.lastIntervalMs>40)&&quality<maxScale()){
   quality=Math.min(maxScale(),quality+.16);engine.setHardwareScalingLevel(quality)
  }
  frameCost=frameInterval=frames=0;
 }
}
requestAnimationFrame(frame);
// VisualViewport emits scale-only changes as Safari corrects native zoom.
// Those change pointer mapping but not the logical framebuffer dimensions.
// Do not reallocate the FXAA target for each of those events, and avoid the
// duplicate resize inside Babylon's setHardwareScalingLevel.
let resizeW=window.CafeViewport?.dimensions?.width||window.innerWidth;
let resizeH=window.CafeViewport?.dimensions?.height||window.innerHeight;
function resizeGame(){
 cancelInput();
 const w=window.CafeViewport?.dimensions?.width||window.innerWidth,h=window.CafeViewport?.dimensions?.height||window.innerHeight;
 const next=Math.min(maxScale(),Math.max(baseScale(),quality)),sizeChanged=w!==resizeW||h!==resizeH;
 resizeW=w;resizeH=h;
 if(Math.abs(next-quality)>1e-6){quality=next;engine.setHardwareScalingLevel(quality)}
 else if(sizeChanged)engine.resize();
 menuDirty=true
}
window.addEventListener(window.CafeViewport?'cafeviewportresize':'resize',resizeGame);
document.addEventListener('visibilitychange',()=>{cafeAudio?.setHidden(document.hidden);if(document.hidden){cancelInput();if(worldSave&&authority()) {worldSave.next=0;tickWorldSave()}}else{last=performance.now();menuDirty=true;frameCost=frameInterval=frames=0}});
window.addEventListener('pagehide',exitWorldLease);
window.addEventListener('pageshow',e=>{if(e.persisted&&worldSave?.closing){worldSave.closing=false;worldSave.token=crypto.randomUUID();worldSave.serial=0;worldSave.owned=false;worldSave.canWrite=false;worldSave.haveFrame=false;worldSave.next=0}});
window.addEventListener('pointerdown',()=>{if(playing)cafeAudio?.unlock()});
const buttons=[$('enter')]
buttons.forEach(b=>b.disabled=true);$('status').textContent='Opening the café…'
window.LC_READY=Promise.resolve().then(()=>window.HavokPhysics({locateFile:()=> 'https://cdn.jsdelivr.net/npm/@babylonjs/havok@1.3.10/lib/umd/HavokPhysics.wasm'})).then(async module=>{
 window.LC_ART=await artReady;window.LC_HUMANS=await humanReady;if(humanModels?.ready)for(const a of [local,...npcs])humanModels.apply(a);initializeStreetWalkers();makeWorld(module);buildWeather();menuDirty=true;buttons.forEach(b=>b.disabled=false);$('status').textContent=''
}).catch(e=>{$('status').textContent='Physics failed to load. Reload to retry.';console.error(e);throw e})
window.LC_DEBUG={scene,engine,edgeAA,get weather(){return {...weatherVisual.level,drops:weatherVisual.drops.length,updates:weatherVisual.updates}},get performance(){return {...perfStats,mobile:mobileLight,scale:quality,pixelBudget,role:ownerSim?"host":"guest"}},props,tables,chairs,npcs,local,remote,cafeAudio,get state(){return {playing,online,room,players,start,held:held?.id}}};
