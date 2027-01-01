const game=require('./harness.cjs'),assert=require('node:assert/strict');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();
 r(`syncAuthority();for(let i=0;i<40;i++)simulate(timestep);
 const a=npcs[1],pos=V(.05,.133,4.2);
 globalThis.stain={mesh:cyl('test coffee puddle',pos.x,pos.y,pos.z,.15,.004,.12,coffeeStainMaterial,null,null,false),puddle:true,support:null,life:120,size:.02};coffeeEffects.push(stain);
 const cup=props[0];scatter(cup,V(.2,.13,4.2));
 for(let i=0;i<60;i++){coffeeEffectsTick(timestep);updateChips(timestep)}
 globalThis.waiter=npcs[1];waiter.mind=null`);
 let sweep=false,clean=false;
 for(let i=0;i<60*30;i+=12){
  const state=r(`for(let j=0;j<12;j++){if(j%10===0)think(waiter,1);simulate(timestep);coffeeEffectsTick(timestep);updateChips(timestep)}
  pose(waiter,.03);poseBroom();({job:cleanJob?.phase,broom:broomRoot.isEnabled(),stains:coffeeEffects.filter(f=>f.puddle).length,shards:fragments.length,hard:waiter.hard})`);
  if(state.job==='sweep'&&state.broom)sweep=true;
  if(!state.stains&&!state.shards){clean=true;break}
 }
 assert(sweep&&clean,'waiter approaches mess, sweeps with visible broom, removes nearby puddles and shards');
 // Cleaning does NOT erase other spills elsewhere or run while a customer is ordering.
 r(`const pos2=V(.05,.133,4.2),pos3=V(-4,.073,-4);
 coffeeEffects.push(...[pos2,pos3].map(p=>({mesh:cyl('test coffee puddle',p.x,p.y,p.z,.13,.004,.1,coffeeStainMaterial,null,null,false),puddle:true,support:null,life:120,size:.02})));
 clearMessAt(pos2.x,pos2.z)`);
 assert(r('!coffeeEffects.some(d=>d.puddle&&Math.hypot(d.mesh.position.x-.05,d.mesh.position.z-4.2)<.1)'));assert(r('coffeeEffects.some(d=>d.puddle&&d.mesh.position.x===-4)'));
 r(`releaseBody(local);local.x=chairs[6].x;local.z=chairs[6].z-.85;local.hard=false;local.noSit=0;
 for(let i=0;i<40;i++)simulate(timestep);act(local,'sit',chairs[6]);for(let i=0;i<175;i++)simulate(timestep);
 cleanJob={x:-4,z:-4,phase:'sweep',start:elapsed,until:elapsed+3};waiter.sweeping=true;waiter.mind.next=0;think(waiter,1)`);
 assert(r('!cleanJob&&!waiter.sweeping'),'seated customer takes priority over cleaning');
 console.log('PASS waiter approaches and physically sweeps floor mess; local cleanup radius and customer priority');
})().catch(e=>{console.error(e);process.exit(1)})
