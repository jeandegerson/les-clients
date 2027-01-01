const assert=require('node:assert/strict'),gfn=require('./harness.cjs');
(async()=>{
 const g=await gfn(),r=g.go;g.element('enter').onclick();r('syncAuthority()');
 r(`globalThis.w=npcs.find(a=>a.waiter);
 function relocate(o,x,y,z,q){releaseBody(o);o.root.position.set(x,y,z);o.root.rotationQuaternion=q;makeItemBody(o);locate(o)}
 function actorAt(a,x,z){releaseBody(a);a.seat=null;a.x=x;a.z=z;a.wishX=a.wishZ=0;a.hard=false;a.yaw=0;buildPerson(a)}
 actorAt(w,-.4,-1.6);actorAt(local,.1,3.7);actorAt(npcs[0],-.5,4.4);
 globalThis.targets=[tables[3],chairs[6],chairs[7]];
 relocate(tables[3],-2.1,.5,-3.15,Q.RotationAxis(V(0,0,1),Math.PI/2));
 relocate(chairs[6],-3.7,.45,-3.7,Q.RotationAxis(V(1,0,0),-Math.PI/2));
 relocate(chairs[7],-1.3,.45,-3.0,Q.RotationAxis(V(0,0,1),Math.PI/2));

 for(let i=0;i<90;i++)simulate(timestep);
 `);
 const state=()=>r('targets.map(f=>[f.i,+Math.hypot(f.x-f.home.x,f.z-f.home.z).toFixed(2),+V(0,1,0).applyRotationQuaternion(f.root.rotationQuaternion).y.toFixed(2)])');
 assert(r('targets.every(f=>f.down)'));
 const before=state();
 // Full autonomous decision loop with all objects and physical bodies.
 // Require all three to stay upright and close to home for 3 seconds.
 let stable=0;
 for(let i=0;i<65;i++){
  for(let j=0;j<5;j++)r('think(w,1);for(let j=0;j<12;j++)simulate(timestep)');
  stable=r('targets.every(f=>!f.down&&Math.hypot(f.x-f.home.x,f.z-f.home.z)<.48)')?stable+1:0;
  if(stable>=3)break;
 }
 assert(stable>=3,JSON.stringify(state()));
 assert(r('targets.every(f=>f.rb&&f.root.isEnabled())'));
 console.log('PASS three fallen neighbouring pieces autonomously restored for at least 3s',before,'→',state());
})().catch(e=>{console.error(e);process.exit(1)})
