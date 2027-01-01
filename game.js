'use strict';
const B=window.BABYLON,$=id=>document.getElementById(id);
if(!B){$('status').textContent='3D engine could not load. Please reload.';throw Error('Babylon unavailable')}
const V=(x=0,y=0,z=0)=>new B.Vector3(x,y,z),canvas=$('view');
let engine;try{engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:false,antialias:false,powerPreference:'low-power',doNotHandleContextLost:false})}catch(error){$('status').textContent='WebGL is unavailable here. Open this game in Safari or another WebGL-enabled browser.';for(let id of ['join','create','solo'])$(id).disabled=true;throw error}
const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.35,.67,.88,1);scene.fogMode=B.Scene.FOGMODE_LINEAR;scene.fogStart=25;scene.fogEnd=65;scene.fogColor=new B.Color3(.65,.72,.74);scene.skipPointerMovePicking=true;
const camera=new B.FreeCamera('camera',V(0,4,-9),scene);camera.fov=.92;camera.minZ=.15;camera.maxZ=80;camera.setTarget(V(0,1,0));scene.activeCamera=camera;
const sky=new B.HemisphericLight('sky',V(-.4,1,-.5),scene);sky.intensity=.84;sky.groundColor=new B.Color3(.47,.34,.23);
const sun=new B.DirectionalLight('sun',V(.5,-1,.48),scene);sun.intensity=.65;sun.diffuse=new B.Color3(1,.79,.51);
const mats={},staticMeshes=[],colliders=[],tables=[],chairs=[],props=[],npcs=[],remote=new Map();
const color=h=>B.Color3.FromHexString(h);
function mat(n,h,tex){let m=new B.StandardMaterial(n,scene);m.diffuseColor=color(h);m.specularColor=new B.Color3(.035,.035,.035);if(tex)m.diffuseTexture=tex;m.freeze();mats[n]=m;return m}
function texture(n,draw,repeat=1){let t=new B.DynamicTexture(n,256,scene,false);let c=t.getContext();draw(c);t.update(false);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=t.vScale=repeat;return t}
let seed=19;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const plaster=texture('limestone',c=>{c.fillStyle='#d7c2a1';c.fillRect(0,0,256,256);for(let i=0;i<4800;i++){let k=120+Math.floor(rnd()*75);c.fillStyle='rgba('+k+','+(k-12)+','+(k-24)+',.09)';c.fillRect(rnd()*256,rnd()*256,1+rnd()*12,1+rnd()*5)}for(let i=0;i<4;i++){c.strokeStyle='#a5947a80';c.lineWidth=1;c.beginPath();c.moveTo(0,i*64);c.lineTo(256,i*64);c.stroke();c.fillStyle='#f9e3bd55';c.fillRect(0,i*64+1,256,2);for(let j=0;j<3;j++)c.fillRect((j*96+i%2*48)%256,i*64,1,64)}},2);
const pavers=texture('pavers',c=>{c.fillStyle='#625c54';c.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=-1;x<8;x++){let a=x*36+(y%2)*18,b=y*32,k=111+Math.floor(rnd()*37);c.fillStyle='rgb('+k+','+(k-5)+','+(k-12)+')';c.fillRect(a+1,b+1,34,30);c.fillStyle='#d3c4a340';c.fillRect(a+2,b+2,32,2)}},7);
const tile=texture('tiles',c=>{c.fillStyle='#826044';c.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y)%2?'#594a3e':'#d0b99a';c.fillRect(x*32,y*32,31,31)}},3);
const wicker=texture('wicker',c=>{c.fillStyle='#c99b58';c.fillRect(0,0,256,256);for(let y=0;y<16;y++)for(let x=0;x<16;x++){c.fillStyle=(x+y)%2?'#6c2d24':'#e0bc83';c.fillRect(x*16+1,y*16+1,14,14)}});
const sidewalk=texture('stone paving',c=>{
c.fillStyle='#847767';c.fillRect(0,0,256,256)
for(let i=0;i<4;i++)for(let j=-1;j<2;j++){
let x=j*128+(i%2)*64,y=i*64,k=Math.floor(151+rnd()*19)
c.fillStyle='rgb('+k+','+(k-10)+','+(k-22)+')';c.fillRect(x+1,y+1,126,62)
c.fillStyle='#fff1cf42';c.fillRect(x+1,y+1,126,2)
}
for(let i=0;i<7500;i++){c.fillStyle=rnd()>.5?'#49382b0b':'#ffe2bd18';c.fillRect(rnd()*256,rnd()*256,1+rnd()*9,1+rnd()*4)}
},4);sidewalk.uScale=10;mat('paving','#ffffff',sidewalk);
const sign=texture('sign',c=>{c.fillStyle='#512a21';c.fillRect(0,0,256,256);c.strokeStyle='#c3a56d';c.lineWidth=5;c.strokeRect(9,88,238,80);c.fillStyle='#f4dc9a';c.textAlign='center';c.font='bold 28px Georgia';c.fillText('LES CLIENTS',128,140)});
mat('stone','#ffffff',plaster);mat('trim','#b7a385');mat('road','#b9b0a3',pavers);mat('tile','#ffffff',tile);mat('wood','#532c22');mat('oak','#99653a');mat('red','#7d2927');mat('brass','#bda06a');mat('metal','#272a27');mat('cream','#ebd4ad');mat('white','#f6e8d2');mat('window','#304653');mat('green','#394f35');mat('leaf','#657237');mat('roof','#474a52');mat('weave','#ffffff',wicker);mat('sign','#ffffff',sign);mat('coffee','#50301c');mat('pastry','#bc7732');mat('paper','#d5ccb0');mat('pink','#b46559');mat('shadow','#72675c');
function mesh(type,n,p,s,m,parent=null,rot=null,stat=true){let a=type==='cyl'?B.MeshBuilder.CreateCylinder(n,{diameterTop:1,diameterBottom:1,height:1,tessellation:12},scene):type==='sphere'?B.MeshBuilder.CreateSphere(n,{diameter:1,segments:8},scene):B.MeshBuilder.CreateBox(n,{size:1},scene);a.position.copyFrom(p);a.scaling.copyFrom(s);if(rot)a.rotation.copyFrom(rot);a.material=mats[m]||m;if(parent)a.parent=parent;a.isPickable=false;if(stat&&!parent)staticMeshes.push(a);return a}
const box=(n,x,y,z,w,h,d,m,pa=null,r=null,st=true)=>mesh('box',n,V(x,y,z),V(w,h,d),m,pa,r,st), cyl=(n,x,y,z,w,h,d,m,pa=null,r=null,st=true)=>mesh('cyl',n,V(x,y,z),V(w,h,d),m,pa,r,st), sph=(n,x,y,z,w,h,d,m,pa=null,r=null,st=true)=>mesh('sphere',n,V(x,y,z),V(w,h,d),m,pa,r,st);
function block(x,z,w,d){colliders.push({x,z,w,d})}
box('street',0,-.10,0,44,.18,38,'road');box('sidewalk',0,.01,-2.7,18,.12,6.6,'paving');box('cafe tile',0,.08,3.85,10,.10,7.2,'tile');
box('rear wall',0,1.7,7.5,10,3.4,.22,'stone');block(0,7.5,10,.25);box('left wall',-5,1.7,3.7,.22,3.4,7.6,'stone');block(-5,3.7,.25,7.6);box('right wall',5,1.7,3.7,.22,3.4,7.6,'stone');block(5,3.7,.25,7.6);
box('wainscot',0,.55,7.34,9.8,1.0,.08,'wood');box('left wood',-4.84,.55,3.7,.09,1,7.2,'wood');box('right wood',4.84,.55,3.7,.09,1,7.2,'wood');
for(let x of [-4.85,-2.8,2.8,4.85]){box('front pilaster',x,1.55,.05,.18,3.1,.23,'wood');block(x,.05,.22,.22)}
box('front lintel',0,3.05,.02,10,.45,.34,'wood');box('sign',0,3.15,-.18,4.6,1.02,.11,'sign');box('awning',0,3.18,-1.02,10.25,.12,2.05,'red',null,V(.18,0,0));box('awning valance',0,2.97,-2.04,10.25,.34,.13,'red');
for(let x of [-3.9,-1.7,1.7,3.9]){box('facade base',x, .39,.03,1.55,.7,.16,'wood');block(x,.03,1.55,.16)}
// cutaway front windows so the café remains visible from the third-person camera
for(let x of [-4.55,-3.4,-1.05,1.05,3.4,4.55]) box('window stile',x,1.5,.035,.065,2.3,.09,'wood');
box('bar',2.9,.67,6.05,3.4,1.3,1.0,'wood');box('bar top',2.9,1.35,6.05,3.6,.12,1.16,'oak');block(2.9,6.05,3.65,1.15);
for(let x of [1.6,2.7,3.8]){box('shelf',x,2.15,7.18,1.05,.09,.28,'oak');for(let j=0;j<4;j++)cyl('bottle',x-.4+j*.24,2.36,7.10,.11,.32,.11,j%2?'green':'coffee')}
box('mirror',-2.7,2.0,7.23,2.4,1.15,.08,'brass');box('glass',-2.7,2,7.16,2.22,1,.06,'window');
for(let x of [-4.8,-2.8,-.98,.98,2.8,4.8]){box('column',x,1.6,-.1,.105,3.2,.12,'wood');for(let y of [.14,.78,2.78])box('trim',x,y,-.11,.15,.065,.15,'brass')}
for(let x of [-3.88,-1.9,1.9,3.88]){box('parapet',x,.84,-.07,1.8,.09,.24,'oak');box('pane rail',x,2.47,-.05,1.8,.08,.15,'wood')}
for(let x of [1.58,2.44,3.30,4.16]){box('panel',x,.73,5.54,.78,1.0,.04,'oak');box('inset',x,.73,5.51,.68,.88,.045,'wood')}
for(let x of [-4.7,4.7])for(let z of [1.8,4.3,6.6]){box('frame',x,1.96,z,.1,1.11,.85,'brass');box('print',x*.985,1.96,z,.07,.99,.74,'green');sph('sun',x*.975,2.13,z,.04,.31,.31,'cream')}
for(let x of [-3,0,3]){cyl('lamp stem',x,2.9,4.1,.04,.65,.04,'metal');cyl('lamp shade',x,2.55,4.1,.44,.17,.44,'cream')}
function building(x,z,w,h,d){box('building',x,h/2,z,w,h,d,'stone');box('cornice',x,h-.12,z,w+.18,.18,d+.2,'trim');box('roof',x,h+.35,z,w+.22,.72,d+.25,'roof');for(let fy=x===0?4.05:1.8;fy<h-.6;fy+=2.25){box('course',x,fy-.78,z-d/2-.04,w,.1,.09,'trim');for(let dx=-w/2+.8;dx<w/2-.35;dx+=1.55){let xx=x+dx,zz=z-d/2-.09;box('frame',xx,fy,zz,.85,1.42,.12,'trim');box('window',xx,fy,zz-.075,.66,1.21,.09,'window');box('muntin',xx,fy,zz-.13,.05,1.19,.04,'cream');box('sill',xx,fy-.68,zz-.12,.93,.10,.28,'trim');box('balcony',xx,fy-.59,zz-.28,.94,.07,.45,'metal');for(let k=-2;k<=2;k++)box('rail',xx+k*.18,fy-.30,zz-.51,.025,.48,.025,'metal');box('rail top',xx,fy-.05,zz-.51,.94,.045,.045,'metal')}}}
building(0,10.17,10.4,10.3,3.5);building(-11.2,4.5,9.2,11,13);building(11.2,4.5,9.2,11.8,13);building(-12,18,12,10,10);building(13,18,11,12,10);
for(let x of [-7.1,7.1]){cyl('tree trunk',x,1.5,-3,.34,3,.34,'wood');for(let i=0;i<6;i++)sph('tree crown',x+(rnd()-.5)*2,3.1+rnd()*1.5,-3+(rnd()-.5)*1.8,2.2,1.6,2.2,i%2?'leaf':'green')}
for(let x of [-6,-4,4,6]){cyl('bollard',x,.48,-5.8,.12,.90,.12,'metal');sph('cap',x,.97,-5.8,.16,.16,.16,'metal')}
function chair(x,z,ang){let root=new B.TransformNode('chair',scene);root.position.set(x,.12,z);root.rotation.y=ang;for(let a of [-1,1])for(let b of [-1,1])cyl('leg',a*.22,.23,b*.20,.045,.46,.045,'oak',root);box('woven seat',0,.49,0,.52,.08,.5,'weave',root);box('back',0,.83,-.235,.51,.60,.055,'weave',root);for(let a of [-1,1])cyl('back rail',a*.26,.79,-.24,.055,.72,.055,'oak',root);chairs.push({root,x,z,ang,bump:0});return root}
function prop(kind,x,z,y,id){let root=new B.TransformNode(id,scene);root.position.set(x,y,z);let item={id,kind,root,x,z,y,owner:null,vy:0,vx:0,vz:0,active:false,used:false,stamp:0};if(kind==='coffee'){cyl('saucer',0,.015,0,.26,.03,.26,'white',root);cyl('cup',0,.10,0,.16,.17,.16,'white',root);cyl('liquid',0,.19,0,.128,.012,.128,'coffee',root);box('handle',.105,.1,0,.08,.08,.045,'white',root)}else if(kind==='croissant'){for(let i=0;i<5;i++){let a=(i-2)*.45;sph('bread',Math.sin(a)*.13,.07,Math.cos(a)*.06,.13,.13,.14,'pastry',root)}}else if(kind==='paper'){box('paper',0,.018,0,.30,.035,.43,'paper',root);for(let j=0;j<5;j++)box('print',0,.038,-.15+j*.066,.23,.002,.012,'shadow',root)}else if(kind==='spoon'){box('handle',0,.015,0,.045,.022,.23,'metal',root);sph('spoon',0,.025,.13,.09,.025,.12,'brass',root)}else if(kind==='tray'){cyl('tray',0,.04,0,.62,.055,.62,'metal',root)}else{cyl('pot',0,.12,0,.26,.24,.26,'oak',root);for(let j=0;j<4;j++)sph('leaf',Math.sin(j*1.6)*.1,.30,Math.cos(j*1.6)*.1,.19,.23,.19,'green',root)}props.push(item);return item}
function table(x,z,i){const root=new B.TransformNode('table',scene);root.position.set(x,0,z);tables.push({x,z,root});
cyl('table top',0,.85,0,1.16,.09,1.16,'cream',root);cyl('brass edge',0,.81,0,1.19,.045,1.19,'brass',root);cyl('pedestal',0,.45,0,.09,.74,.09,'metal',root);cyl('base',0,.12,0,.52,.08,.52,'metal',root);chair(x-.92,z,Math.PI/2);chair(x+.92,z,-Math.PI/2);prop('coffee',x-.25,z+.12,.90,'coffee'+i);prop('croissant',x+.20,z+.09,.90,'bread'+i);prop('spoon',x,z-.29,.90,'spoon'+i);if(i%2===0)prop('paper',x+.1,z-.1,.91,'paper'+i)}
[[-2.9,2.0],[2.9,2.2],[-2.9,5.1],[-2.9,-2.75],[2.9,-2.75]].forEach((a,i)=>table(...a,i));prop('tray',2.5,6.05,1.43,'tray');prop('plant',-4.3,6.8,.14,'plant');prop('plant',4.48,-2,.14,'plant2');
for(let x of [-4.1,4.1]){box('planter',x,.28,-4.25,.72,.48,.44,'wood');for(let i=0;i<5;i++)sph('flowers',x-.26+i*.13,.63,-4.25,.27,.31,.3,i%2?'pink':'green')}
// One static draw per material; no shadow map or dynamic lighting effects.
// Scenery facing the terrace, baked into the existing static batches.
box('other pavement',0,.01,-12,44,.14,3,'paving')
for(let i=-3;i<=3;i++){
 const x=i*6
 box('apartments',x,5.7,-15,6,11.4,3,i%2?'stone':'trim')
 box('mansard',x,11.8,-15,6,1.2,3,'roof')
 box('shop',x,1.48,-13.45,5.6,2.82,.14,i%2?'green':'wood')
 box('blind',x,2.68,-13,5.8,.18,1,i%2?'cream':'red',null,V(.2,0,0))
 for(let j=-1;j<=1;j++){
  const xx=x+j*1.78
  box('glass',xx,1.35,-13.34,1.54,2.04,.08,'window')
  for(let y of [4.1,6.95,9.8]){
   box('sash',xx,y,-13.42,1.18,1.95,.12,'cream')
   box('glass',xx,y,-13.33,.96,1.72,.08,'window')
   box('frame bar',xx,y,-13.25,.05,1.72,.05,'cream')
   box('ledge',xx,y-1,-13.2,1.37,.12,.55,'trim')
   box('ironwork',xx,y-.48,-12.94,1.28,.05,.05,'metal')
   for(let k=-3;k<=3;k++)box('ironwork',xx+k*.2,y-.73,-12.94,.035,.51,.035,'metal')
  }
 }
 if(i%2){cyl('tree',x,1.72,-11.25,.25,3.44,.25,'wood');for(let k=0;k<8;k++)sph('leaves',x+Math.sin(k)*1.05,3.7+Math.sin(k*3)*.86,-11.25+Math.cos(k),2.3,2.15,2.25,k%2?'green':'leaf')}
}

const frontNames=new Set(['front pilaster','front lintel','sign','awning','awning valance','facade base','window stile','column','trim','parapet','pane rail']);
// Keep architectural batches independent, so fading a surface never fades
// another mesh that happens to share its wood or stone material.
const screens=new Map()
function partition(m){
 const n=m.name,p=m.position
 if(frontNames.has(n))return n.startsWith('awning')?'canopy':'front'
 if(['rear wall','wainscot','shelf','bottle','mirror'].includes(n)||n==='glass'&&p.z>7)return 'rear'
 if(['bar','bar top','panel','inset'].includes(n))return 'counter'
 if(['left wall','left wood','right wall','right wood','print','sun'].includes(n)||n==='frame'&&Math.abs(p.x)<5)return p.x<0?'left':'right'
 if(n.startsWith('lamp'))return 'lamp'+p.x
 if(['building','cornice','roof','course','frame','window','muntin','sill'].includes(n)){
  return p.z>12?null:Math.abs(p.x)<6?'back block':p.x<0?'west block':'east block'
 }
 if(['tree crown','tree trunk'].includes(n))return p.x<0?'west tree':'east tree'
 if(['leaves','tree'].includes(n))return 'tree'+Math.round(p.x/6)
}
for(let i=staticMeshes.length-1;i>=0;i--){
 const m=staticMeshes[i],name=partition(m)
 if(!name)continue
 if(!screens.has(name))screens.set(name,{parts:[],bounds:[],meshes:[],alpha:1})
 const group=screens.get(name)
 m.computeWorldMatrix(true)
 const box=m.getBoundingInfo().boundingBox
 group.bounds.push([box.minimumWorld.clone(),box.maximumWorld.clone()])
 group.parts.push(m);staticMeshes.splice(i,1)
}
for(const g of screens.values()){
 for(const material of new Set(g.parts.map(o=>o.material))){
  const m=B.Mesh.MergeMeshes(g.parts.filter(o=>o.material===material),true,true)
  m.freezeWorldMatrix();g.meshes.push(m)
 }
 g.parts=null
}
function overlaps(eye,aim,box){
 let lo=0,hi=1
 for(const axis of ['x','y','z']){
  const d=aim[axis]-eye[axis],margin=axis==='y'?.08:.14
  const a=box[0][axis]-margin-eye[axis],b=box[1][axis]+margin-eye[axis]
  if(Math.abs(d)<.00001){if(a>0||b<0)return false;continue}
  lo=Math.max(lo,Math.min(a/d,b/d));hi=Math.min(hi,Math.max(a/d,b/d))
  if(hi<lo)return false
 }
 return true
}
function fadeScreens(aim,dt){
 const head=aim&&aim.add(V(0,.66,0)),low=aim&&aim.add(V(0,-.54,0))
 for(const g of screens.values()){
  const blocked=aim&&g.bounds.some(box=>overlaps(camera.position,aim,box)||overlaps(camera.position,head,box)||overlaps(camera.position,low,box))
  const goal=blocked?.055:1
  if(g.alpha===goal)continue
  g.alpha=aim?goal+(g.alpha-goal)*Math.exp(-dt*(blocked?23:13)):1
  if(Math.abs(g.alpha-goal)<.008)g.alpha=goal
  for(const m of g.meshes)m.visibility=g.alpha
 }
}
const groups=new Map();for(let a of staticMeshes){let k=a.material;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(a)}for(let [m,arr] of groups){let merged=B.Mesh.MergeMeshes(arr,true,true,undefined,false,false);if(merged){merged.material=m;merged.isPickable=false;merged.freezeWorldMatrix()}}
const cloth=['#203546','#78614b','#5f6555','#46505a','#b6a28b','#874f40','#33393b','#9f845e','#d0c1a4'];const skin=['#bd916d','#d3a37a','#a67554','#e0b899'];for(let i=0;i<cloth.length;i++)mat('coat'+i,cloth[i]);for(let i=0;i<skin.length;i++)mat('skin'+i,skin[i]);mat('vertex','#ffffff');
const shade=new B.StandardMaterial('soft shade',scene);shade.disableLighting=true;shade.emissiveColor=color('#28170e');shade.alpha=.32
function shadow(x,z,w,d,parent){let y=z<.2?.076:.137;let o=cyl('shade',x,parent?.005:y,z,w,.004,d,shade,parent,null,false);return o}
for(const f of [...tables,...chairs])f.shade=shadow(f.x,f.z,f.root.name==='table'?1.28:.7,f.root.name==='table'?1.07:.61)
for(let p of [...props,...tables])combine(p.root)
for(let c of chairs){let woven=c.root.getChildMeshes().filter(o=>o.material===mats.weave);for(let a of woven)a.setParent(null);combine(c.root);for(let a of woven)a.setParent(c.root)}
mat('pants','#4e4d48');mat('hair','#33251c');mat('shoe','#302a24');
function combine(node){let list=node.getChildMeshes(true);if(list.length<2)return;for(let a of list){let col=a.material.diffuseColor,n=a.getTotalVertices(),colors=new Float32Array(n*4);for(let i=0;i<n;i++){colors[i*4]=col.r;colors[i*4+1]=col.g;colors[i*4+2]=col.b;colors[i*4+3]=1}a.setVerticesData(B.VertexBuffer.ColorKind,colors);a.computeWorldMatrix(true)}let combined=B.Mesh.MergeMeshes(list,true,true,undefined,false,false);if(combined){combined.material=mats.vertex;combined.isPickable=false;combined.setParent(node)}}
function actor(id,style,x,z,waiter=false){let a={id,style,x,z,jx:0,jz:0,inX:0,inZ:0,lastShock:-1,noSit:0,stagger:0,yaw:0,vx:0,vz:0,walk:0,pose:'stand',hold:null,waiter,tx:x,tz:z,tYaw:0};let root=new B.TransformNode('person',scene);a.root=root;let body=new B.TransformNode('body',scene);body.parent=root;a.body=body;a.shade=shadow(0,0,.71,.42,root);let coat=waiter?'metal':'coat'+(style%cloth.length),sk='skin'+(style%skin.length);cyl('torso',0,1.17,0,.43,.58,.28,coat,body);box('shirt',0,1.24,.137,.125,.45,.028,'white',body);sph('neck',0,1.51,0,.13,.14,.13,sk,body);sph('head',0,1.68,0,.27,.34,.27,sk,body);sph('hair',0,1.79,.022,.29,.16,.28,'hair',body);for(let i of [-1,1]){box('eye',i*.055,1.70,.13,.033,.024,.015,'hair',body)}sph('nose',0,1.65,.14,.055,.065,.065,sk,body);for(let i of [-1,1]){sph('ear',i*.134,1.66,0,.048,.077,.046,sk,body);box('brow',i*.055,1.728,.128,.059,.012,.022,'hair',body)}
sph('hair back',0,1.715,-.08,.285,.225,.164,'hair',body)
for(let i of [-1,1])sph('shoulder',i*.187,1.386,0,.233,.18,.25,coat,body);for(let j=0;j<8;j++)sph('locks',.099*Math.sin(j*.785),1.789+.02*Math.sin(j*3),.105*Math.cos(j*.785),.126,.105,.115,'hair',body)
if(style%3===1&&!waiter){box('strap',.173,1.22,-.101,.035,.59,.052,'cream',body);box('tote',.216,.94,-.126,.146,.345,.234,'cream',body)}
if(waiter)box('apron',0,.79,.14,.34,.57,.04,'white',body);
a.head=new B.TransformNode('neck',scene);a.head.parent=body;a.head.position.y=1.53
for(const m of body.getChildMeshes(true))if(m.position.y>1.54){m.parent=a.head;m.position.y-=1.53}
a.fore=[];a.arms=[];a.legs=[];a.shins=[];for(let i of [-1,1]){let arm=new B.TransformNode('arm',scene);arm.parent=body;arm.position.set(i*.235,1.39,0);cyl('sleeve',0,-.18,0,.145,.36,.15,coat,arm);cyl('forearm',0,-.42,0,.105,.20,.12,sk,arm);sph('hand',0,-.55,0,.12,.13,.11,sk,arm);const fore=new B.TransformNode('elbow',scene);fore.parent=arm;fore.position.y=-.35
for(const m of arm.getChildMeshes(true))if(m.position.y<-.35){m.parent=fore;m.position.y+=.35}
a.fore.push(fore);a.arms.push(arm);let leg=new B.TransformNode('leg',scene);leg.parent=body;leg.position.set(i*.104,.88,0);cyl('trouser',0,-.19,0,.18,.41,.19,'pants',leg);let shin=new B.TransformNode('shin',scene);shin.parent=leg;shin.position.y=-.37;a.shins.push(shin);cyl('calf',0,-.165,0,.16,.35,.17,'pants',shin);box('shoe',0,-.42,.045,.17,.13,.29,'shoe',shin);a.legs.push(leg)}a.parts=[a.head,...a.arms,...a.fore,...a.legs,...a.shins];for(let n of [body,...a.parts])combine(n);root.position.set(x,.12,z);return a}
const spawn=[[-.9,-4.2],[.9,-4.1],[-.9,1.0],[.9,1.0]];
const local=actor('local',1,...spawn[0]);local.root.setEnabled(false);
const spots=[[-3.82,2],[3.82,-2.75],[.45,4.94]]
for(let i=0;i<spots.length;i++){
 const a=actor('npc'+i,[2,6,0][i],...spots[i],i===2)
 a.pose=a.waiter?'stand':'sit';a.yaw=i===0?Math.PI/2:-Math.PI/2;npcs.push(a)
}
function pose(a,dt){if(a.links||a.netJoints){ragPose(a,dt);return}if(!playing)a.root.position.set(a.x,a.z<.2?.074:.136,a.z);a.body.position.y=a.pose==='sit'?-.31:.012*Math.abs(Math.sin(a.walk))*Math.min(1,Math.hypot(a.vx,a.vz));a.body.rotation.y=a.yaw-(a.root.rotationQuaternion?.toEulerAngles().y||0);let w=a.hard?0:Math.min(1,Math.hypot(a.vx,a.vz)/1.6);a.walk+=dt*(4+w*6);const s=Math.sin(a.walk)*w;a.body.rotation.z=s*.045+(a.hold?.06:0);a.body.rotation.x=w*.045;a.legs[0].rotation.x=a.pose==='sit'?-1.24:s*.62;a.legs[1].rotation.x=a.pose==='sit'?-1.24:-s*.62;a.shins.forEach((k,i)=>k.rotation.x=a.pose==='sit'?1.24:Math.max(0,s*(i?1:-1))*.55);a.arms[0].rotation.x=a.pose==='sit'?-.68:-s*.55;a.arms[1].rotation.x=a.hold?-1.08:a.pose==='sit'?-.68:s*.55;a.arms[0].rotation.z=0;a.arms[1].rotation.z=a.hold?-.13:0;ragPose(a,dt)}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function dist(x,z,a){return Math.hypot(x-a.x,z-a.z)}
const pieces=[...tables,...chairs],things=[...pieces,...props], Q=B.Quaternion, M=B.PhysicsMotionType
const people=()=>[local,...npcs,...remote.values()]
const authority=()=>solo||!start||host===id
const here=(x,z)=>V(x,z<.2?.071:.131,z)
let hk,world,ready=false,ownerSim=false,accum=0,seq=0,received=-1,elapsed=0
const timestep=1/60
const originQ=()=>Q.Identity()
function boxShape(x,y,z,w,h,d){return new B.PhysicsShapeBox(V(x,y,z),originQ(),V(w,h,d),scene)}
function cylinder(y,h,r){return new B.PhysicsShapeCylinder(V(0,y,0),V(0,y+h,0),r,scene)}
function compound(parts,friction){
 const s=new B.PhysicsShapeContainer(scene)
 for(const child of parts){child.material={friction,restitution:.13};s.addChild(child)}
 return s
}
function rigid(node,shape,mass){
 node.computeWorldMatrix(true)
 const b=new B.PhysicsBody(node,mass?M.DYNAMIC:M.STATIC,false,scene)
 b.shape=shape
 if(mass){b.setMassProperties({mass});b.setAngularDamping(.38);b.setLinearDamping(.09)}
 return b
}
function obstacle(x,y,z,w,h,d){
 let n=new B.TransformNode('solid',scene);n.isFloor=h===.20;n.position.set(x,y,z)
 const shape=boxShape(0,0,0,w,h,d);shape.material={friction:.67,restitution:.11}
 rigid(n,shape,0)
}
function makeWorld(module){
 hk=new B.HavokPlugin(true,module)
 scene.enablePhysics(V(0,-9.81,0),hk);world=scene.getPhysicsEngine()
 scene.physicsEnabled=false
 obstacle(0,-.03,-2.98,11,.20,6.36);obstacle(0,.03,4.1,11,.20,7.8)
 for(const c of colliders)obstacle(c.x,.70,c.z,c.w,1.42,c.d)
 for(const x of [-5,5])obstacle(x,1.6,1,.18,3.2,14)
 for(const z of [-5.67,7.47])obstacle(0,1.6,z,10,3.2,.2)
 const tabletop=compound([cylinder(.72,.09,.59),cylinder(0,.08,.24),cylinder(.08,.64,.055)],.69)
 const legs=[]
 for(const x of [-.22,.22])for(const z of [-.2,.2])legs.push(boxShape(x,.23,z,.058,.46,.058))
 const chairShape=compound([...legs,boxShape(0,.49,0,.53,.08,.51),boxShape(0,.83,-.235,.53,.64,.06)],.56)
 const makeProps=()=>({coffee:cylinder(0,.18,.101),croissant:boxShape(0,.066,.035,.31,.13,.15),spoon:boxShape(0,.021,.015,.065,.042,.27),paper:boxShape(0,.02,0,.30,.04,.43),plant:cylinder(0,.35,.14),tray:cylinder(.01,.06,.31)})
 const shapes=makeProps(),heldShapes=makeProps()
 for(const s of Object.values(heldShapes)){s.filterCollideMask=0xfffffffd;s.material={friction:.48,restitution:.24}}
 for(const s of Object.values(shapes))s.material={friction:.48,restitution:.24}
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
  f.mass=f.table?7:i<15?2.7:({coffee:.36,croissant:.12,spoon:.09,plant:1.8,paper:.14,tray:.85})[f.kind]
  f.root.rotationQuaternion=Q.RotationYawPitchRoll(f.ang||0,0,0)
 }
 ready=true;resetRoom()
}
function releaseBody(o){if(o.grip)letGo(o);if(o.pulledBy)letGo(o.pulledBy);if(o.links)freeRag(o);if(o.rb){o.rb.dispose();o.rb=null}}
function resetRoom(){
 for(const s of fragments)s.shard.dispose();fragments.length=0
 for(const a of people()){
  releaseBody(a);a.freeUntil=0;a.busy=false;a.hard=false;a.seat=null;a.pose='stand';a.grip=null;a.pulledBy=null;a.hold=null;a.hit=0;a.lastShock=-1;a.jx=a.jz=a.stagger=a.noSit=a.inX=a.inZ=0;a.netJoints=null;for(const n of a.parts)n.rotationQuaternion=null;a.wishX=a.wishZ=0;a.goal=null
  a.root.rotationQuaternion=originQ()
 }
 held=null;accum=elapsed=seq=0;received=-1;ownerSim=false
 if(!ready)return
 for(const f of things){
  releaseBody(f);f.root.position.copyFrom(f.home);f.root.rotationQuaternion.copyFrom(Q.RotationYawPitchRoll(f.ang||0,0,0))
  f.replaceAt=0;f.down=f.used=false;f.owner=f.goal=f.delivered=null;f.root.setEnabled(true)
  if(f.i<15){f.x=f.home.x;f.z=f.home.z}
 }
 npcs.forEach((a,i)=>{[a.x,a.z]=spots[i];a.mind=null;if(!a.waiter){a.seat=chairs[i?9:0];a.pose='sit'}})
}
function syncAuthority(){
 const run=authority()
 if(run===ownerSim)return
 ownerSim=run
 for(const f of things){releaseBody(f);if(run&&!f.used)makeItemBody(f)}
 for(const a of people())releaseBody(a)
}
function sit(a,c){
 if(a.noSit>elapsed||!c||c.down||people().some(other=>other.seat===c)||dist(a.x,a.z,c)>1.35)return
 a.seat=c;a.pose='sit';a.sitStart=elapsed;a.settled=false;a.chairTouch=-1
}
function stand(a){
 if(!a.seat)return
 a.seat=null;a.pose='stand';a.settled=false;a.noSit=elapsed+.8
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
 a.root.position.copyFrom(c?c.root.position:here(a.x,a.z))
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
 a.climb=null;a.nextStep=0;a.floor=0;a.feet=[{},{}];a.stride=0;a.walk=0;a.links=[]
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
 a.shade.setEnabled(!a.hard)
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
 stand(a);a.hard=true;a.hit=a.lastShock=elapsed;a.readyTime=0;a.noSit=elapsed+3
 if(a.hold)act(a,'drop')
}
function tip(a,dx,dz,force,knock){
 if(!a.rb||a.hard)return
 const point=a.root.position.add(V(0,1.48,0).applyRotationQuaternion(a.root.rotationQuaternion))
 const j=Math.min(knock?16:3,force*(knock?9:3))
 a.rb.applyImpulse(V(dx*j,0,dz*j),point)
 a.lastShock=elapsed
 if(knock)fall(a)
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
 g.y=Math.max(a.floor,g.z<.2?.07:.13)+.051+.21*lift*a.stride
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
 const floor=hip.z<.2?.07:.13,speed=Math.hypot(dx,dz)
 let ground=floor,nearest=null,best=2
 const free=(!a.hard||hip.y>floor+.65&&a.intent.effort>0)&&!a.seat&&!a.grip&&!a.hold&&!a.pulledBy&&!npcs.includes(a)
 const can=free&&a.intent.stuck&&a.intent.blocked>.29&&speed>.34&&elapsed>a.nextStep&&elapsed-a.support<.14
 for(const f of climbables){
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
function drive(a,dt){
 if(!a.rb)buildPerson(a)
 const b=a.rb,q=a.root.rotationQuaternion,p=a.root.position,v=b.getLinearVelocity()
 const up=V(0,1,0).applyRotationQuaternion(q),hip=p.add(up.scale(.88))
 if(a.grip){
  const point=pointOf(a.grip.target,a.grip.offset)
  a.yaw=Math.atan2(point.x-a.x,point.z-a.z)
 }
 const speed=Math.hypot(a.wishX||0,a.wishZ||0)
 if(a.seat&&speed>.1)stand(a)
 if(up.y<.59)fall(a)
 let c=a.seat,dx=a.wishX||0,dz=a.wishZ||0,weight=0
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
   const gain=Math.min(4.4,.92/Math.max(.01,d))
   dx=(c.x+target.x-hip.x)*gain;dz=(c.z+target.z-hip.z)*gain
   weight=clamp((.93-d)*3.3,0,1)
   if(!a.settled&&Math.abs(Math.sin((q.toEulerAngles().y-a.yaw)/2))>.16){dx=dz=0}
   if(!a.settled&&d<.19&&Math.abs(offset.y-.62)<.07&&elapsed-a.chairTouch<.13){
    a.settled=true

   }
   if(!a.settled&&elapsed-a.sitStart>3){stand(a);c=null;weight=0}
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
 if(a.hard){
  scramble(a,hip,up,alt,v,dt)
  const driveScale=1-.48*a.intent.low
  dx*=driveScale;dz*=driveScale
  if(age>.8&&up.y>.965&&alt>.775&&alt<1.05&&Math.abs(v.y)<.7&&elapsed-a.support<.16)a.readyTime+=dt
  else a.readyTime=0
  if(a.readyTime>.12){a.hard=false;a.lastShock=elapsed;a.jx=a.jz=0}
 }
 const m=a.intent,trying=a.hard&&m.effort>0
 const balance=clamp((age-.67)*2,0,1)
 const strength=a.hard?(trying?Math.max(.16+.18*m.effort,balance):balance):1
 const supported=elapsed-a.support<.19
 if(strength>0){
  const crouch=a.hard?clamp((1-up.y)*1.6+(.77-alt),0,1):0
  const rate=(a.stagger>elapsed?.035:a.hard?.075:.19)*strength
  const goal=.88-.26*(c?clamp(1-Math.hypot(c.x-hip.x,c.z-hip.z)*4,0,1):0)-.29*crouch
  const lift=clamp((goal-alt)*10+.48,-1.3,2.2)
  const assist=supported||alt<.3||!!step&&!step.rough
  if(step&&(!step.rough||supported||elapsed-step.start<.23)){
   const rise=clamp((step.top+.97-hip.y)*7,-.8,step.f.bar?4.4:3.5)
   b.applyImpulse(V(0,clamp((rise-v.y)*9,-4,step.rough?18:26),0),p.add(up.scale(1.15)))
  }
  if(assist){
   const dodge=a.hard&&!trying&&age>2.3&&alt<.7?.7:0
   b.applyImpulse(V((dx+dodge*Math.cos(age*2)-v.x)*rate*(a.pulledBy?4:25),step?0:clamp(lift-v.y,-1.8,2)*strength*6,(dz+dodge*Math.sin(age*2)-v.z)*rate*(a.pulledBy?4:25)),p.add(up.scale(1.145)))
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
  const pitch=brace*.17+(step?.18*step.tuck:0)+crawl*.87+crouch*.48+weight*.05+swing*.12
  steer(b,q,Q.RotationYawPitchRoll(yaw+.105*roll,pitch,.065*roll),strength*(a.stagger>elapsed?.09:.36),a.hard?4:7)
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
   if((i===1||i===2||i===5||i===6)&&!step&&!a.hard&&!c){
    const elbow=i===2||i===6
    const swingAngle=-.95*phase+.16*side*Math.sin(a.walk+.5)*swing
    x=swingAngle-(elbow?.2+.54*swing+.25*Math.max(0,phase):0)
    z=side*(.1+.16*Math.abs(phase))
    x+=brace*((elbow?-1.28:-.94)-x)
    if(a.hold&&!a.grip&&(right||a.hold==='tray'||a.hold.startsWith('plant'))){
     const high=clamp((a.z-4.2)*2,0,1)*clamp((a.x-.55)*2,0,1)
     x=(elbow?-1.48:-.65)-high*.92+.055*phase
     z=-side*.14
    }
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
   if(!step&&moving&&(i===4||i===8))stepLeg(a,l,i===4?0:1,hip,yaw,dx,dz,dt)
   let facing=yaw
   if(i===0&&a.mind?.mode==='inspect'&&a.mind.look){
    const look=a.mind.look,delta=Math.atan2(look.x-a.x,look.z-a.z)-yaw
    facing+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-.73,.73)
    if(look.hard||look.down)x=.27
   }
   steer(l.b,l.n.rotationQuaternion,Q.RotationYawPitchRoll(facing,x,z),Math.max(crawl*.43,strength*(c?.65:moving?.62:.38)),c||moving?12:8)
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
  const hit=actors.find(o=>o!==a&&dist(a.x,a.z,o)<.74&&(a.x-o.x)*dx+(a.z-o.z)*dz>.15)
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
function catchObject(a,f){
 if(f.freeUntil>elapsed||!f.rb||a===f||a.hold||a.pulledBy||f.pulledBy||f.grip||a.seat===f)return
 const offset=anchor(a,f),point=pointOf(f,offset)
 if(Math.hypot(a.x-point.x,a.z-point.z)>1.22)return
 stand(a);a.grip={target:f,x:f.x,z:f.z,offset,since:elapsed};a.hold=gripID(f);f.pulledBy=a
 if(a===local)held=f
}
function pull(a,dt){
 const grip=a.grip,f=grip.target
 if(!f.rb||!a.links||a.hard){letGo(a);return}
 const point=pointOf(f,grip.offset),fore=a.links[6]
 const hand=fore.n.position.add(V(0,-.207,0).applyRotationQuaternion(fore.n.rotationQuaternion))
 const gap=point.subtract(hand),length=gap.length(),time=elapsed-grip.since
 if(length>1.85||time>.6&&length>1.03){letGo(a);return}
 const motion=grip.last?gap.subtract(grip.last).scale(1/dt):V()
 grip.last=gap
 const impulse=gap.scale(9).addInPlace(motion.scale(.47))
 const limit=Math.min(1,time*4)*(f.parts?2.6:1.8)
 if(impulse.length()>limit)impulse.normalize().scaleInPlace(limit)
 fore.b.applyImpulse(impulse,hand)
 f.rb.applyImpulse(impulse.negate(),point)
}
function nearby(){
 const list=[]
 for(const f of [...things,...people()]){
  if(f===local||f.busy||f.hold?.startsWith("person:")||f.hold?.startsWith("piece:")||f.owner||f.used||f.pulledBy||f.grip||local.seat===f)continue
  const big=heavy(f),p=big?pointOf(f,anchor(local,f)):f.root.position
  const x=p.x-local.x,z=p.z-local.z,d=Math.hypot(x,z)
  if(d>(big?1.04:1.18))continue
  const facing=(x*Math.sin(local.yaw)+z*Math.cos(local.yaw))/Math.max(.01,d)
  list.push({f,score:d-.38*facing+(big?.12:0)})
 }
 return list.sort((a,b)=>a.score-b.score).map(o=>o.f)
}

function carry(f,a){
 const b=f.rb
 const palm=i=>{
  const n=a.links[i].n
  return n.position.add(V(0,-.20,0).applyRotationQuaternion(n.rotationQuaternion))
 }
 const wide=f.kind==='tray'||f.kind==='plant'
 const target=wide?B.Vector3.Center(palm(2),palm(6)):palm(6)
 target.y+=f.kind==="spoon"?.025:.047
 const velocity=i=>{const l=a.links[i];return l.b.getLinearVelocity().addInPlace(B.Vector3.Cross(l.b.getAngularVelocity(),palm(i).subtract(l.n.position)))}
 const v=target.subtract(f.root.position).scale(42).addInPlace(wide?B.Vector3.Center(velocity(2),velocity(6)):velocity(6))
 if(v.length()>6)v.normalize().scaleInPlace(6)
 b.setLinearVelocity(B.Vector3.Lerp(b.getLinearVelocity(),v,.85))
 const up=V(0,1,0).applyRotationQuaternion(f.root.rotationQuaternion)
 b.setAngularVelocity(V(-up.z*17,0,up.x*17))
}
function request(op,f){
 if(authority())act(local,op,f)
 else send('act',{by:id,op,i:f?.i,person:f?.parts?f.id:undefined})
}
function act(a,op,f){
 if(a?.pulledBy&&op==='escape'){letGo(a.pulledBy);a.freeUntil=elapsed+1.5;return}
 if(!a||a.hard&&op!=='drop')return
 if(a.grip){
  if(op==='drop'){
   const f=a.grip.target
   if(!f.parts&&Math.hypot(f.x-a.grip.x,f.z-a.grip.z)>.7)award(a,f.table?'table':'chair')
   letGo(a)
  }
  return
 }
 if(op==='grab'){
  if(heavy(f)){catchObject(a,f);return}
  if(!f||f.i<15||a.hold||f.owner||f.used||Math.hypot(a.x-f.root.position.x,a.z-f.root.position.z)>1.55)return
  stand(a);f.restInertia=f.rb.getMassProperties().inertia;f.rb.shape=f.heldShape;f.rb.setMassProperties({inertia:V(2,2,2)});f.delivered=null;a.hold=f.id;f.owner=a.id;if(a===local)held=f;return
 }
 const p=props.find(o=>o.owner===a.id)
 if(!p)return
 if(op!=='drop')return
 p.rb.shape=p.shape;p.rb.setMassProperties({mass:p.mass,inertia:p.restInertia});if(!npcs.includes(a))p.delivered=a.id
 p.owner=a.hold=null;if(a===local)held=null
}
function award(a,key){if(a===local)mark(key);else send('credit',{by:id,to:a.id,key})}
// Contact callbacks flag impacts. Dispose bodies only after Havok has
// finished resolving the step, and replicate the break as object state.
const fragments=[]
const fragile=f=>f.kind==='coffee'||f.kind==='plant'
function makeItemBody(f){
 f.rb=rigid(f.root,f.shape,f.mass)
 if(f.i<15)f.rb.furniture=true
 if(!fragile(f))return
 f.crack=false;f.dropSpeed=0
 f.rb.setCollisionCallbackEnabled(true)
 f.rb.getCollisionObservable().add(e=>{
  if(!f.owner&&e.collidedAgainst.transformNode.isFloor&&f.dropSpeed>2)f.crack=true
 })
}
function scatter(f,p){
 const floor=p.z<.2?.07:.13
 for(let i=0;i<7;i++){
  const angle=(i+.18*f.i)*2.4,r=.44+(i%4)*.33
  const shard=box('chip',p.x,floor+.05,p.z,.045+.014*(i%3),.022,.085,f.kind==='coffee'?'white':i<5?'oak':'leaf',null,V(0,angle,0),false)
  fragments.push({shard,floor,v:V(Math.sin(angle)*r,.72+.24*(i%5),Math.cos(angle)*r),life:3.5})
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
 scatter(f,f.root.position);releaseBody(f);f.root.setEnabled(false)
}
function replenish(f){
 // Leave the mess where it fell. A replacement comes from the counter.
 if(!f.replaceAt||elapsed<f.replaceAt)return
 f.replaceAt=elapsed+2
 for(const x of [1.62,2.04,3,3.43,3.9,4.3]){
  const p=V(x,1.425,5.86)
  if(props.some(o=>!o.used&&B.Vector3.DistanceSquared(p,o.root.position)<.17)||people().some(a=>dist(x,5.86,a)<.58))continue
  f.used=false;f.replaceAt=0;f.root.position.copyFrom(p);f.root.rotationQuaternion=originQ()
  f.root.setEnabled(true);makeItemBody(f);return
 }
}

function simulate(dt){
 elapsed+=dt
 for(const a of people())drive(a,dt)
 for(const p of props)if(p.owner){const a=people().find(o=>o.id===p.owner);if(a)carry(p,a);else p.owner=null}
 for(const a of people())if(a.grip)pull(a,dt)
 for(const p of props)if(p.rb&&fragile(p)&&!p.owner)p.dropSpeed=-p.rb.getLinearVelocity().y
 world._step(dt)
 for(const f of pieces)locate(f)
 resolvePeople(dt)

 for(const p of props){
  if(p.used){replenish(p);continue}
  if(!p.rb||p.owner)continue
  if(p.crack){breakItem(p);continue}
  const v=p.root.position
  if(v.y< -1||Math.abs(v.x)>5.2||Math.abs(v.z)>7.6){releaseBody(p);v.set(0,1,-1);makeItemBody(p)}
  if(!p.delivered)continue
  const a=people().find(o=>o.id===p.delivered)
  if(!a)continue
  let key=p.kind==='coffee'&&v.z<-.8&&v.y>.78&&tables.some(t=>!t.down&&dist(v.x,v.z,t)<.6)?'coffee':p.kind==='paper'&&v.z>.65?'paper':p.kind==='tray'&&v.z<-.8?'tray':p.kind==='spoon'&&v.x>1.1&&v.z>5.38&&v.y>1.36?'spoon':p.kind==='plant'&&v.y>.75&&v.y<1.05&&tables.some(t=>!t.down&&dist(v.x,v.z,t)<.57)?'plant':null
  if(key&&p.rb.getLinearVelocity().length()<.38){award(a,key);p.delivered=null}
 }
}
function locate(f){
 const v=f.root.position,q=f.root.rotationQuaternion
 f.x=v.x;f.z=v.z;f.down=1-2*(q.x*q.x+q.z*q.z)<.76
}

function pass(x,z){if(x< -4.75||x>4.75||z< -5.3||z>7.03)return false;return !colliders.some(c=>Math.abs(x-c.x)<c.w/2+.21&&Math.abs(z-c.z)<c.d/2+.21)}
function advance(a,dx,dz){if(pass(a.x+dx,a.z))a.x+=dx;if(pass(a.x,a.z+dz))a.z+=dz}
let playing=false,solo=false,room='',channel=null,client=null,online=false,players=[],host='',id='',start=0,roundEnd=0,ended=false,held=null,selected=null,camYaw=0,zoom=4.35,joy={x:0,y:0},keys={},moveId=null,origin=[0,0],lastNet=0,lastState=0,localTasks=[],completed=new Set(),lastToast=0;
const taskPool=[
 {id:'chair',label:'Move a chair 70 cm and release'},
 {id:'table',label:'Move a table 70 cm and release'},
 {id:'coffee',label:'Set espresso on a terrace table'},
 {id:'paper',label:'Leave a newspaper inside'},
 {id:'spoon',label:'Carry a teaspoon to the bar'},
 {id:'plant',label:'Put a flowerpot on a table'},
 {id:'tray',label:'Take a tray to the terrace'}
]
let spawned=false
function tasks(){let a=taskPool.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}localTasks=a.slice(0,3);completed.clear();updateTasks()}
function updateTasks(){$('tasks').innerHTML=localTasks.map(t=>'<div class="'+(completed.has(t.id)?'done':'')+'">'+(completed.has(t.id)?'✓ ':'○ ')+t.label+'</div>').join('')+(localTasks.every(t=>completed.has(t.id))?'<div>Leave via the pavement.</div>':'')}
function mark(t){if(!start)return;if(localTasks.some(a=>a.id===t)&&!completed.has(t)){completed.add(t);updateTasks();toast('Objective completed')}}
function toast(t){$('toast').textContent=t;lastToast=performance.now()+2400}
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
 Q.SlerpToRef(n.rotationQuaternion,f.goal.q,k,n.rotationQuaternion)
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
  const a=getPlayer(p.by);a.wishX=clamp(p.x,-2.3,2.3);a.wishZ=clamp(p.z,-2.3,2.3);a.yaw=p.yaw;a.seen=performance.now()
 })
 ch.on('broadcast',{event:'act'},({payload:p})=>{
  if(!p||host!==id||!players.includes(p.by)||!start)return
  if(!['drop','escape','grab'].includes(p.op))return
  act(getPlayer(p.by),p.op,p.op==='grab'&&p.person?people().find(a=>a.id===p.person):Number.isInteger(p.i)?things[p.i]:null)
 })
 ch.on('broadcast',{event:'credit'},({payload:p})=>{if(p?.by===host&&p.to===id)mark(p.key)})
 ch.on('broadcast',{event:'frame'},({payload:p})=>{
  if(!p||p.by!==host||host===id||!Number.isFinite(p.seq)||!Array.isArray(p.objects)||!Array.isArray(p.actors))return
  if(!start&&Number.isFinite(p.start)&&p.start){resetRoom();start=p.start;roundEnd=start+300000}
  if(p.seq<=received)return
  received=p.seq
  for(const row of p.objects){
   if(!Array.isArray(row)||!Number.isInteger(row[0]))continue
   const f=things[row[0]];if(!f)continue
   follow(f,row.slice(1))
   if(fragile(f)&&f.goal&&!!row[8]!==f.used){
    if(row[8]){scatter(f,f.goal.p);f.replaceAt=elapsed+15}
    else {f.root.position.copyFrom(f.goal.p);f.replaceAt=0}
   }
   f.used=!!row[8];f.owner=row[9];f.root.setEnabled(!f.used)
  }
  held=props.find(p=>p.owner===id)||null
  for(const row of p.actors){
   if(!Array.isArray(row))continue
   const a=npcs.find(n=>n.id===row[0])||(players.includes(row[0])&&getPlayer(row[0]))
   if(!a)continue
   follow(a,row.slice(1));if(a!==local)a.yaw=row[8]
   a.vx=row[9];a.vz=row[10];a.hard=!!row[11];a.seat=pieces[row[12]]||null;a.pose=a.seat?'sit':'stand';a.hold=row[13];a.busy=!!row[16];a.netJoints=Array.isArray(row[14])&&row[14].length===36&&row[14].every(Number.isFinite)?row[14]:null
   
   
  }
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
function think(a,i){
 const mind=a.mind??={next:0,until:elapsed+9+i*7,route:0,seen:new Map(),mode:'rest'}
 if(a.hard){mind.mode='fallen';mind.next=0;a.wishX=a.wishZ=0;return}
 if(elapsed<mind.next)return
 mind.next=elapsed+.17+i*.018
 a.wishX=a.wishZ=0
 if(a.pulledBy){
  const other=a.pulledBy
  if(mind.mode!=='struggle'){mind.escape=elapsed+.95+i*.23;mind.mode='struggle'}
  if(elapsed>mind.escape)act(a,'escape')
  else {a.yaw=Math.atan2(other.x-a.x,other.z-a.z);a.wishX=-Math.sin(a.yaw);a.wishZ=-Math.cos(a.yaw);return}
 }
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
  if(d<4.3&&(o.hard||o.pulledBy))incident=o
 }
 for(const f of pieces){
  if(f.down&&!mind.seen.has(f)&&dist(a.x,a.z,f)<4){mind.seen.set(f,true);incident=f}
  if(!f.down)mind.seen.delete(f)
  if(f.pulledBy&&dist(a.x,a.z,f)<1.55)danger=f
 }
 if(danger&&!a.seat){
  mind.mode='dodge'
  const side=a.x>=danger.x?1:-1
  approach(a,a.x+side*1.4,a.z+(a.z>danger.z?.7:-.7),1.48)
  return
 }
 if(incident&&mind.reactAfter!==undefined&&elapsed<mind.reactAfter)incident=null
 if(incident){
  mind.look=incident;mind.until=elapsed+(a.waiter?2.9:1.65);mind.reactAfter=elapsed+5
  mind.mode='inspect'
  if(a.seat&&dist(a.x,a.z,incident)<2.7)stand(a)
 }
 if(mind.mode==='inspect'&&elapsed<mind.until){
  const f=mind.look
  if(a.waiter)approach(a,f.x,f.z,1.14,1.23)
  else if(!a.seat)a.yaw=Math.atan2(f.x-a.x,f.z-a.z)
  return
 }
 if(mind.mode==='inspect'&&a.seat){mind.mode='rest';mind.until=elapsed+5}
 if(a.waiter){
  mind.arriveBy??=elapsed+10
  if(a.hold){
   mind.mode='return'
   if(approach(a,2.3,5.07,.86,.48)||elapsed>mind.deliverBy){
    a.yaw=0;act(a,'drop');mind.cleanAfter=elapsed+5
   }
   return
  }
  if(elapsed>(mind.cleanAfter||0)){
   const spill=props.find(p=>!p.used&&!p.owner&&!p.pulledBy&&['coffee','spoon','paper','croissant'].includes(p.kind)&&p.root.position.y<.33&&p.rb&&p.rb.getLinearVelocity().lengthSquared()<.1&&dist(a.x,a.z,p.root.position)<5)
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
 if(a.seat){
  if(mind.mode!=='rest'){mind.mode='rest';mind.until=elapsed+12+i*6}
  if(elapsed<mind.until)return
  stand(a);mind.mode='wander';mind.until=elapsed+8+i*3
 }
 if(mind.mode==='wander'&&elapsed<mind.until){
  approach(a,i?-.4:.65,i?1.07:-1.55,.73,.6);return
 }
 if(mind.mode!=='return'){mind.mode='return';mind.until=elapsed+10}
 const vacant=c=>!c.down&&!c.pulledBy&&!people().some(o=>o.seat===c)
 if(!mind.chair||!vacant(mind.chair)){
  const home=chairs[i?9:0]
  mind.chair=vacant(home)?home:chairs.filter(vacant).sort((b,c)=>dist(a.x,a.z,b)-dist(a.x,a.z,c))[0]
 }
 const chair=mind.chair
 if(chair&&elapsed<mind.until){
  if(approach(a,chair.x,chair.z,.82,1.04))sit(a,chair)
 }else{mind.chair=null;mind.mode='wander';mind.until=elapsed+6}
}

function tickWorld(dt,now){
 syncAuthority()
 if(ownerSim){
  for(const a of remote.values())if(now-a.seen>450)a.wishX=a.wishZ=0
  npcs.forEach(think)
  accum=Math.min(accum+dt,3*timestep)
  while(accum>=timestep){simulate(timestep);accum-=timestep}
 }else{
  const k=1-Math.exp(-dt*17)
  for(const f of things){smooth(f,k);if(f.i<15)locate(f)}
  for(const a of people()){smooth(a,k);const hip=a.root.position.add(V(0,.88,0).applyRotationQuaternion(a.root.rotationQuaternion));a.x=hip.x;a.z=hip.z}
 }
 updateChips(dt)
 for(const f of pieces)f.shade.position.set(f.x,f.z<.2?.076:.137,f.z)
 for(const a of people())pose(a,dt)
 if(!online||!start||now-lastNet<112)return
 lastNet=now
 if(host!==id){send('drive',{by:id,x:local.wishX,z:local.wishZ,yaw:local.yaw});return}
 const objects=[]
 for(const f of things){
  const row=[f.i,...pack(f),+!!f.used,f.owner||null],str=row.join(',')
  if(seq%15===0||str!==f.prev){objects.push(row);f.prev=str}
 }
 send('frame',{by:id,start,seq:++seq,objects,actors:people().map(a=>[a.id,...pack(a),a.yaw,a.vx,a.vz,+!!a.hard,a.seat?.i??-1,a.hold,a.links?a.parts.flatMap(l=>(l.rotationQuaternion||originQ()).asArray().map(n=>+n.toFixed(3))):null,+!!a.settled,+!!a.pulledBy])})
}

function finish(winner){if(ended)return;ended=true;toast(winner===id?'You won!':winner?'Another client won.':'Time is up.');$('hint').textContent='Return to menu to play again.';if(held)request("drop");local.vx=local.vz=0}
function reset(){cancelInput();focus=null;lastView=0;moveId=null;joy={x:0,y:0};fingers.clear();angle=camYaw=0;elevation=pitch=.27;range=zoom=4.35;resetRoom();spawned=false;remote.forEach(a=>a.root.dispose());remote.clear();ended=false;start=0;roundEnd=0;lastNet=0;lastState=0}
function begin(code,practice){if(!ready)return;players=[];room=code;solo=practice;id=crypto.randomUUID();reset();let style=parseInt(id.slice(0,3),16)%9;local.root.dispose();Object.assign(local,actor(id,style,...spawn[0]));local.root.setEnabled(true);camYaw=0;playing=true;$('menu').hidden=true;$('hud').hidden=false;tasks();if(practice){players=[id];host=id;roundEnd=Date.now()+300000;start=Date.now();toast('Drag left to walk · Drag right to look');return}connect()}
function back(){playing=false;online=false;solo=false;const old=channel;channel=null;if(old&&client)client.removeChannel(old);reset();local.root.setEnabled(false);$('hud').hidden=true;$('menu').hidden=false;$('status').textContent='2–4 clients · 3 NPCs · 5 minutes';joy={x:0,y:0};keys={}}
function fail(msg){back();$('status').textContent=msg}
function connect(){if(!window.supabase||!window.LC_CONFIG){fail('Online service unavailable. Practice is still available.');return}client=window.supabase.createClient(LC_CONFIG.url,LC_CONFIG.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:12}}});
channel=client.channel('les-clients-v09:'+room,{config:{broadcast:{self:false},presence:{key:id}}});
const current=channel;channel.on('presence',{event:'sync'},()=>{if(channel!==current||!playing)return;let state=current.presenceState();players=Object.keys(state).sort((a,b)=>(state[a][0].joined||0)-(state[b][0].joined||0)||a.localeCompare(b));if(players.indexOf(id)>=4){fail('This café is full (4 players). Choose another code.');return}if(host!==players[0]){received=-1;seq=0}host=players[0];if(!spawned&&players.includes(id)){spawned=true;let sp=spawn[players.indexOf(id)];if(sp){local.x=sp[0];local.z=sp[1]}}for(let [k,a] of remote)if(!players.includes(k)){releaseBody(a);a.root.dispose();remote.delete(k);for(let p of props)if(p.owner===k)p.owner=null}if(players.length>=2&&!start&&id===host){resetRoom();start=Date.now();roundEnd=start+300000;send('round',{start,roundEnd});toast('The afternoon begins.')}if(!start)toast('Warm-up · café resets when play begins');});
channel.on('broadcast',{event:'round'},({payload:p})=>{if(!start&&Number.isFinite(p.start)&&Number.isFinite(p.roundEnd)){resetRoom();start=p.start;roundEnd=p.roundEnd;toast('The afternoon begins.')}});
listen(channel)
channel.on('broadcast',{event:'win'},({payload:p})=>{if(players.includes(p.id))finish(p.id)});
channel.subscribe(async(status)=>{if(channel!==current||!playing)return;if(status==='SUBSCRIBED'){online=true;await current.track({joined:Date.now()});if(channel===current)toast('Room '+room)}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){if(playing&&!solo)fail('Realtime connection failed. Please retry or practice offline.')}});
}
$('join').onclick=()=>{let code=$('room').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<3){$('status').textContent='Enter a room code of at least 3 letters.';return}begin(code,false)};
$('create').onclick=()=>{let code=crypto.randomUUID().replaceAll('-','').slice(0,6).toUpperCase();$('room').value=code;begin(code,false)};
$('solo').onclick=()=>begin('PRACTICE',true);$('leave').onclick=back;let options=[],pressTime=0,actionPointer=null,stickStart=0
function release(){
 if(local.pulledBy||local.busy)request('escape')
 else if(held)request('drop')
}
function action(){
 if(!playing||ended)return
 if(held||local.pulledBy||local.busy)release()
 else if(!local.hard&&selected)request('grab',selected)
}
function actionStart(e){
 if(!playing||ended||actionPointer!==null||e.button>0)return
 e.preventDefault()
 actionPointer=e.pointerId
 e.currentTarget.setPointerCapture(e.pointerId)
 if(held||local.pulledBy||local.busy){pressTime=0;release()}
 else pressTime=performance.now()
}
function actionEnd(e){
 if(e.pointerId!==actionPointer)return
 const grabNow=pressTime&&e.type==='pointerup'
 actionPointer=null;pressTime=0
 if(grabNow&&!held)action()
}
$('grab').addEventListener('pointerdown',actionStart)
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('grab').addEventListener(event,actionEnd)
$('grab').onclick=e=>{if(e.detail===0&&!e.pointerType)action()}
function cancelInput(){
 fingers.clear();keys={};joy={x:0,y:0};moveId=actionPointer=null;pressTime=previousTap=0
}
const fingers=new Map()
if($('look').style){$('look').style.width='55%';$('look').style.height='100%';$('leave').style.zIndex='2'}

let pitch=.27,angle=0,elevation=.27,range=4.35,previousTap=0
function pinch(){const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function home(){camYaw=angle+Math.atan2(Math.sin(local.yaw-angle),Math.cos(local.yaw-angle));pitch=.27;zoom=4.35}
const pad=$('look')
const stick=$('move')
if(stick.style)stick.style.height='100%'
for(const [name,fn] of [['near',()=>zoom=clamp(zoom-.8,2.35,7)],['far',()=>zoom=clamp(zoom+.8,2.35,7)],['center',home]]){
 const control=$(name)
 control.addEventListener('pointerdown',e=>{e.preventDefault();fn()})
 control.onclick=e=>{if(e.detail===0)fn()}
}
function finger(x,y){return {x,y,start:performance.now(),travel:0}}
for(const zone of [stick,pad]){
 zone.addEventListener('pointerdown',e=>{
  if(fingers.size>=2)return
  zone.setPointerCapture(e.pointerId)
  if(zone===stick&&moveId===null&&e.pointerType!=='mouse'){
   stickStart=performance.now();moveId=e.pointerId;origin=[e.clientX,e.clientY];return
  }
  // Preserve an active movement stick. A resting left thumb can join a pinch.
  if(moveId!==null&&performance.now()-stickStart<85&&!fingers.size&&Math.hypot(joy.x,joy.y)<.09){
   fingers.set(moveId,finger(...origin));moveId=null;joy={x:0,y:0}
  }
  fingers.set(e.pointerId,finger(e.clientX,e.clientY))
  if(fingers.size===2)for(const f of fingers.values())f.travel=99
 })
 zone.addEventListener('pointermove',e=>{
  if(e.pointerId===moveId){
   const x=(e.clientX-origin[0])/36,y=(e.clientY-origin[1])/36,m=Math.max(1,Math.hypot(x,y))
   joy={x:x/m,y:y/m};return
  }
  const f=fingers.get(e.pointerId);if(!f)return
  const duo=fingers.size===2,old=duo?pinch():0
  const dx=e.clientX-f.x,dy=e.clientY-f.y
  f.x=e.clientX;f.y=e.clientY;f.travel+=Math.hypot(dx,dy)
  if(duo){zoom=clamp(zoom*Math.max(15,old)/Math.max(15,pinch()),2.35,7);return}
  camYaw+=dx*.0078;pitch=clamp(pitch+dy*.005,-.055,1.12)
 })
}
window.addEventListener('wheel',e=>{if(playing){e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0013),2.35,7)}},{passive:false})
function clear(e){
 if(e.pointerId===moveId){moveId=null;joy={x:0,y:0}}
 const f=fingers.get(e.pointerId),now=performance.now()
 if(f&&e.type==='pointerup'&&f.travel<7&&now-f.start<260){if(previousTap&&now-previousTap<350)home();previousTap=now}
 fingers.delete(e.pointerId)
}
let focus=null,lastView=0
function orbit(dt){
 const k=1-Math.exp(-18*dt)
 angle+=(camYaw-angle)*k;elevation+=(pitch-elevation)*k;range+=(zoom-range)*(1-Math.exp(-10*dt))
 const torso=V(0,1.16,0).applyRotationQuaternion(local.root.rotationQuaternion).addInPlace(local.root.position)
 const target=V(local.x,clamp(torso.y-.14,.62,2.65),local.z)
 if(!focus||B.Vector3.DistanceSquared(target,focus)>4)focus=target
 else B.Vector3.LerpToRef(focus,target,1-Math.exp(-14*dt),focus)
 const reach=range*Math.cos(elevation)
 camera.position.set(focus.x-Math.sin(angle)*reach,Math.max(.29,focus.y+range*Math.sin(elevation)),focus.z-Math.cos(angle)*reach)
 camera.setTarget(focus)
 fadeScreens(focus,dt)
}
for(let el of [$('move'),$('look')])for(let type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,clear);
window.addEventListener('keydown',e=>{
 if(!playing)return
 keys[e.code]=true
 if(['Space','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(!e.repeat&&(e.code==='KeyE'||e.code==='Space'))action()
})
window.addEventListener('keyup',e=>delete keys[e.code])
window.addEventListener('blur',cancelInput)
function update(dt,now){if(!playing){fadeScreens(null,0);camera.position.set(4.7,1.8,-7.4);camera.setTarget(V(-1.2,1.6,.1));for(let a of npcs)pose(a,dt);return}
if(!ended){let x=joy.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),z=-joy.y+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),l=Math.max(1,Math.hypot(x,z));x/=l;z/=l;let dx=x*Math.cos(angle)+z*Math.sin(angle),dz=z*Math.cos(angle)-x*Math.sin(angle);local.wishX=dx*2.2;local.wishZ=dz*2.2;if(Math.hypot(dx,dz)>.13)local.yaw=Math.atan2(dx,dz)
tickWorld(dt,now)
options=held?[]:nearby()
selected=options[0]||null
if(pressTime&&options.length>1)selected=options[Math.floor((now-pressTime)/520)%options.length]||selected
$('grab').textContent=held||local.busy||local.pulledBy?'Release':selected?'Grab '+label(selected):'Grab'
if(start&&localTasks.every(t=>completed.has(t.id))&&local.z< -4.85){send('win',{id});finish(id)}if(start&&Date.now()>=roundEnd)finish(null);
}

orbit(lastView?Math.min(.14,(now-lastView)/1000):dt);lastView=now
if(now>lastToast)$('toast').textContent='';if(!ended)$('hint').textContent=!start?'Share room '+room+' · waiting for 2 clients':local.busy||local.pulledBy?'Release to get free':held?'':selected&&options.length>1?'Hold Grab to cycle':''
$('hint').hidden=!$('hint').textContent;let remaining=Math.max(0,Math.ceil((roundEnd-Date.now())/1000));$('clock').textContent=start?Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):'Waiting · '+Math.min(4,players.length)+'/4';
}
let quality=Math.max(1,Math.sqrt(innerArea()/420000));function innerArea(){return (window.innerWidth||844)*(window.innerHeight||390)};engine.setHardwareScalingLevel(quality);let last=0,frameCost=0,frames=0;function frame(now){requestAnimationFrame(frame);if(document.hidden||now-last<(playing?33.33:150))return;let dt=Math.min(.055,(now-last)/1000||.033);last=now;let t=performance.now();update(dt,now);scene.render(false);frameCost+=performance.now()-t;if(++frames===120){if(frameCost/frames>26&&quality<Math.sqrt(innerArea()/180000)){quality+=.25;engine.setHardwareScalingLevel(quality)}frameCost=frames=0}}
requestAnimationFrame(frame);window.addEventListener('resize',()=>engine.resize());document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelInput()}else last=performance.now()});
const buttons=['solo','join','create'].map($)
buttons.forEach(b=>b.disabled=true);$('status').textContent='Opening the café…'
window.LC_READY=Promise.resolve().then(()=>window.HavokPhysics({locateFile:()=> 'https://cdn.jsdelivr.net/npm/@babylonjs/havok@1.3.10/lib/umd/HavokPhysics.wasm'})).then(module=>{
 makeWorld(module);buttons.forEach(b=>b.disabled=false);$('status').textContent='2–4 clients · 3 NPCs · 5 minutes'
}).catch(e=>{$('status').textContent='Physics failed to load. Reload to retry.';console.error(e);throw e})
window.LC_DEBUG={scene,engine,props,tables,chairs,npcs,local,remote,get state(){return {playing,online,room,players,start,ended,held:held?.id,completed:[...completed]}}};
