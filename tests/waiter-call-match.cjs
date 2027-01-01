const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const a=await game({live:true}),b=await game({live:true}),room='SERVECALL'+Date.now().toString(36).toUpperCase(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 try{
  for(const x of [a,b])x.go('begin('+JSON.stringify(room)+')');
  const until=Date.now()+35000;while(Date.now()<until&&(!a.d.state.start||!b.d.state.start||a.d.remote.size!==1||b.d.remote.size!==1)){a.tick();b.tick();await sleep(110)}
  assert(a.d.state.start&&b.d.state.start);const [h,g]=a.go('authority()')?[a,b]:[b,a];
  async function advance(n){for(let i=0;i<n;i++){h.tick();g.tick();await sleep(110)}}
  h.go("globalThis.savedThink=think;think=()=>{};globalThis.guest=[...remote.values()][0];releaseBody(guest);guest.hard=false;guest.noSit=0;guest.hit=0;guest.x=chairs[6].x;guest.z=chairs[6].z-.85;guest.yaw=0;for(let i=0;i<40;i++)simulate(timestep)");
  await advance(6);g.go("request('sit',chairs[6])");await advance(6);assert(h.go('guest.seat===chairs[6]'));
  h.go("for(let i=0;i<175;i++)simulate(timestep);for(let i=0;i<60*45&&!serviceOffer(guest);i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}");
  await advance(9);assert(g.go('serviceOffer(local)&&waiterVisitState(local)==="visited"'));
  g.go('contextualActions()');assert(g.element('callWaiter').hidden);g.element('orderCoffee').onclick();await advance(6);assert(h.go('service.mask===1'));
  h.go("for(let i=0;i<60*120&&service;i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}");
  await advance(8);assert(h.go('!service&&guest.seat&&waiterVisitState(guest)==="visited"'));
  g.go('contextualActions()');assert(!g.element('callWaiter').hidden);
  assert(h.go("(()=>{for(let i=0;i<60*50;i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep);if(service?.customer===guest.id)return false}return true})()"));
  await advance(5);g.go('contextualActions()');assert(!g.element('callWaiter').hidden);
  g.element('callWaiter').onclick();await advance(7);
  assert(h.go('waiterVisitState(guest)==="called"||service?.customer===guest.id'));
  assert(h.go('callWaiter(guest)===false'),'duplicate call cannot create a second request');
  h.go("for(let i=0;i<60*45&&!serviceOffer(guest);i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}");await advance(9);
  assert(g.go('serviceOffer(local)'));g.go('contextualActions()');assert(!g.element('orderCoffee').hidden&&g.element('callWaiter').hidden);
  console.log('PASS live guest first offer and coffee delivery; no spontaneous repeat for 50s; Call waiter summons a second offer exactly once');
 }finally{for(const x of [a,b])x.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
