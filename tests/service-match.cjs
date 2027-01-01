const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const a=await game({live:true}),b=await game({live:true}),room='SERVE'+Date.now().toString(36).toUpperCase(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 try{
 for(const x of [a,b])x.go('begin('+JSON.stringify(room)+')');
 const until=Date.now()+16000;while(Date.now()<until&&(!a.d.state.start||!b.d.state.start||a.d.remote.size!==1||b.d.remote.size!==1)){a.tick();b.tick();await sleep(130)}
 assert(a.d.state.start&&b.d.state.start);const [h,g]=a.go('authority()')?[a,b]:[b,a];
 async function advance(n){for(let i=0;i<n;i++){h.tick();g.tick();await sleep(110)}}
 h.go("globalThis.savedThink=think;think=()=>{};(()=>{const a=[...remote.values()][0];releaseBody(a);a.hard=false;a.noSit=0;a.hit=0;a.x=chairs[6].x;a.z=chairs[6].z-.85;a.yaw=0;for(let i=0;i<40;i++)simulate(timestep)})()");
 await advance(5);g.go("request('sit',chairs[6])");await advance(5);assert(h.go('[...remote.values()][0].seat===chairs[6]'));
 h.go("for(let i=0;i<175;i++)simulate(timestep);for(let i=0;i<60*45&&!serviceOffer([...remote.values()][0]);i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}");
 await advance(14);
 console.log('offer host/guest',h.go('({service,w:[npcs[1].x,npcs[1].z],customer:[...remote.values()][0].x})'),g.go('({service,w:[npcs[1].x,npcs[1].z],customer:[local.x,local.z],seat:local.seat?.i,offer:serviceOffer(local)})'));
 assert(h.go('serviceOffer([...remote.values()][0])'));
 assert(g.go('serviceOffer(local)'));g.go('contextualActions()');assert.equal(g.element('serviceActions').hidden,false);
 g.element('orderCoffee').onclick();await advance(5);assert.equal(h.go('service.mask'),1);
 h.go("for(let i=0;i<60*40;i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep);if(service?.phase==='brew'&&elapsed-service.since>1.8)break}");
 await advance(5);assert(h.go("service.phase==='brew'"));assert(g.go("service.phase==='brew'"));
 const fillH=h.go('orderItem().liquid.fill'),fillG=g.go('orderItem().liquid.fill');assert(fillH>.25&&fillH<.85);assert(Math.abs(fillH-fillG)<.002);
 h.go("for(let i=0;i<60*60&&service;i++){if(i%10===0)savedThink(npcs[1],1);simulate(timestep)}");
 await advance(7);
 const served=h.go("props.find(f=>f.id==='serviceCup0')"),guest=g.go("props.find(f=>f.id==='serviceCup0')");
 assert(!h.go('service')&&!g.go('service')&&!served.owner&&!guest.owner&&served.liquid.fill>.4);
 assert(h.go("dist(tables[3].x,tables[3].z,props.find(f=>f.id==='serviceCup0').root.position)<.56"));assert(Math.abs(served.liquid.fill-guest.liquid.fill)<.002);
 console.log('PASS live two-client remote order, synchronized offer, brewing fill, physical delivery and completion',served.liquid.fill,guest.liquid.fill)
 }finally{for(const x of [a,b])x.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
