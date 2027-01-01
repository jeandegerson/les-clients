const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();
 r("syncAuthority();releaseBody(local);local.x=chairs[6].x;local.z=chairs[6].z-.85;for(let i=0;i<40;i++)simulate(timestep);act(local,'sit',chairs[6]);for(let i=0;i<175;i++)simulate(timestep)");
 assert(r('local.seat===chairs[6]&&local.settled'));
 const advance=(seconds,cond='false')=>r(`(()=>{for(let i=0;i<60*${seconds};i++){if(i%10===0)think(npcs[1],1);simulate(timestep);if(${cond})return true}return false})()`);
 assert(advance(40,'serviceOffer(local)'),'waiter approached and actually offered');
 g.element('orderBoth').onclick();assert(r("service.phase==='stock'&&service.mask===3"));
 const table=r('service.table'),serial=r('service.visit');
 // Same user-facing action as the chair button; ordinary walking away.
 g.element('seatAction').onclick();assert(r('!local.seat&&hasService(local)'));
 r("local.yaw=Math.PI;local.wishX=0;local.wishZ=-.85");advance(1.6);r('local.wishZ=0');
 assert(r(`!local.seat&&service?.table===${table}&&hasService(local)&&service.visit===${serial}`),'accepted kitchen task survives standing and walking away');
 assert(advance(55,"service?.phase==='brew'"),'cup gets physically brewed while customer is absent');
 const cup=r('orderItem().id');
 // Re-sit a real chair with a new visit serial, in a different part of the café.
 r("releaseBody(local);local.goal=null;local.hard=false;local.noSit=0;local.x=chairs[8].x;local.z=chairs[8].z;local.yaw=chairs[8].ang;local.seat=chairs[8];local.pose='sit';newWaiterVisit(local,local.seat);buildPerson(local);for(let i=0;i<60;i++)simulate(timestep)");
 assert(r('local.seat===chairs[8]&&local.waiterVisitSerial!==service.visit&&hasService(local)'));
 r('contextualActions()');assert(g.element('callWaiter').hidden,'no duplicate waiter call while existing order is active');
 assert.equal(r('callWaiter(local)'),false);assert.equal(r('acceptOrder(local,"orderBoth")'),false);
 // The customer leaves the other chair too. Both real items still arrive at the ordered table.
 r("act(local,'stand');local.wishX=local.wishZ=0");
 assert(advance(100,'!service'),'waiter completes both deliveries despite another seat change');
 const result=r(`(()=>{const t=things[${table}],served=props.filter(p=>p.delivered===local.id);return {served:served.map(p=>({id:p.id,kind:p.kind,owner:p.owner,dist:dist(t.x,t.z,p.root.position),height:p.root.position.y-t.root.position.y,fill:p.liquid?.fill})),remaining:props.filter(p=>p.serviceStock&&!p.used).length}})()`);
 console.log('Accepted order retained',result);
 assert.equal(result.served.length,2);assert(result.served.every(p=>p.owner===null&&p.dist<.60&&Math.abs(p.height-.81)<.15));
 assert(result.served.find(p=>p.id===cup).fill>.45);
 // By contrast an unanswered offer has no commitment and must cancel.
 r("local.noSit=0;releaseBody(local);local.hard=false;local.x=chairs[6].x;local.z=chairs[6].z;local.seat=chairs[6];newWaiterVisit(local,local.seat);buildPerson(local);service={customer:local.id,chair:local.seat.i,visit:local.waiterVisitSerial,table:tables[3].i,phase:'offer',until:elapsed+15,since:elapsed,mask:0,item:-1};act(local,'stand');serveCustomer(npcs[1])");
 assert.equal(r('service'),null,'standing before ordering dismisses offer');
 console.log('PASS accepted order survives standing, walking away, re-seating elsewhere, and prevents duplicates; unaccepted offer cancels')
})().catch(e=>{console.error(e);process.exit(1)})
