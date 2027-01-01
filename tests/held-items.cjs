const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game(),run=g.go;g.element('enter').onclick();run('syncAuthority()');
 run('for(let i=0;i<30;i++)simulate(timestep)');
 const cup="props.find(p=>p.kind==='coffee')",paper="props.find(p=>p.kind==='paper')";
 run(`(()=>{const f=${cup};releaseBody(f);f.root.position.set(local.x+.3,local.root.position.y+.9,local.z+.3);makeItemBody(f);act(local,'grab',f);for(let i=0;i<30;i++)simulate(timestep)})()`);
 assert(run('held&&held.kind==="coffee"&&!held.rb'));assert(run(cup+'.saucer.parent===tables[0].root'));
 const grip=run(`(()=>{const f=${cup};const handle=f.root.position.add(V(.111,.104,0).applyRotationQuaternion(f.root.rotationQuaternion));return B.Vector3.Distance(handle,handPoint(local,1,true))})()`);
 assert(grip<1e-6,'cup handle attached to palm');
 run('for(let i=0;i<30;i++){local.wishZ=.7;simulate(timestep)}');assert(run('held&&!held.rb'));
 run('local.wishZ=0;act(local,"drop")');assert(run(cup+'.rb&&!'+cup+'.owner'));
 run(`(()=>{const p=${paper};releaseBody(p);p.root.position.set(local.x+.3,local.root.position.y+.9,local.z+.3);makeItemBody(p);act(local,'grab',p);for(let i=0;i<20;i++)simulate(timestep);act(local,'read',p)})()`);
 run('for(let i=0;i<50;i++)simulate(timestep);tickWorld(.033,performance.now())');assert(run('held?.kind==="paper"&&!held.rb&&held.openPaper.isEnabled()'));assert(run('held.folded.every(m=>!m.isEnabled())'));
 const handError=run(`(()=>{const f=${paper};const center=f.root.position.add(V(0,.025,-.145).applyRotationQuaternion(f.root.rotationQuaternion));return B.Vector3.Distance(center,B.Vector3.Center(handPoint(local,0,false),handPoint(local,1,false)))})()`);
 assert(handError<1e-5,'rendered newspaper spread is anchored between the two palms');
 run('act(local,"stopRead");tickWorld(.033,performance.now());act(local,"drop")');assert(run(paper+'.rb&&!'+paper+'.owner&&!'+paper+'.openPaper.isEnabled()'));
 console.log('PASS hand-mounted handle, detached saucer, moving carrier, two-handed spread and restored dynamic bodies');
})().catch(e=>{console.error(e);process.exit(1)})
