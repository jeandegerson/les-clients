'use strict';
const B=window.BABYLON,$=id=>document.getElementById(id);
if(!B){$('status').textContent='3D engine could not load. Please reload.';throw Error('Babylon unavailable')}
const V=(x=0,y=0,z=0)=>new B.Vector3(x,y,z),canvas=$('view');
let engine;try{engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:false,antialias:false,powerPreference:'low-power',doNotHandleContextLost:false})}catch(error){$('status').textContent='WebGL is unavailable here. Open this game in Safari or another WebGL-enabled browser.';for(let id of ['join','create','solo'])$(id).disabled=true;throw error}
const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.35,.67,.88,1);scene.fogMode=B.Scene.FOGMODE_LINEAR;scene.fogStart=25;scene.fogEnd=65;scene.fogColor=new B.Color3(.65,.72,.74);scene.skipPointerMovePicking=true;
const camera=new B.FreeCamera('camera',V(0,4,-9),scene);camera.fov=.78;camera.minZ=.15;camera.maxZ=80;camera.setTarget(V(0,1,0));scene.activeCamera=camera;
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
const frontage=[];for(let i=staticMeshes.length-1;i>=0;i--)if(frontNames.has(staticMeshes[i].name))frontage.push(staticMeshes.splice(i,1)[0])
let facade=[];for(let m of new Set(frontage.map(o=>o.material))){let a=B.Mesh.MergeMeshes(frontage.filter(o=>o.material===m),true,true);a.freezeWorldMatrix();facade.push(a)}
function showFront(on){for(let a of facade)if(a.isEnabled()!==on)a.setEnabled(on)}
const groups=new Map();for(let a of staticMeshes){let k=a.material;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(a)}for(let [m,arr] of groups){let merged=B.Mesh.MergeMeshes(arr,true,true,undefined,false,false);if(merged){merged.material=m;merged.isPickable=false;merged.freezeWorldMatrix()}}
const cloth=['#203546','#78614b','#5f6555','#46505a','#b6a28b','#874f40','#33393b','#9f845e','#d0c1a4'];const skin=['#bd916d','#d3a37a','#a67554','#e0b899'];for(let i=0;i<cloth.length;i++)mat('coat'+i,cloth[i]);for(let i=0;i<skin.length;i++)mat('skin'+i,skin[i]);mat('vertex','#ffffff');
const shade=new B.StandardMaterial('soft shade',scene);shade.disableLighting=true;shade.emissiveColor=color('#28170e');shade.alpha=.32
function shadow(x,z,w,d,parent){let y=z<.2?.076:.137;let o=cyl('shade',x,parent?.005:y,z,w,.004,d,shade,parent,null,false);return o}
let patches=tables.map(t=>shadow(t.x+.12,t.z+.1,1.46,1.14)).concat(chairs.map(t=>shadow(t.x,t.z,.78,.63)))
B.Mesh.MergeMeshes(patches,true,true)
for(let p of [...props,...tables])combine(p.root)
for(let c of chairs){let woven=c.root.getChildMeshes().filter(o=>o.material===mats.weave);for(let a of woven)a.setParent(null);combine(c.root);for(let a of woven)a.setParent(c.root)}
mat('pants','#4e4d48');mat('hair','#33251c');mat('shoe','#302a24');
function combine(node){let list=node.getChildMeshes(true);if(list.length<2)return;for(let a of list){let col=a.material.diffuseColor,n=a.getTotalVertices(),colors=new Float32Array(n*4);for(let i=0;i<n;i++){colors[i*4]=col.r;colors[i*4+1]=col.g;colors[i*4+2]=col.b;colors[i*4+3]=1}a.setVerticesData(B.VertexBuffer.ColorKind,colors);a.computeWorldMatrix(true)}let combined=B.Mesh.MergeMeshes(list,true,true,undefined,false,false);if(combined){combined.material=mats.vertex;combined.isPickable=false;combined.setParent(node)}}
function actor(id,style,x,z,waiter=false){let a={id,style,x,z,yaw:0,vx:0,vz:0,walk:0,pose:'stand',hold:null,waiter,tx:x,tz:z,tYaw:0};let root=new B.TransformNode('person',scene);a.root=root;let body=new B.TransformNode('body',scene);body.parent=root;a.body=body;a.shade=shadow(0,0,.71,.42,root);let coat=waiter?'metal':'coat'+(style%cloth.length),sk='skin'+(style%skin.length);cyl('torso',0,1.17,0,.43,.58,.28,coat,body);box('shirt',0,1.24,.137,.125,.45,.028,'white',body);sph('neck',0,1.51,0,.13,.14,.13,sk,body);sph('head',0,1.68,0,.27,.34,.27,sk,body);sph('hair',0,1.79,.022,.29,.16,.28,'hair',body);for(let i of [-1,1]){box('eye',i*.055,1.70,.13,.033,.024,.015,'hair',body)}sph('nose',0,1.65,.14,.055,.065,.065,sk,body);for(let i of [-1,1]){sph('ear',i*.134,1.66,0,.048,.077,.046,sk,body);box('brow',i*.055,1.728,.128,.059,.012,.022,'hair',body)}
sph('hair back',0,1.715,-.08,.285,.225,.164,'hair',body)
for(let i of [-1,1])sph('shoulder',i*.187,1.386,0,.233,.18,.25,coat,body);for(let j=0;j<8;j++)sph('locks',.099*Math.sin(j*.785),1.789+.02*Math.sin(j*3),.105*Math.cos(j*.785),.126,.105,.115,'hair',body)
if(style%3===1&&!waiter){box('strap',.173,1.22,-.101,.035,.59,.052,'cream',body);box('tote',.216,.94,-.126,.146,.345,.234,'cream',body)}
if(waiter)box('apron',0,.79,.14,.34,.57,.04,'white',body);
a.arms=[];a.legs=[];a.shins=[];for(let i of [-1,1]){let arm=new B.TransformNode('arm',scene);arm.parent=body;arm.position.set(i*.235,1.39,0);cyl('sleeve',0,-.18,0,.145,.36,.15,coat,arm);cyl('forearm',0,-.42,0,.105,.20,.12,sk,arm);sph('hand',0,-.55,0,.12,.13,.11,sk,arm);a.arms.push(arm);let leg=new B.TransformNode('leg',scene);leg.parent=body;leg.position.set(i*.104,.88,0);cyl('trouser',0,-.19,0,.18,.41,.19,'pants',leg);let shin=new B.TransformNode('shin',scene);shin.parent=leg;shin.position.y=-.37;a.shins.push(shin);cyl('calf',0,-.165,0,.16,.35,.17,'pants',shin);box('shoe',0,-.42,.045,.17,.13,.29,'shoe',shin);a.legs.push(leg)}for(let n of [body,...a.arms,...a.legs,...a.shins])combine(n);root.position.set(x,.12,z);return a}
const spawn=[[-.9,-4.2],[.9,-4.1],[-.9,1.0],[.9,1.0]];
const local=actor('local',1,...spawn[0]);local.root.setEnabled(false);
let spots=[[-3.8,2], [3.8,2.2],[-3.8,5.1],[3.8,-2.75],[1.2,5.0]];
for(let i=0;i<5;i++){let a=actor('npc'+i,[2,4,7,6,0][i],...spots[i],i===4);a.phase=i*1.3;a.pose=i<4?'sit':'stand';a.yaw=i===1||i===3?-Math.PI/2:Math.PI/2;npcs.push(a)}
function pose(a,dt){a.root.position.set(a.x,a.z<.2?.074:.136,a.z);a.body.position.y=a.pose==='sit'?-.31:.012*Math.abs(Math.sin(a.walk))*Math.min(1,Math.hypot(a.vx,a.vz));a.root.rotation.y=a.yaw;let w=Math.min(1,Math.hypot(a.vx,a.vz)/1.6);a.walk+=dt*(4+w*6);const s=Math.sin(a.walk)*w;a.body.rotation.z=s*.045+(a.hold?.06:0);a.body.rotation.x=w*.045;a.legs[0].rotation.x=a.pose==='sit'?-1.24:s*.62;a.legs[1].rotation.x=a.pose==='sit'?-1.24:-s*.62;a.shins.forEach((k,i)=>k.rotation.x=a.pose==='sit'?1.24:Math.max(0,s*(i?1:-1))*.55);a.arms[0].rotation.x=a.pose==='sit'?-.68:-s*.55;a.arms[1].rotation.x=a.hold?-1.08:a.pose==='sit'?-.68:s*.55;a.arms[0].rotation.z=0;a.arms[1].rotation.z=a.hold?-.13:0;reaction(a,dt)}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function dist(x,z,a){return Math.hypot(x-a.x,z-a.z)}
// Directional rocking and toppling, evaluated only while a piece is moving.
const pieces=[...tables,...chairs]
for(const [i,f] of pieces.entries()){
 f.index=i; f.table=i<tables.length; f.radius=f.table?.78:.47
 f.pivot=new B.TransformNode('tilt',scene)
 f.floor=f.table?0:(f.z<.2?.074:.135)
 f.pivot.position.set(f.x,f.floor,f.z)
 f.root.parent=f.pivot; f.root.position.set(0,0,0)
 f.at=0
}
function tilt(f,angle){
 const s=Math.sin(angle),c=Math.cos(angle)
 const reach=f.table?.3:.24
 const forward=reach*(1-c)+s*.16
 const floor=f.z<.2?.074:.135
 const lift=f.table?floor+Math.max(.26*s-.08*c,.595*s-.79*c):Math.max(.34*s,.24*s+.02)
 f.pivot.rotationQuaternion=B.Quaternion.RotationAxis(V(f.nz,0,-f.nx),angle)
 f.pivot.position.set(f.x+forward*f.nx,lift,f.z+forward*f.nz)
}
function topple(f,nx,nz,at,hard,scatter){
 if(!f||at<=f.at||Math.abs(at-Date.now())>20000||!Number.isFinite(nx+nz))return
 f.rest=false;f.at=at;f.nx=nx;f.nz=nz;f.down=hard;f.moving=true
 if(!hard)return
 if(!f.table){
  for(const a of [local,...npcs])if(a.pose==='sit'&&dist(f.x,f.z,a)<.43)stumble(a,nx,nz,at,true)
 }else if(scatter){
  for(const p of props){
   const v=p.root.position
   if(p.used||p.owner||p.active||v.y<.8||dist(v.x,v.z,f)>.7)continue
   p.active=true;p.vx=nx*1.6+(v.x-f.x)*3;p.vz=nz*1.6+(v.z-f.z)*3;p.vy=1.25+Math.random()
  }
 }
}
function impact(f,x,z,hard){
 if(f.down||(!hard&&Date.now()-f.at<470))return
 const at=Date.now()
 topple(f,x,z,at,hard,true)
 send('impact',{by:id,i:f.index,x,z,hard,at})
}
function animateFurniture(){
 for(const f of pieces)if(f.moving){
  const t=Math.max(0,(Date.now()-f.at)/1000)
  if(t>=(f.down?13:.45)){f.down=f.moving=false;tilt(f,0);continue}
  if(!f.down){tilt(f,.19*Math.sin(t*7));continue}
  if(t<.46)tilt(f,1.57*Math.pow(t/.46,1.6))
  else if(t<1.1)tilt(f,1.57-.21*Math.abs(Math.sin((t-.46)*14))*Math.exp(-4*(t-.46)))
  else if(t<12.3){if(!f.rest){tilt(f,1.57);f.rest=true}}
  else{f.rest=false;tilt(f,1.57*(13-t)/.7)}
 }
}
function stumble(a,x,z,at,hard){
 if(!a||at<=(a.hit||0)||Date.now()-at>2200)return
 a.hit=at;a.hard=hard;a.fx=x;a.fz=z;a.pose='stand'
 if(a===local&&held&&hard)drop()
}
function reaction(a,dt){
 const t=(Date.now()-a.hit)/1000
 if(!a.hit||t>1.95)return
 const u=clamp(t,0,1.95)
 const extent=a.hard?Math.min(1,u/.35,(1.95-u)/.72)*1.44:.33*Math.sin(Math.min(1,u/.42)*Math.PI)
 const side=a.fx*Math.cos(a.yaw)-a.fz*Math.sin(a.yaw)
 const front=a.fz*Math.cos(a.yaw)+a.fx*Math.sin(a.yaw)
 a.body.rotation.x+=front*extent;a.body.rotation.z-=side*extent
 a.body.position.y+=.16*Math.sin(extent)
 a.arms[0].rotation.z=-extent*.64;a.arms[1].rotation.z=extent*.64
}
function walk(dt,inputX=0,inputZ=0){
 const a=local,now=Date.now()
 if(a.hard&&now-a.hit<1900){a.pose='stand';advance(a,a.fx*dt*2*Math.max(0,1-(now-a.hit)/350),a.fz*dt*2*Math.max(0,1-(now-a.hit)/350));a.vx=a.vz=0;return}
 if(a.rebound>now){a.vx=a.rx;a.vz=a.rz}
 advance(a,a.vx*dt,a.vz*dt)
 if(a.rebound>now)return
 for(const f of [...pieces,...npcs,...remote.values()]){
  if(f.down||f.hard&&now-f.hit<1900)continue
  const r=f.radius||.49,d=dist(a.x,a.z,f)
  if(d>=r||d<.001)continue
  const nx=(f.x-a.x)/d,nz=(f.z-a.z)/d,speed=nx*a.vx+nz*a.vz
  if(speed<=0)continue
  advance(a,-nx*(r-d),-nz*(r-d))
  const pushing=nx*inputX+nz*inputZ
  if(speed<.07&&pushing<.12)continue
  const hard=speed>.64||pushing>.31||(pushing>.09&&now-(f.contact||0)<600)
  f.contact=now
  if(f.pivot)impact(f,nx,nz,hard)
  else{
   if(f.pose==='sit')f.pose='stand'
   stumble(f,nx,nz,now,hard)
   send('impact',{by:id,person:f.id,x:nx,z:nz,hard,at:now})
   if(hard)for(const c of chairs)if(dist(f.x,f.z,c)<.4)impact(c,nx,nz,true)
  }
  a.rebound=now+(hard?155:85);const recoil=hard?Math.max(1.2,speed*.75):.36;a.rx=-nx*recoil;a.rz=-nz*recoil
  break
 }
}

function pass(x,z){if(x< -4.75||x>4.75||z< -5.3||z>7.03)return false;return !colliders.some(c=>Math.abs(x-c.x)<c.w/2+.21&&Math.abs(z-c.z)<c.d/2+.21)}
function advance(a,dx,dz){if(pass(a.x+dx,a.z))a.x+=dx;if(pass(a.x,a.z+dz))a.z+=dz}
let playing=false,solo=false,room='',channel=null,client=null,online=false,players=[],host='',id='',start=0,roundEnd=0,ended=false,held=null,selected=null,selectedChair=null,camYaw=0,zoom=4.35,joy={x:0,y:0},keys={},moveId=null,origin=[0,0],lastNet=0,lastState=0,localTasks=[],completed=new Set(),lastToast=0;
const taskPool=[{id:'drink',label:'Drink an espresso'},{id:'eat',label:'Eat a croissant'},{id:'read',label:'Read a newspaper'},{id:'spoon',label:'Carry a teaspoon to the bar'},{id:'plant',label:'Put a flowerpot on a table'},{id:'tray',label:'Take a tray to the terrace'},{id:'sit',label:'Sit in two different chairs'}];let seats=new Set(),spawned=false;
function tasks(){let a=taskPool.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}localTasks=a.slice(0,3);completed.clear();seats.clear();updateTasks()}
function updateTasks(){$('tasks').innerHTML=localTasks.map(t=>'<div class="'+(completed.has(t.id)?'done':'')+'">'+(completed.has(t.id)?'✓ ':'○ ')+t.label+'</div>').join('')+(localTasks.every(t=>completed.has(t.id))?'<div>Leave via the pavement.</div>':'')}
function mark(t){if(!start)return;if(localTasks.some(a=>a.id===t)&&!completed.has(t)){completed.add(t);updateTasks();toast('Objective completed')}}
function toast(t){$('toast').textContent=t;lastToast=performance.now()+2400}
function propState(p){return {id:p.id,x:p.root.position.x,y:p.root.position.y,z:p.root.position.z,owner:p.owner,used:p.used,rx:p.root.rotation.x,rz:p.root.rotation.z}}
function send(event,payload){if(channel&&online&&(start||event==='state'))channel.send({type:'broadcast',event,payload})}
function transmit(p){if(!start)return;p.stamp=Date.now();send('prop',{...propState(p),stamp:p.stamp,by:id})}
function setProp(p,s){p.root.position.set(s.x,s.y,s.z);p.root.rotation.set(s.rx||0,0,s.rz||0);p.owner=s.owner;p.used=!!s.used;p.active=false;p.root.setEnabled(!p.used);if(held===p&&p.owner!==id){held=null;local.hold=null}}
function finish(winner){if(ended)return;ended=true;toast(winner===id?'You won!':winner?'Another client won.':'Time is up.');$('hint').textContent='Return to menu to play again.';if(held)drop();local.vx=local.vz=0}
function grab(){if(!playing||ended||local.hard&&Date.now()-local.hit<1900)return;if(local.pose==='sit')local.pose='stand';if(held){drop();return}if(!selected||selected.owner||selected.used)return;held=selected;held.owner=id;held.active=false;local.hold=held.id;transmit(held)}
function drop(toss=false){if(!held)return;let p=held;held=null;local.hold=null;p.owner=null;let t=tables.find(t=>!t.down&&dist(p.root.position.x,p.root.position.z,t)<.72);if(!toss&&p.root.position.x>1.1&&p.root.position.z>5.32){p.root.position.y=1.43;p.root.position.z=5.69;p.root.rotation.set(0,0,0);p.active=false}else if(t&&!toss){p.root.position.y=.90;p.active=false;p.root.rotation.set(0,0,0);if(p.kind==='plant')mark('plant')}else{p.active=true;p.vy=toss?2.6:.5;p.vx=Math.sin(local.yaw)*(toss?3.4:.55)+local.vx*.45;p.vz=Math.cos(local.yaw)*(toss?3.4:.55)+local.vz*.45}if(p.kind==='spoon'&&local.x>1.1&&local.z>4.6)mark('spoon');if(p.kind==='tray'&&local.z<-.8)mark('tray');transmit(p)}
function use(){if(!playing||ended||local.hard&&Date.now()-local.hit<1900)return;if(held){let p=held,t={coffee:'drink',croissant:'eat',paper:'read'}[p.kind];if(t){mark(t);toast(t==='drink'?'Ah, le café.':t==='eat'?'Délicieux.':'Les nouvelles du jour.');if(t!=='read'){p.used=true;p.root.setEnabled(false);p.owner=null;held=null;local.hold=null;transmit(p)}}else drop();return}if(local.pose==='sit'){local.pose='stand';return}if(selectedChair){if([...npcs,...remote.values()].some(a=>a.pose==='sit'&&dist(a.x,a.z,selectedChair)<.42)){toast('Cette place est prise.');return}local.pose='sit';local.x=selectedChair.x;local.z=selectedChair.z;local.yaw=selectedChair.ang;seats.add(selectedChair.root.uniqueId);if(seats.size>=2)mark('sit');return}if(selected)grab()}
function resetRoom(){
 for(const f of pieces){f.at=f.contact=0;f.down=f.moving=f.rest=false;f.pivot.position.set(f.x,f.floor,f.z);f.pivot.rotationQuaternion=B.Quaternion.Identity()}
 for(const a of [local,...npcs])a.hit=a.contact=a.rebound=0
 local.pose='stand';held=null;local.hold=null;seats.clear()
 for(const p of props){p.owner=null;p.used=false;p.active=false;p.stamp=0;p.root.position.set(p.x,p.y,p.z);p.root.rotation.set(0,0,0);p.root.setEnabled(true)}
}
function reset(){moveId=null;joy={x:0,y:0};fingers.clear();angle=camYaw=0;elevation=pitch=.27;range=zoom=4.35;resetRoom();spawned=false;remote.forEach(a=>a.root.dispose());remote.clear();ended=false;start=0;roundEnd=0;lastNet=0;lastState=0}
function begin(code,practice){players=[];room=code;solo=practice;id=crypto.randomUUID();reset();let style=Math.floor(Math.random()*cloth.length);local.root.dispose();Object.assign(local,actor(id,style,...spawn[0]));local.root.setEnabled(true);camYaw=0;playing=true;$('menu').hidden=true;$('hud').hidden=false;tasks();if(practice){players=[id];host=id;roundEnd=Date.now()+300000;start=Date.now();toast('Drag left to walk · Drag right to look');return}connect()}
function back(){playing=false;online=false;solo=false;const old=channel;channel=null;if(old&&client)client.removeChannel(old);reset();local.root.setEnabled(false);$('hud').hidden=true;$('menu').hidden=false;$('status').textContent='2–4 clients · 5 NPCs · 5 minutes';joy={x:0,y:0};keys={}}
function fail(msg){back();$('status').textContent=msg}
function connect(){if(!window.supabase||!window.LC_CONFIG){fail('Online service unavailable. Practice is still available.');return}client=window.supabase.createClient(LC_CONFIG.url,LC_CONFIG.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:12}}});
channel=client.channel('les-clients-v01:'+room,{config:{broadcast:{self:false},presence:{key:id}}});
const current=channel;channel.on('presence',{event:'sync'},()=>{if(channel!==current||!playing)return;let state=current.presenceState();players=Object.keys(state).sort((a,b)=>(state[a][0].joined||0)-(state[b][0].joined||0)||a.localeCompare(b));if(players.indexOf(id)>=4){fail('This café is full (4 players). Choose another code.');return}host=players[0];if(!spawned&&players.includes(id)){spawned=true;let sp=spawn[players.indexOf(id)];if(sp){local.x=sp[0];local.z=sp[1]}}for(let [k,a] of remote)if(!players.includes(k)){a.root.dispose();remote.delete(k);for(let p of props)if(p.owner===k)p.owner=null}if(players.length>=2&&!start&&id===host){resetRoom();start=Date.now();roundEnd=start+300000;send('round',{start,roundEnd});toast('The afternoon begins.')}if(!start)toast('Warm-up · café resets when play begins');});
channel.on('broadcast',{event:'round'},({payload:p})=>{if(!start&&Number.isFinite(p.start)&&Number.isFinite(p.roundEnd)){resetRoom();start=p.start;roundEnd=p.roundEnd;toast('The afternoon begins.')}});
channel.on('broadcast',{event:'state'},({payload:p})=>{if(p.id===id||!players.includes(p.id)||!Number.isFinite(p.x)||!Number.isFinite(p.z))return;let a=remote.get(p.id);if(!a){a=actor(p.id,Math.abs(p.style|0)%cloth.length,clamp(p.x,-5,5),clamp(p.z,-5.3,7));remote.set(p.id,a)}a.tx=clamp(p.x,-5,5);a.tz=clamp(p.z,-5.3,7);a.tYaw=p.yaw||0;a.pose=p.pose==='sit'?'sit':'stand';a.hold=typeof p.hold==='string'?p.hold:null;if(p.start&&!start){resetRoom();start=p.start;roundEnd=p.roundEnd}});
channel.on('broadcast',{event:'prop'},({payload:s})=>{let p=props.find(a=>a.id===s.id);if(!p||!players.includes(s.by)||!Number.isFinite(s.stamp)||p.stamp>s.stamp||![s.x,s.y,s.z].every(Number.isFinite))return;p.stamp=s.stamp;setProp(p,s)});
channel.on('broadcast',{event:'impact'},({payload:p})=>{
 if(!p||!players.includes(p.by)||!Number.isFinite(p.at)||Math.abs(Date.now()-p.at)>3000||!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.hypot(p.x,p.z)>1.01)return
 if(Number.isInteger(p.i))topple(pieces[p.i],p.x,p.z,p.at,!!p.hard,false)
 else stumble(p.person===id?local:remote.get(p.person)||npcs.find(n=>n.id===p.person),p.x,p.z,p.at,!!p.hard)
})
channel.on('broadcast',{event:'world'},({payload:p})=>{if(p.by!==host||!Array.isArray(p.props))return;if(Array.isArray(p.falls))for(const f of p.falls)if(f&&Number.isInteger(f.i)&&Number.isFinite(f.at)&&Number.isFinite(f.x)&&Number.isFinite(f.z)&&Math.hypot(f.x,f.z)<=1.01)topple(pieces[f.i],f.x,f.z,f.at,true,false);for(let s of p.props){let a=props.find(a=>a.id===s.id);if(a&&!a.active&&!a.owner&&s.stamp>=a.stamp){a.stamp=s.stamp;setProp(a,s)}}});
channel.on('broadcast',{event:'win'},({payload:p})=>{if(players.includes(p.id))finish(p.id)});
channel.subscribe(async(status)=>{if(channel!==current||!playing)return;if(status==='SUBSCRIBED'){online=true;await current.track({joined:Date.now()});if(channel===current)toast('Room '+room)}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){if(playing&&!solo)fail('Realtime connection failed. Please retry or practice offline.')}});
}
$('join').onclick=()=>{let code=$('room').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<3){$('status').textContent='Enter a room code of at least 3 letters.';return}begin(code,false)};
$('create').onclick=()=>{let code=crypto.randomUUID().replaceAll('-','').slice(0,6).toUpperCase();$('room').value=code;begin(code,false)};
$('solo').onclick=()=>begin('PRACTICE',true);$('leave').onclick=back;let pressTime=0;$('grab').onpointerdown=()=>{pressTime=performance.now()};$('grab').onclick=()=>{if(held&&pressTime&&performance.now()-pressTime>320)drop(true);else grab();pressTime=0};$('use').onclick=use;
const fingers=new Map()
if($('look').style){$('look').style.width='55%';$('look').style.height='100%';$('leave').style.zIndex='2'}

let pitch=.27,angle=0,elevation=.27,range=4.35,previousTap=0
function pinch(){const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function home(){camYaw=angle+Math.atan2(Math.sin(local.yaw-angle),Math.cos(local.yaw-angle));pitch=.27;zoom=4.35}
const pad=$('look')
const stick=$('move')
if(stick.style)stick.style.height='100%'
if($('near'))$('near').onclick=()=>zoom=clamp(zoom-.8,2.35,7)
if($('far'))$('far').onclick=()=>zoom=clamp(zoom+.8,2.35,7)
if($('center'))$('center').onclick=home
function finger(x,y){return {x,y,start:performance.now(),travel:0}}
for(const zone of [stick,pad]){
 zone.addEventListener('pointerdown',e=>{
  if(fingers.size>=2)return
  zone.setPointerCapture(e.pointerId)
  if(zone===stick&&moveId===null&&!fingers.size&&e.pointerType!=='mouse'){
   moveId=e.pointerId;origin=[e.clientX,e.clientY];return
  }
  // Preserve an active movement stick. A resting left thumb can join a pinch.
  if(moveId!==null&&!fingers.size&&Math.hypot(joy.x,joy.y)<.09){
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
  camYaw-=dx*.011;pitch=clamp(pitch+dy*.006,-.08,1.06)
 })
}
window.addEventListener('wheel',e=>{if(playing){e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0013),2.35,7)}},{passive:false})
function clear(e){
 if(e.pointerId===moveId){moveId=null;joy={x:0,y:0}}
 const f=fingers.get(e.pointerId),now=performance.now()
 if(f&&e.type==='pointerup'&&f.travel<7&&now-f.start<260){if(previousTap&&now-previousTap<350)home();previousTap=now}
 fingers.delete(e.pointerId)
}
function orbit(dt){
 const k=1-Math.exp(-15*dt)
 angle+=(camYaw-angle)*k;elevation+=(pitch-elevation)*k;range+=(zoom-range)*k
 const sx=Math.sin(angle),sz=Math.cos(angle),x=local.x,z=local.z
 let reach=range*Math.cos(elevation),height=range*Math.sin(elevation)
 // Raise the camera along the wall to keep the player framed in tight corners.
 const limit=Math.min(Math.abs(sx)<.0001?Infinity:sx>0?(x+4.79)/sx:(4.79-x)/-sx,sz<0?(7.1-z)/-sz:Infinity)
 if(limit<reach){reach=Math.max(.13,limit);height=Math.max(height,Math.sqrt(Math.max(0,Math.min(4,range)**2-reach**2)))}
 const y=1.08
 camera.position.set(x-sx*reach,y+height,z-sz*reach)
 const cz=camera.position.z
 showFront(Math.min(cz,z)>.44||Math.max(cz,z)<-.65)
 camera.setTarget(V(x,y,z))
}
for(let el of [$('move'),$('look')])for(let type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,clear);
window.addEventListener('keydown',e=>{if(!playing)return;keys[e.code]=true;if(['Space','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!e.repeat&&e.code==='KeyE'){if(held&&e.shiftKey)drop(true);else grab()};if(!e.repeat&&e.code==='Space')use()});window.addEventListener('keyup',e=>delete keys[e.code]);window.addEventListener('blur',()=>{keys={};joy={x:0,y:0};moveId=null;fingers.clear()});
function update(dt,now){if(!playing){showFront(true);camera.position.set(4.7,1.8,-7.4);camera.setTarget(V(-1.2,1.6,.1));for(let a of npcs)pose(a,dt);return}
if(!ended){let x=joy.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),z=-joy.y+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),l=Math.max(1,Math.hypot(x,z));x/=l;z/=l;if(Math.hypot(x,z)>.12&&local.pose==='sit')local.pose='stand';let dx=x*Math.cos(camYaw)+z*Math.sin(camYaw),dz=z*Math.cos(camYaw)-x*Math.sin(camYaw);let blend=Math.min(1,dt*8);local.vx+=(dx*2.2-local.vx)*blend;local.vz+=(dz*2.2-local.vz)*blend;if(local.pose==='stand')walk(dt,dx,dz);if(!(local.rebound>Date.now())&&Math.hypot(dx,dz)>.13)local.yaw=Math.atan2(dx,dz);
if(held){let p=held,px=local.x+Math.sin(local.yaw)*.53+Math.cos(local.yaw)*.24,pz=local.z+Math.cos(local.yaw)*.53-Math.sin(local.yaw)*.24;p.root.position.x+=(px-p.root.position.x)*Math.min(1,dt*11);p.root.position.z+=(pz-p.root.position.z)*Math.min(1,dt*11);p.root.position.y+=(1.1-p.root.position.y)*Math.min(1,dt*11);p.root.rotation.z=clamp(local.vx*.14,-.35,.35);p.root.rotation.x=clamp(local.vz*.12,-.3,.3)}
for(let p of props){if(p.owner&&p.owner!==id){let a=remote.get(p.owner);if(a){p.root.position.set(a.x+Math.sin(a.yaw)*.5+Math.cos(a.yaw)*.24,1.1,a.z+Math.cos(a.yaw)*.5-Math.sin(a.yaw)*.24)}}if(!p.active)continue;p.vy-=dt*8;p.root.position.y+=p.vy*dt;p.root.position.x+=p.vx*dt;p.root.position.z+=p.vz*dt;
let pos=p.root.position;
if(Math.abs(pos.x)>.91&&Math.abs(pos.z-.04)<.20&&pos.y<.9){pos.z=p.vz>0?-.18:.26;p.vz*=-.45}
if(pos.x>1.1&&pos.z>5.4&&pos.y<1.43){pos.y=1.43;p.active=false;p.root.rotation.set(0,0,0);pos.z=Math.min(6.06,pos.z);transmit(p);continue}
if(Math.abs(pos.x)>4.58){pos.x=clamp(pos.x,-4.58,4.58);p.vx*=-.47}if(pos.z>6.9||pos.z< -5.18){pos.z=clamp(pos.z,-5.18,6.9);p.vz*=-.47}
for(let c of chairs)if(pos.y<1&&dist(pos.x,pos.z,c)<.31)impact(c,Math.sin(local.yaw),Math.cos(local.yaw),Math.hypot(p.vx,p.vz)>2);
if(p.vy<0&&pos.y<=.90&&pos.y>.58&&tables.some(t=>!t.down&&dist(pos.x,pos.z,t)<.58)){pos.y=.90;p.active=false;p.root.rotation.set(0,0,0);if(p.kind==='plant')mark('plant');transmit(p);continue}
p.root.rotation.z+=dt*3;if(online&&now-(p.airTick||0)>160){transmit(p);p.airTick=now}let floor=pos.z<.2?.075:.135;if(p.root.position.y<=floor){p.root.position.y=floor;p.vy*=-.24;p.vx*=.55;p.vz*=.55;if(Math.abs(p.vy)<.35){p.active=false;p.root.rotation.z=p.kind==='coffee'?1.3:.3;transmit(p)}}}
animateFurniture();
selected=null;selectedChair=null;let best=1.18;for(let p of props){if(p.owner||p.used)continue;let d=Math.hypot(local.x-p.root.position.x,local.z-p.root.position.z);if(d<best){best=d;selected=p}}best=1.05;for(let c of chairs){if(c.down)continue;let d=dist(local.x,local.z,c);if(d<best){best=d;selectedChair=c}}$('grab').textContent=held?'Drop':selected?'Grab '+(selected.kind==='paper'?'paper':selected.kind):'Grab';$('use').textContent=held?({coffee:'Drink',croissant:'Eat',paper:'Read'}[held.kind]||'Place'):local.pose==='sit'?'Stand':selectedChair?'Sit':'Use';
if(start&&localTasks.every(t=>completed.has(t.id))&&local.z< -4.85){send('win',{id});finish(id)}if(start&&Date.now()>=roundEnd)finish(null);
}
for(let a of npcs){if(a.hard&&Date.now()-a.hit<1950){a.pose='stand';advance(a,a.fx*dt*1.6*Math.max(0,1-(Date.now()-a.hit)/350),a.fz*dt*1.6*Math.max(0,1-(Date.now()-a.hit)/350));pose(a,dt);continue}if(a.waiter){let t=(Date.now()/1000)%22,tx=t<11?1.3:-.2,tz=t<11?4.8:1.1;let dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);a.vx=d>.2?dx/d*.78:0;a.vz=d>.2?dz/d*.78:0;advance(a,a.vx*dt,a.vz*dt);if(d>.2)a.yaw=Math.atan2(dx,dz)}else{let i=npcs.indexOf(a),base=spots[i],phase=((Date.now()/1000+i*13)%78),step=phase<48?0:phase<55?(phase-48)/7:phase<64?1:phase<71?(71-phase)/7:0;if(chairs.some(c=>c.down&&dist(base[0],base[1],c)<.35))step=1;let tx=base[0]+(base[0]<0?1:-1)*step*.7,tz=base[1]+step*.82;let dx=tx-a.x,dz=tz-a.z;a.vx=dx*3;a.vz=dz*3;a.x+=dx*Math.min(1,dt*3);a.z+=dz*Math.min(1,dt*3);a.pose=step<.03?'sit':'stand';if(Math.hypot(dx,dz)>.03)a.yaw=Math.atan2(dx,dz);else if(a.pose==='sit')a.yaw=base[0]<0?Math.PI/2:-Math.PI/2;a.hold=a.pose==='sit'&&Math.sin(Date.now()/3200+a.phase)>.83?'npcCup':null}pose(a,dt)}
for(let a of remote.values()){a.vx=(a.tx-a.x)*5;a.vz=(a.tz-a.z)*5;let k=Math.min(1,dt*7);a.x+=(a.tx-a.x)*k;a.z+=(a.tz-a.z)*k;a.yaw+=Math.atan2(Math.sin(a.tYaw-a.yaw),Math.cos(a.tYaw-a.yaw))*k;pose(a,dt)}pose(local,dt);
orbit(dt);
if(now>lastToast)$('toast').textContent='';if(!ended)$('hint').textContent=!start?'Share room '+room+' · waiting for 2 clients':held?'Hold Drop to toss':selected?'Nearby: '+selected.kind:selectedChair?'Chair':'';
$('hint').hidden=!$('hint').textContent;let remaining=Math.max(0,Math.ceil((roundEnd-Date.now())/1000));$('clock').textContent=start?Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):'Waiting · '+Math.min(4,players.length)+'/4';
if(start&&online&&now-lastNet>125){lastNet=now;send('state',{id,style:local.style,x:local.x,z:local.z,yaw:local.yaw,pose:local.pose,hold:local.hold,start,roundEnd})}if(start&&online&&host===id&&now-lastState>2000){lastState=now;send('world',{by:id,falls:pieces.filter(f=>f.down).map(f=>({i:f.index,x:f.nx,z:f.nz,at:f.at})),props:props.map(p=>({...propState(p),stamp:p.stamp}))})}
}
let quality=Math.max(1,Math.sqrt(innerArea()/420000));function innerArea(){return (window.innerWidth||844)*(window.innerHeight||390)};engine.setHardwareScalingLevel(quality);let last=0,frameCost=0,frames=0;function frame(now){requestAnimationFrame(frame);if(document.hidden||now-last<(playing?33.33:150))return;let dt=Math.min(.055,(now-last)/1000||.033);last=now;let t=performance.now();update(dt,now);scene.render(false);frameCost+=performance.now()-t;if(++frames===120){if(frameCost/frames>26&&quality<Math.sqrt(innerArea()/180000)){quality+=.25;engine.setHardwareScalingLevel(quality)}frameCost=frames=0}}
requestAnimationFrame(frame);window.addEventListener('resize',()=>engine.resize());document.addEventListener('visibilitychange',()=>{if(document.hidden){joy={x:0,y:0};keys={}}else last=performance.now()});
window.LC_DEBUG={scene,engine,props,tables,chairs,npcs,local,remote,get state(){return {playing,online,room,players,start,ended,held:held?.id,completed:[...completed]}}};
