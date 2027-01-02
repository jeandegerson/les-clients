// Loaded only in the offline renderer, after game.js. No network or saved state.
window.studio = (() => {
  let time = 0, plan, events = [], last, log = [], filmActor=null;
  const objects = Object.fromEntries([
    ...chairs.map((c,i)=>['chair'+i,c]), ...tables.map((c,i)=>['table'+i,c]),
    ...props.map(p=>[p.id,p]), ...pigeons.map((p,i)=>['pigeon'+i,p]), ['waiter',npcs.find(n=>n.waiter)],['customer',npcs[0]]
  ]);
  function point(name) {
    const subject = name === 'actor' ? (filmActor||local) : objects[name];
    if (!subject) throw Error('No subject '+name);
    return subject.root.position;
  }
  function observe() {
    const a=filmActor||local;
    return {time, position:point('actor').asArray(), seated:chairs.indexOf(a.seat),
      holding:a.hold || !!a.grip, doing:a.use, fallen:!!a.hard,
      offer:orderMask(local), settled:a.settled, service:service?.phase, yaw:a.yaw, bird:pigeons.map(b=>({p:b.root.position.asArray(),mode:b.mode})), food:props.filter(p=>['coffee','croissant'].includes(p.kind)).map(p=>({id:p.id,owner:p.owner,delivered:p.delivered,used:p.used,bites:p.bites,fill:p.liquid?.fill,drunk:p.liquid?.drunk,p:p.root.position.asArray()})), reachable:eligibleNearby().map(({f})=>Object.keys(objects).find(k=>objects[k]===f)).filter(Boolean),
      positions:Object.fromEntries(Object.entries(objects).map(([k,f])=>[k,f.root.position.asArray()]))};
  }
  function perform(cue) {
    joy.x=joy.y=angle=0;
    if (!cue) return;
    const [start,op,target,speed=1] = cue;
    const subject = objects[target];
    if (op==='walk'||op==='face') {
      const [x,z]=Array.isArray(target)?target:[point(target).x,point(target).z];
      const dx=x-local.x,dz=z-local.z,d=Math.hypot(dx,dz);
      if(op==='face'){if(!local.seat)local.yaw=Math.atan2(dx,dz);return}
      const k=Math.min(speed,1,d*1.6)/Math.max(.001,d);
      if(d>.09){joy.x=k*dx;joy.y=-k*dz}
      return;
    }
    if(op==='wait'||last===start)return;
    if(op==='sit'&&!canSit(local,subject))return;
    if(op==='grab'&&!eligibleNearby().some(({f})=>f===subject))return;
    if(op==='orderBoth'&&orderMask(local)!==3)return;
    if(op==='orderCoffee'&&!(orderMask(local)&1))return;
    if(op==='callWaiter'&&waiterVisitState(local)!=='visited')return;
    if(local.hard||local.busy)return;
    if(!['grab','sit','stand','drop','drink','pour','read','eat','orderCoffee','orderBoth','callWaiter','sweep','stopRead'].includes(op))
      throw Error('Unknown action '+op);
    request(op,subject);
    last=start;
    log.push({time,op,target});
  }
  function directCustomer(a,cue){
    a.wishX=a.wishZ=0;
    if(!cue)return;
    const [start,op,target,speed=.62]=cue, f=objects[target], m=customerState(a);
    if(op==='natural'){calmCustomer(a,a.mind);return}
    if(op==='place'){const item=heldProp(a);if(item&&!a.use){m.placing=item;calmCustomer(a,a.mind)}return}
    a.serviceReach=null;
    if(op==='walk'){
      const [x,z]=Array.isArray(target)?target:[point(target).x,point(target).z];
      if(a.seat)stand(a);
      serviceWalk(a,x,z,speed,.14);
      return
    }
    if(op==='face'){const [x,z]=target;if(!a.seat)a.yaw=Math.atan2(x-a.x,z-a.z);return}
    if(op==='wait'||last===start||a.hard||a.busy)return;
    if(op==='sit'&&!canSit(a,f))return;
    if(op==='grab'&&(!f||a.hold||f.owner||f.used||dist(a.x,a.z,f.root.position)>1.5))return;
    if(op==='drink'&&(!heldProp(a)||a.use))return;
    act(a,op,f);last=start;log.push({time,op,target})
  }
  function frameShot(shot,end){
    const t=(time-shot.at)/(end-shot.at), ease=t*t*(3-2*t);
    const lerp=(a,b)=>B.Vector3.Lerp(V(...a),V(...(b||a)),ease);
    const eye=lerp(shot.eye,shot.to), aim=lerp(shot.aim,shot.pan);
    if(shot.follow)eye.addInPlace(point(shot.follow));
    if(shot.track)aim.addInPlace(point(shot.track));
    camera.position.copyFrom(eye);
    camera.fov=shot.fov||1.1;
    camera.setTarget(aim);
    // A real cinematic camera can choose a clear line of sight instead of
    // making an entire building vanish between cuts.
    if(plan.occlusion==='solid')fadeScreens(null,0);else fadeScreens(aim,1/30);
  }
  async function startFilm(recipe,width,height){
    await window.LC_READY;
    plan=recipe;
    connect=()=>{players=[id];host=id;start=Date.now()};
    if(plan.spawn!==undefined){
      if(!Number.isInteger(plan.spawn)||!spawn[plan.spawn])throw Error("Unknown spawn");
      [spawn[0],spawn[plan.spawn]]=[spawn[plan.spawn],spawn[0]];
    }
    begin();
    if(plan.directCustomer){
      filmActor=npcs.find(a=>!a.waiter);
      const originalThink=think;
      think=(a,i)=>a===filmActor?directCustomer(a,plan.actions.findLast(c=>c[0]<=time)):originalThink(a,i)
    }
    engine.setHardwareScalingLevel(1);
    engine.setSize(width,height);
    await scene.whenReadyAsync();
    for(let i=0;i<15;i++) update(1/30,1000+i*1000/30);
    clearSelection();
    events=[];
    return observe();
  }
  // An indecisive customer. Pick a fresh, unoccupied seat each time, abandon
  // unreachable goals and wait for actual contact before starting the pause.
  const visited=new Set();
  let goal, deadline=0, seatedAt, serial=0, shotAt=-10;
  function improvise(){
    const cue=(op,target,speed)=>[serial,op,target,speed];
    if(local.hard)return cue('wait');
    if(local.seat){
      if(seatedAt===undefined){
        seatedAt=time;
        visited.add(local.seat);
        serial++;
      }
      if(time-seatedAt<plan.pause)return cue('wait');
      goal=null;
      return cue('stand');
    }
    seatedAt=undefined;
    if(!goal||time>deadline||goal.down||people().some(a=>a.seat===goal)){
      if(goal)visited.add(goal);
      const cost=c=>Math.hypot(local.x-c.x,local.z-c.z);
      const free=chairs.filter(c=>!visited.has(c)&&!c.down&&!c.owner&&!people().some(a=>a.seat===c));
      if(!free.length){visited.clear();return cue('wait')}
      free.sort((a,b)=>cost(a)-cost(b));
      goal=free[0];
      serial++;
      deadline=time+2.5+cost(goal);
    }
    const name='chair'+chairs.indexOf(goal);
    if(canSit(local,goal))return cue('sit',name);
    // Route via the central aisle when switching between street and room.
    const outside=local.z<-.3, crossing=outside!==(goal.z<-.3);
    if(crossing && Math.abs(local.x)>1.1 && Math.abs(local.z)>.45)
      return cue('walk',[0,local.z],.8);
    return cue('walk',crossing?[0, outside ? .65 : -.65]:name,.8);
  }
  function cut(){
    if(time-shotAt<3)return;
    const p=point('actor'), side=p.x>0?-1:1;
    const interior=p.z>0;
    const z=interior?Math.min(4.6,p.z+2.65):Math.max(-6.7,p.z-2.9);
    const h=local.seat?1.17:1.63;
    const eye=[p.x+side*2.5,h,z];
    plan.shots.push({at:time,eye,to:[eye[0]-.4*side,h-.06,z],track:'actor',aim:[0,.97,0],fov:1.18});
    shotAt=time;
  }
  // Rehearsal evidence comes from the live player and the named props,
  // never from scheduled commands. Keep the samples cheap enough for 30 Hz.
  const evidence=[];
  function sample(){
    if(!plan.requires)return;
    const subject=objects[plan.subject];
    if(!subject)throw Error('Missing film subject: '+plan.subject);
    const motion=subject.paperMotion;
    const age=elapsed-(local.biteAt??-100);
    const customer=npcs.find(n=>!n.waiter);
    evidence.push({time,actorSeated:!!(filmActor||local).settled,actorHoldingBread:objects.bread0.owner===(filmActor||local).id,actorOutside:(filmActor||local).z<-.75,actorReturned:(filmActor||local).settled&&(filmActor||local).z>0,feeding:pigeons.some(b=>b.mode==='feed'&&b.foodTarget===objects.bread0),birdBites:objects.bread0.bites||0,birdFed:!!objects.bread0.used,birdFlight:pigeons.some(b=>b.mode==='flutter'&&b.root.position.y>.23),weatherRain:weatherVisual.level?.rain||0,customerDrinking:customer.use==='drink'&&subject.owner===customer.id,customerSip:!!subject.drinking,customerDrunk:subject.liquid?.drunk||0,customerSeated:!!customer.seat&&!customer.hard,fill:subject.liquid?.fill,spillCry:people().some(a=>a.splashMemory?.source===subject.id&&a.splashMemory?.cried),
      held:subject.owner===local.id,reading:local.use==='read',
      jaw:local.jaw?.rotation.x||0,chew:age>.18&&age<1.17?local.jaw?.rotation.x||0:0,
      bites:subject.bites||0,consumed:!!subject.used,
      readingSpread:local.use==='read'&&subject.owner===local.id?motion?.spread||0:0,
      flex:motion?Math.abs(motion.flex):0,flight:subject.flight||0,
      landed:!!motion&&!subject.owner&&!subject.flight&&!subject.openPaper.isEnabled()&&subject.root.position.y<.22})
  }
  function step(index,render=true){
    time=index/30;
    if(plan.autoCamera)cut();
    const cue=plan.actor==="indecisive"?improvise():plan.actions.findLast(c=>c[0]<=time);
    if(!filmActor)perform(cue);
    update(1/30,1500+index*1000/30);
    clearSelection();
    const i=plan.shots.findLastIndex(s=>s.at<=time);
    frameShot(plan.shots[i],plan.autoCamera ? Math.min(plan.duration,shotAt+3) : (plan.shots[i+1]?.at??plan.duration));
    sample();
    if(!render)return;
    scene.render(false);
    return canvas.toDataURL('image/jpeg',.96).split(',')[1];
  }
  function direct(at,{action,shot}){
    if(action)plan.actions=[...plan.actions.filter(a=>a[0]<at),[at,...action]];
    if(shot)plan.shots=[...plan.shots.filter(s=>s.at<at),{...shot,at}];
  }
  return {startFilm,observe,step,direct,record:(key,gain,pan,rate)=>events.push([time,key,gain,pan,rate]),
    report:()=>({events,log,evidence,shots:plan.shots,actions:plan.actions})};
})();
