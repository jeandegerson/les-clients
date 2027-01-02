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
 clay('ashwater','#54717a',.23);clay('filter','#df8634');clay('cherry','#ff4a10',2);clay('flame','#ffcf58',2);
 clay('soup','#ba5518',.14);clay('roast','#a54d1d',.08);clay('golden','#e19138',.09);clay('leek','#7d9c3c');clay('carrot','#fa6f18',.17);
 const ash=node('rainwater ashtray',V(2.59,.967,-2.91));
 cyl('glass ashtray',0,.025,0,.22,.05,.22,'steel',ash);cyl('water',0,.052,0,.196,.006,.196,'ashwater',ash);
 for(let i=0;i<3;i++)cyl('stub',.055*cos(i*2),.057,.05*sin(i*2),.012,.046,.012,'filter',ash,V(half,i*2,0));
 const cig=node('cigarette');rod('paper tube',V(),V(.123,0,0),.008,'white',cig);rod('filter',V(),V(.032,0,0),.0085,'filter',cig);
 const ember=sph('ember',.124,0,0,.014,.017,.017,'cherry',cig);
 const lighter=node('lighter');box('lighter case',0,-.057,0,.032,.086,.05,'metal',lighter);box('cap',0,-.013,0,.035,.027,.049,'inox',lighter);
 const flame=sph('flame',0,.033,0,.026,.067,.026,'flame',lighter),glow=new B.PointLight('lighter glow',V(),scene);glow.range=.53;glow.diffuse=color('#ff9c3f');
 const vapor=Array.from({length:15},(_,i)=>sph('vapor',0,0,0,1,1,1,clay('mist'+i,'#dedcce',.47,.14),null,null,false));
 const ripple=B.MeshBuilder.CreateTorus('ripples',{diameter:1,thickness:.023,tessellation:28},scene);ripple.material=mats.white;
 function steam(point,size,on){
  vapor.forEach((m,i)=>{m.setEnabled(on);if(!on)return;
   let k=(t*1.03+i/15)%1;m.position.copyFrom(point.add(V(.084*k*sin(7*k+t*3),.33*k,.03*k*cos(t*4+6*k)).scale(size)));
   m.scaling.set(size*(.009+.036*k),size*(.061+.05*k),size*(.01+.031*k));m.material.alpha=.145*(1-k)})
 }
 const sheet=node('Le Journal');
 const folds=[-1,1].map(side=>{const o=node('crease',V(.064*side,0,0),sheet);
  box('newsprint',side*.154,0,0,.31,.004,.46,'newsPages',o);return o});
 box('spine',0,0,0,.131,.005,.46,'newsPages',sheet);
 const bundle=node('parcel');
 box('folded broadsheet',0,0,0,.27,.19,.39,'newsPages',bundle);
 for(let j of [-1,1]){
  box('tucked end',0,.005,.19*j,.234,.161,.078,'newsPages',bundle,V(0,0,j*.07));
  box('overlap',.05*j,.101,0,.15,.009,.38,'newsPages',bundle,V(0,j*.06,0))
 }
 const door=node('oven hinge',V(-3.42,.345,11.15));
 box('oven',0,.25,0,.76,.50,.077,'inox',door);box('window',0,.25,-.059,.55,.30,.045,'metal',door);
 rod('pull',V(-.26,.453,-.115),V(.26,.453,-.115),.022,'steel',door);
 box('oven recess',-3.42,.59,11.17,.74,.49,.018,'metal',null,null,false);
 const pan=node('serving dish');
 cyl('porcelain',0,0,0,.497,.03,.497,'white',pan);cyl('broth',0,.019,0,.437,.018,.437,'soup',pan);
 sph('golden roast',0,.097,0,.246,.18,.31,'roast',pan);
 for(let j of [-1,1]){
  sph('breast',.044*j,.136,0,.136,.095,.242,'golden',pan);
  sph('thigh',.104*j,.095,-.092,.099,.094,.158,'roast',pan,V(-.4,j*.25,0));
  rod('bone',V(.116*j,.11,-.135),V(.145*j,.189,-.18),.014,'cream',pan);sph('bone joint',.145*j,.189,-.18,.041,.036,.03,'cream',pan);
  sph('wing',.109*j,.11,.08,.056,.063,.144,'golden',pan,V(-.35,-.4*j,0))
 }
 for(let i=0;i<24;i++)box('garnish',.184*cos(i*2.4),.042,.18*sin(i*2.4),.039,.034,.033,i%2?'leek':'carrot',pan,V(.23,i,.3));
 const prep=node('prep',V(-2.50,1.218,11.33));
 box('board',0,-.031,0,.58,.059,.395,'oak',prep);
 const knife=node('knife',V(),prep);box('blade',0,.057,0,.012,.101,.245,'inox',knife);box('handle',0,.078,-.187,.034,.042,.164,'metal',knife);
 const pot=node('stockpot',V(-2.98,1.18,11.39));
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
 await scene.whenReadyAsync();
 window.take=time=>{
  t=time;
  const clock=62+t+284*u(29,33),run=at(19,22),cook=at(22,36),laugh=at(8,10)||t>41.6;
  const dip=u(3.86,5.14),arrive=u(3.18,4.96),lift=u(17.35,18.8),place=u(36.25,38.78);
  set(man,2.08+.11*arrive,.072,-3.72+.94*arrive+.56*(u(10,11)-u(12.8,13.5)),half,at(3.2,4.68)?.56:0);
  set(guest,3.73,.073,-2.75,-half);
  guest.body.position.y=-.356;guest.legs.forEach(l=>l.rotation.x=-1.5);guest.shins.forEach(l=>l.rotation.x=1.5);
  guest.arms.forEach((a,j)=>{a.rotation.x=-.48;a.rotation.z=j?.21:-.21;guest.fore[j].rotation.x=-1.35});
  const gross=u(5.3,6.15)-u(7.7,8.55),wow=u(38.65,39.45)-u(40.45,41.6),happy=u(40.6,41.6);
  smile(laugh?1:0);react(happy*1.32-gross*.55);
  commuters.forEach((a,i)=>{
   a.root.setEnabled(at(29,33));if(!at(29,33))return;
   const k=(t-29)*1.29+i*.39,sign=i===1?-1:1;
   set(a,1+sign*((k%1)*12-6),.072,-4.28-i*.58,sign*half,1);
   streetWalkPose(a,62*t+i,1.23)
  });
  turn(guest.head,.28+.04*sin(t*3)-.46*gross-.36*wow-.34*happy+.12*happy*sin(t*9),.46*gross*sin(9*t)+.04*sin(t*2),-.26*gross);
  guest.jaw.rotation.x=.108*gross+.21*wow+happy*(.096+.06*sin(t*19));
  if(gross>0)reach(guest,1,L(V(3.39,1.1,-2.52),V(3.48,1.296,-2.63),gross));
  if(happy>0)for(let j of [-1,1])reach(guest,j>0?1:0,V(3.34,1.24,-2.75+j*(.083+.064*cos(16*t))));
  set(wait,-.8,.13,3.9+2*sin(clock*.8),cos(clock*.8)>0?0:pi,.8);
  if(run){
   const back=t>=20.4;
   set(man,back?-.9:0,.13,back?6.05+(t-20.4)*2.42:-2.46+(t-19)*2.82,0,1.42)
  }
  if(cook)set(man,t>=25&&t<33?-2.59:-3.42,.13,t>=25&&t<33?10.781:10.62,0);
  if(t>=36)set(man,1.25+1.09*u(36,37.89),.072,-2.75,half,t<37.68?.8:0);
  turn(man.head,laugh?-.22+.075*sin(17*t):t<3?.13:.28,.07*sin(3*t),laugh?.12:0);
  man.jaw.rotation.x=laugh?.13+.064*sin(t*23):0;
  const chin=man.root.position.add(V(.155,1.551,-.009)),butt=ash.position.add(V(-.036,.167,0));
  cig.setEnabled(t<5.56);lighter.setEnabled(t<3.54);ember.setEnabled(at(.87,5.12));flame.setEnabled(at(.65,1.62));
  cig.position.copyFrom(L(chin,butt,dip));cig.rotation.z=-.08-1.20*dip;
  const tip=cig.position.add(V(.124*cos(cig.rotation.z),.124*sin(cig.rotation.z),0));
  lighter.position.copyFrom(tip.add(V(.003,-.034-.34*(1-u(0,.69)+u(1.68,2.48)),.008)));
  flame.scaling.y=.053+.016*sin(t*49);glow.position.copyFrom(tip);glow.intensity=at(.65,1.62)?.42+.05*sin(t*56):0;
  if(t<3.5)reach(man,0,lighter.position.add(V(0,-.058,.022)));
  if(t<6.1)reach(man,1,L(cig.position.add(V(.034,-.04,-.037)),V(2.35,1.25,-3),u(5.54,6.06)));
  if(at(5.56,6)){
   cig.setEnabled(true);const slide=u(5.56,5.85);
   cig.rotation.z=-1.36*(1-slide);cig.position.copyFrom(L(butt,ash.position.add(V(-.063,.062,.01)),slide))
  }
  ripple.setEnabled(at(5.11,5.8));ripple.position.copyFrom(ash.position.add(V(0,.056,0)));ripple.scaling.setAll(.015+.175*u(5.11,5.8));
  steam(tip,1,at(.9,5.52));
  splash.forEach((o,i)=>{const k=(t-5.08)*2.8;o.setEnabled(k>=0&&k<=1);o.position.set(.08*k*cos(5*i),.055+(.26+.031*i)*k*(1-k),.08*k*sin(5*i))});
  slice.forEach((o,i)=>o.position.set(.091*cos(2*i),.268+.008*sin(t*4+i),.1*sin(2*i)));
  const flight=u(10.95,13.46),fall=u(15.02,16.11),fold=u(16.08,17.42);
  bird.root.setEnabled(at(10,17.18));
  // Sweep through the open door before banking back to the terrace.
  const cross=u(10,11.34),bank=u(11.34,13.46);
  bird.root.position.copyFrom(L(V(.04,.123,-1.53+2.22*cross),V(2.84,.97,-2.7),bank));
  bird.root.position.y+=sin(bank*pi)*.62;
  bird.root.position.x-=.71*sin(bank*pi);
  bird.root.position.z-=1.15*sin(bank*pi);
  bird.mode=flight>0&&flight<1?'flutter':t<11?'walk':'idle';bird.time=1.22*(1-flight);bird.speed=1;bird.gait=t*15;bird.yaw=pi*u(11,11.57)-1.54*u(11.57,12.98)+pi*u(13.5,15.2);poseBird(bird,.05);
  bird.root.position.y+=.061*fold;bird.head.rotation.y=.51*sin(t*6);bird.root.scaling.setAll(1-.81*fold);
  const tug=u(13.48,14.95);
  sheet.setEnabled(t<17.19);
  sheet.position.copyFrom(L(L(V(3.30-.096*u(13.22,13.6),1.168-.144*gross+.135*u(13.22,13.6),-2.75),V(2.62,1.58,-2.73),tug),V(2.836,1.199,-2.7),fall));
  sheet.rotationQuaternion=Q.RotationYawPitchRoll(half,-(1.08-.9*gross)*(1-tug)+.15*sin(pi*tug),0);
  folds.forEach((o,i)=>o.rotation.z=(i?-1:1)*(.13+1.64*fold));
  if(t<14.15&&gross===0)for(let j of [-1,1])reach(guest,j===1?1:0,V(3.33,1.134,-2.75+.24*j));
  if(at(13.26,17.32)){
   const lean=(1-tug)*u(13.26,13.56);
   man.body.rotation.x=.35*lean;
   man.body.position.x=.19*fall-.05*lean+.05*sin(pi*tug);
   man.body.position.y+=.06*lean;
   grip(sheet.position.add(V(-.094,-.008,0)),V(0,0,-.256+.12*fold))
  }
  const open=u(22,22.73)-u(24.42,24.95)+u(33,33.66)-u(35.55,36);
  door.rotation.x=-1.47*open;
  bundle.setEnabled(at(17.18,24.64));
  const load=u(22.66,24.32),pull=u(33.7,35.61);
  let parcel=L(V(2.83,1.086,-2.7),V(2.57,1.33,-2.75),lift);
  if(run)parcel=man.root.position.add(V(0,1.23+.04*sin(t*20),.36));
  if(cook)parcel=L(V(-3.42,1.38,10.98),V(-3.42,.56,11.09),load)
    .add(V(0,0,.24*u(24.05,24.58)));
  bundle.position.copyFrom(parcel);bundle.rotation.y=run||cook?half:0;
  if(at(17.18,24.5)){
   if(!run&&!cook)man.body.position.x=.14*(1-lift);
   if(cook){
    man.body.position.y-=.38*load;man.body.rotation.x=.25*load;man.body.position.z=-.17*load;
   }
   grip(parcel,run||cook?V(.195,0,0):V(0,0,-.151))
  }
  pan.setEnabled(t>=33.52);
  if(t>=33){
   const plate=t<36?L(V(-3.42,.477,11.045),V(-3.42,1.38,10.96),pull):L(man.root.position.add(V(.398,1.24,0)),V(3.046,.991,-2.697),place);
   pan.position.copyFrom(plate);steam(plate.add(V(0,.193,0)),.97,true);
   if(t<36){
    man.body.position.y-=.42*(1-pull);man.body.rotation.x=.22*(1-pull);
    man.body.position.z=-.15*(1-pull);
   }
   if(t>=36)man.body.position.x=.25*place*(1-u(39,40));
   if(t>=33.48&&t<39.05)grip(plate,t<36?V(.21,0,0):V(0,0,-.21))
  }
  const count=clamp((t-25)*3,0,12),chop=abs(sin(count*pi));
  knife.position.set(-.202+count*.032,.004+chop*.162,0);knife.rotation.x=-chop*.2;
  veg.forEach((v,i)=>{const k=smooth(count-i-.55);v.position.set(-.18+.032*i-.04*k,.041,.04*sin(i*3.8)*k);v.rotation.y=.64*k*sin(i)});
  if(at(25,29)){
    man.fingers.rotation.z=-1.28;reach(man,1,prep.position.add(knife.position).add(V(0,.06,-.18)));
   reach(man,0,prep.position.add(V(-.316,.167,.025)));steam(pot.position.add(V(0,.28,0)),1.37,true)
  }
  if(t>=41.7){
   man.head.rotation.y=.17*sin(t*6);man.body.rotation.x=.05*sin(12*t);
   reach(man,1,V(2.63,1.35+.16*sin((t-41.7)*3),-3.05))
  }
  if(t<1.98)cam(V(2.57,1.703,-4.22),V(2.283,1.617,-3.725),.72);
  else if(t<4)cam(V(3.46,1.62,-5.38),V(2.2,1.37,-3.71+.75*arrive),.88);
  else if(t<6)cam(V(2.954,1.409,-3.318),V(2.568,1.128,-2.903),.74);
  else if(t<8)cam(V(3.095,1.55,-3.37),V(3.674,1.32,-2.75),.68);
  else if(t<10)cam(V(3.12,1.59,-3.32),V(2.24,1.62,-2.75),.68);
  else if(t<11.53)cam(V(.49,.45,1.79),bird.root.position.add(V(0,.17,0)),.75);
  else if(t<13.48)cam(bird.root.position.add(V(.75,.401,-1.15)),bird.root.position.add(V(0,.187,0)),.93);
  else if(t<15.34)cam(V(2.85,1.795,-4.80),V(2.97,1.31,-2.75),1.28);
  else if(t<17.73)cam(V(2.59,1.52,-3.86),V(2.83,1.117,-2.71),.92);
  else if(t<19)cam(V(3.34,1.5,-3.58),V(2.41,1.41,-2.77),.91);
  else if(t<20.4)cam(V(.93,1.15,2.85),man.root.position.add(V(0,1.1,0)),.93);
  else if(t<22)cam(V(-.43,1.33,10.81),man.root.position.add(V(0,1.11,0)),1.03);
  else if(t<25)cam(V(-2.038,1.02,10.28),V(-3.42,.858,11.04),1.11);
  else if(t<26.36)cam(V(-3.79,1.79,11.10),V(-2.51,1.49,10.948),1.12);
  else if(t<29)cam(V(-1.94,2.062,11.39),V(-2.545,1.299,11.238),1.03);
  else if(t<33)cam(V(.53,1.41,-7.82),V(2.32,1.25,-2.80),1.12);
  else if(t<36)cam(V(-2.39,.858+.47*pull,10.58),V(-3.42,.66+.83*pull,11.05),.99);
  else if(t<38.8)cam(V(2.85,1.71,-4.95),V(2.74,1.22,-2.75),1.23);
  else if(t<39.63)cam(V(2.752,1.613,-3.446),V(3.03,1.082,-2.69),.95);
  else if(t<42)cam(V(2.88,1.419,-3.044),V(3.66,1.29,-2.77),.91);
  else cam(V(2.988,1.64,-5.58),V(2.979,1.267,-2.76),1.34);
  updateWeather(clock,2000+t*1000);sky.intensity=.72+.05*u(30,33);sun.intensity=.24+.36*u(30,33);tickStreetWalkers(clock);scene.render(false);
  return canvas.toDataURL('image/jpeg',.96).split(',')[1]
 }
};
