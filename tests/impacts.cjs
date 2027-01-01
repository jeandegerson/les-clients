const game=require('./harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const a=await game(),run=a.go
 const outcomes=[];for(const height of [.12,.87]){
 a.element('enter').onclick();a.tick()
 // Isolate the now-empty table from neighbouring chairs to measure impact height.
 run(`(()=>{const f=tables[3];releaseBody(f);f.root.position.set(0,.07,-2.5);f.root.rotationQuaternion=Q.Identity();makeItemBody(f);locate(f);releaseBody(local);local.x=-4;local.z=-4.4;buildPerson(local);for(let i=0;i<90;i++)simulate(timestep)})()`)
 run('tables[3].rb.applyImpulse(V(10,0,0),V(0,'+height+',-2.5))')
 let t=performance.now()
 run('for(let i=0;i<180;i++)simulate(timestep)')
 outcomes.push(a.d.tables[3].down);console.log(height,'table',a.d.tables[3].root.position.asArray(),'down',a.d.tables[3].down,'chair',a.d.chairs[7].x,'coffee',a.d.props.find(p=>p.id==='coffee3').root.position.asArray(),'ms/step',(performance.now()-t)/180)
 a.element('leave').onclick()
 }
 assert.deepEqual(outcomes,[false,true]);a.element('enter').onclick()
 run("npcs[1].x=-.9;npcs[1].z=-2.5;syncAuthority();local.wishZ=2.2;npcs[1].wishZ=-1.6;for(let i=0;i<45;i++){simulate(timestep);pose(local,timestep)}")
 assert.ok(a.d.local.links?.length===9);console.log('character collision',run('[local.hard,npcs[1].hard,local.root.rotationQuaternion.asArray(),npcs[1].root.rotationQuaternion.asArray()]'))
 run('local.wishZ=0;npcs[1].wishZ=0;for(let i=0;i<260;i++)simulate(timestep)')
 assert.equal(a.d.local.hard,false);assert.equal(a.d.local.links.length,9);console.log('recovery',run('[local.hard,npcs[1].hard,local.root.position.asArray(),npcs[1].root.position.asArray()]'))
})().catch(e=>{console.error(e);process.exit(1)})
