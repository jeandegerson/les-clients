const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),run=g.go;
 g.element('enter').onclick();run('syncAuthority()');
 run(`local.x=0;local.z=-4;local.hard=false;local.busy=false;local.yaw=Math.PI;angle=0;
 for(const a of npcs){a.x=4;a.z=4;a.root.position.set(4,0,4)}
 for(const f of things){releaseBody(f);f.used=true}
 const cup=props.find(f=>f.kind==='coffee'),paper=props.find(f=>f.kind==='paper'),otherCup=props.filter(f=>f.kind==='coffee')[1];
 cup.root.position.set(0,.9,-3.25);cup.used=false;
 paper.root.position.set(.75,.9,-4);paper.used=false;
 otherCup.root.position.set(0,.9,-4.65);otherCup.used=false;
 globalThis.ctxTest={cup,paper,otherCup,mesh:cup.root.getChildMeshes()[0],other:otherCup.root.getChildMeshes()[0]};
 ctxTest.original=ctxTest.mesh.material;ctxTest.otherOriginal=ctxTest.other.material;
 contextualActions()`);
 assert(run('selected===ctxTest.cup'),'camera points forward, player body may face elsewhere');
 assert.equal(g.element('contextName').textContent,'Coffee:');assert.equal(g.element('grab').textContent,'Pick up');
 assert(run('ctxTest.mesh.material!==ctxTest.original && ctxTest.other.material===ctxTest.otherOriginal'),'only looked-at object highlights');
 assert(run('ctxTest.mesh.material.diffuseColor.equalsWithEpsilon(ctxTest.original.diffuseColor.scale(1.4))'));
 run('globalThis.bright=ctxTest.mesh.material;for(let i=0;i<100;i++)contextualActions()');
 assert(run('bright===ctxTest.mesh.material && bright.diffuseColor.equalsWithEpsilon(ctxTest.original.diffuseColor.scale(1.4))'),'brightness never accumulates');
 run('angle=Math.PI/2;contextualActions()');
 assert(run('selected===ctxTest.paper && ctxTest.mesh.material===ctxTest.original'));assert.equal(g.element('contextName').textContent,'Newspaper:');
 run('angle=-Math.PI/2;contextualActions()');
 assert.equal(run('selected'),null);assert.equal(g.element('actions').hidden,true);
 assert(run('ctxTest.other.material===ctxTest.otherOriginal'));
 console.log('PASS mobile contextual look targeting, 40% material brightness, restoration, and hidden empty action bar');
})().catch(e=>{console.error(e);process.exit(1)})
