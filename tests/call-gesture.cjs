const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 for(const fixture of [...Array.from({length:10},(_,i)=>({chair:i,kind:null})),{chair:1,kind:'coffee'},{chair:1,kind:'drink'},{chair:1,kind:'paper'},{chair:6,kind:'coffee'},{chair:6,kind:'drink'},{chair:6,kind:'paper'}]){
  g.element('enter').onclick();
  const state=r(`(()=>{
   syncAuthority();think=()=>{};
   for(const [k,n] of npcs.entries()){releaseBody(n);n.seat=null;n.x=-.8+k*1.6;n.z=-1;n.wishX=n.wishZ=0;buildPerson(n)}
   const a=local,c=chairs[${fixture.chair}];releaseBody(a);a.hard=false;a.seat=c;a.yaw=c.ang;a.x=c.x;a.z=c.z;buildPerson(a);
   for(let k=0;k<180;k++)simulate(timestep);
   a.waiterGreeted=true;newWaiterVisit(a,c);
   const kind=${JSON.stringify(fixture.kind)},p=kind&&props.find(f=>f.kind===(kind==='drink'?'coffee':kind));
   if(p){releaseBody(p);p.root.position.set(a.x+.25,a.root.position.y+1.1,a.z+.1);makeItemBody(p);act(a,'grab',p);if(kind==='paper')act(a,'read',p);if(kind==='drink')act(a,'drink',p);for(let k=0;k<35;k++)simulate(timestep)}
   contextualActions();
   return {settled:a.settled,held:p?.owner===a.id,first:a.callGesture,site:waiterVisitState(a)}
  })()`);
  assert(state.settled&&state.site==='visited'&&!state.first);
  // Actual contextual button and host queue.
  assert(!g.element('callWaiter').hidden);g.element('callWaiter').onclick();
  const result=r(`(()=>{
   const a=local,p=heldProp(a),kind=${JSON.stringify(fixture.kind)},base=handPoint(a,0),right=handPoint(a,1),head=a.links[0].n.rotationQuaternion.clone(),old=a.callGesture,fill=p?.liquid?.fill,drunk=p?.liquid?.drunk;
   const repeated=callWaiter(a),same=old===a.callGesture;
   let rise=0,headAngle=0,fall=false,maxRight=0;
   for(let k=0;k<180;k++){simulate(timestep);rise=Math.max(rise,handPoint(a,0).y-base.y);maxRight=Math.max(maxRight,B.Vector3.Distance(handPoint(a,1),right));headAngle=Math.max(headAngle,2*Math.acos(Math.min(1,Math.abs(Q.Dot(head,a.links[0].n.rotationQuaternion)))));fall||=a.hard}
   return {repeated,same,started:!!old,finished:!a.callGesture,rise,headAngle,fall,seat:!!a.seat,settled:a.settled,held:p&&p.owner===a.id,maxRight,drunk:p?.liquid?.drunk-drunk,spill:fill-p?.liquid?.fill-(p?.liquid?.drunk-drunk)}
  })()`);
  console.log(fixture,result);
  assert(result.started&&result.repeated===false&&result.same&&result.finished);
  assert(result.seat&&result.settled&&!result.fall);
  if(fixture.kind)assert(result.held);
  if(fixture.kind==='paper'){assert(result.headAngle>.07);assert(result.rise<.18);}
  else assert(result.rise>.18,'free hand clearly lifts');
  if(fixture.kind==='coffee')assert(result.spill<.008);
  if(fixture.kind==='drink')assert(result.drunk>.19&&result.spill<.008);
  g.element('leave').onclick();
 }
 console.log('PASS visible waiter-call gesture begins once, ends, preserves chair and objects, sip continues, both hands remain available to newspaper');
})().catch(e=>{console.error(e);process.exit(1)});
