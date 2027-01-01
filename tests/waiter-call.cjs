const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();
 r("syncAuthority();releaseBody(local);local.x=chairs[6].x;local.z=chairs[6].z-.85;for(let i=0;i<40;i++)simulate(timestep);act(local,'sit',chairs[6]);for(let i=0;i<175;i++)simulate(timestep)");
 assert(r('local.seat===chairs[6]&&local.settled&&waiterVisitState(local)==="first"'));
 const advance=(seconds,condition)=>r(`(()=>{for(let i=0;i<60*${seconds};i++){if(i%10===0)think(npcs[1],1);simulate(timestep);if(${condition||'false'})return true}return false})()`);
 assert(advance(40,'serviceOffer(local)'),'first visit comes automatically');
 assert.equal(r('waiterVisitState(local)'),'visited');r('contextualActions()');assert(!g.element('orderCoffee').hidden);
 assert(g.element('callWaiter').hidden);g.element('orderCoffee').onclick();
 assert(r("service.phase==='stock'&&service.mask===1"));
 assert(advance(100,'!service'),'coffee actually delivered');
 assert(r('waiterVisitState(local)==="visited"&&local.seat===chairs[6]'));
 r('contextualActions()');assert(!g.element('callWaiter').hidden);assert.equal(g.element('callWaiter').textContent,'Call waiter');
 // The previous 22s repeat timer elapsed; the waiter does not return on
 // his own. Keep simulating the actual housekeeping and service scheduler.
 assert(!advance(65,'service?.customer===local.id'),'no unsolicited second visit after ordering');
 assert(r('local.seat===chairs[6]&&!local.hard'));
 r('contextualActions()');g.element('callWaiter').onclick();assert.equal(r('waiterVisitState(local)'),'called');
 assert.equal(r('callWaiter(local)'),false,'repeat call is idempotent');
 r('contextualActions()');assert(!g.element('callWaiter').hidden&&g.element('callWaiter').disabled);
 assert(advance(40,'serviceOffer(local)'),'call summons the same physical waiter');assert.equal(r('waiterVisitState(local)'),'visited');
 // An ignored offer also does not restart automatically after timing out.
 assert(advance(40,'!service'));assert(!advance(35,'service?.customer===local.id'));
 r('contextualActions()');assert(!g.element('callWaiter').hidden);
 // Re-sitting during the same visit cannot queue another greeting.
 // Bypass only the stand cooldown in the fixture to sit back into the
 // actual existing chair without the ragdoll travelling elsewhere.
 r("globalThis.oldVisit=local.waiterVisitSerial;globalThis.oldChair=local.seat;act(local,'stand');local.noSit=0;act(local,'sit',oldChair)");
 assert(r('local.seat===oldChair&&local.waiterVisitSerial>oldVisit&&local.waiterGreeted&&waiterVisitState(local)==="visited"'));
 assert(!r('wantsService(local,npcs[1])'),'re-sitting does not create a new spontaneous request');
 r('contextualActions()');assert(!g.element('callWaiter').hidden);
 g.element('leave').onclick();g.element('enter').onclick();assert(r('!local.waiterGreeted&&!local.seat'),'a new café visit resets only the greeting flag');

 console.log('PASS first automatic visit, physical order delivery, no repeats, explicit idempotent call, ignored offer timeout, and no repeat after re-sitting');
})().catch(e=>{console.error(e);process.exit(1)})
