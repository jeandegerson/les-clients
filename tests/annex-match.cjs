const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const room='PERSISTANNEX'+Date.now().toString(36).toUpperCase(),a=await game({live:true}),b=await game({live:true}),sleep=ms=>new Promise(r=>setTimeout(r,ms));let c;
 async function wait(fn,gs,ms=28000){const deadline=Date.now()+ms;while(!fn()&&Date.now()<deadline){for(const g of gs)g.tick();await sleep(110)}assert(fn(),'live condition reached')}
 try{
 a.go('begin('+JSON.stringify(room)+')');await wait(()=>a.d.state.start&&a.go('authority()'),[a]);a.go('think=()=>{}');
 b.go('begin('+JSON.stringify(room)+')');await wait(()=>b.d.state.start&&a.d.remote.size===1&&b.d.remote.size===1,[a,b]);
 a.go(`globalThis.guest=[...remote.values()][0];releaseBody(guest);guest.goal=null;guest.hard=false;guest.x=-.85;guest.z=7.90;guest.root.position.set(guest.x,.13,guest.z);guest.yaw=0;guest.wishX=guest.wishZ=0;buildPerson(guest);for(let i=0;i<90;i++)simulate(timestep)`);
 // Each leg receives a normal drive broadcast. No special stairs event exists.
 async function walk(x,z,limit=500,speed=1.3){
  for(let i=0;i<5;i++){
   const [px,pz]=a.go('[guest.x,guest.z]'),d=Math.hypot(x-px,z-pz);if(d<.155)return;
   const vx=(x-px)/d*speed,vz=(z-pz)/d*speed;
   b.go(`send('drive',{by:id,x:${vx},z:${vz},yaw:${Math.atan2(vx,vz)}})`);
   await wait(()=>a.go(`Math.abs(guest.wishX-(${vx}))<.02&&Math.abs(guest.wishZ-(${vz}))<.02`),[a],5000);
   const moved=a.go(`(()=>{let last=Infinity;for(let i=0;i<${limit};i++){const d=Math.hypot(guest.x-(${x}),guest.z-(${z}));if(d<.13||d>last+.1&&i>25)break;last=Math.min(last,d);simulate(timestep)}return Math.hypot(guest.x-(${x}),guest.z-(${z}))})()`);
   if(moved<.16)return;
  }
  throw Error('ordinary guest drive could not reach '+x+','+z+' from '+a.go('[guest.x,guest.z]'))
 }
 // Do not send special guidance. Open the service door directly with movement.
 await walk(-.85,9.24,170,1.10);a.go('guest.wishX=guest.wishZ=0');
 await wait(()=>Math.abs(b.go('kitchenDoor.angle'))>1.0,[a,b],8000);assert(a.go('guest.z>8.9&&!guest.hard'));
 await walk(-.85,8.02,220,1.1);await walk(2.60,8.00,300,1.1);await walk(2.72,8.80,200,1.0);
 for(let i=0;i<=16;i++){const p=a.go(`stairPoint(${i}/16).asArray()`);await walk(p[0],p[2],115,1.5)}
 await walk(1.15,9.85,200,1.0);a.go('guest.wishX=guest.wishZ=0');assert(a.go('!guest.hard&&guest.root.position.y< -2.4'));
 await wait(()=>b.d.local.root.position.y< -2.4,[a,b]);
 a.go(`globalThis.dish=props.find(f=>f.id==='kitchenPlate');releaseBody(dish);dish.root.position.set(guest.x-.35,guest.root.position.y+1.0,guest.z+.30);makeItemBody(dish);act(guest,'grab',dish);for(let i=0;i<15;i++)simulate(timestep);act(guest,'drop');for(let i=0;i<100;i++)simulate(timestep)`);
 await wait(()=>b.go("props.find(p=>p.id==='kitchenPlate').root.position.y< -2.4"),[a,b]);const revision=a.go('worldSave.revision');
 await wait(()=>a.go('worldSave.revision')>revision,[a,b],15000);
 const location=a.go("props.find(p=>p.id==='kitchenPlate').root.position.asArray()");
 a.element('leave').onclick();await wait(()=>b.d.state.players.length===1&&b.go('authority()'),[b]);b.go('think=()=>{}');b.tick();
 assert(b.d.local.root.position.y< -2.4,'host migration retains the actual floor');
 b.element('leave').onclick();await sleep(800);
 c=await game({live:true});c.go('begin('+JSON.stringify(room)+')');await wait(()=>c.d.state.start&&c.go('authority()'),[c]);
 const restored=c.go("props.find(p=>p.id==='kitchenPlate').root.position.asArray()");
 assert(restored[1]<-2.4&&Math.hypot(...restored.map((v,i)=>v-location[i]))<.25,'basement item persists after all clients leave');
 console.log('PASS live guest normal movement opens door, descends spiral, host migration and basement item persistence',room,location,restored)
 }finally{for(const g of [a,b,c].filter(Boolean))if(g.d.state.playing)g.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
