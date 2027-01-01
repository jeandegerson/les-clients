const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const a=await game({live:true}),b=await game({live:true}),room='SERVEORDER'+Date.now().toString(36).toUpperCase(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function pump(gs,n=1){for(let i=0;i<n;i++){for(const g of gs)g.tick();await sleep(110)}}
 async function wait(fn,gs,ms=28000){const deadline=Date.now()+ms;while(!fn()&&Date.now()<deadline)await pump(gs);assert(fn(),'live condition reached')}
 try{
  for(const x of [a,b])x.go('begin('+JSON.stringify(room)+')');await wait(()=>a.d.state.start&&b.d.state.start&&a.d.remote.size===1&&b.d.remote.size===1,[a,b]);
  const [h,g]=a.go('authority()')?[a,b]:[b,a];
  h.go("globalThis.savedThink=think;think=()=>{};globalThis.guest=[...remote.values()][0];releaseBody(guest);guest.hard=false;guest.noSit=0;guest.hit=0;guest.x=chairs[6].x;guest.z=chairs[6].z-.85;guest.yaw=0;guest.wishX=guest.wishZ=0;for(let i=0;i<40;i++)simulate(timestep)");
  await pump([h,g],6);g.go("request('sit',chairs[6])");await wait(()=>h.go('guest.seat===chairs[6]'),[h,g]);
  h.go("for(let i=0;i<175;i++)simulate(timestep);for(let i=0;i<60*45&&!serviceOffer(guest);i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}");
  await wait(()=>g.go('serviceOffer(local)'),[h,g]);g.go('contextualActions()');g.element('orderBoth').onclick();await wait(()=>h.go("service?.mask===3&&acceptedService()"),[h,g]);
  const original=h.go('service.table');
  g.element('seatAction').onclick();await wait(()=>h.go('!guest.seat&&hasService(guest)'),[h,g]);
  // Send normal joystick-equivalent drive broadcast and move physically away.
  g.go("send('drive',{by:id,x:0,z:-.8,yaw:Math.PI})");await wait(()=>h.go('guest.wishZ<-.6'),[h]);
  h.go("for(let i=0;i<120;i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}guest.wishX=guest.wishZ=0;for(let i=0;i<60*70&&service?.phase!=='brew';i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}");
  assert(h.go(`!guest.seat&&service?.phase==='brew'&&service.table===${original}&&hasService(guest)`),'guest absence does not cancel preparation');
  await wait(()=>g.go('!local.seat&&hasService(local)&&service?.phase==="brew"'),[h,g]);
  h.go("for(let i=0;i<60*140&&service;i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}");
  assert(h.go('!service'));const delivered=h.go("props.filter(p=>p.delivered===guest.id).map(p=>({i:p.i,kind:p.kind,fill:p.liquid?.fill,pos:p.root.position.asArray()}))");assert.equal(delivered.length,2);
  await wait(()=>g.go(`!service&&${JSON.stringify(delivered)}.every(x=>!things[x.i].owner&&B.Vector3.Distance(things[x.i].root.position,V(...x.pos))<.28)`),[h,g],8000);
  assert(h.go(`${JSON.stringify(delivered)}.every(x=>dist(things[${original}].x,things[${original}].z,things[x.i].root.position)<.59)`),'both ordered objects arrive at original table');
  console.log('PASS live guest orders both, stands and walks away, sees brew and both deliveries at original table',room,delivered)
 }finally{for(const x of [a,b])if(x.d.state.playing)x.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
