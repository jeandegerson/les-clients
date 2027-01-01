const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game(),run=g.go;g.element('enter').onclick();run('syncAuthority()');
 run('for(let i=0;i<30;i++)simulate(timestep)');
 const cup="props.find(p=>p.kind==='coffee')",paper="props.find(p=>p.kind==='paper')";
 run(`(()=>{const f=${cup};releaseBody(f);f.root.position.set(local.x+.3,local.root.position.y+.9,local.z+.3);makeItemBody(f);act(local,'grab',f);for(let i=0;i<30;i++)simulate(timestep)})()`);
 assert(run('held&&held.kind==="coffee"&&!held.rb'));assert(run(cup+'.saucer.parent===tables[0].root'));
 const grip=run(`(()=>{const f=${cup};const handle=f.root.position.add(CUP_GRIP.applyRotationQuaternion(f.root.rotationQuaternion));return B.Vector3.Distance(handle,handPoint(local,1,true))})()`);
 assert(grip<1e-6,'cup handle attached to palm');
 run('for(let i=0;i<30;i++){local.wishZ=.7;simulate(timestep)}');assert(run('held&&!held.rb'));
 const initialFill=run('held.liquid.fill');
 run('local.wishZ=0;act(local,"pour",held)');
 assert.equal(run('local.use'),'pour');
 run('for(let i=0;i<150;i++)simulate(timestep)');
 assert(run('!local.use&&held.liquid.fill<.01')&&initialFill>.01,'pour empties the held cup and ends');
 run('act(local,"pour",held)');assert(!run('local.use'),'empty cups cannot pour');
 run('local.wishZ=0;act(local,"drop")');assert(run(cup+'.rb&&!'+cup+'.owner'));
 run(`(()=>{const p=${paper};releaseBody(p);p.root.position.set(local.x+.3,local.root.position.y+.9,local.z+.3);makeItemBody(p);act(local,'grab',p);for(let i=0;i<20;i++)simulate(timestep);act(local,'read',p)})()`);
 run('for(let i=0;i<50;i++)simulate(timestep);tickWorld(.033,performance.now())');assert(run('held?.kind==="paper"&&!held.rb&&held.openPaper.isEnabled()'));assert(run('held.folded.every(m=>!m.isEnabled())'));
 const handError=run(`(()=>{const f=${paper};const center=f.root.position.add(V(0,.025,-.145).applyRotationQuaternion(f.root.rotationQuaternion));return B.Vector3.Distance(center,B.Vector3.Center(handPoint(local,0,false),handPoint(local,1,false)))})()`);
 assert(handError<1e-5,'rendered newspaper spread is anchored between the two palms');
 run('act(local,"stopRead");tickWorld(.033,performance.now());act(local,"drop")');assert(run(paper+'.rb&&!'+paper+'.owner&&!'+paper+'.openPaper.isEnabled()'));
 const flight=run(`(()=>{const f=${paper};let flutter=0;for(let i=0;i<100;i++){tickWorld(1/30,performance.now());if(f.flight>0&&f.openPaper.isEnabled())flutter++}return {flutter,settled:!f.flight&&!f.openPaper.isEnabled()&&f.folded.every(m=>m.isEnabled())}})()`);
 assert(flight.flutter>5&&flight.settled,"released pages must flutter and come to rest");
 console.log('PASS hand-mounted handle, detached saucer, moving carrier, two-handed spread and restored dynamic bodies');
})().catch(e=>{console.error(e);process.exit(1)})
