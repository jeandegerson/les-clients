// Recorded audio only. No oscillators, synthesized ambience or streaming audio.
(function(root){
 'use strict';
 const files=['street','cafe','step1','step2','step3','chair','ceramic','break','thud'];
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function create(env=root){
  let ctx,master,loading,active=false,hidden=false,loops={},voices=new Set(),buffers={},generation=0;
  let actorMemory=new WeakMap(),itemMemory=new WeakMap(),last=0,listener=null,yaw=0,stepIndex=0;
  const clearMotion=()=>{actorMemory=new WeakMap();itemMemory=new WeakMap();last=0;listener=null};
  function load(){
   if(loading)return loading;
   loading=Promise.all(files.map(async key=>{
    try{
     const response=await env.fetch('audio/'+key+'.mp3');
     if(!response.ok)throw Error('audio '+response.status);
     buffers[key]=await ctx.decodeAudioData(await response.arrayBuffer());
    }catch(error){/* A failed recording must never stop gameplay. */}
   }));
   return loading;
  }
  function endNode(entry){
   if(!entry)return;
   try{entry.src.stop()}catch(e){}
   entry.src.disconnect();entry.gain.disconnect();entry.pan?.disconnect();
  }
  function stopNodes(){
   for(const entry of Object.values(loops))endNode(entry);
   loops={};
   for(const entry of voices)endNode(entry);
   voices.clear();
  }
  function beginLoops(){
   if(!active||hidden||!ctx||ctx.state!=='running')return;
   for(const key of ['street','cafe']){
    if(loops[key]||!buffers[key])continue;
    const src=ctx.createBufferSource(),gain=ctx.createGain();
    src.buffer=buffers[key];src.loop=true;gain.gain.value=0;
    src.connect(gain);gain.connect(master);src.start();
    loops[key]={src,gain};
   }
  }
  function unlock(){
   if(!active||hidden)return;
   const Audio=env.AudioContext||env.webkitAudioContext;
   if(!Audio)return;
   if(!ctx){
    try{ctx=new Audio();master=ctx.createGain();master.gain.value=.82;master.connect(ctx.destination)}
    catch(e){ctx=null;return}
   }
   const g=generation;
   // This resume call is issued directly from Enter the café / pointer input.
   Promise.resolve(ctx.resume()).then(()=>load()).then(()=>{
    if(g===generation&&active&&!hidden)beginLoops();
   }).catch(()=>{});
  }
  function start(){if(active)return;active=true;generation++;clearMotion();unlock()}
  function stop(){active=false;generation++;stopNodes();clearMotion();if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})}
  function setHidden(value){
   if(hidden===value)return;
   hidden=value;generation++;clearMotion();
   if(hidden){stopNodes();if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})}
   else if(active)unlock();
  }
  function effect(key,x,z,level=.25){
   if(!active||hidden||!ctx||ctx.state!=='running'||!buffers[key]||!listener)return false;
   const dx=x-listener.x,dz=z-listener.z,d=Math.hypot(dx,dz);
   if(d>11)return false;
   const volume=level/(1+d*.34+d*d*.04);
   if(volume<.015)return false;
   if(voices.size>=7){
    if(key!=='break'&&key!=='thud')return false;
    const oldest=voices.values().next().value;
    voices.delete(oldest);endNode(oldest);
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   const pan=ctx.createStereoPanner?ctx.createStereoPanner():null;
   src.buffer=buffers[key];gain.gain.value=volume;
   if(pan){pan.pan.value=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/5,-.75,.75);src.connect(gain);gain.connect(pan);pan.connect(master)}
   else {src.connect(gain);gain.connect(master)}
   // Variation comes from distinct recordings, not an artificial motor or oscillator.
   if(key.startsWith('step'))src.playbackRate.value=.94+(stepIndex%3)*.055;
   const entry={src,gain,pan};voices.add(entry);
   src.onended=()=>{if(voices.delete(entry)){src.disconnect();gain.disconnect();pan?.disconnect()}};
   src.start();return true;
  }
  function update(now,local,actors,things,angle){
   if(!active||hidden||!ctx||ctx.state!=='running')return;
   listener={x:local.x,z:local.z};yaw=angle;
   if(last&&now-last<80)return;
   const dt=last?clamp((now-last)/1000,.04,.25):.1;last=now;
   beginLoops();
   const inside=clamp((local.z+.7)/1.7,0,1);
   const levels={street:.17-.12*inside,cafe:.035+.105*inside};
   for(const [key,entry] of Object.entries(loops)){
    const param=entry.gain.gain;
    param.setTargetAtTime(levels[key],ctx.currentTime,.22);
   }
   for(const a of actors){
    let s=actorMemory.get(a);
    if(!s){actorMemory.set(a,{x:a.x,z:a.z,hard:!!a.hard,distance:0,stepAt:now,falling:false});continue}
    const travel=Math.hypot(a.x-s.x,a.z-s.z);
    const speed=Math.hypot(a.vx||0,a.vz||0);
    if(!a.hard&&!a.seat&&!a.pulledBy&&speed>.18&&travel<1.4){
     s.distance+=travel;
     const stride=.49+Math.min(.14,speed*.055);
     if(s.distance>=stride&&now-s.stepAt>190){
      s.distance%=stride;s.stepAt=now;
      const key='step'+(stepIndex++%3+1);effect(key,a.x,a.z,.23+Math.min(.08,speed*.035));
     }
    }else s.distance=0;
    if(a.hard&&!s.hard)s.falling=true;
    if(!a.hard)s.falling=false;
    if(s.falling){
     const q=a.root.rotationQuaternion;
     if(q&&1-2*(q.x*q.x+q.z*q.z)<.62){effect('thud',a.x,a.z,.46);s.falling=false}
    }
    s.x=a.x;s.z=a.z;s.hard=!!a.hard;
   }
   for(const f of things){
    const p=f.root.position;
    if(f.used){itemMemory.delete(f);continue}
    let s=itemMemory.get(f);
    if(!s){itemMemory.set(f,{x:p.x,y:p.y,z:p.z,vy:0,vh:0,at:now,owner:f.owner});continue}
    const move=Math.hypot(p.x-s.x,p.z-s.z),dy=p.y-s.y,vh=move/dt,vy=dy/dt;
    if(move<1.3&&Math.abs(dy)<1.2&&now-s.at>850){
     if(f.i<15&&p.y<.38&&vh>.45&&move>.045){
      effect('chair',p.x,p.z,.26+Math.min(.12,vh*.05));s.at=now;
     }else if(f.i>=15&&!f.owner&&!s.owner&&s.vy<-.38&&vy>=s.vy+.34&&Math.abs(vy)<.55&&['coffee','spoon','tray'].includes(f.kind)){
      effect('ceramic',p.x,p.z,.31);s.at=now;
     }else if(f.i<15&&s.vh>1.1&&vh<s.vh*.35){
      effect('thud',p.x,p.z,.24);s.at=now;
     }
    }
    Object.assign(s,{x:p.x,y:p.y,z:p.z,vy,vh,owner:f.owner});
   }
  }
  return {start,stop,unlock,setHidden,clearMotion,effect,update,get status(){return {active,loaded:Object.keys(buffers).length,loops:Object.keys(loops).length,voices:voices.size,state:ctx?.state||'unavailable'}}};
 }
 root.CafeAudio={create};
 if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);
