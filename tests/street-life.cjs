const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();
 r("syncAuthority();globalThis.clientNPC=npcs.find(n=>!n.waiter);clientNPC.streetLeaveAt=elapsed+3");
 const result=r(`(()=>{let a=clientNPC,states=[],last=null,falls=0,travel=0,peakPhysical=0,positions=[],sawSeat=false;
 let seen=new Set;
 for(let i=0;i<60*180;i++){
  if(i%10===0){think(a,0);think(npcs[1],1)}
  simulate(timestep);
  let mode=a.streetMode||(a.streetLeaving?'leaving':'inside');
  if(mode!==last){positions.push({mode,x:a.x,z:a.z,t:elapsed,physics:!!a.rb});states.push(mode);last=mode}
  peakPhysical=Math.max(peakPhysical,people().filter(n=>n.rb).length);
  falls+=a.hard&&!seen.has('fall')?1:0;if(a.hard)seen.add('fall');else seen.delete('fall');
  if(states.includes('inbound')&&!a.streetMode&&a.seat&&a.settled){sawSeat=true;break}
 }
 return {states,positions,falls,peakPhysical,sawSeat,npcs:npcs.length,props:props.length}
 })()`);
 console.log('client lifecycle',result);
 assert(result.states.includes('leaving')&&result.states.includes('outbound')&&result.states.includes('away')&&result.states.includes('inbound'),'regular physically leaves café, walks along pavement, returns');
 assert(result.sawSeat&&result.falls===0,'returned customer finds a seat without falling during ordinary visit');
 assert.equal(result.npcs,2);assert(result.peakPhysical<=3);assert.equal(r('clientNPC.appearance'),1,'next named street identity takes the visitor slot');
 // Once back at a table, the same physical visitor can order and drink.
 const arrival=r(`(()=>{const a=clientNPC;let ordered=false,drink=false,table=-1,cup=null;for(let i=0;i<60*90;i++){if(i%10===0){think(a,0);think(npcs[1],1)}simulate(timestep);if(service?.customer===a.id&&acceptedService()){ordered=true;table=service.table;if(orderItem()?.kind==='coffee')cup=orderItem().id}
 if(ordered&&cup&&props.some(f=>f.id===cup&&f.delivered===a.id&&!f.owner&&f.kind==='coffee')){drink=true;break}}
 return {ordered,drink,table,cup,seat:!!a.seat,hard:a.hard}})()`);
 console.log('new visit order',arrival);assert(arrival.ordered&&arrival.drink&&arrival.seat&&!arrival.hard);
 // Street pedestrians are low-cost, nonphysical and use ordinary sidewalks.
 const walkers=r(`(()=>{let maxActive=0,duplicate=false,total=0;
 for(let t=0;t<240;t+=.5){camera.position.set(0,2,-7);tickStreetWalkers(t);let active=streetWalkers.filter(w=>w.root.isEnabled());maxActive=Math.max(maxActive,active.length);for(const w of active){if(w.root.position.z> -5.80||Math.abs(w.root.position.x)>21.01)throw Error('walker outside path');duplicate||=w.appearance===clientNPC.appearance;}}
 for(const w of streetWalkers)total+=w.body.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0);
 return {count:streetWalkers.length,maxActive,duplicate,total,physical:streetWalkers.some(w=>w.rb||people().includes(w)),matching:streetWalkers.every(w=>w.parts.length===clientNPC.parts.length)}})()`);
 console.log('pedestrian roster',walkers);assert.equal(walkers.count,5);assert(walkers.maxActive>1&&walkers.maxActive<=4&&!walkers.physical&&!walkers.duplicate&&walkers.matching);
 // Verify exact positional handoff for all five identities and no doubled
 // person at the moment of transfer. No physics simulation outside.
 const handoffs=r(`(()=>{const a=clientNPC,results=[];releaseBody(a);a.seat=null;a.hold=null;a.grip=null;for(let n=0;n<5;n++){
  a.streetMode='away';a.streetWait=elapsed;const next=(a.appearance+1)%5;
  let p=null;for(let j=0;j<18000;j++){p=streetRoute(streetPatterns[next],streetClock+streetOffsets[next]);if(p&&p.z>=-7&&p.x*p.dir<=-7.2)break;streetClock+=1/60}
  const before=p;clientStreetStep(1/60);camera.position.set(a.x,2,a.z);tickStreetWalkers(streetClock);
  results.push({next,person:a.appearance,gap:Math.hypot(a.x-before.x,a.z-before.z),mode:a.streetMode,duplicate:streetWalkers[next].root.isEnabled(),physical:people().includes(a)});
 }
 a.streetMode=null;a.streetArrival=false;a.root.setEnabled(true);a.x=-3;a.z=4;return results})()`);
 console.log('identity handoffs',handoffs);assert.equal(new Set(handoffs.map(h=>h.person)).size,5);assert(handoffs.every(h=>h.next===h.person&&h.mode==='inbound'&&h.gap<.03&&!h.duplicate&&!h.physical));
 // A dropped pastry, not a new item or a crumb decoration, attracts pigeons.
 r(`(()=>{think=()=>{};for(const a of people()){releaseBody(a);a.seat=null;a.hard=false;a.x=-3;a.z=4+(a.waiter?1:0);a.wishX=a.wishZ=0;buildPerson(a)}
 const f=props.find(f=>f.kind==='croissant'&&!f.used);globalThis.pastry=f;releaseBody(f);f.owner=null;f.root.position.set(0,.075,-4.3);f.root.rotationQuaternion.copyFrom(originQ());makeItemBody(f);for(let i=0;i<100;i++)simulate(timestep);
 pigeons[0].root.position.set(-.65,.07,-4.3);pigeons[0].yaw=Math.PI/2;pigeons[0].turn=Math.PI/2;pigeons[0].mode='idle';pigeons[0].time=0;
 pigeons[1].root.position.set(-4.9,.07,-4.95);pigeons[2].root.position.set(4.9,.07,-4.95)
 })()`);
 const food=r(`(()=>{const count=props.length;let sawSeek=false,sawFeed=false,bites=[];for(let i=0;i<30*24&&!pastry.used;i++){simulate(1/60);simulate(1/60);tickPigeons(1/30);sawSeek||=pigeons.some(b=>b.mode==='seek');sawFeed||=pigeons.some(b=>b.mode==='feed');if(!bites.includes(pastry.bites))bites.push(pastry.bites)}return {sawSeek,sawFeed,bites,used:pastry.used,replace:pastry.replaceAt,count:props.length,original:count}})()`);
 console.log('pigeon pastry',food);assert(food.sawSeek&&food.sawFeed&&food.used&&food.bites.includes(1)&&food.bites.includes(2)&&food.replace===0&&food.count===food.original);
 // Save/restore the exterior portion of the client visit, without resetting any item.
 const roundtrip=r(`(()=>{const a=clientNPC;releaseBody(a);a.streetMode='away';a.streetSide=1;a.streetWait=elapsed+20;setCustomerAppearance(a,3);a.x=21;a.z=STREET_EXIT_Z;a.root.position.set(21,.071,STREET_EXIT_Z);a.root.setEnabled(false);const snap=cafeSnapshot();a.streetMode=null;a.x=0;a.z=1;a.root.setEnabled(true);restoreCafeWorld(snap);return {mode:a.streetMode,x:a.x,visible:a.root.isEnabled(),wait:a.streetWait-elapsed,person:a.appearance,pastry:pastry.used,physical:people().includes(a)}})()`);
 console.log('street state roundtrip',roundtrip);assert(roundtrip.mode==='away'&&roundtrip.x===21&&!roundtrip.visible&&!roundtrip.physical&&Math.abs(roundtrip.wait-20)<.01&&roundtrip.pastry&&roundtrip.person===3);
 for(const side of [-1,1]){
  const fresh=await game({mobile:true});fresh.element('enter').onclick();
  const entry=fresh.go(`(()=>{syncAuthority();const a=npcs[0];releaseBody(a);
   a.streetMode='inbound';a.streetSide=${side};a.x=${side}*9;a.z=-6.2;a.yaw=-(${side})*Math.PI/2;a.pose='stand';a.seat=null;a.root.position.set(a.x,.071,a.z);a.root.rotationQuaternion=Q.RotationYawPitchRoll(a.yaw,0,0);setCustomerAppearance(a,2);let falls=0,was=false;
   for(let i=0;i<60*80;i++){if(i%10===0){think(a,0);think(npcs[1],1)}simulate(timestep);if(a.hard&&!was)falls++;was=a.hard;if(!a.streetMode&&a.seat&&a.settled)return {side:${side},seat:a.seat.i,falls}}
   return {side:${side},seat:null,falls}})()`);
  console.log('entrance from either side',entry);assert(entry.seat!==null&&entry.falls===0);
 }
 console.log('PASS continuous client lifecycle, economical pedestrians, actual pastry feeding, persistent street/customer state')
})().catch(e=>{console.error(e);process.exit(1)})
