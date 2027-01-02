// Alternate offline choreography. Loaded only for the malfunction cut.
function malfunction({man,guest,ash,cig,cam,bundle,pan,table,veg,turn,u,at}){
 const tau=Math.PI*2,{sin,cos}=Math;
 const flock=Array.from({length:12},(_,i)=>makePigeon(0,0,3+i));
 const pieces=Array.from({length:34},(_,i)=>cyl('extra slice',0,0,0,.08,.032,.08,i%4?'carrot':'leek',null,null,false));
 const seat=chairs[9].root;
 function fly(b,p,angle,k,size=1,amp=1){
  b.root.setEnabled(true);b.root.position.copyFrom(p);b.yaw=angle;b.root.scaling.setAll(size);
  b.gait=12*k;b.speed=0;b.mode='idle';poseBird(b,.033);
  b.head.rotation.y=.41*sin(k*7);b.body.rotation.x=.09*sin(k*13);
  b.wings.forEach((o,i)=>o.rotation.z=(i?1:-1)*(-.12+amp*(1.04+.99*sin(k*32))))
 }
 return t=>{
  for(const b of flock)b.root.setEnabled(false);
  for(const p of pieces)p.setEnabled(false);
  ash.position.set(2.59,.967,-2.91);turn(ash,0,0,0);ash.scaling.setAll(1);
  seat.position.set(3.73,.071,-2.75);turn(seat,0,-tau/4,0);
  if(at(5.12,8)){
   const k=clamp((t-5.31)/1.08,0,1),s=u(5.28,5.42),j=t-6.39;
   const bounce=j<0?0:Math.abs(sin(j*14))*.12*Math.exp(-j*4);
   ash.position.set(2.59+1.22*k,.967+.577*k+2.88*k*(1-k)+bounce,-2.91+.16*k);
   turn(ash,tau*1.5*k,k*4,0);ash.scaling.setAll(1+.48*s);
   cig.setEnabled(t<5.32);guest.jaw.rotation.x=.223*u(6.39,6.48);
   if(j>=0){
    const jump=u(6.46,6.78)-u(7.28,7.67);
    guest.root.position.y+=jump*.48;ash.position.y+=jump*.48;
    guest.head.rotation.set(.01,.13*sin(j*17),0);
    guest.body.position.x=.075;
    guest.arms.forEach((o,i)=>{turn(o,-1.6,0,i?1.14:-1.14);turn(guest.fore[i],-.07,0,0)});
   }
   if(t>=5.29&&t<6.37)cam(V(2.99,1.68,-5.15),V(3.05,1.42,-2.75),1.16);
   if(t>=6.37)cam(V(2.718,1.56,-3.38),V(3.78,1.35+.37*(u(6.46,6.78)-u(7.28,7.67)),-2.75),.881)
  }
  if(at(13.5,15.48)){
   ash.position.set(3.73,1.587,-2.75);turn(ash,Math.PI,0,0);ash.scaling.setAll(1.48);cig.setEnabled(false)
   for(let i=0;i<6;i++){
    const k=t-13.69-i*.192;if(k<0)continue;
    const a=i*2.4,r=.32*clamp(k*6,0,1);
    fly(flock[i],V(2.9+r*cos(a),.968+.172*Math.abs(sin(k*10))*Math.exp(-k*3),-2.74+r*sin(a)),a,k,1.08,Math.max(0,1-k*2))
   }
   cam(V(2.87,1.82,-4.81),V(2.94,1.287,-2.75),1.24)
  }
  if(at(17.73,19)){
   cam(V(3.65,1.59,-3.94),V(2.591,1.484,-2.756),.939);
   const f=u(17.84,18.3);
   bundle.rotation.z+=.19*sin(42*t)*f;
   if(f>.09)fly(flock[0],bundle.position.add(V(.102*f,.028*f,-.016)),1.54,t,1.26*f,1)
  }
  if(at(19,22)){
   const k=t-19;
   man.root.position.y=.205+.133*sin(k*8);
   man.body.rotation.set(0,0,0);man.body.position.setAll(0);
   man.root.rotation.y=k<1.4?0:tau*u(20.47,21.63);
   for(const j of [0,1]){
    turn(man.arms[j],0,0,(j?1:-1)*tau/4);turn(man.fore[j],0,0,0);
    turn(man.legs[j],0,0,0);turn(man.shins[j],0,0,0)
   }
   bundle.position.copyFrom(man.root.position.add(V(0,1.944,0)));
   bundle.rotation.set(0,7*k,.02);
   if(t<20.4)cam(V(.48,1.23,3.16),man.root.position.add(V(0,1,0)),1.24);
   else cam(V(-.44,1.22,11.09),man.root.position.add(V(0,1.06,0)),1.25)
  }
  if(at(26.4,29)){
   pieces.forEach((o,i)=>{
    const k=t-26.675-Math.floor(i/6)*.333-(i%6)*.018;
    if(k<0)return;
    o.setEnabled(true);
    o.position.set(-2.58+i*.006+.5*cos(7*i)*k,1.26+(2.2+.37*(i%5))*k-4.905*k*k,11.333+.72*sin(i*5)*k);
    turn(o,i+10*k,8*k,k*17)
   });
   veg.forEach((o,i)=>o.scaling.set(.078,.032+.065*u(27.33,28.94),.078));
  }
  if(at(33,36)){
   for(let i=0;i<flock.length;i++){
    const k=t-33.506-i*.161;
    if(k<0||k>1.47)continue;
    const speed=1.08+.16*(i%4),a=2.38+.65*sin(i*4.4);
    fly(flock[i],V(-3.41+sin(a)*speed*k,.49+.19*k+1.54*k*k+.11*sin(k*12),11.26+cos(a)*speed*k),a,k+i,1.04)
   }
   cam(V(-1.96,1.13,10.05),V(-3.375,.96+.42*u(33.72,35.87),10.934),1.14)
  }
  if(t>=38.8){
   const f=u(39.2,39.65),launch=u(40.29,41.48),spin=u(40.48,42.61);
   pan.setEnabled(t<39.26);
   if(t>=39.26){
    const size=1.25+.42*f+2.33*u(40.07,41.07);
    fly(flock[0],V(3.01,.976,-2.735),1.54+1.34*u(42.14,43.16),t,size,at(40.24,42.36)?.98:.04)
   }
   if(t<39.72)cam(V(2.85,1.65,-3.65),V(3.03,1.11+.085*f,-2.7),.98);
   if(t>=39.72&&t<40.48){
    cam(V(2.81,1.421,-3.32),V(3.587,1.298,-2.752),.86);
    guest.jaw.rotation.x=.237
   }
   if(t>=40.48){
    const drop=u(42.36,42.85);
    seat.position.set(3.73+.32*launch, .071+1.86*(launch-drop)+.14*Math.abs(sin(17*t))*drop*Math.exp(-4*Math.max(0,t-42.85)), -2.75-.67*launch);
    const yaw=-tau/4+tau*2*spin;
    turn(seat,0,yaw,0);guest.root.position.copyFrom(seat.position);guest.root.rotation.y=yaw;
    guest.jaw.rotation.x=drop>.87?.105:.236;
    guest.shade.setEnabled(false);
    cam(V(3.45,1.745,-7.58),V(3.315,1.356+.57*(launch-drop),-2.78),1.233);
    if(t>=42.92)cam(V(3.07,1.79,-4.87+.444*u(42.92,43.96)),V(3.03,1.813,-2.78),.88)
   }
  }
 }
}
