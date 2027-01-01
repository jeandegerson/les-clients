const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game(),r=g.go;
 g.element('enter').onclick();r('syncAuthority()');
 r(`globalThis.w=npcs.find(a=>a.waiter);globalThis.f=chairs[7];
  function relocate(o,x,y,z,q){releaseBody(o);o.root.position.set(x,y,z);o.root.rotationQuaternion=q;makeItemBody(o);locate(o)}
  function actorAt(a,x,z){releaseBody(a);a.x=x;a.z=z;a.wishX=a.wishZ=0;a.hard=false;a.yaw=0;buildPerson(a)}
  actorAt(w,-1.0,-3.9);actorAt(local,0,2);actorAt(npcs[0],-2.9,2);
  relocate(f,-1.3,.42,-4.2,Q.RotationAxis(V(0,0,1),Math.PI/2));
  for(let j=0;j<90;j++)simulate(1/60);
  globalThis.startDistance=Math.hypot(f.x-f.home.x,f.z-f.home.z);
 `);

 function run(seconds){for(let j=0;j<seconds*60;j++){if(j%12===0)r('waiterFurnitureTask(w)');r('simulate(1/60)')}}
 run(12);
 const chair=r('[f.root.position.asArray(),f.down,startDistance,Math.hypot(f.x-f.home.x,f.z-f.home.z)]');
 assert(r('!f.down&&Math.hypot(f.x-f.home.x,f.z-f.home.z)<.39&&!w.grip&&!w.furnitureTask'));
 assert(r('Math.abs(f.root.position.y-.07)<.07'));
 console.log('PASS chair physical righting and returning: displacement',chair[2].toFixed(3),'→',chair[3].toFixed(3),'m');
 // A displaced upright table in an open terrace aisle.
 r(`globalThis.f=tables[4];cancelFurnitureTask(w);w.furnitureRetry=0;
 actorAt(w,2.05,-3.75);relocate(f,1.3,.12,-4.3,Q.Identity());
 for(let j=0;j<60;j++)simulate(1/60);
 globalThis.startDistance=Math.hypot(f.x-f.home.x,f.z-f.home.z)`);
 run(25);
 const table=r('[f.root.position.asArray(),f.down,startDistance,Math.hypot(f.x-f.home.x,f.z-f.home.z)]');
 console.log('table',table);
 assert(r('!f.down&&Math.hypot(f.x-f.home.x,f.z-f.home.z)<.59'));
 // Integrated AI, not a direct recovery call: recognize and right a fallen table.
 r(`cancelFurnitureTask(w);w.furnitureRetry=0;w.mind=null;actorAt(w,2,-4.55);actorAt(local,0,2);actorAt(npcs[0],-2.9,2);
 relocate(f,1.65,.53,-4.18,Q.RotationAxis(V(0,0,1),Math.PI/2));for(let i=0;i<90;i++)simulate(timestep)`);
 assert(r('f.down'));
 for(let i=0;i<60*40;i+=12){r('think(w,1);for(let j=0;j<12;j++)simulate(timestep)');if(r('!f.down&&Math.hypot(f.x-f.home.x,f.z-f.home.z)<.58&&!w.furnitureTask'))break}
 assert(r('!f.down&&Math.hypot(f.x-f.home.x,f.z-f.home.z)<.58'));
 console.log('PASS autonomous waiter detects, physically rights and returns tipped table');
 // Human occupancy and another player's grip always win.
 r('cancelFurnitureTask(w);globalThis.f=chairs[7];local.seat=f');
 assert(r('furnitureBusy(f,w)'));
 r('local.seat=null;f.pulledBy=local');
 assert(r('furnitureBusy(f,w)'));
 r('f.pulledBy=w;w.grip={target:f};w.hold=gripID(f);w.furnitureTask={f};cancelFurnitureTask(w)');
 assert(r('!f.pulledBy&&!w.grip&&!w.furnitureTask'));
 console.log('PASS no occupied/grabbed furniture recovery, explicit cancellation releases physical grip');
})().catch(e=>{console.error(e);process.exit(1)});
