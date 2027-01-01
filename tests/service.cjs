const game=require('./harness.cjs'),assert=require('node:assert/strict');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 g.element('enter').onclick();
 r("syncAuthority();releaseBody(local);local.x=chairs[6].x;local.z=chairs[6].z-.85;for(let i=0;i<40;i++)simulate(timestep);act(local,'sit',chairs[6]);for(let i=0;i<175;i++)simulate(timestep)");
 assert(r('local.seat===chairs[6]&&local.settled'));
 assert(r("props.filter(p=>p.serviceStock&&p.kind==='coffee').every(p=>p.liquid.fill===0)"));
 assert(r("tables.slice(1).every(t=>!props.some(p=>['coffee','croissant'].includes(p.kind)&&!p.used&&dist(t.x,t.z,p.root.position)<.59))"),'empty tables begin without coffee or croissants');
 assert.equal(r('acceptOrder(local,"orderBoth")'),false,'orders cannot be accepted remotely');
 let offered=false,brew=false,filled=false,carriedCoffee=false,carriedBread=false,done=false,cupId,breadId;
 for(let i=0;i<60*140;i+=15){
  const state=r(`for(let j=0;j<15;j++){if(j%9===0)think(npcs[1],1);simulate(timestep)}
   ({phase:service?.phase,mask:service?.mask,item:orderItem()?.id,fill:orderItem()?.liquid?.fill,owner:orderItem()?.owner,offer:serviceOffer(local),seat:local.seat?.i,hard:local.hard})`);
  if(state.offer&&!offered){
   assert(state.seat!==undefined);
   r('contextualActions()');assert.equal(g.element('serviceActions').hidden,false);
   assert.equal(r('acceptOrder(npcs[0],"orderBoth")'),false,'other character cannot order through another seat');
   g.element('orderBoth').onclick();assert.equal(r('service.mask'),3);
   assert.equal(r('acceptOrder(local,"orderBoth")'),false,'duplicate order rejected');
   offered=true;
  }
  if(state.phase==='brew'){
   brew=true;cupId=state.item;assert.equal(state.owner,null);
   if(state.fill>.15&&state.fill<.85)filled=true;
  }
  if(state.phase==='deliver'&&state.item===cupId&&state.owner==='npc2')carriedCoffee=true;
  if(state.phase==='deliver'&&state.item?.startsWith('bread')&&state.owner==='npc2'){carriedBread=true;breadId=state.item}
  if(offered&&!state.phase){done=true;break}
 }
 assert(offered&&brew&&filled&&carriedCoffee&&carriedBread&&done,'waiter approached, took order, brewed into real cup and carried both items');
 assert(r('local.seat===chairs[6]&&!local.hard'));
 const result=r(`(()=>{const t=tables[3],cup=props.find(f=>f.id===${JSON.stringify(cupId)}),bread=props.find(f=>f.id===${JSON.stringify(breadId)});return {coffee:cup.liquid.fill,onTable:[cup,bread].every(f=>!f.owner&&f.rb&&dist(t.x,t.z,f.root.position)<.56&&Math.abs(f.root.position.y-t.root.position.y-.81)<.12),stock:[stockFor(1)?.id,stockFor(2)?.id]}})()`);
 console.log('Service at terrace table:',result);assert(result.onTable&&result.coffee>.45);assert.notEqual(result.stock[0],cupId);assert.notEqual(result.stock[1],breadId);
 // Active offers vanish if the customer stands. Nothing spawns on the table.
 r("service={customer:local.id,chair:local.seat.i,table:tables[3].i,phase:'offer',until:elapsed+15,since:elapsed,mask:0,item:-1};act(local,'stand');serveCustomer(npcs[1]);contextualActions()");
 assert.equal(r('service'),null);assert.equal(g.element('serviceActions').hidden,true);
 console.log('PASS physical waiter ordering, gradual espresso preparation, two hand-carried deliveries, validation and cancellation');
})().catch(e=>{console.error(e);process.exit(1)})
