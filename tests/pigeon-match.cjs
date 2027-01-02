const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const room='TESTBIRD'+Date.now().toString(36).toUpperCase(),a=await game({live:true,mobile:true}),b=await game({live:true,mobile:true}),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function wait(fn,gs,ms=16000){const end=Date.now()+ms;while(!fn()&&Date.now()<end){for(const g of gs)g.tick(34);await sleep(70)}assert(fn(),'live bird condition reached')}
 try{
  a.go('begin('+JSON.stringify(room)+')');await wait(()=>a.d.state.start&&a.go('authority()'),[a]);
  b.go('begin('+JSON.stringify(room)+')');await wait(()=>b.d.state.start&&a.d.remote.size===1&&b.d.remote.size===1,[a,b]);
  // Set a deterministic isolated fixture with no actor near the bird.
  a.go('think=()=>{};people().forEach((n,i)=>{releaseBody(n);n.seat=null;n.hard=false;n.x=-3+i*1.7;n.z=4.4;n.wishX=n.wishZ=0;n.root.position.set(n.x,.13,n.z)});globalThis.testBird=pigeons[0];pigeons[1].root.position.set(-5,.07,-4.8);pigeons[2].root.position.set(5,.07,-4.8);testBird.root.position.set(0,.07,-3.8);testBird.mode="idle";testBird.time=8;testBird.speed=0;testBird.afterMealFlight=0;forceFullFrame=true');
  await wait(()=>b.go('pigeons[0].net?.mode==="idle"&&Math.abs(pigeons[0].net.p.z+3.8)<.01'),[a,b]);
  a.go('testBird.afterMealFlight=streetClock+.08');
  await wait(()=>b.go('pigeons[0].net?.mode==="flutter"')&&a.go('testBird.afterMealFlight===0'),[a,b]);
  await wait(()=>b.go('pigeons[0].root.position.y>.18'),[a,b]);
  await wait(()=>a.go('testBird.root.position.y===.07&&testBird.mode!=="flutter"')&&b.go('pigeons[0].net?.mode!=="flutter"'),[a,b]);
  assert(b.go('pigeons[0].net.p.y===.07'));
  console.log('PASS spontaneous flight replicated and safely landed in isolated live room',room)
 }finally{for(const g of [a,b])if(g.d.state.playing)g.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
