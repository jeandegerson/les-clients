const assert=require('node:assert/strict'),game=require('./harness.cjs'),fs=require('fs');
(async()=>{
 const html=fs.readFileSync('index.html','utf8');
 assert(!html.includes('stairsAction')&&!html.includes('Go downstairs')&&!html.includes('Go upstairs'),'no special stair action');
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();r('syncAuthority();think=()=>{}');
 const result=r(`(()=>{const a=local;
 for(const [i,n] of npcs.entries()){releaseBody(n);n.seat=null;n.x=-1+i*2;n.z=-3;buildPerson(n);n.wishX=n.wishZ=0}
 releaseBody(a);a.x=-.65;a.z=6.0;a.yaw=0;buildPerson(a);
 let maxDoor=0,doorDrift=0,fallen=false,maxStep=0,out=[];
 function go(x,z,max=720,speed=1.9,stop=.12,settle=7){
  let best=Infinity,last=a.root.position.clone(),k=0;
  for(;k<max;k++){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);best=Math.min(best,d);if(d<stop)break;a.yaw=Math.atan2(dx,dz);a.wishX=dx/d*Math.min(speed,d*4.5);a.wishZ=dz/d*Math.min(speed,d*4.5);simulate(timestep);fallen||=a.hard;maxDoor=Math.max(maxDoor,Math.abs(kitchenDoor.angle));doorDrift=Math.max(doorDrift,B.Vector3.Distance(kitchenDoor.root.position,V(KD.x+.025,.13,KD.z)));maxStep=Math.max(maxStep,B.Vector3.Distance(a.root.position,last));last.copyFrom(a.root.position)}
  a.wishX=a.wishZ=0;for(let k=0;k<settle;k++)simulate(timestep);out.push({target:[x,z],got:[a.x,a.root.position.y,a.z],best,hard:a.hard,steps:k,door:kitchenDoor.angle});return best
 }
 // Enter through the real swing door, using identical normal movement.
 go(-.82,8.0,720,.95);go(-.82,9.25,720,1.2);go(-1.10,10.45,720,1.1);go(-3.55,10.90,720,1.0);
 const plate=props.find(p=>p.id==='kitchenPlate'),plateY=plate.root.position.y;
 const selected=eligibleNearby().some(e=>e.f===plate);act(a,'grab',plate);const picked=plate.owner===a.id;
 go(-1.05,10.45,720,1.0);go(-.82,9.18,720,1.0);go(-.82,7.98,720,1.0);
 const kitchenPassed=a.z<8.22,doorPeak=maxDoor;
 // From the public rear salon, head towards the stairs without entering the kitchen.
 go(2.60,8.05,720,1.2);go(2.72,8.80,720,1.2);
 function spiral(down){
  let ok=true;
  for(let i=0;i<=STAIR.steps;i++){const p=stairPoint((down?i:STAIR.steps-i)/STAIR.steps);ok=go(p.x,p.z,310,2.2,.125,0)<.14&&ok;}
  return ok
 }
 const down=spiral(true);go(1.15,STAIR.z,600,1.4);
 const bottom=[a.x,a.root.position.y,a.z];go(-.8,9.85,720,1.1);go(-2.35,10.25,720,1.1);const wc=[a.x,a.root.position.y,a.z];
 act(a,'drop');for(let i=0;i<180;i++)simulate(timestep);const bottomPlate=plate.root.position.clone(),snapshot=cafeSnapshot();releaseBody(plate);plate.root.position.copyFrom(plate.home);restoreCafeWorld(snapshot);const restored=B.Vector3.Distance(bottomPlate,plate.root.position)<.002;
 syncAuthority();if(!a.rb)buildPerson(a);go(-.8,9.85,720,1.1);go(1.3,9.85,720,1.1);const up=spiral(false);go(2.72,8.8,600,1.1);go(2.60,8.00,600,1.1);
 const top=[a.x,a.root.position.y,a.z];
 return {out,plateY,selected,picked,doorPeak,doorDrift,kitchenPassed,down,fallen,maxStep,bottom,wc,bottomPlate:bottomPlate.asArray(),restored,up,top}
 })()`);
 console.log(JSON.stringify(result,null,2));
 assert(result.kitchenPassed&&result.doorPeak>1.0&&result.doorDrift<.025,'door remains anchored; walk through both ways');
 assert(result.selected&&result.picked,'physical cookware accessible');
 assert(result.down&&result.bottom[1]<-2.45&&!result.fallen,'normal controls down the physical spiral');
 assert(result.wc[0]<-2.1&&result.wc[1]<-2.45,'WC accessible on foot');
 assert(result.bottomPlate[1]<-2.45&&result.restored,'basement object persists');
 assert(result.up&&result.top[1]>-.2,'normal movement back upstairs');
 console.log('PASS professional kitchen swing door, public salon stair, ordinary movement both ways, basement persistence')
})().catch(e=>{console.error(e);process.exit(1)})
