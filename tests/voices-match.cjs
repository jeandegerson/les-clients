const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const a=await game({live:true,audioMock:true}),b=await game({live:true,audioMock:true}),room='VOICE'+Date.now().toString(36).toUpperCase(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 try{
  for(const g of [a,b])g.go('begin('+JSON.stringify(room)+')');
  const until=Date.now()+16000;while(Date.now()<until&&(!a.d.state.start||!b.d.state.start||a.d.remote.size!==1||b.d.remote.size!==1)){a.tick();b.tick();await sleep(130)}
  assert(a.d.state.start&&b.d.state.start);const [h,g]=a.go('authority()')?[a,b]:[b,a];
  async function advance(n){for(let i=0;i<n;i++){h.tick();g.tick();await sleep(120)}}
  h.go(`think=()=>{};globalThis.victim=[...remote.values()][0];
   function voiceAt(a,x,z){releaseBody(a);a.x=x;a.z=z;a.hard=false;a.seat=null;a.yaw=0;a.wishX=a.wishZ=0;buildPerson(a)}
   voiceAt(victim,0,-3.7);voiceAt(local,1.4,-3.7);voiceAt(npcs[0],-3,2);voiceAt(npcs[1],0,4.5);for(let i=0;i<35;i++)simulate(timestep);voiceQueue.length=voicePending.length=0;victim.voiceMemory=null`);
  await advance(12);
  const hc=h.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length,gc=g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length;
  h.go(`globalThis.spillOnVisitor=()=>{const head=victim.links[0].n.position.add(V(0,.16,0).applyRotationQuaternion(victim.links[0].n.rotationQuaternion)),cup=props.find(f=>f.id==='coffee1');releaseBody(cup);cup.used=false;cup.replaceAt=0;cup.root.setEnabled(true);cup.root.rotationQuaternion=Q.RotationAxis(V(0,0,1),Math.PI/2);cup.holdVelocity=V();coffeeReset(cup);cup.liquid.fill=.86;const rim=coffeeRim(coffeeNormal(cup)).point.applyRotationQuaternion(cup.root.rotationQuaternion);cup.root.position.copyFrom(head.add(V(0,.30,0)).subtract(rim));coffeeStep(cup,.2);coffeeEffectsTick(.2)};spillOnVisitor();spillOnVisitor()`);
  await advance(12);
  const he=h.audioEvents.filter(e=>e[0].startsWith('voice_scream')).slice(hc),ge=g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).slice(gc);
  assert.equal(he.length,1);assert.equal(ge.length,1);assert.equal(JSON.stringify(he[0]),JSON.stringify(ge[0]));
  assert(h.go('voiceQueue.length===0'),'sent once in existing host snapshot');
  console.log('PASS actual host-side coffee head splash heard once by host and guest, same vocal take, position, gain and rate',he[0])
 }finally{for(const x of [a,b])x.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
