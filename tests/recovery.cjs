const game=require('./harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const g=await game({mobile:true}),r=g.go;
 for(const [name,dx,dz] of [['forward',0,1],['backward',0,-1],['left',-1,0],['right',1,0]]){
  g.element('enter').onclick();
  const result=r(`syncAuthority();(()=>{
   const a=local;releaseBody(a);a.x=0;a.z=-3.8;a.yaw=0;drive(a,timestep);
   for(let i=0;i<65;i++)simulate(timestep)
   const body=a.rb,links=a.links.map(l=>l.b);
   tip(a,${dx},${dz},1.65,true);
   let minHip=1e6,maxUnsupportedRise=0,lastHip=null,maxStep=0,minFootGap=1e6,supportedFrames=0,bracedFrames=0,crouchedFrames=0,recoveredAt=null,frames=[];
   for(let i=0;i<340;i++){
    const old=a.root.position.clone(),oldHip=a.root.position.add(V(0,.88,0).applyRotationQuaternion(a.root.rotationQuaternion));
    simulate(timestep);pose(a,timestep);
    const up=V(0,1,0).applyRotationQuaternion(a.root.rotationQuaternion),hip=a.root.position.add(up.scale(.88)),ground=a.floor;
    minHip=Math.min(minHip,hip.y-ground);
    const tips=[2,4,6,8].map(j=>{const l=a.links[j],foot=j===4||j===8;return l.n.position.add(V(0,foot?-.42:-.207,foot?.035:0).applyRotationQuaternion(l.n.rotationQuaternion)).y-ground});
    const foot=Math.min(tips[1],tips[3]),hand=Math.min(tips[0],tips[2]);
    minFootGap=Math.min(minFootGap,foot);
    if(a.hard){
     if(Math.min(...tips)<.17)supportedFrames++;
     else if(i>40){maxUnsupportedRise=Math.max(maxUnsupportedRise,hip.y-oldHip.y)}
     if(Math.min(...tips)<.17&&a.recovery?.progress<.55)bracedFrames++;
     if(hip.y-ground<.65&&a.recovery?.progress>.05)crouchedFrames++;
    }
    maxStep=Math.max(maxStep,B.Vector3.Distance(old,a.root.position))
    if(i%15===0)frames.push([+(elapsed-a.hit).toFixed(2),+up.y.toFixed(2),+(hip.y-ground).toFixed(2),+foot.toFixed(2),+hand.toFixed(2),+(a.recovery?.progress||0).toFixed(2)]);
    if(!a.hard){recoveredAt=i/60;break}
   }
   return {recoveredAt,minHip,minFootGap,maxUnsupportedRise,maxStep,supportedFrames,bracedFrames,crouchedFrames,sameBodies:a.rb===body&&a.links.every((l,j)=>l.b===links[j]),frames}
  })()`)
  console.log(name,{...result,frames:undefined});
  assert(result.recoveredAt!==null&&result.recoveredAt<5.5,name+' must recover');
  assert(result.bracedFrames>8&&result.crouchedFrames>8&&result.sameBodies,name+' braces and rises rather than teleporting');
  assert(result.maxStep<.25&&result.maxUnsupportedRise<.16,name+' continuous movement and no unsupported body leap');
  g.element('leave').onclick();
 }
 console.log('PASS forward, backward and lateral grounded fall recoveries, preserved physics bodies and limited unsupported rise')
})().catch(e=>{console.error(e);process.exit(1)});
