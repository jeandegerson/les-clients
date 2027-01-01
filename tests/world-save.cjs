const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),run=g.go;
 g.element('enter').onclick();run('syncAuthority();think=()=>{}');
 run(`tables[3].root.position.x=-2.1;tables[3].root.rotationQuaternion.copyFrom(Q.RotationYawPitchRoll(.7,0,.12));
 const cup=props[0];cup.root.position.set(-2.2,1.18,-2.2);cup.liquid.fill=.41;cup.liquid.drunk=.23;cup.owner=local.id;
 const puddle=cyl('coffee puddle',0,.073,-2,.105,.004,.084,coffeeStainMaterial,null,null,false);
 coffeeEffects.push({mesh:puddle,puddle:true,support:null,local:null,size:.021,volume:.12,life:90,v:V()});
 const shard=box('chip',0,.082,-2,.055,.022,.085,'white',null,V(0,.3,0),false);
 fragments.push({shard,still:true,floor:.07,v:V(),life:80});
 const pastry=props.find(f=>f.kind==='croissant');pastry.used=true;pastry.replaceAt=0;if(typeof croissantBites==='function')croissantBites(pastry,3);
 globalThis.snap=JSON.parse(JSON.stringify(cafeSnapshot()));
 resetRoom();restoreCafeWorld(snap)`);
 assert(Math.abs(g.d.tables[3].root.position.x+2.1)<.002);
 assert.equal(g.d.props[0].liquid.fill,.41);assert.equal(g.d.props[0].liquid.drunk,.23);assert.equal(g.d.props[0].owner,null);
 assert(Math.abs(g.d.props[0].root.position.x+2.2)<.002);
 assert(run('coffeeEffects.length===1&&Math.abs(coffeeEffects[0].mesh.scaling.x-.105)<.001'));
 assert(run('fragments.length===1&&Math.abs(fragments[0].shard.scaling.x-.055)<.001'));
 assert(run("props.find(f=>f.kind==='croissant').used&&props.find(f=>f.kind==='croissant').replaceAt===0"));
 assert(run('snap.objects.length===things.length&&new Set(snap.objects.map(o=>o.key)).size===things.length'));
 assert(run('snap.objects.every(o=>!("owner" in o))'));
 console.log('PASS checkpoint physical poses, coffee volume, unique object identity, and orphaned held item release; no account information persisted')
})().catch(e=>{console.error(e);process.exit(1)})
