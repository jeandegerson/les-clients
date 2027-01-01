const game=require('./harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const g=await game()
 g.element('enter').onclick()
 const crawl=g.go(`syncAuthority();(()=>{
  const a=local
  for(let i=0;i<50;i++)simulate(timestep)
  tip(a,0,1,1.6,true)
  for(let i=0;i<35;i++)simulate(timestep)
  const start=a.x
  let furthest=start,back=0,low=0,reach=0,phase=0
  for(let i=0;i<105;i++){
   a.wishX=i<30?2.2:-2.2;a.yaw=Math.sign(a.wishX)*Math.PI/2
   simulate(timestep)
   if(!a.hard)continue
   low=Math.max(low,a.intent.low)
   if(i<30)furthest=Math.max(furthest,a.x)
   else back=Math.max(back,furthest-a.x)
   phase=a.intent.phase
   reach=Math.max(reach,Math.abs(a.links[2].n.position.x-a.links[6].n.position.x))
  }
  return {forward:furthest-start,back,low,reach,phase}
 })()`)
 console.log('change course while down',crawl)
 assert.ok(crawl.forward>.2&&crawl.back>.25&&crawl.low>.75&&crawl.phase>6&&crawl.reach>.2)
 g.element('leave').onclick()
 g.element('enter').onclick()
 const pile=g.go(`syncAuthority();(()=>{
  const a=local
  for(const [j,f] of [chairs[6],tables[3],chairs[7]].entries()){
   releaseBody(f)
   f.root.position.set(-.92,j?.12:.34,-3.02+j*.85)
   f.root.rotationQuaternion=Q.RotationYawPitchRoll(0,0,j?0:1.57)
   makeItemBody(f)
  }
  for(let i=0;i<65;i++)simulate(timestep)
  const body=a.rb,initial=a.z
  let rough=false,after=false,peak=0,attempts=0
  for(let i=0;i<170;i++){
   if(i===32){attempts=a.intent.attempts;tip(a,.4,.9,1.45,true)}
   a.wishZ=2.2
   simulate(timestep)
   rough||=!!a.climb?.rough
   after||=a.hard&&a.intent.attempts>attempts&&i>32
   peak=Math.max(peak,a.root.position.y)
  }
  const count=a.intent.attempts
  a.wishZ=0;simulate(timestep)
  return {rough,after,count,peak,travel:a.z-initial,stopped:!a.climb&&a.intent.effort===0,continuous:body===a.rb}
 })()`)
 console.log('loose furniture, second impact, retry and release',pile)
 assert.ok(pile.rough&&pile.after&&pile.count>=1&&pile.peak>.45&&pile.travel>1&&pile.stopped&&pile.continuous)
})().catch(e=>{console.error(e);process.exit(1)})
