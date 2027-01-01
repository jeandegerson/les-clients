// Recorded audio only. No oscillators, synthesized ambience or streaming audio.
(function(root){
 'use strict';
 const files=['step1','step2','step3','chair','ceramic','break','thud','wood1','wood2','scrape2','drag1','drag2','topple1','topple2','ceramic2','metal','voice_scream1','voice_scream2','voice_gasp1','voice_gasp2','voice_grunt1','voice_grunt2','voice_irritation1','voice_irritation2','voice_laugh1','voice_laugh2','splash1','splash2'];
 const materialSounds={wood:['wood1','wood2'],scrape:['chair','scrape2'],drag:['drag1','drag2'],topple:['topple1','topple2'],ceramic:['ceramic','ceramic2'],metal:['metal']};
 const soundDurations={chair:1045,scrape2:1080,drag1:1720,drag2:1940,topple1:1250,topple2:1030};
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function create(env=root){
  let ctx,master,loading,active=false,hidden=false,voices=new Set(),buffers={};
  let actorMemory=new WeakMap(),itemMemory=new WeakMap(),last=0,listener=null,yaw=0,stepIndex=0;
  const materialNext=Object.create(null);
  const clearMotion=()=>{actorMemory=new WeakMap();itemMemory=new WeakMap();last=0;listener=null};
  function load(){
   if(loading)return loading;
   let cursor=0;
   const worker=async()=>{while(cursor<files.length){const key=files[cursor++];
    try{
     const response=await env.fetch('audio/'+key+'.mp3');
     if(!response.ok)throw Error('audio '+response.status);
     buffers[key]=await ctx.decodeAudioData(await response.arrayBuffer());
    }catch(error){/* A failed recording must never stop gameplay. */}
   }};
   loading=Promise.all(Array.from({length:4},worker));
   return loading;
  }
  function endNode(entry){
   if(!entry)return;
   try{entry.src.stop()}catch(e){}
   entry.src.disconnect();entry.gain.disconnect();entry.pan?.disconnect();
  }
  function stopNodes(){
   for(const entry of voices)endNode(entry);
   voices.clear();
  }
  function unlock(){
   if(!active||hidden)return;
   const Audio=env.AudioContext||env.webkitAudioContext;
   if(!Audio)return;
   if(!ctx){
    try{ctx=new Audio();master=ctx.createGain();master.gain.value=.82;master.connect(ctx.destination)}
    catch(e){ctx=null;return}
   }
   // This resume call is issued directly from Enter the café / pointer input.
   Promise.resolve(ctx.resume()).then(()=>{if(!active||hidden)return ctx.suspend();return load()}).catch(()=>{});
  }
  function start(){if(active)return;active=true;clearMotion();unlock()}
  function stop(){active=false;stopNodes();clearMotion();if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})}
  function setHidden(value){
   if(hidden===value)return;
   hidden=value;clearMotion();
   if(hidden){stopNodes();if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})}
   else if(active)unlock();
  }
  function effect(key,x,z,level=.25,rate=1){
   if(!active||hidden||!ctx||ctx.state!=='running'||!buffers[key]||!listener)return false;
   const dx=x-listener.x,dz=z-listener.z,d=Math.hypot(dx,dz);
   if(d>11)return false;
   const volume=level/(1+d*.34+d*d*.04);
   if(volume<.015)return false;
   const human=key.startsWith('voice_'),priority=key.startsWith('voice_scream')?4:human?3:key==='break'||key.startsWith('topple')?2:key==='thud'?1:0;
   // Keep human reactions audible even in a pile-up, without increasing the
   // existing seven-source budget. Never stack a chorus of screams.
   const humanEntries=human?[...voices].filter(entry=>entry.human):[];
   if(humanEntries.length>=2){
    const lower=humanEntries.find(entry=>entry.priority<priority);
    if(!lower)return false;voices.delete(lower);endNode(lower);
   }
   if(voices.size>=7){
    if(!priority)return false;
    let weakest=null;for(const entry of voices)if(!weakest||entry.priority<weakest.priority)weakest=entry;
    if(weakest.priority>priority||weakest.human&&priority===weakest.priority)return false;
    voices.delete(weakest);endNode(weakest);
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   const pan=ctx.createStereoPanner?ctx.createStereoPanner():null;
   src.buffer=buffers[key];gain.gain.value=volume;
   if(pan){pan.pan.value=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/5,-.75,.75);src.connect(gain);gain.connect(pan);pan.connect(master)}
   else {src.connect(gain);gain.connect(master)}
   // Variation comes from distinct recordings, not an artificial motor or oscillator.
   if(key.startsWith('step'))src.playbackRate.value=.94+(stepIndex%3)*.055;
   else if(human)src.playbackRate.value=clamp(rate,.88,1.12);
   const entry={src,gain,pan,human,priority};voices.add(entry);
   src.onended=()=>{if(voices.delete(entry)){src.disconnect();gain.disconnect();pan?.disconnect()}};
   src.start();return true;
  }
  function update(now,local,actors,things,angle){
   if(!active||hidden||!ctx||ctx.state!=='running')return;
   listener={x:local.x,z:local.z};yaw=angle;
   if(last&&now-last<80)return;
   const dt=last?clamp((now-last)/1000,.04,.25):.1;last=now;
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
    const p=f.root.position,q=f.root.rotationQuaternion;
    if(f.used){itemMemory.delete(f);continue}
    const up=q?1-2*(q.x*q.x+q.z*q.z):(f.down ? .4 : 1);
    let s=itemMemory.get(f);
    if(!s){
     itemMemory.set(f,{x:p.x,y:p.y,z:p.z,vy:0,vh:0,up,at:now,owner:f.owner,slide:0,slideAt:0,toppleAt:-Infinity});
     continue
    }
    const move=Math.hypot(p.x-s.x,p.z-s.z),dy=p.y-s.y,vh=move/dt,vy=dy/dt;
    const emit=(family,level,cooldown)=>{
     const variants=materialSounds[family],i=materialNext[family]||0;
     // Consecutive incidents on the same item select different recordings,
     // without random network chatter or repeatedly firing during contact.
     const key=variants[i%variants.length];
     if(effect(key,p.x,p.z,level)){materialNext[family]=i+1;s.at=now}
     s.slideAt=now+Math.max(cooldown,soundDurations[key]||0);
    };
    const continuous=move<1.3&&Math.abs(dy)<1.2;
    if(!continuous){s.slide=0;s.slideAt=now+250}
    else if(f.i<15){
     // Edge crossing distinguishes a visible topple from ordinary sliding.
     // A desk or chair can travel substantially without the impact sample.
     const toppling=s.up>.73&&up<=.73&&p.y<.9;
     const landing=s.vy<-.45&&vy>=s.vy+.4&&vy<.65&&p.y<.42;
     const stopped=s.vh>.78&&vh<s.vh*.42;
     const moving=vh>.30&&move>.022&&p.y<.40;
     if(toppling&&now-s.toppleAt>1500){
      emit('topple',f.table ? .48 : .39,1250);s.toppleAt=now;s.slide=0;
     }else if(landing&&now-s.at>340){
      emit(up<.73?'topple':'wood',.20+Math.min(.20,Math.abs(s.vy)*.085),480);s.slide=0;
     }else if(stopped&&s.slide<.20&&now-s.at>300){
      emit('wood',.17+Math.min(.18,s.vh*.08),350);s.slide=0;
     }else if(moving){
      s.slide+=dt;
      const abrupt=s.vh<.18&&vh>1.4;
      if(abrupt&&now-s.at>300){emit('wood',.18+Math.min(.16,vh*.07),300)}
      // Announce a short scrape on brief shifts and longer recorded Foley
      // for sustained pulling. The duration gate prevents sample stacking.
      else if(now>=s.slideAt&&now-s.at>320){
       if(s.slide>=.42)emit('drag',.23+Math.min(.11,vh*.045),1300);
       else if(s.slide>=.13)emit('scrape',.19+Math.min(.10,vh*.04),750);
      }
     }else s.slide=0;
    }else if(!f.owner&&now-s.at>280&&['coffee','spoon','tray','plant'].includes(f.kind)){
     const material=f.kind==='spoon'||f.kind==='tray'?'metal':'ceramic';
     const landing=s.vy<-.32&&vy>=s.vy+.28&&vy<.62;
     const collided=s.vh>.58&&vh<s.vh*.38;
     if(landing||collided)emit(material,.18+Math.min(.18,Math.max(Math.abs(s.vy),s.vh)*.085),300);
    }
    Object.assign(s,{x:p.x,y:p.y,z:p.z,vy,vh,up,owner:f.owner});
   }
  }
  return {start,stop,unlock,setHidden,clearMotion,effect,update,get status(){return {active,loaded:Object.keys(buffers).length,loops:0,voices:voices.size,state:ctx?.state||'unavailable'}}};
 }
 root.CafeAudio={create};
 if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);
