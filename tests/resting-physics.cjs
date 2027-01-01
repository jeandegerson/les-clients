const assert=require('node:assert/strict'),game=require('./harness.cjs')
;(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();r('syncAuthority()')
 const idle=r(`(()=>{for(let i=0;i<120;i++)simulate(timestep);const c=chairs[0],t=tables[0],a=npcs[0],positions=pieces.map(f=>f.root.position.clone());for(let i=0;i<1800;i++)simulate(timestep);return {chair:B.Vector3.Distance(c.root.position,positions[c.i]),table:B.Vector3.Distance(t.root.position,positions[t.i]),seat:a.seat===c&&a.settled&&!a.hard,locked:[c.restLocked,t.restLocked],empty:Math.max(...pieces.filter(f=>f!==c&&f!==t).map(f=>B.Vector3.Distance(f.root.position,positions[f.i])))}})()`);
 console.log('quiet seated and unoccupied furniture',idle);
 assert(idle.chair<.035&&idle.table<.035&&idle.seat&&idle.empty<.035);
 assert(idle.locked.every(Boolean),'occupied furniture resists positional solver creep');
 const wake=r(`(()=>{const f=chairs[0],a=local;releaseBody(a);a.x=f.x;a.z=f.z-1.05;a.seat=null;a.hard=false;a.yaw=0;buildPerson(a);a.wishZ=1.8;let unlocked=false,p=f.root.position.clone();for(let i=0;i<100;i++){simulate(timestep);unlocked||=!f.restLocked}return {unlocked,travel:B.Vector3.Distance(f.root.position,p),sameBody:!!f.rb}})()`);
 console.log('real collision wakes chair',wake);
 assert(wake.unlocked&&wake.travel>.04&&wake.sameBody);
 g.element('leave').onclick();g.element('enter').onclick();r('syncAuthority()');
 // Several actual release postures, then an intentionally penetrating
 // held sweep pose which formerly injected energy into the floor solver.
 const cases=[];
 for(let n=0;n<5;n++){
  const result=r(`(()=>{const f=roomBroom,a=local;releaseBody(a);a.x=0;a.z=-3.5;a.yaw=${n*.82};a.seat=null;a.hard=false;a.wishX=a.wishZ=0;buildPerson(a);releaseBody(f);f.root.position.set(.35,.12,-3.3);f.root.rotationQuaternion=Q.RotationYawPitchRoll(0,Math.PI/2,0);makeItemBody(f);for(let i=0;i<30;i++)simulate(timestep);act(a,'grab',f);for(let i=0;i<24;i++)simulate(timestep);${n%2?'startSweep(a);for(let i=0;i<40;i++)simulate(timestep);':''}
  if(${n===4}){f.root.position.y-=.27;f.holdVelocity=V(.3,-4.5,0)}
  const original=f.root;act(a,'drop');let peak=0,spin=0;for(let i=0;i<360;i++){simulate(timestep);peak=Math.max(peak,f.root.position.y);spin=Math.max(spin,f.rb.getAngularVelocity().length())}
  return {peak,spin,velocity:f.rb.getLinearVelocity().length(),angular:f.rb.getAngularVelocity().length(),same:f.root===original&&f.root.isEnabled()&&!f.owner,lowest:objectLowest(f)}
  })()`);cases.push(result);console.log('broom drop',n,result)
  assert(result.same&&result.peak<.52&&result.velocity<.055&&result.angular<.14&&result.lowest>.035)
 }
 assert(r("roomBroom.rb&&roomBroom.root.isEnabled()&&roomBroom.kind==='broom'"));
 console.log('PASS quiet furniture stays still, real push reactivates, broom settles after five drops including embedded sweep');
})().catch(e=>{console.error(e);process.exit(1)})
