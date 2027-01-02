const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const room='PERSISTWEATHER'+Date.now().toString(36).toUpperCase(),a=await game({live:true,mobile:true}),b=await game({live:true,mobile:true}),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function wait(fn,gs,ms=25000){const end=Date.now()+ms;while(!fn()&&Date.now()<end){for(const g of gs)g.tick(34);await sleep(70)}assert(fn(),'live weather condition reached')}
 try{
  a.go('begin('+JSON.stringify(room)+')');await wait(()=>a.d.state.start&&a.go('authority()'),[a]);
  b.go('begin('+JSON.stringify(room)+')');await wait(()=>b.d.state.start&&a.d.remote.size===1&&b.d.remote.size===1,[a,b]);
  a.go('streetClock=500;forceFullFrame=true');await wait(()=>b.go('streetClock>499&&weatherAt(streetClock).rain===0')&&a.d.weather.rain===0&&b.d.weather.rain===0,[a,b]);
  a.go('streetClock=850;forceFullFrame=true');await wait(()=>b.go('streetClock>849')&&a.d.weather.rain>.7&&b.d.weather.rain>.7,[a,b]);
  assert(Math.abs(a.go('streetClock')-b.go('streetClock'))<.7);
  const rev=a.go('worldSave.revision');await wait(()=>a.go('worldSave.revision')>rev,[a,b]);
  a.element('leave').onclick();await wait(()=>b.go('authority()')&&b.d.state.players.length===1,[b]);
  assert(b.go('streetClock>849&&weatherAt(streetClock).rain>.7'));
  console.log('PASS existing realtime clock carries dry/rain states to both clients and retains rain across host migration',room)
 }finally{for(const g of [a,b])if(g.d.state.playing)g.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
