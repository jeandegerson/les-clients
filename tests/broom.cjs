const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();r('syncAuthority()');
 assert.equal(g.element('onlineCount').textContent,'1 player online');
 r("players=['one','two','three'];updateOnlineCount()");assert.equal(g.element('onlineCount').textContent,'3 players online');
 r("players=[id];updateOnlineCount();globalThis.originalBroom=roomBroom;globalThis.originalRoot=roomBroom.root");
 assert(r('roomBroom.root.isEnabled()&&roomBroom.rb&&!roomBroom.owner'));
 r(`for(let i=0;i<30;i++)simulate(timestep);releaseBody(local);local.x=0;local.z=-3.5;local.yaw=0;local.hard=false;
 releaseBody(roomBroom);roomBroom.root.position.set(.36,.14,-3.25);roomBroom.root.rotationQuaternion=Q.RotationYawPitchRoll(0,Math.PI/2,0);makeItemBody(roomBroom);
 for(let i=0;i<30;i++)simulate(timestep);act(local,'grab',roomBroom);for(let i=0;i<25;i++)simulate(timestep);contextualActions()`);
 assert(r('held===roomBroom&&roomBroom.owner===local.id&&roomBroom.root.isEnabled()&&!roomBroom.rb'));
 assert.equal(g.element('useAction').textContent,'Sweep');
 r("globalThis.sx=local.x+Math.sin(local.yaw)*.63;globalThis.sz=local.z+Math.cos(local.yaw)*.63;coffeeEffects.push({mesh:cyl('test broom puddle',sx,.073,sz,.15,.004,.12,coffeeStainMaterial,null,null,false),puddle:true,support:null,life:120,size:.02})");
 g.element('useAction').onclick();assert(r("local.use==='sweep'"));
 r('for(let i=0;i<190;i++){simulate(timestep);coffeeEffectsTick(timestep)}');
 assert(r("!coffeeEffects.some(d=>d.mesh.name==='test broom puddle')"),'the real broom head wipes the floor');
 assert(r('roomBroom===originalBroom&&roomBroom.root===originalRoot&&roomBroom.root.isEnabled()'));
 r("act(local,'drop');for(let i=0;i<60;i++)simulate(timestep)");
 assert(r('!held&&roomBroom.rb&&!roomBroom.owner&&roomBroom.root===originalRoot&&roomBroom.root.isEnabled()'));
 console.log('PASS persistent broom model, pick up, use physical head to sweep, drop, player count')
})().catch(e=>{console.error(e);process.exit(1)})
