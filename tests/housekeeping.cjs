const game=require('./harness.cjs'),assert=require('node:assert/strict');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();
 r(`syncAuthority();for(let i=0;i<40;i++)simulate(timestep);
 const a=npcs[1],pos=V(.05,.133,4.2);
 globalThis.stain={mesh:cyl('test coffee puddle',pos.x,pos.y,pos.z,.15,.004,.12,coffeeStainMaterial,null,null,false),puddle:true,support:null,life:120,size:.02};coffeeEffects.push(stain);
 // Break the cup at the actual spill location, not on the occupied table.
 const cup=props[0];releaseBody(cup);cup.root.position.set(.2,.13,4.2);makeItemBody(cup);breakItem(cup);
 for(let i=0;i<60;i++){coffeeEffectsTick(timestep);updateChips(timestep)}
 globalThis.waiter=npcs[1];waiter.mind=null`);
 assert(r('roomBroom.root.isEnabled()&&roomBroom.rb&&!roomBroom.owner'));
 let sweep=false,clean=false,returned=false;
 for(let i=0;i<60*85;i+=12){
  const state=r(`for(let j=0;j<12;j++){if(j%10===0)think(waiter,1);simulate(timestep);coffeeEffectsTick(timestep);updateChips(timestep)}
  pose(waiter,.03);({job:cleanJob?.phase,broom:roomBroom.root.isEnabled()&&roomBroom.owner===waiter.id,returned:roomBroom.root.isEnabled()&&!roomBroom.owner&&roomBroom.rb&&!cleanJob,stains:coffeeEffects.filter(f=>f.puddle).length,shards:fragments.length,hard:waiter.hard})`);
  if(state.job==='sweep'&&state.broom)sweep=true;
  if(!state.stains&&!state.shards)clean=true;
  if(clean&&state.returned){returned=true;break}
 }
 assert(sweep&&clean&&returned,'waiter approaches mess, sweeps with visible broom, removes nearby puddles and shards');
 // Cleaning does NOT erase other spills elsewhere or run while a customer is ordering.
 r(`const pos2=V(.05,.133,4.2),pos3=V(-4,.073,-4);
 coffeeEffects.push(...[pos2,pos3].map(p=>({mesh:cyl('test coffee puddle',p.x,p.y,p.z,.13,.004,.1,coffeeStainMaterial,null,null,false),puddle:true,support:null,life:120,size:.02})));
 clearMessAt(pos2.x,pos2.z)`);
 assert(r('!coffeeEffects.some(d=>d.puddle&&Math.hypot(d.mesh.position.x-.05,d.mesh.position.z-4.2)<.1)'));assert(r('coffeeEffects.some(d=>d.puddle&&d.mesh.position.x===-4)'));
 r(`releaseBody(local);local.x=chairs[6].x;local.z=chairs[6].z-.85;local.hard=false;local.noSit=0;
 for(let i=0;i<40;i++)simulate(timestep);act(local,'sit',chairs[6]);for(let i=0;i<175;i++)simulate(timestep);
 cleanJob={x:-4,z:-4,phase:'sweep',start:elapsed,until:elapsed+3};waiter.mind.next=0;think(waiter,1)`);
 assert(r('!cleanJob&&roomBroom.owner!==waiter.id'),'seated customer takes priority over cleaning');
 console.log('PASS waiter retrieves real broom, sweeps mess, and sets down same physical item; customer priority');
})().catch(e=>{console.error(e);process.exit(1)})
