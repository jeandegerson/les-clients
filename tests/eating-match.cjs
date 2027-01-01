const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const a=await game({live:true}),b=await game({live:true}),room='TESTEAT'+Date.now().toString(36).toUpperCase(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 try{
  for(const x of [a,b])x.go('begin('+JSON.stringify(room)+')');
  const until=Date.now()+16000;
  while(Date.now()<until&&(!a.d.state.start||!b.d.state.start||a.d.remote.size!==1||b.d.remote.size!==1)){a.tick();b.tick();await sleep(120)}
  assert(a.d.state.start&&b.d.state.start);
  const [h,g]=a.go('authority()')?[a,b]:[b,a];
  async function advance(n){for(let i=0;i<n;i++){h.tick();g.tick();await sleep(110)}}
  h.go(`think=()=>{};globalThis.customer=[...remote.values()][0];releaseBody(customer);customer.x=0;customer.z=-3.7;customer.yaw=0;customer.hard=false;
   for(let i=0;i<45;i++)simulate(timestep);
   globalThis.pastry=props.find(f=>f.id==='bread0');releaseBody(pastry);pastry.root.position.set(customer.x+.15,.78,customer.z+.40);makeItemBody(pastry);act(customer,'grab',pastry)`);
  await advance(6);
  assert(g.go('held?.kind==="croissant"&&held.bites===0'));
  g.go('contextualActions()');assert.equal(g.element('useAction').textContent,'Eat');
  g.element('useAction').onclick();
  await advance(5);assert(h.go('customer.use==="eat"'));
  h.go('for(let i=0;i<65;i++)simulate(timestep)');
  await advance(5);
  assert(h.go('pastry.bites===1&&!pastry.used'));
  assert(g.go('held?.bites===1&&held.biteForms[1].isEnabled()&&local.use==="eat"'));
  h.go('for(let i=0;i<300;i++)simulate(timestep)');
  await advance(7);
  assert(h.go('pastry.bites===3&&pastry.used&&!pastry.owner&&!customer.hold'));
  assert(g.go('props.find(f=>f.id==="bread0").bites===3&&props.find(f=>f.id==="bread0").used&&!held&&!local.hold'));
  console.log('PASS live private two-client guest Eat action, partial visible bite state, same final consumed item and no replenishment');
 }finally{for(const x of [a,b])x.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
