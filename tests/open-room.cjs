const assert=require('node:assert/strict'),game=require('./harness.cjs')
;(async()=>{
 const a=await game({live:true}),b=await game({live:true}),room='OPEN'+Date.now().toString(36).toUpperCase()
 const sleep=ms=>new Promise(r=>setTimeout(r,ms))
 const wait=async(fn,gs)=>{const until=Date.now()+15000;while(!fn()&&Date.now()<until){for(const g of gs)g.tick();await sleep(110)}assert(fn())}
 a.go('begin('+JSON.stringify(room)+')')
 await wait(()=>a.d.state.start&&a.d.state.players.length===1,[a])
 const start=a.d.state.start
 a.go('think=()=>{};props[0].liquid.fill=.42;tables[3].rb.applyImpulse(V(13,0,0),V(-2.9,.12,-2.75))')
 for(let i=0;i<24;i++){a.tick();await sleep(80)}
 const x=a.d.tables[3].x;assert(Math.abs(x+2.9)>.12)
 b.go('begin('+JSON.stringify(room)+')')
 await wait(()=>b.d.state.start&&b.d.remote.size===1&&a.d.remote.size===1,[a,b])
 for(let i=0;i<15;i++){a.tick();b.tick();await sleep(100)}
 assert.equal(a.d.state.start,start);assert.equal(b.d.state.start,start)
 assert(Math.abs(a.d.tables[3].x-b.d.tables[3].x)<.35);assert(Math.abs(a.d.tables[3].x+2.9)>.12)
 assert(Math.abs(a.d.props[0].liquid.fill-b.d.props[0].liquid.fill)<.002)
 a.element('leave').onclick()
 await wait(()=>b.d.state.players.length===1&&b.go('authority()'),[b])
 assert.equal(b.d.state.start,start);assert(Math.abs(b.d.tables[3].x+2.9)>.12)
 assert(!b.element('menu').hidden===false)
 b.element('leave').onclick()
 console.log('PASS late join does not reset café state, timestamp remains canonical, guest receives authority after host leaves')
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
