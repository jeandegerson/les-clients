const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 assert.equal(r('pigeons.length'),3);
 assert(r('pigeons.every(b=>b.root.getChildMeshes().length===6&&b.root.getChildMeshes().every(m=>!m.isPickable))'));
 assert(r('pigeons.every(b=>birdClear(b.root.position.x,b.root.position.z,b))'));
 g.element('enter').onclick();
 r('local.root.position.set(-6,.07,-2);npcs.forEach(a=>a.root.position.z=3)');
 const initial=r('pigeons.map(b=>b.root.position.clone())');
 let modes=new Set;
 for(let j=0;j<600;j++){r('tickPigeons(1/30)');for(const mode of r('pigeons.map(b=>b.mode)'))modes.add(mode)}
 assert(modes.has('walk')&&modes.has('peck'));
 assert(r('pigeons.every(b=>b.root.position.y===.07&&birdClear(b.root.position.x,b.root.position.z,b))'));
 assert(r('pigeons.some((b,i)=>Math.abs(b.root.position.x-[-1.85,-.94,.26][i])>.15||Math.abs(b.root.position.z-[-4.76,-5.07,-4.65][i])>.15)'));
 // A human enters the clear sidewalk behind a pigeon; it flutters away and
 // returns precisely to pavement height, rather than becoming stuck aloft.
 r('globalThis.b=pigeons[0];b.root.position.set(0,.07,-4.3);pigeons[1].root.position.set(-5,.07,-4.8);pigeons[2].root.position.set(5,.07,-4.8);local.root.setEnabled(true);local.root.position.set(0,.07,-3.87);b.mode="idle";b.time=1;tickPigeons(1/30)');
 assert.equal(r('b.mode'),'flutter');
 r('for(let i=0;i<18;i++)tickPigeons(1/30)');
 assert(r('b.root.position.y>.55&&Math.abs(b.wings[0].rotation.z)>.1'));
 r('local.root.position.set(-7,.07,-2);for(let i=0;i<40;i++)tickPigeons(1/30)');
 assert(r('b.root.position.y===.07&&b.mode!=="flutter"'));
 assert(r('birdClear(b.root.position.x,b.root.position.z,b)'));
 assert(r('!pieces.some(a=>a.root.name.startsWith("pigeon"))'));
 // Once fed, a bird can also relocate unprompted, with the same network
 // mode and bounds; no new physics body or message.
 r('b.root.position.set(0,.07,-3.8);b.mode="idle";b.time=10;b.afterMealFlight=streetClock+.01;streetClock+=.02;tickPigeons(1/30)');
 assert.equal(r('b.mode'),'flutter');
 assert.equal(r('b.afterMealFlight'),0);
 r('for(let i=0;i<40;i++)tickPigeons(1/30)');
 assert(r('b.root.position.y===.07&&birdClear(b.root.position.x,b.root.position.z,b)'));

 console.log('PASS three six-mesh cosmetic birds, bounded local sidewalk walking, pecking, nearby-human flutter and landing');
})().catch(e=>{console.error(e);process.exit(1)});
