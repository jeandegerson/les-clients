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
 const before=g.audioEvents.length;r("elapsed+=5;fall(npcs[0])");assert(g.audioEvents.slice(before).some(e=>e[0].startsWith('voice_grunt')));
 r("elapsed+=5;atVoice(npcs[0],.5,-3.7);atVoice(local,0,-3.7);catchObject(local,npcs[0])");
 assert(g.audioEvents.some(e=>e[0].startsWith('voice_irritation')),'physical grip provokes irritation');
 // A guest accepts only fresh host frames, not first historical snapshot,
 // duplicates or fake reactions from another sender.
 r(`host='thehost';id='guest';start=1;players=['thehost','guest'];received=-1;
 const callbacks={};listen({on(type,filter,fn){callbacks[filter.event]=fn}});
 globalThis.voiceFrame=(seq,by='thehost')=>callbacks.frame({payload:{by,start:1,seq,objects:[],actors:[],voices:[['npc2','gasp',2,0,-3,.48,1]]}})`);
 const b=g.audioEvents.length;r('voiceFrame(1)');assert.equal(g.audioEvents.length,b);
 r('voiceFrame(2)');assert.equal(g.audioEvents.length,b+1);
 r("voiceFrame(2);voiceFrame(3,'intruder')");assert.equal(g.audioEvents.length,b+1);
 console.log('PASS actual coffee/head contact, restrained scream cooldown, bystander reaction, fall and grip reactions, host-only deduplicated vocals')
})().catch(e=>{console.error(e);process.exit(1)})
