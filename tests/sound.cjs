const {create}=require('../sound.js'),assert=require('node:assert/strict'),fs=require('node:fs')
const played=[],contexts=[],requested=[]
class AudioContext{
 constructor(){this.state='suspended';this.destination={};this.currentTime=0;contexts.push(this)}
 createGain(){return {gain:{value:0,setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}}}
 createStereoPanner(){return {pan:{value:0},connect(){},disconnect(){}}}
 createBufferSource(){return {buffer:null,loop:false,playbackRate:{value:1},connect(){},disconnect(){},start(){played.push(this)},stop(){this.stopped=true}}}
 async resume(){this.state='running'}
 async suspend(){this.state='suspended'}
 async decodeAudioData(b){return {length:b.byteLength}}
}
const tick=()=>new Promise(resolve=>setImmediate(resolve))
;(async()=>{
 const sound=create({AudioContext,fetch:async path=>{requested.push(path);return {ok:true,arrayBuffer:async()=>fs.readFileSync(path).buffer}}})
 const local={x:0,z:-2,vx:0,vz:0,root:{rotationQuaternion:{x:0,z:0}}}
 const chair={i:1,root:{position:{x:1,y:.13,z:-2}}}
 assert.equal(sound.status.state,'unavailable')
 sound.start();await tick();await tick()
 assert.equal(sound.status.loaded,7);assert.equal(sound.status.loops,0);assert.equal(played.length,0);assert.equal(requested.length,7);assert.ok(!requested.some(p=>/street|cafe/.test(p)))
 sound.update(100,local,[local],[chair],0)
 const initial=played.length
 local.vz=1.5
 for(let i=1;i<=8;i++){local.z+=.14;sound.update(100+i*105,local,[local],[chair],0)}
 assert.ok(played.length>initial)
 const walking=played.length;local.vz=0;local.seat={};for(let i=1;i<=12;i++)sound.update(1100+i*105,local,[local],[chair],0)
 assert.equal(played.length,walking)
 local.seat=null
 chair.root.position.x+=.2;sound.update(2500,local,[local],[chair],0)
 assert.ok(played.length>walking)
 assert.equal(sound.effect('break',local.x,local.z,.55),true)
 assert.equal(sound.effect('break',100,100,.55),false)
 for(let i=0;i<10;i++)sound.effect('step1',0,local.z)
 assert.ok(sound.status.voices<=7)
 sound.setHidden(true);assert.equal(sound.status.loops,0);assert.equal(sound.status.voices,0)
 assert.equal(sound.effect('break',0,0),false)
 sound.setHidden(false);await tick();await tick();assert.equal(sound.status.loops,0)
 sound.stop();assert.equal(sound.status.active,false);assert.equal(sound.status.loops,0);assert.equal(sound.status.voices,0)
 sound.start();await tick();await tick();assert.equal(sound.status.loops,0);assert.equal(contexts.length,1)
 sound.stop()
 assert.ok(played.every(p=>!p.loop));console.log('PASS no ambient fetch or playback; recorded sound loading, movement events, attenuation, concurrency limit, background and re-entry cleanup')
})().catch(e=>{console.error(e);process.exit(1)})
