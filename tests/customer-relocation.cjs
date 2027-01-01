const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 g.element('enter').onclick();
 // Fixture: customer already ordered during the previous visit and is now
 // seated across the café. All actual props and the waiter remain in scene.
 // Exercise a real persisted café/room restore, not an isolated mock of AI.
 const result=r(`syncAuthority();(()=>{
  const a=npcs.find(n=>!n.waiter),target=chairs[2],old=tableOfChair(a.seat),snapshot=cafeSnapshot(),row=snapshot.npcs.find(o=>o.id===a.id);
  row.customerOrdered=true;row.customerOrderTable=old.i;row.customerOrderRemaining=115;
  row.x=target.x;row.z=target.z;row.yaw=target.ang;row.seat=target.i;
  restoreCafeWorld(snapshot);ownerSim=false;syncAuthority();
  // Keep the real visitor eligible for ordinary seated service. The old
  // initial home meal must not be mistaken for food on this table.
  const initialTarget=tableOfChair(a.seat),modes=new Set(),phases=new Set(),count=things.length,initialCups=props.filter(f=>stockReady(f,COFFEE_ORDER)).length;
  let falls=0,lastHard=false,delivered=0;
  for(let i=0;i<60*125;i++){
   if(i%10===0)npcs.forEach(think);
   simulate(timestep);
   if(service?.customer===a.id)phases.add(service.phase);
   if(a.use)modes.add(a.use);
   if(a.hard&&!lastHard)falls++;lastHard=a.hard;
   if(props.some(f=>f.delivered===a.id))delivered++;
  }
  return {old:old.i,target:initialTarget?.i,seat:a.seat?.i,modes:[...modes],phases:[...phases],falls,delivered,count,remaining:things.length,initialCups,stock:props.filter(f=>stockReady(f,COFFEE_ORDER)).length,cupDrunk:props.filter(f=>f.kind==='coffee'&&f.id!=='coffee0').reduce((s,f)=>s+f.liquid.drunk,0),orderTable:a.customerOrderTable}
 })()`);
 console.log('relocated customer',result);
 assert.notEqual(result.old,result.target);
 assert(result.phases.includes('offer')&&result.phases.includes('deliver'),'New visit receives service after prior order');
 assert(result.modes.includes('drink')&&result.cupDrunk>.1,'Relocated NPC uses the real cup from stock');
 assert(result.stock>=1&&result.stock<result.initialCups,'Keep finite remaining stock for humans');
 assert.equal(result.count,result.remaining,'No new manufactured props');
 const displaced=r(`(()=>{
  const a=npcs.find(n=>!n.waiter),snapshot=cafeSnapshot(),row=snapshot.npcs.find(o=>o.id===a.id),chair=a.seat,object=snapshot.objects.find(o=>o.key===saveKey(chair));
  // Move the occupied chair into the empty central aisle. No usable table
  // is within reach, so the customer should leave and find another chair.
  object.pose[0]=0;object.pose[2]=2000;row.x=0;row.z=2;
  restoreCafeWorld(snapshot);ownerSim=false;syncAuthority();
  const initially=!!a.seat&&!tableOfChair(a.seat);let stood=false,seatedAgain=false,falls=0,lastHard=false;
  for(let i=0;i<60*35;i++){
   if(i%10===0)think(a,0);
   simulate(timestep);
   stood||=!a.seat;if(stood&&a.seat&&tableOfChair(a.seat))seatedAgain=true;
   if(a.hard&&!lastHard)falls++;lastHard=a.hard;
  }
  return {initially,stood,seatedAgain,falls,seat:a.seat?.i,table:tableOfChair(a.seat)?.i}
 })()`);
 console.log('displaced chair',displaced);
 assert(displaced.initially&&displaced.stood&&displaced.seatedAgain,'NPC finds a reachable table rather than idling forever in an isolated chair');
 g.element('leave').onclick();console.log('PASS prior order does not permanently disable customer after relocation');
})().catch(e=>{console.error(e);process.exit(1)})
