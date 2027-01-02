// Offline cast, articulated props and shot list. The live world is never joined.
window.supper=async()=>{
 await window.LC_READY;
 if(!humanModels.ready)throw Error('Missing human assets');
 const pi=Math.PI,half=pi/2,{sin,cos,abs}=Math,L=B.Vector3.Lerp;
 const node=(n,p=V(),parent=null)=>{const o=new B.TransformNode(n,scene);o.parent=parent;o.position.copyFrom(p);return o};
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 let t=0;
 const u=(a,b)=>smooth((t-a)/(b-a)),at=(a,b)=>t>=a&&t<b,turn=(o,x,y,z)=>{o.rotationQuaternion=null;o.rotation.set(x,y,z)};
 const cam=(eye,target,f=1)=>{camera.position.copyFrom(eye);camera.setTarget(target);camera.fov=f};
 camera.minZ=.025;
 engine.setHardwareScalingLevel(1);
 engine.setSize(innerWidth,innerHeight);
 for(const a of [local,...npcs])a.root.setEnabled(false);
 for(const p of pigeons)p.root.setEnabled(false);
 const bird=pigeons[0],man=actor('chef',1,0,0,false,1),guest=actor('regular',0,0,0,false,0),wait=actor('garcon',3,0,0,true);
 const table=tables[4].root;table.position.set(2.9,.069,-2.75);
 chairs[8].root.setEnabled(false);chairs[9].root.position.set(3.73,.071,-2.75);
 for(const p of props)if(['spoon4','paper4'].includes(p.id))p.root.setEnabled(false);
 const set=(a,x,y,z,yaw,speed=0)=>{
  a.root.position.set(x,y,z);turn(a.root,0,yaw,0);a.shade.position.set(x,y+.005,z);
  streetWalkPose(a,t*10,speed);a.body.position.y+=.006*sin(t*3);
  a.jaw.rotation.x=0;a.fingers.rotation.z=-.5;a.leftFingers.rotation.z=.5;
 };
 // Two-link IK solved in torso space. Keep elbow poles outwards.
 function reach(a,j,wp){
  const inv=a.body.computeWorldMatrix(true).clone().invert(),s=a.arms[j].position;
  const ray=B.Vector3.TransformCoordinates(wp,inv).subtract(s),d=clamp(ray.length(),.115,.595);ray.normalize();
  const k=(.35*.35-.25*.25+d*d)/(2*d),pole=V(j?.53:-.53,-1,-.12);
  pole.subtractInPlace(ray.scale(B.Vector3.Dot(pole,ray))).normalize();
  const e=ray.scale(k).add(pole.scale(Math.sqrt(Math.max(0,.35*.35-k*k))));
  const rot=v=>Q.FromUnitVectorsToRef(V(0,-1,0),v.normalize(),Q.Identity());
  const q=rot(e.clone());a.arms[j].rotationQuaternion=q;a.fore[j].rotationQuaternion=q.conjugate().multiply(rot(ray.scale(d).subtract(e)));
 }
 const grip=(p,v)=>{for(const j of [0,1])reach(man,j,p.add(v.scale(j?1:-1)))};
 const clay=(n,c,light=0,alpha=1)=>{let m=mat(n,c);m.unfreeze();m.emissiveColor=color(c).scale(light);m.alpha=alpha;return m};
 clay('ashwater','#384d52',.19);clay('filter','#df8634');clay('cherry','#ff4a10',2);clay('flame','#ffcf58',2);
 clay('soup','#ba5518',.14);clay('roast','#90411f',.026);clay('golden','#b46028',.03);clay('leek','#7d9c3c');clay('carrot','#fa6f18',.17);
 mats.ashwater.specularColor=color('#f5ffff');
 const ash=node('rainwater ashtray',V(2.59,.967,-2.91));
 const ashShadow=shadow(2.59,-2.91,.37,.37);ashShadow.position.y=.966;
 cyl('glass ashtray',0,.025,0,.22,.05,.22,'inox',ash);
 for(let i=0;i<32;i++)cyl('fluted glass',.108*cos(i*pi/16),.026,.108*sin(i*pi/16),.009,.039,.009,'steel',ash);
 for(let i=0;i<3;i++)sph('reflected sky',-.053+.034*i,.0555,.044+.01*i,.035,.001,.004,'inox',ash,V(0,.2,0));cyl('water',0,.052,0,.196,.006,.196,'ashwater',ash);
 for(let i=0;i<3;i++)cyl('stub',.055*cos(i*2),.057,.05*sin(i*2),.012,.046,.012,'filter',ash,V(half,i*2,0));
 const cig=node('cigarette');rod('paper tube',V(),V(.123,0,0),.008,'white',cig);rod('filter',V(),V(.032,0,0),.0085,'filter',cig);
 const ember=sph('ember',.124,0,0,.014,.017,.017,'cherry',cig);
 const dead=sph('ash',.122,0,0,.016,.016,.016,'metal',cig);
 const lighter=node('lighter');box('lighter case',0,-.057,0,.032,.086,.05,'metal',lighter);box('cap',0,-.013,0,.035,.027,.049,'inox',lighter);
 const wheel=cyl('flint wheel',0,.002,.006,.02,.024,.02,'metal',lighter,V(half,0,0));
 const flame=B.MeshBuilder.CreateCylinder('flame',{height:1,diameterTop:.002,diameterBottom:.019,tessellation:9},scene);
 flame.parent=lighter;flame.material=mats.flame;
 const glowCore=sph('blue flame base',0,.008,0,.013,.018,.013,'white',lighter),glow=new B.PointLight('lighter glow',V(),scene);glow.range=.53;glow.diffuse=color('#ff9c3f');
 const vapor=Array.from({length:15},(_,i)=>sph('vapor',0,0,0,1,1,1,clay('mist'+i,'#dedcce',.47,.14),null,null,false));
 const ripple=B.MeshBuilder.CreateTorus('ripples',{diameter:1,thickness:.023,tessellation:28},scene);ripple.material=mats.white;
 function steam(point,size,on){
  vapor.forEach((m,i)=>{m.setEnabled(on);if(!on)return;
   let k=(t*1.03+i/15)%1;m.position.copyFrom(point.add(V(.084*k*sin(7*k+t*3),.33*k,.03*k*cos(t*4+6*k)).scale(size)));
   m.scaling.set(size*(.009+.036*k),size*(.061+.05*k),size*(.01+.031*k));m.material.alpha=.145*(1-k)})
 }
 const print=new B.StandardMaterial('matte newsprint',scene);print.diffuseTexture=mats.newsPages.diffuseTexture;print.specularColor.setAll(.01);
 print.unfreeze();print.emissiveColor.set(.024,.022,.019);print.diffuseColor.set(.88,.86,.79);
 const sheet=node('Le Journal');
 // Bend one gridded sheet along its width. The paper keeps its arc
 // length as the crease rolls under the parcel. Tuck the ends last.
 const paper=new B.Mesh('folded edition',scene),cols=41,rows=17;
 const points=new Float32Array(cols*rows*3),normals=new Float32Array(points.length),uv=[],idx=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const n=j*cols+i;uv.push(i/(cols-1),1-j/(rows-1));
  if(i*j)idx.push(n-cols-1,n-cols,n-1,n-1,n-cols,n)
 }
 print.backFaceCulling=false;print.twoSidedLighting=true;
 paper.parent=sheet;paper.material=print;paper.isPickable=false;
 paper.setVerticesData('position',points,true);paper.setVerticesData('normal',normals,true);
 paper.setVerticesData('uv',uv);paper.setIndices(idx);
 const bundle=sheet;
 function wrap(f){
  const pinch=u(16.84,17.76);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=2*i/(cols-1)-1,z=2*j/(rows-1)-1;
   const a=x*(.19+3.09*f),r=.424/(.19+3.09*f);
   const end=smooth((abs(z)-.64)/.36),crimp=pinch*end;
   const crease=.004*cos(27*x+3*z)+.002*sin(37*z-6*x);
   const radius=r+crease*(.3+f)+.006*f*cos(4*a)-crimp*.119;
   const n=3*(j*cols+i);
   points[n]=radius*sin(a);
   points[n+1]=radius*cos(a)-r+.13*f+.009*sin(x*9+7*t)*(1-f);
   points[n+2]=z*(.246-.025*pinch)+crimp*.012*sin(8*a)
  }
  B.VertexData.ComputeNormals(points,idx,normals);
  paper.updateVerticesData('position',points,true);paper.updateVerticesData('normal',normals)
 }
 const contact=shadow(2.84,-2.7,.41,.53);contact.position.y=.966;
 const door=node('oven hinge',V(-3.42,.345,11.15));
 box('oven',0,.25,0,.76,.50,.077,'inox',door);box('window',0,.25,-.059,.55,.30,.045,'metal',door);
 rod('pull',V(-.26,.453,-.115),V(.26,.453,-.115),.022,'steel',door);
 const range=node('range',V(-3.42,.59,11.19));
 box('control fascia',.45,.35,.38,1.8,.20,.79,'inox',range);
 box('base',.45,-.321,.38,1.8,.143,.81,'inox',range);
 for(const side of [-1,1])box('jamb',side*.405,0,.38,.081,.54,.81,'inox',range);
 box('second oven',.875,0,.38,.93,.55,.79,'steel',range);
 box('enamel',0,0,.734,.79,.52,.044,'metal',range);
 box('floor',0,-.236,.36,.76,.024,.72,'metal',range);
 for(let i=0;i<8;i++)rod('rack',V(-.369,-.147,.024+i*.092),V(.369,-.147,.024+i*.092),.008,'inox',range);
 clay('heater','#fa601e',1.7);
 for(let j=0;j<4;j++)rod('coil',V(-.305,.197,.14+j*.14),V(.305,.197,.14+j*.14),.009,'heater',range);
 const cookerLight=new B.PointLight('oven light',V(-3.42,.744,11.32),scene);
 cookerLight.diffuse=color('#ff9b4b');cookerLight.range=1.01;
 const lamp=new B.PointLight('work lamp',V(-2.48,1.97,11.07),scene);
 lamp.diffuse=color('#ffdbab');lamp.range=1.56;
 for(const l of [lamp,cookerLight]){l.setEnabled(false);l.priority=8}
 const metalRim=(parent,y,d,w,m)=>{
  const rim=B.MeshBuilder.CreateTorus('rolled lip',{diameter:d,thickness:w,tessellation:48},scene);
  rim.parent=parent;rim.position.y=y;rim.material=mats[m]
 };

 const pan=node('serving dish');
 const glaze=texture('basted skin',ctx=>{
   ctx.fillStyle='#f3ca87';ctx.fillRect(0,0,256,256);
   for(let i=0;i<5600;i++){
    const h=i*2.398;ctx.fillStyle=i%9?'rgba(145,57,18,.23)':'rgba(70,26,8,.48)';
    ctx.fillRect(128+128*sin(h),128+128*cos(1.731*h),1+i%5,1+i%4)
   }
  });
 for(const m of [mats.roast,mats.golden]){
  m.diffuseTexture=glaze;m.specularColor.set(.36,.226,.116);m.specularPower=31
 }
 metalRim(pan,.034,.462,.032,'white');metalRim(pan,.05,.466,.005,'brass');
 cyl('porcelain',0,0,0,.497,.03,.497,'white',pan);cyl('broth',0,.019,0,.437,.018,.437,'soup',pan);
 sph('golden roast',0,.097,0,.246,.18,.31,'roast',pan);
 for(let j of [-1,1]){
  sph('breast',.035*j,.128,0,.148,.096,.242,'golden',pan);
  sph('thigh',.104*j,.095,-.092,.099,.094,.158,'roast',pan,V(-.4,j*.25,0));
  rod('bone',V(.116*j,.11,-.135),V(.145*j,.189,-.18),.014,'cream',pan);sph('bone joint',.145*j,.189,-.18,.041,.036,.03,'cream',pan);
  sph('wing',.109*j,.11,.08,.056,.063,.144,'golden',pan,V(-.35,-.4*j,0))
 }
 for(let i=0;i<23;i++){
  const r=.177+.019*cos(i*5);
  cyl('garnish',r*cos(i*2.4),.035,r*sin(i*2.4),.043,.019,.041,i%2?'leek':'carrot',pan,V(.211*sin(i),i,.48))
 }
 for(let i=0;i<3;i++){
  const sprig=node('rosemary',V(.034*i-.048,.186,-.043),pan);sprig.rotation.y=i*.42-.2;
  rod('stem',V(),V(0,.005,.116),.002,'leek',sprig);
  for(let j=1;j<9;j++)rod('needle',V(0,.002,j*.011),V((j%2?1:-1)*.019,.011,j*.011+.025),.003,'leek',sprig)
 }
 const dishShade=shadow(3.046,-2.697,.74,.74);dishShade.position.y=.966;
 const prep=node('prep',V(-2.50,1.218,11.33));
 box('board',0,-.031,0,.58,.059,.395,'oak',prep);
 const knife=node('knife',V(),prep);box('blade',0,.057,0,.012,.101,.245,'inox',knife);box('handle',0,.078,-.187,.034,.042,.164,'metal',knife);
 const pot=node('stockpot',V(-2.98,1.18,11.39));
 metalRim(pot,.275,.346,.019,'inox');
 metalRim(pot,.025,.352,.012,'metal');
 for(let i=0;i<3;i++)sph('rivet',.007,.065,-.198+i*.042,.039,.011,.011,'inox',knife);
 box('cutting edge',0,.01,0,.013,.012,.242,'white',knife);
 const bubbles=Array.from({length:19},()=>sph('simmer bubbles',0,.275,0,.019,.014,.019,'golden',pot));
 cyl('pot',0,.135,0,.359,.27,.359,'steel',pot);cyl('simmer',0,.272,0,.34,.01,.34,'soup',pot);
 for(let j of [-1,1])box('handle',j*.19,.204,0,.10,.035,.076,'metal',pot);
 const veg=Array.from({length:12},(_,i)=>cyl('carrot',0,.042,0,.078,.032,.078,'carrot',prep,V(0,0,half)));
 for(let i=0;i<12;i++)cyl('leek',-.21+i*.034,.036,.118,.057,.033,.057,i%3?'leek':'cream',prep,V(.2,.17*sin(i),half));
 setDoorPose(-1.52);
 const ring=B.MeshBuilder.CreateTorus('polished ashtray rim',{diameter:.205,thickness:.011,tessellation:32},scene);
 ring.material=mats.inox;ring.parent=ash;ring.position.y=.055;
 const splash=Array.from({length:9},()=>sph('spray',0,0,0,.008,.014,.008,'white',ash));
 const slice=Array.from({length:6},(_,i)=>cyl('soup vegetables',0,0,0,.06,.033,.06,i%2?'carrot':'leek',pot,V(.43,i,half)));

 const commuters=[2,3,4].map((look,i)=>actor('passerby'+i,look,0,0,false,look));
 // Independent copies let cheek and mouth corners move without changing
 // other people who share the same base skinned geometry.
 function expression(a){
  const face=a.body.getChildMeshes().find(m=>m.name.startsWith('human skin'));
  face.makeGeometryUnique();const data=face.getVerticesData('position').slice(),rest=data.slice();
  face.setVerticesData('position',data,true);
  return amount=>{
   for(let i=0;i<data.length;i+=3){
    const x=rest[i],y=rest[i+1],z=rest[i+2];
    if(z<.102||y<1.547||y>1.666||abs(x)>.073)continue;
    const w=Math.exp(-(((abs(x)-.027)/.019)**2+((y-1.601)/.022)**2))*amount;
    data[i]=x+.004*Math.sign(x)*w;data[i+1]=y+.012*w
   }
   face.updateVerticesData('position',data)
  }
 }
 const smile=expression(man),react=expression(guest);
 const variant=window.malfunction?.({man,guest,ash,cig,cam,bundle,pan,table,veg,turn,u,at});
 await Promise.race([scene.whenReadyAsync(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Film assets did not load')),30000))]);
 window.take=time=>{
  t=time;
  const clock=62+t+284*u(29,33),run=at(19,22),cook=at(22,36),laugh=at(8,10)||t>41.6;
  const dip=u(3.86,5.14),arrive=u(3.18,4.96),lift=u(17.35,18.8),place=u(37.25,38.55);
  set(man,2.08+.11*arrive,.072,-3.72+.94*arrive+.86*(u(10,11)-u(12.88,13.5)),half,at(3.2,4.68)?.56:0);
  set(guest,3.73,.073,-2.75,-half);
  guest.body.position.y=-.356;guest.legs.forEach(l=>l.rotation.x=-1.5);guest.shins.forEach(l=>l.rotation.x=1.5);
  guest.arms.forEach((a,j)=>{a.rotation.x=-.48;a.rotation.z=j?.21:-.21;guest.fore[j].rotation.x=-1.35});
  const gross=u(5.3,6.15)-u(7.7,8.55),wow=u(39.08,39.58)-u(40.31,41.03),happy=u(40.28,41.19);
  smile(laugh?1:0);react(happy*1.1-gross*.55);
  commuters.forEach((a,i)=>{
   a.root.setEnabled(at(29,33));if(!at(29,33))return;
   const k=(t-29)*(.65+i*.147)+i*.39,sign=i===1?-1:1;
   set(a,1+sign*((k%1)*12-6),.072,-4.28-i*.58,sign*half,1);
   streetWalkPose(a,(24+5*i)*t+i,1.17)
  });
  turn(guest.head,.28+.04*sin(t*3)-.32*gross-.36*wow-.34*happy+.039*happy*sin(t*9),gross*(.33*u(6.12,6.87)-.50*u(7,7.83))+.04*sin(t*2),-.26*gross);
  guest.jaw.rotation.x=.086*gross*(1-u(6.78,7.42))+.184*wow+happy*(.063+.038*sin(t*19));
  guest.body.position.x=.075*gross;
  guest.body.rotation.x=-.064*gross+.081*wow;
  guest.body.rotation.z=.047*gross;
  if(gross>0)reach(guest,1,L(V(3.39,1.1,-2.52),V(3.50,1.30,-2.65),gross));
  if(happy>0)for(const j of [-1,1]){
   const spread=.031+.125*(1-cos((t-41.04)*16))*.5;
   const clap=V(3.36+.02*j,1.134+.026*sin(t*16),-2.75+j*spread);
   reach(guest,j>0?1:0,L(V(3.34,1.028,-2.75+j*.22),clap,happy))
  }
  set(wait,-.8,.13,3.9+2*sin(t*.8),cos(t*.8)>0?0:pi,.8);
  if(at(29,33)){
   const visit=u(29.05,30.52)-u(31.68,32.96);
   set(wait,.15+2.39*visit,.087,.92-2.98*visit,2.39+pi*u(31.39,31.89),at(30.54,31.67)?0:1.03);
   guest.head.rotation.y=.57*visit;guest.head.rotation.x=.14-.29*visit;
   if(visit>.95)reach(wait,1,V(2.97,1.32,-2.47))
  }
  if(run){
   const back=t>=20.4;
   set(man,back?-.9:0,.13,back?6.05+(t-20.4)*2.42:-2.46+(t-19)*2.82,0,1.14);man.body.rotation.x=.14;man.body.position.z=-.103
  }
  if(cook)set(man,t>=25&&t<33?-2.60:-3.73,.13,t>=25&&t<33?10.72:10.34,t>=25&&t<33?0:.35);
  for(const m of man.body.getChildMeshes())if(m.name.includes('canvas'))m.setEnabled(!cook);
  if(t>=36)set(man,1.44+.9*u(36,37.74),.072,-2.75,half,t<37.68?.8:0);
  turn(man.head,laugh?-.22+.075*sin(17*t):t<3?.13:.28,.07*sin(3*t),laugh?.12:0);
  const chuckle=(u(8,8.23)-u(9.3,9.97))+u(41.6,42.1);
  man.jaw.rotation.x=chuckle*(.092+.068*sin(t*23))+.043*(u(2.14,2.52)-u(3.21,3.55));
  man.body.position.y+=chuckle*.016*sin(16*t);
  man.head.rotation.y+=.19*chuckle*sin(4*t);
  if(t<4)man.head.rotation.x+=.1*u(0,.64)-.24*u(1.87,2.55);
  if(at(8,10))man.body.rotation.z=.051*sin(13*t);
  const chin=B.Vector3.TransformCoordinates(V(-.006,.069,.149),man.head.computeWorldMatrix(true)),butt=ash.position.add(V(-.036,.167,0));
  cig.setEnabled(t<5.56);lighter.setEnabled(t<3.54);ember.setEnabled(at(.87,5.12));flame.setEnabled(at(.65,1.62));
  cig.position.copyFrom(L(chin,butt,dip));cig.rotation.z=-.08-1.20*dip;
  const tip=cig.position.add(V(.124*cos(cig.rotation.z),.124*sin(cig.rotation.z),0));
  lighter.position.copyFrom(tip.add(V(.003,-.034-.34*(1-u(0,.69)+u(1.68,2.48)),.008)));
  glowCore.setEnabled(flame.isEnabled());flame.scaling.y=.05+.008*sin(t*43)+.005*sin(t*23);
  flame.position.y=flame.scaling.y*.5+.005;flame.rotation.z=-.12+.1*sin(30*t);
  dead.setEnabled(t>5.1);glow.position.copyFrom(tip);glow.intensity=at(.65,1.62)?.42+.05*sin(t*56):0;
  if(t<3.5){
   man.leftFingers.rotation.z=1.24;
   reach(man,0,lighter.position.add(V(.008,-.065,.029)))
  }
  if(t<6.1)man.fingers.rotation.z=-.36-.32*dip;
  if(t<6.1)reach(man,1,L(cig.position.add(V(.047,-.061,-.027)),V(2.35,1.25,-3),u(5.54,6.06)));
  if(t>=5.56){
   cig.setEnabled(true);const slide=u(5.56,5.85);
   cig.rotation.z=-1.36*(1-slide);cig.position.copyFrom(L(butt,ash.position.add(V(-.063,.062,.01)),slide))
  }
  ripple.setEnabled(at(5.11,5.8));ripple.position.copyFrom(ash.position.add(V(0,.056,0)));ripple.scaling.setAll(.015+.175*u(5.11,5.8));
  const exhale=u(2.2,2.75)-u(3.18,3.94);
  steam(tip,1+exhale,at(.9,5.38));
  if(exhale>0)vapor.forEach((m,i)=>{
   const k=(t*1.03+i/15)%1;m.position.x+=k*exhale*.29;m.material.alpha*=1.8
  });
  splash.forEach((o,i)=>{const k=(t-5.08)*2.8;o.setEnabled(k>=0&&k<=1);o.position.set(.08*k*cos(5*i),.055+(.26+.031*i)*k*(1-k),.08*k*sin(5*i))});
  slice.forEach((o,i)=>o.position.set(.091*cos(2*i),.268+.008*sin(t*4+i),.1*sin(2*i)));
  const flight=clamp((t-11.24)/2.22,0,1),fall=u(15.02,16.11),fold=u(15.94,17.45);
  bird.root.setEnabled(at(10,16.93));
  contact.setEnabled(at(13.14,18.45));contact.scaling.setAll(.86+.46*fold-.86*lift);
  contact.visibility=(1-u(17.47,18.44))*u(13.14,13.61);
  // Sweep through the open door before banking back to the terrace.
  const cross=u(10,11.34),bank=u(11.34,13.46);
  bird.root.position.copyFrom(L(V(.04,.123,-1.53+2.22*cross),V(2.84,.97,-2.7),bank));
  bird.root.position.y+=sin(bank*pi)*.62;
  bird.root.position.x-=.49*sin(bank*pi);
  bird.root.position.z-=1.15*sin(bank*pi);
  bird.mode=flight>0&&flight<1?'flutter':t<11?'walk':'idle';bird.time=1.22*(1-flight);bird.speed=1;bird.gait=t*15;bird.yaw=pi*u(11,11.57)-1.54*u(11.57,12.98)+pi*u(13.5,15.2);poseBird(bird,.05);
  bird.root.position.y+=.012*fold;
  bird.head.rotation.y=.48*sin(t*6);bird.head.rotation.x+=.91*fall+.24*u(13.55,14.21);
  bird.root.scaling.set(1-.13*fold,1-.18*fall-.17*fold,1-.09*fold);
  if(at(11.33,13.43)){
   const beat=sin((t-11.34)*36),spread=sin(pi*flight)**.39;
   bird.wings.forEach((o,i)=>o.rotation.z=(i?1:-1)*(.85+.94*beat)*spread);
   bird.body.rotation.z=.35*sin(flight*2*pi)
  }
  const tug=u(13.48,14.95);
  if(t<24.66)wrap(fold);
  sheet.position.copyFrom(L(L(V(3.30-.096*u(13.22,13.6),1.168-.144*gross+.135*u(13.22,13.6),-2.75),V(2.633,1.472,-2.73),tug),V(2.866,1.235,-2.67),fall));
  sheet.rotationQuaternion=Q.RotationYawPitchRoll(half,-(1.08-.9*gross)*(1-tug)+.15*sin(pi*tug),0);
  sheet.position.y-=.12*fold;
  sheet.rotationQuaternion.multiplyInPlace(Q.RotationYawPitchRoll(.07*sin(t*8)*sin(tug*pi),0,.084*sin(pi*tug*2)));
  guest.head.rotation.x+=.31*u(13.41,13.95)-.35*u(14.02,14.47)+.16*fall-.20*u(17.35,18.91);
  if(t>=36){
   const down=u(36,38.9)-u(40,40.79);
   guest.head.rotation.x+=.32*down+.067*sin(9*t)*happy;
   guest.head.rotation.y-=.17*sin(pi*down);
   guest.body.position.x=.075*gross-.078*down;
   guest.body.rotation.x+=.06*down;
   guest.body.position.y+=.012*sin(t*17)*happy;
   man.head.rotation.x-=.32*u(38.78,39.5);
  }
  if(at(14.15,19)){
    guest.jaw.rotation.x=.096*(u(14.15,14.43)-u(15.62,16.55));
    reach(guest,1,V(3.37,1.14+.15*sin(pi*u(14.15,15.9)),-2.49))
  }
  if(t<14.15&&gross===0)for(let j of [-1,1])reach(guest,j===1?1:0,V(3.33,1.134,-2.75+.24*j));
  if(at(13.26,17.45)){
   const lean=(1-tug)*u(13.26,13.56);
   man.body.rotation.x=.35*lean;
   man.body.position.x=.19*fall-.05*lean+.05*sin(pi*tug);
   man.body.position.y+=.06*lean;
   grip(sheet.position.add(V(-.113,-.045*fold,0)),V(0,0,-.266+.164*fold));
   man.fingers.rotation.z=-.87;man.leftFingers.rotation.z=.87
  }
  const open=u(22.12,22.83)-u(24.42,24.99)+u(33.05,33.78);
  lamp.setEnabled(cook);lamp.intensity=.62;
  cookerLight.setEnabled(cook&&open>.01);cookerLight.intensity=open*1.4;

  door.rotation.x=-1.47*open;
  bundle.setEnabled(t<24.64);
  const load=u(22.84,23.86),pull=u(34.39,35.83);
  let parcel=L(V(2.866,1.115,-2.67),V(2.57,1.33,-2.75),lift);
  if(run)parcel=man.root.position.add(V(.026*sin(10*t),1.23+.034*sin(t*20),.36));
  if(cook)parcel=L(V(-3.73,1.098,10.72),V(-3.46,.593,10.974),load)
    .add(V(0,0,.50*u(23.73,24.4)));
  if(t>=17.45){
   bundle.position.copyFrom(parcel);turn(bundle,.04*sin(8*t)*lift,(run||cook?0:half),.07*sin(10*t)*Number(run));
  }
  if(at(17.45,24.36)){
   if(!run&&!cook)man.body.position.x=.14*(1-lift);
   if(cook){
    man.body.position.y-=.38*load;man.body.rotation.x=.25*load;man.body.position.z=-.17*load;
   }
   grip(parcel,run||cook?V(.135,-.038,0):V(0,-.035,-.129))
  }
  pan.setEnabled(t>=33);dishShade.setEnabled(t>=37.93);dishShade.visibility=u(37.93,38.77);
  // Bend the knees as the torso descends. The right hand follows the
  // actual handle while the other arm supports the wrapped newspaper.
  function crouch(v){
   man.body.position.y=-.394*v;man.body.position.z=-.252*v;
   man.body.rotation.x=.52*v;
   for(let i=0;i<2;i++){
    man.legs[i].rotation.x=-1.39*v;
    man.shins[i].rotation.x=1.89*v
   }
  }
  const handle=()=>B.Vector3.TransformCoordinates(V(-.075,.453,-.115),door.computeWorldMatrix(true));
  if(at(22,25)){
   const bend=.67+.33*load-.55*u(24.62,25);crouch(bend);
   if(t<24.37)reach(man,0,parcel.add(V(-.108,-.058,0)));
   const k=u(22.76,23.07)-u(24.07,24.45);
   reach(man,1,L(handle(),parcel.add(V(.112,-.046,-.11)),k));
   man.fingers.rotation.z=-1.16;
  }
  if(t>=33){
   const plate=t<36?L(V(-3.441,.474,11.432-.597*u(33.79,34.51)),V(-3.54,1.32,10.827),pull):L(man.root.position.add(V(.398,1.24,0)),V(3.046,.991,-2.697),place);
   pan.position.copyFrom(plate);steam(plate.add(V(0,.193,0)),.97,true);
   if(t<36){
    man.body.position.y-=.42*(1-pull);man.body.rotation.x=.22*(1-pull);
    man.body.position.z=-.15*(1-pull);
   }
   if(t>=36){
    const stretch=place*(1-u(38.59,39.66));
    man.body.rotation.x=.345*stretch;man.body.position.x=-.171*stretch;
    man.body.position.y-=.022*stretch;man.head.rotation.x-=.21*stretch;
    pan.rotation.y=-.61+.18*place
   }
   if(t<36){
    crouch(1-.94*pull);
    reach(man,1,L(handle(),plate.add(V(.191,-.01,-.083)),u(33.68,34.06)));
    reach(man,0,plate.add(V(-.191,-.01,-.083)));
   }else if(t<39.4){
    for(const j of [-1,1]){
     const edge=plate.add(V(-.081,-.016,j*.206));
     reach(man,j===1?0:1,L(edge,V(2.48,1.031,-2.75+j*.31),u(38.52,39.41)))
    }
   }
  }
  const count=clamp((t-25)*3,0,12),chop=abs(sin(count*pi))**1.4;
  bubbles.forEach((b,i)=>{
   b.position.set(.13*cos(i*2.4)*sin(i),.275,.13*sin(i*2.4)*sin(i));
   b.scaling.setAll(.017*((t*3.5+i*.36)%1))
  });
  knife.position.set(-.202+count*.032,.004+chop*.113,0);knife.rotation.x=-chop*.2;
  veg.forEach((v,i)=>{const k=smooth(count-i-.55);v.position.set(-.18+.032*i-.05*k,.041+.012*sin(pi*k),(.035+.024*sin(i*3.8))*k);v.rotation.y=.84*k*sin(i+1);v.rotation.z=half-.28*k});
  if(at(25,29)){
    man.body.rotation.x=.125+.034*chop;man.body.position.z=-.14;
    man.head.rotation.x=.39+.037*chop;
    man.fingers.rotation.z=-1.52;man.leftFingers.rotation.z=1.21;
    reach(man,1,B.Vector3.TransformCoordinates(V(.002,.076,-.185),knife.computeWorldMatrix(true)));
   reach(man,0,prep.position.add(V(-.26,.066,-.087)));steam(pot.position.add(V(0,.28,0)),1.37,true)
  }
  if(t>=41.7){
   man.head.rotation.y=.095*sin(t*5);man.body.rotation.x=.172*sin(pi*u(42.04,43.57))+.031*sin(12*t);
   reach(man,1,V(2.659,1.296+.102*sin((t-41.7)*3),-2.967))
  }
  if(t<1.98)cam(V(2.57,1.703,-4.30+.072*u(0,1.98)),V(2.309,1.617,-3.725),.78);
  else if(t<4)cam(V(3.46,1.62,-5.38),V(2.2,1.37,-3.71+.75*arrive),.88);
  else if(t<6)cam(V(2.94,1.47,-3.27),V(2.568,1.128,-2.903),.74);
  else if(t<8)cam(V(3.01+.101*u(6,8),1.503,-3.37),V(3.724,1.32,-2.75),.73);
  else if(t<10)cam(V(3.20-.11*u(8,10),1.59,-3.32),V(2.24,1.62,-2.75),.68);
  else if(t<11.53)cam(V(.49,.45,1.79),bird.root.position.add(V(0,.17,0)),.75);
  else if(t<13.48)cam(bird.root.position.add(V(1.04,.354,-1.47)),bird.root.position.add(V(0,.187,0)),.93);
  else if(t<15.34)cam(V(2.85,1.795,-4.92),V(2.97,1.31,-2.75),1.28);
  else if(t<17.73)cam(V(2.735,1.45+.16*u(15.34,17.73),-3.883),V(2.83,1.145,-2.71),.89);
  else if(t<19)cam(V(3.34,1.5,-3.58),V(2.47,1.41,-2.77),.91);
  else if(t<20.4)cam(V(.93,1.15,2.85),man.root.position.add(V(0,1.1,0)),.93);
  else if(t<22)cam(V(-.43,1.33,10.81),man.root.position.add(V(0,1.11,0)),1.03);
  else if(t<25)cam(V(-2.154,.735,10.535),V(-3.449,.757,10.936),1.06);
  else if(t<26.36)cam(V(-3.786,1.689,10.84),V(-2.51,1.485,10.956),1.1);
  else if(t<29)cam(V(-1.873,1.968,11.284),V(-2.57-.258*u(27.8,29),1.277+.158*u(27.8,29),11.279),.969);
  else if(t<33)cam(V(.76+.33*u(29,33),1.54,-7.81),V(2.43,1.25,-2.80),1.18);
  else if(t<36)cam(V(-2.197,.676+.566*pull,10.37),V(-3.437,.643+.706*pull,11.19-.385*pull),1.03);
  else if(t<38.8)cam(V(2.614+.32*u(36,38.8),1.664,-5.358),V(2.41+.49*u(36,38.8),1.209,-2.75),1.25);
  else if(t<39.58)cam(V(2.98,1.68,-3.55+.084*u(38.8,39.58)),V(3.03,1.092,-2.69),.946);
  else if(t<42)cam(V(2.801+.108*u(39.58,42),1.409,-3.144),V(3.655,1.265,-2.75),.826);
  else cam(V(2.988,1.64,-5.44-.301*u(42,44)),V(2.979,1.267,-2.76),1.34);
  if(variant)variant(t);
  updateWeather(clock,2000+t*1000);sky.intensity=.84+.013*u(30,33);sun.intensity=.31+.18*u(30,33);
  weatherVisual.rain.material.alpha=.42*weatherAt(clock).rain;
  tickStreetWalkers(clock);scene.render(false);
  return canvas.toDataURL('image/jpeg',.96).split(',')[1]
 }
};
