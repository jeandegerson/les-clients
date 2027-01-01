const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 // A deliberate, displaced (synthetic) layout: left table pushed away from
 // one chair and the right-hand chair turned toward the opposite wall.
 // The waiter has to choose a conversational position rather than simply
 // arriving on the opposite side of a table.
 const fixture=r(`(()=>{const s=cafeSnapshot();for(const o of s.objects){if(o.key==='piece:0')o.pose=[-2000,130,1330,0,0,0,1000];if(o.key==='piece:5')o.pose=[-3910,130,1910,0,707,0,707];if(o.key==='piece:6')o.pose=[-2200,130,2350,0,1000,0,0];if(o.key==='piece:1')o.pose=[2810,130,1890,0,0,0,1000];if(o.key==='piece:8')o.pose=[3810,130,2190,0,707,0,-707];if(o.key==='piece:14')o.pose=[3860,70,-2860,0,707,0,-707]};return s})()`);
 for(let index=0;index<10;index++){
  g.element('enter').onclick();
  r('resetRoom();restoreCafeWorld('+JSON.stringify(fixture)+');syncAuthority()');
  const result=r(`(()=>{const c=chairs[${index}],a=local,w=npcs.find(n=>n.waiter),n=npcs.find(n=>!n.waiter);if(n.seat===c){stand(n);releaseBody(n);n.x=0;n.z=3.6;buildPerson(n)}a.seat=c;a.pose='sit';releaseBody(a);buildPerson(a);for(let i=0;i<60;i++)simulate(timestep);for(let i=0;i<60*32;i++){if(i%10===0)think(w,1);simulate(timestep);if(serviceOffer(a))return {seat:c.i,gap:dist(a.x,a.z,w),mask:orderMask(a)}}return {seat:c.i,phase:service?.phase,hard:a.hard,seatState:a.seat?.i}})()`);
  console.log('chair',result);assert(result.gap<1.85&&result.mask===3,'each seated customer has a reachable order offer');
  r('contextualActions()');assert.equal(g.element('serviceActions').hidden,false);assert.equal(g.element('orderCoffee').hidden,false);
  if(index===9){
   // No need to look at the waiter. A moved waiter or a wall immediately
   // invalidates the host-authoritative interaction.
   r('globalThis.waiter=npcs.find(n=>n.waiter);waiter.x=4.7;waiter.z=7.0');
   assert(!r('serviceOffer(local)'));r('contextualActions()');assert(g.element('serviceActions').hidden);
   r('waiter.x=local.x+.4;waiter.z=local.z-.7;contextualActions()');
   g.element('orderCoffee').onclick();assert.equal(r('service.mask'),1);
   assert.equal(r('acceptOrder(local,"orderCoffee")'),false);
  }
  g.element('leave').onclick()
 }
 // A guest uses the host's actual availability and offer rather than its
 // visual interpolation. No unauthorized order is accepted by the host.
 g.element('enter').onclick();r(`syncAuthority();local.seat=chairs[6];service={customer:local.id,chair:chairs[6].i,table:3,phase:'offer',offerReady:true,available:1,since:elapsed,until:elapsed+30,mask:0};host='different-host';npcs[1].x=9;npcs[1].z=9;contextualActions()`);
 assert.equal(g.element('orderCoffee').hidden,false);assert.equal(g.element('orderCroissant').hidden,true);
 assert.equal(g.element('serviceActions').hidden,false);
 r('service.offerReady=false;contextualActions()');assert.equal(g.element('serviceActions').hidden,true);
 r('service.offerReady=true;service.available=0;contextualActions()');assert.equal(g.element('serviceActions').hidden,false);assert.equal(g.element('serviceLabel').textContent,'Waiter: Out of stock');
 console.log('PASS genuine order offer at all 10 seats after displacement, host range, exactly-once acceptance and authoritative guest menu');
})().catch(e=>{console.error(e);process.exit(1)})
