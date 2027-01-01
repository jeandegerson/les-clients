const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const a=await game({live:true}),b=await game({live:true}),room='SOCIAL'+Date.now().toString(36).toUpperCase();
 for(const g of [a,b])g.go('begin('+JSON.stringify(room)+')');
 const until=Date.now()+14000;while(Date.now()<until&&(!a.d.state.start||!b.d.state.start||a.d.remote.size!==1||b.d.remote.size!==1)){a.tick();b.tick();await new Promise(r=>setTimeout(r,130))}
 assert(a.d.state.start&&b.d.state.start);const [h,g]=a.go('authority()')?[a,b]:[b,a];
 async function advance(n){for(let i=0;i<n;i++){h.tick();g.tick();await new Promise(r=>setTimeout(r,90))}}
 h.go("think=()=>{};(()=>{const a=[...remote.values()][0];releaseBody(a);a.hard=false;a.noSit=0;a.hit=0;a.x=chairs[6].x;a.z=chairs[6].z-.85;a.yaw=0;for(let i=0;i<40;i++){simulate(timestep);for(const q of people())pose(q,timestep)}})()");
 await advance(2);
 console.log('before sit',h.go('(()=>{const a=[...remote.values()][0],c=chairs[6];return {x:a.x,z:a.z,hard:a.hard,dist:dist(a.x,a.z,c),can:canSit(a,c),down:c.down,noSit:a.noSit,elapsed}})()'));g.go("request('sit',chairs[6])");await advance(5);console.log('after sit request',h.go('[...remote.values()][0].seat?.i'));await advance(80);
 console.log('seat',h.go('[...remote.values()][0].settled'),g.go('local.seat?.i'));
 assert(h.go('[...remote.values()][0].seat===chairs[6]'));assert(g.go('local.seat===chairs[6]'));
 h.go("(()=>{const a=[...remote.values()][0],f=props.find(p=>p.kind==='coffee'&&!p.used);releaseBody(f);f.root.position.set(a.x+.35,a.root.position.y+1.2,a.z);makeItemBody(f);act(a,'grab',f)})()");
 await advance(8);assert.equal(g.go('held.kind'),'coffee');
 g.go("request('drink',held)");await advance(78);
 const hf=h.go("props.find(p=>p.owner===[...remote.values()][0].id&&p.kind==='coffee').liquid"),gf=g.go('held.liquid');console.log('host/guest consumed',hf.drunk,gf.drunk,'fill',hf.fill,gf.fill);
 assert(hf.drunk>.03);assert(Math.abs(hf.drunk-gf.drunk)<.002);assert(Math.abs(hf.fill-gf.fill)<.002);
 g.go("request('stand')");await advance(12);assert.equal(g.go('local.seat'),null);assert.equal(h.go('[...remote.values()][0].seat'),null);
 g.go("request('drop')");await advance(5);
 h.go("(()=>{const a=[...remote.values()][0];releaseBody(a);a.x=0;a.z=-3.7;a.hard=false;a.hit=0;a.yaw=0;for(let i=0;i<45;i++)simulate(timestep);const f=props.find(p=>p.kind==='paper');releaseBody(f);f.root.position.set(a.x,a.root.position.y+.8,a.z+.5);makeItemBody(f);act(a,'grab',f);})()");
 await advance(8);assert.equal(g.go('held.kind'),'paper');
 g.go("request('read',held)");await advance(10);assert.equal(h.go('[...remote.values()][0].use'),'read');assert.equal(g.go('local.use'),'read');assert(g.go('held.openPaper.isEnabled()'));
 g.go("request('stopRead')");await advance(8);assert.equal(g.go('local.use'),null);assert(!g.go('held.openPaper.isEnabled()'));
 for(const x of [a,b])x.element('leave').onclick();console.log('PASS live two-client chair reservation, reading pose, sip volume, stand');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)})
