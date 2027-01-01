const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();r('syncAuthority();think=()=>{}');
 const result=r(`(()=>{const a=local;
 for(const [i,n] of npcs.entries()){releaseBody(n);n.seat=null;n.x=-1+i*2;n.z=-3;buildPerson(n);n.wishX=n.wishZ=0}
 releaseBody(a);a.x=-.65;a.z=6.0;a.yaw=0;buildPerson(a);
 const out=[];function go(x,z,max=720,speed=.75){let best=Infinity;for(let k=0;k<max;k++){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);best=Math.min(best,d);if(d<.14)break;a.yaw=Math.atan2(dx,dz);a.wishX=dx/d*Math.min(speed,d*3);a.wishZ=dz/d*Math.min(speed,d*3);simulate(timestep)}a.wishX=a.wishZ=0;for(let k=0;k<15;k++)simulate(timestep);out.push({target:[x,z],got:[a.x,a.root.position.y,a.z],best,hard:a.hard,floor:a.floor});}
 go(-.65,8.0);go(-2.6,9.45);go(-3.48,10.90);
 const plate=props.find(p=>p.id==='kitchenPlate'),plateY=plate.root.position.y;
 const selected=eligibleNearby().some(e=>e.f===plate);
 act(a,'grab',plate);const picked=plate.owner===a.id;
 go(-.25,8.0);go(3,7.95);go(3,8.65);contextualActions();
 const down=stairAction(a),uiDown=!$('stairsRow').hidden;
 $('stairsAction').onclick();
 let frames=0,fallen=false,maxStep=0,last=a.root.position.clone();
 while(a.stairGuide&&frames++<1500){simulate(timestep);fallen||=a.hard;maxStep=Math.max(maxStep,B.Vector3.Distance(a.root.position,last));last.copyFrom(a.root.position)}
 const bottom=[a.x,a.root.position.y,a.z],finished=!a.stairGuide;
 go(-.8,9.85);go(-2.35,10.25);const wc=[a.x,a.root.position.y,a.z];
 act(a,'drop');for(let i=0;i<180;i++)simulate(timestep);const bottomPlate=plate.root.position.clone();
 const snapshot=cafeSnapshot();releaseBody(plate);plate.root.position.copyFrom(plate.home);restoreCafeWorld(snapshot);const restored=B.Vector3.Distance(bottomPlate,plate.root.position)<.002;
 // Test the other direction and the same physical staircase.
 syncAuthority();if(!a.rb)buildPerson(a);go(-.8,9.85);go(1.3,9.85);a.wishX=a.wishZ=0;
 const up=stairAction(a);act(a,'stairsUp');let framesUp=0;while(a.stairGuide&&framesUp++<1500){simulate(timestep);fallen||=a.hard}
 const top=[a.x,a.root.position.y,a.z];
 return {out,plateY,selected,picked,down,uiDown,frames,fallen,maxStep,bottom,finished,wc,bottomPlate:bottomPlate.asArray(),restored,up,framesUp,top}
 })()`);
 console.log(JSON.stringify(result,null,2));
 assert(result.out.slice(0,3).every(x=>x.best<.15&&!x.hard),'walk from original café into kitchen');
 assert(result.selected&&result.picked,'physical cookware accessible with existing contextual system');
 assert(result.down==='stairsDown'&&result.uiDown&&result.finished&&result.frames<1400&&!result.fallen&&result.maxStep<.09&&result.bottom[1]<-2.45,'continuous physical guided descent');
 assert(result.wc[0]<-2.1&&result.wc[1]<-2.45,'WC accessible on foot');
 assert(result.bottomPlate[1]<-2.45&&result.restored,'item remains on basement floor and restores by permanent ID');
 assert(result.up==='stairsUp'&&result.framesUp<1400&&result.top[1]>-.2,'physical guided ascent');
 console.log('PASS kitchen access, real prop, spiral stairs both ways, basement WC and item persistence')
})().catch(e=>{console.error(e);process.exit(1)})
