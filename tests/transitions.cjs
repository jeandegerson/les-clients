const game=require('./harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const g=await game()
 g.element('enter').onclick()
 const result=g.go(`syncAuthority();(()=>{
 const a=local,c=chairs[6]
 a.x=c.x;a.z=c.z-.85
 for(let i=0;i<40;i++)simulate(timestep)
 const bodies=[a.rb,...a.links.map(l=>l.b)],chair=c.rb
 let contact=false,rise=false,down=false,step=0,level=0,standing=0
 for(let i=0;i<550;i++){
  if(i===0)sit(a,c)
  if(i===180)stand(a)
  if(i===275)tip(a,0,-1,1.6,true)
  const prev=a.root.position.clone()
  simulate(timestep);pose(a,timestep)
  if(a.rb!==bodies[0]||c.rb!==chair||a.links.some((l,j)=>l.b!==bodies[j+1]))throw Error('replaced body')
  step=Math.max(step,B.Vector3.Distance(prev,a.root.position))
  if(i===170){contact=a.settled&&elapsed-a.chairTouch<.1;level=a.root.position.y}
  if(i===265){standing=a.root.position.y;rise=!a.seat&&!a.hard}
  if(i>275&&a.hard)down=true
 }
 return {contact,rise,down,step,level,standing,recovered:!a.hard}
 })()`)
 console.log('continuous chair, stand, fall and recovery',result)
 assert.ok(result.contact&&result.rise&&result.standing-result.level>.16)
 assert.ok(result.down&&result.recovered&&result.step<.3)
})().catch(e=>{console.error(e);process.exit(1)})
