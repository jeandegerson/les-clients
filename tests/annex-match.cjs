const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const room='PERSISTANNEX'+Date.now().toString(36).toUpperCase(),a=await game({live:true}),b=await game({live:true}),sleep=ms=>new Promise(r=>setTimeout(r,ms));let c;
 async function wait(fn,gs,ms=28000){const deadline=Date.now()+ms;while(!fn()&&Date.now()<deadline){for(const g of gs)g.tick();await sleep(110)}assert(fn(),'live condition reached')}
 try{
 a.go('begin('+JSON.stringify(room)+')');await wait(()=>a.d.state.start&&a.go('authority()'),[a]);a.go('think=()=>{}');
 b.go('begin('+JSON.stringify(room)+')');await wait(()=>b.d.state.start&&a.d.remote.size===1&&b.d.remote.size===1,[a,b]);
 a.go(`globalThis.guest=[...remote.values()][0];releaseBody(guest);guest.goal=null;guest.hard=false;guest.x=2.55;guest.z=8.65;guest.root.position.set(guest.x,.13,guest.z);guest.yaw=Math.PI/2;guest.wishX=guest.wishZ=0;buildPerson(guest);for(let i=0;i<90;i++)simulate(timestep)`);
 await wait(()=>b.go('stairAction(local)==="stairsDown"'),[a,b]);b.go('contextualActions()');b.element('stairsAction').onclick();await wait(()=>a.go('!!guest.stairGuide'),[a,b]);
 // Actual host solver advances every step, guest sees authoritative y and pose.
 a.go('for(let i=0;i<1400&&guest.stairGuide;i++)simulate(timestep)');assert(a.go('!guest.hard&&guest.root.position.y< -2.4'));
 await wait(()=>b.d.local.root.position.y< -2.4,[a,b]);
 a.go(`globalThis.dish=props.find(f=>f.id==='kitchenPlate');releaseBody(dish);dish.root.position.set(guest.x-.35,guest.root.position.y+1.0,guest.z+.30);makeItemBody(dish);act(guest,'grab',dish);for(let i=0;i<15;i++)simulate(timestep);act(guest,'drop');for(let i=0;i<100;i++)simulate(timestep)`);
 await wait(()=>b.go("props.find(p=>p.id==='kitchenPlate').root.position.y< -2.4"),[a,b]);const revision=a.go('worldSave.revision');
 await wait(()=>a.go('worldSave.revision')>revision,[a,b],15000);
 const location=a.go("props.find(p=>p.id==='kitchenPlate').root.position.asArray()");
 a.element('leave').onclick();await wait(()=>b.d.state.players.length===1&&b.go('authority()'),[b]);b.go('think=()=>{}');b.tick();
 assert(b.d.local.root.position.y< -2.4,'host migration retains the actual level of the avatar');
 b.element('leave').onclick();await sleep(800);
 c=await game({live:true});c.go('begin('+JSON.stringify(room)+')');await wait(()=>c.d.state.start&&c.go('authority()'),[c]);
 const restored=c.go("props.find(p=>p.id==='kitchenPlate').root.position.asArray()");
 assert(restored[1]<-2.4&&Math.hypot(...restored.map((v,i)=>v-location[i]))<.25,'basement object persisted after all clients left');
 console.log('PASS live remote stair traversal, authoritative level, host migration and post-disconnect basement object persistence',room,location,restored)
 }finally{for(const g of [a,b,c].filter(Boolean))if(g.d.state.playing)g.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
