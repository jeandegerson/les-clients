const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true,audioMock:true}),r=g.go;g.element('enter').onclick();
 r(`syncAuthority();
 function atVoice(a,x,z){releaseBody(a);a.x=x;a.z=z;a.hard=false;a.seat=null;a.wishX=a.wishZ=0;buildPerson(a)}
 atVoice(local,0,-3.7);atVoice(npcs[0],1.5,-3.7);atVoice(npcs[1],0,4.5);
 for(let i=0;i<35;i++)simulate(timestep);
 globalThis.head=local.links[0].n.position.add(V(0,.16,0).applyRotationQuaternion(local.links[0].n.rotationQuaternion));
 globalThis.cup=props.find(f=>f.kind==='coffee');
 releaseBody(cup);cup.root.rotationQuaternion=Q.RotationAxis(V(0,0,1),Math.PI/2);cup.holdVelocity=V();coffeeReset(cup);
 const testRim=coffeeRim(coffeeNormal(cup)).point.applyRotationQuaternion(cup.root.rotationQuaternion);
 cup.root.position.copyFrom(head.add(V(0,.30,0)).subtract(testRim));
 coffeeStep(cup,.2);coffeeEffectsTick(.2)`);
 assert(r("voiceQueue.some(e=>e[0]===local.id&&e[1]==='scream')"),'actual falling espresso contacting a character head triggers scream');
 assert(g.audioEvents.some(e=>e[0].startsWith('voice_scream')));
 const count=g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length;
 r(`cup.liquid.fill=.86;coffeeStep(cup,.2);coffeeEffectsTick(.2)`);
 assert.equal(g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length,count,'multiple drops do not scream repeatedly');
 r("elapsed+=1.1;tickVoices()");
 assert(g.audioEvents.some(e=>e[0].startsWith('voice_laugh')||e[0].startsWith('voice_gasp')),'nearby bystander reacts after a beat');
 assert(r("coffeePersonContact(V(4,2,-4.8),V(4,.2,-4.8))===null"),'missed spill never selects remote character');
 // A normal sip can leave the rim inside the owner's head/torso hit sphere.
 // Even severe visual tilt during the intentional sip must not cry out.
 r(`elapsed+=8;globalThis.clearDrops=()=>{for(const d of coffeeEffects)d.mesh.dispose();coffeeEffects.length=0};
 clearDrops();atVoice(local,0,-3.7);for(let i=0;i<20;i++)simulate(timestep);
 globalThis.placeSpill=()=>{const h=local.links[0].n.position.add(V(0,.16,0).applyRotationQuaternion(local.links[0].n.rotationQuaternion));
  releaseBody(cup);cup.root.rotationQuaternion=Q.RotationAxis(V(0,0,1),Math.PI/2);
  const rim=coffeeRim(coffeeNormal(cup)).point.applyRotationQuaternion(cup.root.rotationQuaternion);
  cup.root.position.copyFrom(h.add(V(0,.30,0)).subtract(rim));cup.holdVelocity=V()};
 globalThis.dropVoice=(amount,owner=null,sip=false,reactive=true)=>{
  clearDrops();coffeeReset(cup);placeSpill();cup.owner=owner;local.use=sip?'drink':null;local.sipAngle=sip?-.5:0;
  coffeeDrip(cup,amount,reactive);coffeeEffectsTick(.2);cup.owner=null;local.use=null;local.sipAngle=0
 };
 dropVoice(.38,local.id,true)`);
 assert.equal(g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length,count,'intentional sip never screams from owner-contact');
 // Single small droplets, very old visual budgets, reconstructed network
 // particles and cold runoff cannot trigger a dramatic reaction.
 r(`elapsed+=8;dropVoice(.04,npcs[0].id);elapsed+=1;dropVoice(.04,npcs[0].id);
 elapsed+=1;clearDrops();coffeeReset(cup);placeSpill();coffeeDrip(cup,.026);elapsed+=2;coffeeDrip(cup,.013);coffeeEffectsTick(.2);
 elapsed+=8;dropVoice(.40,npcs[0].id,false,false);
 elapsed+=8;clearDrops();coffeeReset(cup);placeSpill();coffeeDrip(cup,.4);coffeeEffects[0].reactive=false;coffeeEffects[0].reactionVolume=0;coffeeEffectsTick(.2)`);
 assert.equal(g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length,count,'small, stale, remote-only and cold drops are silent');
 // Significant accidental spill still screams once for the entire event,
 // including a continued pour extending beyond the per-actor cooldown.
 r(`elapsed+=8;dropVoice(.30,npcs[0].id);for(let j=0;j<13;j++){elapsed+=.45;dropVoice(.30,npcs[0].id)}`);
 assert.equal(g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length,count+1,'continuous significant spill produces exactly one cry');
 // A real new incident after the first is over remains audible.
 r(`elapsed+=8;dropVoice(.32,local.id,false)`);
 assert.equal(g.audioEvents.filter(e=>e[0].startsWith('voice_scream')).length,count+2,'genuine large accidental self-spill still reacts');
 // Queued vocals must not replay after the host was offline/suspended.
 r(`for(const e of voiceQueue)voiceIssuedAt.set(e,Date.now()-5000)`);
 assert.equal(r('drainVoices().length'),0,'stale queued voice events do not replay');
 const before=g.audioEvents.length;r("elapsed+=5;fall(npcs[0])");assert(g.audioEvents.slice(before).some(e=>e[0].startsWith('voice_grunt')));
 r("elapsed+=5;atVoice(npcs[0],.5,-3.7);atVoice(local,0,-3.7);catchObject(local,npcs[0])");
 assert(g.audioEvents.some(e=>e[0].startsWith('voice_irritation')),'physical grip provokes irritation');
 // A guest accepts only fresh host frames, not first historical snapshot,
 // duplicates or fake reactions from another sender.
 r(`host='thehost';id='guest';start=1;players=['thehost','guest'];received=-1;
 const callbacks={};listen({on(type,filter,fn){callbacks[filter.event]=fn}});
 globalThis.voiceFrame=(seq,by='thehost',voicesAt=Date.now())=>callbacks.frame({payload:{by,start:1,seq,objects:[],actors:[],voicesAt,voices:[['npc2','gasp',2,0,-3,.48,1]]}})`);
 const b=g.audioEvents.length;r('voiceFrame(1)');assert.equal(g.audioEvents.length,b);
 r('voiceFrame(2)');assert.equal(g.audioEvents.length,b+1);
 r("voiceFrame(2);voiceFrame(3,'intruder');voiceFrame(4,'thehost',Date.now()-6000)");assert.equal(g.audioEvents.length,b+1);
 r('voiceFrame(5)');assert.equal(g.audioEvents.length,b+2);
 console.log('PASS real significant splashes, single cry per spill, no self-sip or tiny/stale-drop cries, fresh host-only vocals, bystander/fall/grip reactions')
})().catch(e=>{console.error(e);process.exit(1)})
