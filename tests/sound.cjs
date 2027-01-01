const {create}=require('../sound.js'),assert=require('node:assert/strict'),fs=require('node:fs')
const played=[],contexts=[],requested=[]
class AudioContext{
 constructor(){this.state='suspended';this.destination={};this.currentTime=0;contexts.push(this)}
 createGain(){return {gain:{value:0,setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}}}
 createStereoPanner(){return {pan:{value:0},connect(){},disconnect(){}}}
 createBufferSource(){return {buffer:null,loop:false,playbackRate:{value:1},connect(){},disconnect(){},start(){played.push(this)},stop(){this.stopped=true}}}
 async resume(){this.state='running'}
 async suspend(){this.state='suspended'}
 async decodeAudioData(b){return {length:b.byteLength,key:b.key}}
}
const tick=()=>new Promise(resolve=>setImmediate(resolve))
;(async()=>{
 const sound=create({AudioContext,fetch:async path=>{requested.push(path);return {ok:true,arrayBuffer:async()=>({key:path.match(/audio\/(.*)\.mp3/)[1],byteLength:fs.statSync(path).size})}}})
 const local={x:0,z:-2,vx:0,vz:0,root:{rotationQuaternion:{x:0,z:0}}}
 const chair={i:1,root:{position:{x:1,y:.13,z:-2}}}
 assert.equal(sound.status.state,'unavailable')
 sound.start();await tick();await tick()
 assert.equal(sound.status.loaded,30);assert.equal(sound.status.loops,0);assert.equal(played.length,0);assert.equal(requested.length,30);assert.ok(!requested.some(p=>/street|cafe/.test(p)))
 sound.update(100,local,[local],[chair],0)
 const initial=played.length
 local.vz=1.5
 for(let i=1;i<=8;i++){local.z+=.14;sound.update(100+i*105,local,[local],[chair],0)}
 assert.ok(played.length>initial)
 const walking=played.length;local.vz=0;local.seat={};for(let i=1;i<=12;i++)sound.update(1100+i*105,local,[local],[chair],0)
 assert.equal(played.length,walking)
 local.seat=null
 chair.root.position.x+=.12;sound.update(2500,local,[local],[chair],0);chair.root.position.x+=.1;sound.update(2600,local,[local],[chair],0)
 assert.ok(played.length>walking)
 // Gentle sustained movement chooses a short scrape, then longer drag
 // recordings, with no repeating one-shot on every sampled displacement.
 const clearVoices=()=>played.forEach(p=>p.onended?.());
 clearVoices();
 sound.clearMotion();
 const table={i:0,table:true,root:{position:{x:1,y:.07,z:local.z},rotationQuaternion:{x:0,z:0}}};
 const vessel={i:18,kind:'coffee',root:{position:{x:.5,y:.8,z:local.z}}};
 const spoon={i:19,kind:'spoon',root:{position:{x:.5,y:.8,z:local.z}}};
 let time=3000;const advance=(n=100)=>{time+=n;sound.update(time,local,[local],[table,vessel,spoon],0);clearVoices()};
 advance();
 const before=played.length;
 for(let i=0;i<42;i++){table.root.position.x+=.047;advance()}
 const slide=played.slice(before).map(p=>p.buffer.key);
 assert(slide.some(k=>['chair','scrape2'].includes(k)));
 assert(slide.includes('drag1')&&slide.includes('drag2'));
 assert(slide.length<8,'continuous slide must not retrigger each sample');
 // Reset motion between separately observable knocks and verify distinct wood Foley.
 advance(400);table.root.position.x+=.18;advance();advance(80);
 advance(500);table.root.position.x+=.18;advance();advance(80);
 const knocks=played.map(p=>p.buffer.key);
 assert(knocks.includes('wood1')&&knocks.includes('wood2'));
 // Toppling is an orientation transition, not simply horizontal motion.
 advance(500);table.root.rotationQuaternion.z=.72;table.root.position.y=.31;advance();
 advance(1600);table.root.rotationQuaternion.z=0;advance();
 advance(500);table.root.rotationQuaternion.z=.72;advance();
 const topples=played.map(p=>p.buffer.key);
 assert(topples.includes('topple1')&&topples.includes('topple2'));
 // A cup landing and a metal utensil landing use different recordings.
 vessel.root.position.y=.5;spoon.root.position.y=.5;advance();
 vessel.root.position.y=.5;spoon.root.position.y=.5;advance();
 assert(played.some(p=>['ceramic','ceramic2'].includes(p.buffer.key)));
 assert(played.some(p=>p.buffer.key==='metal'));
 assert.equal(sound.effect('break',local.x,local.z,.55),true)
 assert.equal(sound.effect('break',100,100,.55),false)
 for(let i=0;i<10;i++)sound.effect('step1',0,local.z)
 assert.ok(sound.status.voices<=7)
 assert.equal(sound.effect('voice_scream1',local.x,local.z,.78,1.03),true);
 assert.equal(played[played.length-1].playbackRate.value,1.03);
 assert.equal(sound.effect('voice_laugh2',local.x,local.z,.4,.97),true);
 assert.equal(sound.effect('voice_gasp1',local.x,local.z,.4),false,'two simultaneous voices is the upper bound');
 assert.ok(sound.status.voices<=7)

 sound.setHidden(true);assert.equal(sound.status.loops,0);assert.equal(sound.status.voices,0)
 assert.equal(sound.effect('break',0,0),false)
 sound.setHidden(false);await tick();await tick();assert.equal(sound.status.loops,0)
 sound.stop();assert.equal(sound.status.active,false);assert.equal(sound.status.loops,0);assert.equal(sound.status.voices,0)
 sound.start();await tick();await tick();assert.equal(sound.status.loops,0);assert.equal(contexts.length,1)
 sound.stop()
 assert.ok(played.every(p=>!p.loop));console.log('PASS no ambient fetch or playback; recorded sound loading, movement events, attenuation, concurrency limit, background and re-entry cleanup')
})().catch(e=>{console.error(e);process.exit(1)})
