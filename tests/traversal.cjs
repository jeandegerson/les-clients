const game=require('./harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const g=await game()
 for(const surface of ['tables[3]','chairs[6]','counter']){
  g.element('enter').onclick()
  const result=g.go(`syncAuthority();(()=>{
   const a=local,f=${surface}
   a.x=f.x;a.z=f.z-2.17
   let onTop=false,entered=false,peak=0,first=-1,initial=f.z
   for(let i=0;i<210;i++){
    a.wishZ=i>18&&i<174?2.2:0
    simulate(timestep)
    peak=Math.max(peak,a.root.position.y)
    if(a.climb&&!entered)first=i;entered||=!!a.climb
    onTop||=a.floor>.45&&Math.abs(a.z-f.z)<.21&&elapsed-a.support<.12
   }
   return {entered,onTop,peak,first,push:f.z-initial,past:a.z>f.z+.33}
  })()`)
  console.log(surface,result)
  if(surface==="counter")assert.ok(result.first>90&&result.onTop&&result.past)
  else assert.ok(result.push>.5&&(!result.entered||result.first>=150&&!result.onTop),'free furniture moves first; a blocked empty table may trigger a late climb attempt')
  g.element('leave').onclick()
 }
 for(const direction of [-1,1]){
  g.element('enter').onclick()
  const result=g.go(`syncAuthority();(()=>{
   const a=local
   for(let i=0;i<45;i++)simulate(timestep)
   tip(a,0,1,1.5,true)
   const initial=a.x,body=a.rb
   let down,shift
   for(let i=0;i<230;i++){
    a.wishX=i<65?${direction*2.2}:0
    simulate(timestep)
    if(i===35){down=a.hard;shift=a.x-initial}
   }
   return {down,shift,recovered:!a.hard&&body===a.rb}
  })()`)
  console.log('steering',result)
  assert.ok(result.down&&direction*result.shift>.12&&result.recovered)
  g.element('leave').onclick()
 }
 g.element('enter').onclick()
 const result=g.go(`syncAuthority();(()=>{
  const items=['coffee','plant','spoon','coffee'].map((kind,i)=>props.filter(p=>p.kind===kind)[i===3?1:0])
  items.forEach((p,i)=>{
   releaseBody(p);p.root.position.set(-1.7+i,i===3?.18:1.12,-1.5);makeItemBody(p)
  })
  for(let i=0;i<75;i++)simulate(timestep)
  const broken=items.map(p=>p.used),chips=fragments.length
  elapsed+=16;simulate(timestep)
  return {broken, chips, stocked:items.every(p=>!p.used&&!!p.rb)}
 })()`)
 console.log('floor impacts',result)
 assert.equal(result.broken.join(','),'true,true,false,false')
 assert.ok(result.chips===14&&result.stocked)
})().catch(e=>{console.error(e);process.exit(1)})
