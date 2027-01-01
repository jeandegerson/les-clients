const game=require('./harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const g=await game()
 g.element('enter').onclick()
 const steps=g.go(`syncAuthority();(()=>{
  const a=local,feet=[4,8].map(()=>({lift:0,plant:0,arm:0}))
  for(let i=0;i<104;i++){
   a.wishZ=2.2;simulate(timestep)
   for(const [side,j] of [4,8].entries()){
    const n=a.links[j].n,foot=feet[side],sole=n.position.add(V(0,-.48,.045).applyRotationQuaternion(n.rotationQuaternion))
    const arm=a.links[j-3].n.rotationQuaternion.toEulerAngles().x
    if(i>22){
     foot.lift=Math.max(foot.lift,sole.y-.07)
     if(sole.y<.1&&Math.abs(sole.z-foot.prev)<.009)foot.plant++
     foot.arm=Math.max(foot.arm,Math.abs(arm))
    }
    foot.prev=sole.z
   }
  }
  return feet
 })()`)
 console.log('stride measurements',steps)
 for(const foot of steps)assert.ok(foot.lift>.075&&foot.plant>=4&&foot.arm>.22)
 g.element('leave').onclick()
 for(const target of ['tables[3]','chairs[6]','npcs[2]',"getPlayer('abcd')"]){
  g.element('enter').onclick()
  const drag=g.go(`syncAuthority();(()=>{
   const a=local,f=${target}
   if(f.parts){f.x=-.9;f.z=-2.6}
   a.x=f.x;a.z=f.z-(f.table?1.05:.78);a.yaw=0
   for(let i=0;i<50;i++)simulate(timestep)
   const z=f.z
   act(a,'grab',f)
   for(let i=0;i<115;i++){a.wishZ=i<25?0:-1.5;simulate(timestep)}
   const attached=a.grip?.target===f&&f.pulledBy===a
   if(f.parts)act(f,'escape');else act(a,'drop')
   return {attached,travel:z-f.z,free:!a.hold&&!f.pulledBy&&!held}
  })()`)
  console.log(target,drag)
  assert.ok(drag.attached&&drag.free&&drag.travel>.45)
  g.element('leave').onclick()
 }
})().catch(e=>{console.error(e);process.exit(1)})
