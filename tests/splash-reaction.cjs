const assert=require('node:assert/strict'),game=require('./harness.cjs'),plan=require('../cinema/espresso.json');
(async()=>{
 const g=await game({mobile:true,audioMock:true}),r=g.go;
 r('spawn[0]=spawn[2];contextualActions=()=>{}');g.element('enter').onclick();
 const result=r(`(()=>{
  const actions=${JSON.stringify(plan.actions.filter(a=>a[0]<5.4))};
  for(let i=0;i<15;i++)update(1/30,1000+i*1000/30);
  const cup=props.find(f=>f.id==='coffee0'),victim=npcs[0];const initial=cup.liquid.fill;
  let last=-1,poured=false,after=0,shield=0,base=handPoint(victim,0).y,cry=0,held=false,fell=false;
  for(let i=0;i<165;i++){
   const t=i/30,cue=actions.findLast(c=>c[0]<=t);joy.x=joy.y=angle=0;
   if(cue){const [at,op,target,speed=1]=cue;
    if(op==='walk'||op==='face'){
     const dx=target[0]-local.x,dz=target[1]-local.z,d=Math.hypot(dx,dz);
     if(op==='face')local.yaw=Math.atan2(dx,dz);
     else if(d>.09){const k=Math.min(speed,1,d*1.6)/Math.max(.001,d);joy.x=k*dx;joy.y=-k*dz}
    }else if(last!==at&&(!local.hard&&!local.busy)&&(op!=='grab'||eligibleNearby().some(e=>e.f===cup))){request(op,op==='grab'?cup:undefined);last=at}
   }
   update(1/30,1500+i*1000/30);
   poured||=local.use==='pour'&&cup.owner===local.id;held||=cup.owner===local.id;
   if(!victim.splashGesture&&t<4.1)base=handPoint(victim,0).y;
   if(victim.splashGesture){after++;shield=Math.max(shield,handPoint(victim,0).y-base);cry+=victim.splashMemory?.cried?1:0}
   fell||=victim.hard;
  }
  return {initial,fill:cup.liquid.fill,held,poured,after,shield,cry,fell,stock:props.length,
   conservation:props.filter(p=>p.id===cup.id).length};
 })()`);
 console.log('physical splash',result);
 assert(result.held&&result.poured&&result.fill<result.initial-.35,'real handled cup spills its actual contents');
 assert(result.after>10&&result.cry>10&&result.shield>.16&&!result.fell,'splash interrupts activity and physically raises free arm without scripted fall');
 assert.equal(result.conservation,1);
 assert.equal(g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length,1);
 // The roof has an actual geometry and must disappear only if it blocks
 // the third-person eye, not when both eye and character are below it.
 assert(r("screens.get('salon ceiling').occlusionBounds.length>0"));
 r("camera.position.set(0,5,3); for(let j=0;j<80;j++)fadeScreens(V(0,1.1,3),1/30)");
 assert(r("screens.get('salon ceiling').alpha<.06"));
 r("camera.position.set(0,2,3);for(let j=0;j<80;j++)fadeScreens(V(0,1.1,3),1/30)");
 assert.equal(r("screens.get('salon ceiling').alpha"),1);
 console.log('PASS physical pour, genuine protective reaction, one cry, conserved coffee cup and camera-aware ceiling');
})().catch(e=>{console.error(e);process.exit(1)})
