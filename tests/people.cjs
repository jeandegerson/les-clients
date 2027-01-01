const game=require('./harness.cjs'),assert=require('node:assert/strict')

async function main(){
 const g=await game()
 for(const mode of ['idle','slow','glance','direct','head-on','seated']){
  g.element('enter').onclick()
  const seated=mode==='seated',slow=mode==='slow'
  g.go(seated?'local.x=3.82;local.z=-4.6':
    'local.x=-.9;local.z=-4.2;npcs[2].x='+(mode==='glance'?-.49:-.9)+';npcs[2].z=-2.45')
  const result=g.go(`syncAuthority();(()=>{
   const a=npcs[${seated?1:2}],x=a.x,z=a.z
   let tilt=0,shift=0,loose=false,hit=false
   for(let i=0;i<360;i++){
    local.wishZ=i<${slow?175:68}?${mode==='idle'?0:slow?.65:2.2}:0
    a.wishZ=i<55?${mode==='head-on'?-.95:0}:0
    simulate(timestep)
    pose(a,timestep)
    const q=a.root.rotationQuaternion
    tilt=Math.max(tilt,2*(q.x*q.x+q.z*q.z))
    shift=Math.max(shift,Math.hypot(x-a.x,z-a.z))
    loose||=a.links?.length===9
    hit||=!!a.hard
   }
   return {tilt,shift,loose,hit,recovered:!a.hard&&a.links.length===9,seats:npcs.filter(n=>n.seat).length}
  })()`)
  const falls=['direct','head-on','seated'].includes(mode)
  console.log(mode,result)
  assert.equal(result.hit,falls)
  assert.ok(result.recovered)
  if(falls)assert.ok(result.loose&&result.tilt>.7&&result.shift>.5)
  else assert.ok(result.tilt<.1)
  if(mode==='idle')assert.equal(result.seats,2)
  if(seated)assert.ok(result.seats<2)
  g.element('leave').onclick()
 }
}
main().catch(e=>{console.error(e);process.exit(1)})
