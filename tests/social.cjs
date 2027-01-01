const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game(),run=g.go;
 g.element('enter').onclick();run('syncAuthority()');
 const c=run('chairs[6]');run('releaseBody(local);local.x=chairs[6].x;local.z=chairs[6].z-.85;for(let i=0;i<40;i++)simulate(timestep)');
 run('contextualActions()');assert.equal(g.element('seatAction').hidden,false);g.element('seatAction').onclick();
 assert.equal(run('local.seat===chairs[6]'),true);
 let seat=run('for(let i=0;i<175;i++)simulate(timestep);({seat:!!local.seat,settled:local.settled,hard:local.hard})');console.log('sit result',seat);
 assert.equal(seat.seat,true);assert.equal(seat.hard,false);
 run('(()=>{const a=npcs[1],x=a.x,z=a.z;a.x=local.x;a.z=local.z;act(a,"sit",local.seat);a.x=x;a.z=z})()');assert(!run('npcs[1].seat===local.seat'),'occupied chair cannot be reserved twice');
 // Grab the nearby table cup without forcing the seated actor to stand.
 run('(()=>{const f=props.find(p=>p.kind==="coffee"&&!p.used);releaseBody(f);f.root.position.set(local.x+.35,local.root.position.y+1.2,local.z);makeItemBody(f);act(local,"grab",f)})()');
 assert(run('local.seat===chairs[6]'));assert.equal(run('held.kind'),'coffee');run('contextualActions()');assert.equal(g.element('useAction').textContent,'Drink');
 g.element('useAction').onclick();assert.equal(run('local.use'),'drink');
 const samples=run(`(()=>{const f=held,read=[];for(let i=0;i<175;i++){simulate(timestep);if(i%15===0){const h=local.links[0].n,lip=f.root.position.add(V(0,.175,0).applyRotationQuaternion(f.root.rotationQuaternion)),m=h.position.add(V(0,.12,.115).applyRotationQuaternion(h.rotationQuaternion));read.push([i,+B.Vector3.Distance(lip,m).toFixed(2),+f.liquid.fill.toFixed(3),+f.liquid.drunk.toFixed(3),f.drinking])}}return {read,fill:f.liquid.fill,drunk:f.liquid.drunk,use:local.use,seat:!!local.seat}})()`);
 console.log('drinking result',samples);assert(samples.drunk>.03);assert(samples.fill<.86);assert.equal(samples.use,null);assert(samples.seat);
 run('act(local,"drop");act(local,"stand")');assert.equal(run('local.seat'),null);assert(!run('props.some(p=>p.owner===local.id)'));
 run('(()=>{const f=props.find(p=>p.kind==="paper");releaseBody(f);f.root.position.set(local.x+.3,local.root.position.y+1,local.z);makeItemBody(f);act(local,"grab",f)})()');
 run('contextualActions()');assert.equal(g.element('useAction').textContent,'Read');g.element('useAction').onclick();assert.equal(run('local.use'),'read');
 run('tickWorld(.033,performance.now());contextualActions()');assert(run('held.openPaper.isEnabled()'));assert.equal(g.element('readingSheet').hidden,false);
 run('local.wishX=.6;simulate(timestep);tickWorld(.033,performance.now());contextualActions()');assert.equal(run('local.use'),null);assert(!run('held.openPaper.isEnabled()'));assert.equal(g.element('readingSheet').hidden,true);
 // A guest sees the host's consumed volume without treating a sip as a puddle.
 run("(()=>{host='host';id='guest';start=1;players=['host','guest'];received=-1;const handlers={};listen({on(type,filter,cb){handlers[filter.event]=cb}});globalThis.socialFrame=(seq,fill,drunk,by='host')=>{const f=props.find(p=>p.kind==='coffee');handlers.frame({payload:{by,start:1,seq,objects:[[f.i,...pack(f),0,null,fill,drunk]],actors:[]}})}})()");
 run("(()=>{const f=props.find(p=>p.kind==='coffee');coffeeReset(f);for(const d of coffeeEffects)d.mesh.dispose();coffeeEffects.length=0})()");
 run('socialFrame(1,610,250)');assert.equal(run("props.find(p=>p.kind==='coffee').liquid.fill"),.61);assert.equal(run('coffeeEffects.length'),0);
 run('socialFrame(2,500,250)');assert(run('coffeeEffects.length')>0);
 run('socialFrame(3,100,250,"intruder")');assert.equal(run("props.find(p=>p.kind==='coffee').liquid.fill"),.50);
 console.log('PASS contextual physical sitting, drinking consumption, reading, movement cancellation and release');
})().catch(e=>{console.error(e);process.exit(1)})
