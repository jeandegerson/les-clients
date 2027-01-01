const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 g.element('enter').onclick();
 const result=r(`syncAuthority();(()=>{
  const a=npcs.find(n=>!n.waiter),w=npcs.find(n=>n.waiter),origin=[a.x,a.z],modes=new Set(),orders=new Set(),held=new Set();
  const snapshots=[];let falls=0,displacement=0,seatTime=0,wasHard=false,initialBread=props.find(f=>f.id==='bread0'),initialCup=props.find(f=>f.id==='coffee0');
  for(let i=0;i<60*110;i++){
   if(i%10===0)npcs.forEach(think);
   simulate(timestep);
   if(a.use)modes.add(a.use);
   if(service?.customer===a.id){orders.add(service.phase)}
   if(a.hold)held.add(a.hold);
   if(a.hard&&!wasHard)falls++;wasHard=a.hard;
   if(a.seat)seatTime+=timestep;
   displacement=Math.max(displacement,Math.hypot(a.x-origin[0],a.z-origin[1]));
   if(i%600===0)snapshots.push([Math.round(elapsed),a.seat?.i,a.hard,a.hold,a.use,service?.phase,service?.customer,+(initialCup.liquid.fill).toFixed(2),initialBread.bites,a.mind.customer?.placing?.id]);
  }
  return {modes:[...modes],orders:[...orders],held:[...held],falls,displacement,seatTime,initialBread:initialBread.bites,initialCup:initialCup.liquid.drunk,snapshots,
   delivered:props.filter(f=>f.delivered===a.id).map(f=>f.id),w:[w.x,w.z]}
 })()`);
 console.log('customer routine',result);
 assert(result.modes.includes('drink')&&result.modes.includes('eat')&&result.modes.includes('read'));
 assert(result.initialBread===3&&result.initialCup>.4);
 assert(result.seatTime>90&&result.falls===0,'calm customer should stay seated without falling');
 assert(result.orders.includes('offer')&&result.orders.includes('brew')&&result.orders.includes('deliver'),'NPC must actually order through existing physical waiter service');
 assert(r('npcs[0].customerOrdered&&!customerNeedsOrder(npcs[0])'));assert(r('props.filter(f=>stockReady(f,COFFEE_ORDER)).length>=1&&props.filter(f=>stockReady(f,CROISSANT_ORDER)).length>=1'));
 g.element('leave').onclick();console.log('PASS calm customer uses existing table, eats/drinks/reads, orders from waiter and remains seated')
})().catch(e=>{console.error(e);process.exit(1)});
