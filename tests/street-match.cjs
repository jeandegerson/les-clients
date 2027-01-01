const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const room='PERSISTSTREET'+Date.now().toString(36).toUpperCase(),a=await game({live:true}),b=await game({live:true}),sleep=ms=>new Promise(r=>setTimeout(r,ms));let c;
 async function wait(fn,gs,ms=28000){const deadline=Date.now()+ms;while(!fn()&&Date.now()<deadline){for(const g of gs)g.tick();await sleep(110)}assert(fn(),'live condition reached')}
 try{
 a.go('begin('+JSON.stringify(room)+')');await wait(()=>a.d.state.start&&a.go('authority()'),[a]);
 b.go('begin('+JSON.stringify(room)+')');await wait(()=>b.d.state.start&&a.d.remote.size===1&&b.d.remote.size===1,[a,b]);
 a.go(`globalThis.customer=npcs.find(n=>!n.waiter);globalThis.normalThink=think;think=()=>{};customer.streetLeaveAt=elapsed+1;
 for(const [i,p] of [local,...remote.values()].entries()){releaseBody(p);p.x=.3+i*1.2;p.z=3.7;p.root.position.set(p.x,.13,p.z);p.yaw=0;p.hard=false;p.wishX=p.wishZ=0;buildPerson(p)}
 for(let i=0;i<60*100&&customer.streetMode!=='away';i++){if(i%10===0){normalThink(customer,0);normalThink(npcs[1],1)}simulate(timestep)}
 `);
 assert(a.go('customer.streetMode==="away"&&!people().includes(customer)'));
 await wait(()=>b.go("npcs[0].streetMode==='away'&&!npcs[0].root.isEnabled()&&hasBirdFrame"),[a,b]);
 // Same actual dropped pastry and host bird movement are visible across clients.
 a.go(`globalThis.food=props.find(f=>f.kind==='croissant'&&!f.used);releaseBody(food);food.owner=null;food.root.position.set(0,.075,-4.3);food.root.rotationQuaternion.copyFrom(originQ());makeItemBody(food);for(let i=0;i<100;i++)simulate(timestep);pigeons[0].root.position.set(-.65,.07,-4.3);pigeons[0].yaw=Math.PI/2;pigeons[0].turn=Math.PI/2;pigeons[0].mode='idle';pigeons[0].time=0;pigeons[1].root.position.set(-4.9,.07,-4.95);pigeons[2].root.position.set(4.9,.07,-4.95)`);
 const fi=a.go('food.i');a.go(`for(let i=0;i<30*17&&!food.used;i++){simulate(timestep);simulate(timestep);tickPigeons(1/30)}`);assert(a.go('food.used&&food.bites===3&&food.replaceAt===0'));
 await wait(()=>b.go(`things[${fi}].used&&things[${fi}].bites===3`),[a,b]);
 const rev=a.go('worldSave.revision');await wait(()=>a.go('worldSave.revision')>rev,[a,b],14000);
 assert(a.go('customer.streetMode==="away"'),'visitor stays absent until his return timer');
 a.go('for(let i=0;i<60*180&&customer.streetMode==="away";i++)simulate(timestep)');
 assert(a.go('customer.streetMode==="inbound"&&customer.appearance===1&&!people().includes(customer)'));
 await wait(()=>b.go("npcs[0].streetMode==='inbound'&&npcs[0].appearance===1&&npcs[0].root.isEnabled()"),[a,b]);
 assert(b.go('!streetWalkers[1].root.isEnabled()'),'no duplicate visiting person on guest');
 a.element('leave').onclick();await wait(()=>b.d.state.players.length===1&&b.go('authority()'),[b]);
 assert(b.go("npcs[0].streetMode==='inbound'&&!people().includes(npcs[0])&&npcs[0].appearance===1"));
 b.go(`globalThis.visitor=npcs[0];globalThis.normalThink=think;think=()=>{};for(let i=0;i<60*180&&visitor.streetMode;i++)simulate(timestep)`);
 assert(b.go("visitor.streetMode===null&&people().includes(visitor)&&visitor.root.isEnabled()&&visitor.appearance===1"),'after migration the next street identity enters physically');
 b.element('leave').onclick();await sleep(800);
 c=await game({live:true});c.go('begin('+JSON.stringify(room)+')');await wait(()=>c.d.state.start&&c.go('authority()'),[c]);
 assert(c.go(`things[${fi}].used&&things[${fi}].bites===3`),'food consumption survives full reconnect');
 assert(c.go("!npcs[0].streetMode&&npcs[0].root.isEnabled()&&npcs[0].appearance===1"));
 console.log('PASS shared exterior visit state, real food consumption, host migration, new visitor identity and persistence',room)
 }finally{for(const g of [a,b,c].filter(Boolean))if(g.d.state.playing)g.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
