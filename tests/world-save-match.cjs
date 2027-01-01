const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const room='PERSIST'+Date.now().toString(36).toUpperCase(),a=await game({live:true}),b=await game({live:true}),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function wait(fn,gs,ms=25000){const deadline=Date.now()+ms;while(!fn()&&Date.now()<deadline){for(const g of gs)g.tick();await sleep(100)}if(!fn()){console.log('readiness failure',gs.map(g=>({state:g.d.state,save:g.go('worldSave&&({lease:worldSave.lease,revision:worldSave.revision,pending:worldSave.pending,next:worldSave.next})'),status:g.element('status').textContent})));assert(fn(),'world readiness')}}
 console.log('isolated room',room);a.go('begin('+JSON.stringify(room)+')');
 a.go(`(()=>{const orig=client.rpc.bind(client);client.rpc=(name,args)=>{const t=Date.now();console.log('RPC',name,args.p_seq||0,JSON.stringify(args.p_state||null).length,'lease delta',worldSave.lease-t);return orig(name,args).then(r=>{console.log('RPC result',name,Date.now()-t,r.error?.message||null,r.data?.revision,r.data?.saved,r.data?.acquired);return r})}})()`);
 await wait(()=>a.d.state.start&&a.go('authority()'),[a]);
 console.log('claimed',a.go('worldSave.revision'));a.go('think=()=>{};props[0].liquid.fill=.42;props[0].liquid.drunk=.27;tables[3].rb.applyImpulse(V(13,0,0),V(-2.9,.12,-2.75))');
 for(let i=0;i<50;i++){a.tick();await sleep(95)}
 assert(Math.abs(a.d.tables[3].x+2.9)>.12);const moved=a.d.tables[3].x,fill=a.d.props[0].liquid.fill,start=a.d.state.start;
 await wait(()=>a.go('worldSave.revision')>=1,[a],12000);
 b.go('begin('+JSON.stringify(room)+')');
 await wait(()=>b.d.state.start&&b.d.remote.size===1&&a.d.remote.size===1,[a,b]);
 console.log('late join',a.d.state,b.d.state);assert.equal(b.d.state.start,start);await wait(()=>Math.abs(a.d.tables[3].x-b.d.tables[3].x)<.36,[a,b],5000);
 a.element('leave').onclick();
 await wait(()=>b.d.state.players.length===1&&b.go('authority()'),[b]);
 console.log('promoted',b.go('worldSave.revision'));b.go('think=()=>{}');b.tick();assert(Math.abs(b.d.tables[3].x+2.9)>.12);
 b.element('leave').onclick();await sleep(650);
 const c=await game({live:true});c.go('begin('+JSON.stringify(room)+')');
 await wait(()=>c.d.state.start&&c.go('authority()'),[c]);
 assert(Math.abs(c.d.tables[3].root.position.x+2.9)>.12);
 assert(Math.abs(c.d.props[0].liquid.fill-fill)<.02);
 assert(c.d.props.every(p=>!p.owner),'no disconnected owner');
 assert(c.go('worldSave.revision')>=2);
 c.element('leave').onclick();await sleep(300);
 console.log('PASS shared late join, host migration and complete all-player leave/rejoin retains physical world and consumable volume');
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
