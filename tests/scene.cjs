const game=require('./harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const a=await game(),run=a.go
 a.element('solo').onclick();a.tick()
 assert.equal(a.d.npcs.length,3);assert.equal(a.d.tables.length,5);assert.equal(a.d.chairs.length,10)
 assert.equal((a.element('tasks').innerHTML.match(/○/g)||[]).length,3)
 run('for(let i=0;i<120;i++)simulate(timestep)')
 assert.ok(a.d.props[0].root.position.y>.91)
 run("selected=props[11];local.x=-3;local.z=-3.65;action()");assert.equal(a.d.state.held,'coffee3')
 run("action()");assert.ok(!a.d.props[11].owner)
 a.element('leave').onclick();a.element('solo').onclick();a.tick()
 assert.equal(a.d.props[11].used,false)
 console.log('PASS practice initialization, gravity, grab, release and restart')
})().catch(e=>{console.error(e);process.exit(1)})
