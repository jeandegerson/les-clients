const game=require('./harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const g=await game()
 g.element('enter').onclick()
 const result=g.go(`syncAuthority();(()=>{
 const a=local
 for(let i=0;i<80;i++)simulate(timestep)
 releaseBody(a);a.x=-2.9;a.z=-3.56;a.yaw=0
 drive(a,timestep)
 a.rb.setLinearVelocity(V(0,0,1.2))
 for(const l of a.links)l.b.setLinearVelocity(V(0,0,1.2))
 tip(a,0,1,1.3,true)
 const hits=new Set(),table=tables[3],z=table.z
 for(const l of a.links){
  l.b.setCollisionCallbackEnabled(true)
  l.b.getCollisionObservable().add(e=>{if(e.collidedAgainst===table.rb)hits.add(l.part.name)})
 }
 let knee=0,gap=0,shift=0,age=0
 for(let i=0;i<280;i++){
  simulate(timestep);pose(a,timestep)
  const top=table.root.position.add(V(0,.76,0).applyRotationQuaternion(table.root.rotationQuaternion))
  shift=Math.max(shift,Math.abs(top.z-z))
  if(!a.hard)break
  age=elapsed-a.hit
  for(const l of a.links){
   const part=l.part
   part.computeWorldMatrix(true)
   gap=Math.max(gap,B.Vector3.Distance(part.absolutePosition,l.n.position))
   if(part.name==='shin')knee=Math.max(knee,Math.abs(part.rotationQuaternion.x))
  }
 }
 return {hits:[...hits],knee,gap,shift,age}
 })()`)
 console.log('ragdoll against terrace table',result)
 assert.ok(result.hits.includes('elbow')||result.hits.includes('arm'))
 assert.ok(result.knee>.25&&result.shift>.08)
 assert.ok(result.gap<.055,'rendered joints must follow their bodies')
 assert.ok(result.age<3.6&&!g.d.local.hard,'character should stand without timeout')
})().catch(e=>{console.error(e);process.exit(1)})
