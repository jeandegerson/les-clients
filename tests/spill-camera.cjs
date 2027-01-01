const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),run=g.go;
 g.element('enter').onclick();
 // High portrait/orbit view near the door: the canopy is in front of the actor.
 run("window.innerWidth=390;window.innerHeight=844;camera.position.set(0,4.15,-3.8);fadeScreens(V(0,1.1,.15),.5)");
 assert(run("screens.get('canopy').alpha<.10"));
 assert(run("screens.get('canopy').meshes.every(m=>m.visibility<.10)"));
 assert(run("camera.position.equals(V(0,4.15,-3.8))"));
 assert(run("['counter','table','chair','west tree','east tree'].every(name=>!screens.has(name))"));
 // Low view clears the canopy; the same awning returns to full opacity.
 run("camera.position.set(0,1.9,-4);fadeScreens(V(0,1.1,.15),1)");
 assert.equal(run("screens.get('canopy').alpha"),1);
 // Awning is behind the focus and must not disappear.
 run("camera.position.set(0,4,4);fadeScreens(V(0,1.0,1),1)");
 assert.equal(run("screens.get('canopy').alpha"),1);
 // Reject a segment within the sloping canopy's broad AABB but outside the
 // actual oriented slab. The three detailed boxes test the true geometry.
 assert(run("(()=>{const g=screens.get('canopy'),a=V(-.2,2.90,-.30),b=V(.2,2.90,-.30);return g.oriented.length===3&&g.bounds.some(box=>overlaps(a,b,box,0))&&!g.oriented.some(({inverse,box})=>overlaps(B.Vector3.TransformCoordinates(a,inverse),B.Vector3.TransformCoordinates(b,inverse),box,0))})()"));
 // Start a falling coffee droplet above a terrace table. The sweep finds the
 // actual top and supports the stain with local coordinates.
 run(`globalThis.testSpill=(x,y,z)=>{const size=.02;
  const mesh=sph('test falling coffee',x,y,z,size,size*1.65,size,coffeeMaterial,null,null,false);
  const d={mesh,v:V(),size,life:9,puddle:false};coffeeEffects.push(d);return d};
  globalThis.table=tables[3];globalThis.stain=testSpill(table.root.position.x,2,table.root.position.z);
  for(let n=0;n<45;n++)coffeeEffectsTick(1/30)`);
 assert(run("stain.puddle&&stain.support===table"));
 assert(Math.abs(run("stain.mesh.position.y-table.root.position.y")-.813)<1e-6);
 // Move and mildly tilt the table: the stain stays attached against the top.
 run("table.root.position.addInPlace(V(2.7,.2,-.65));table.root.rotationQuaternion=Q.RotationAxis(V(0,0,1),.20);coffeeEffectsTick(1/30)");
 assert(run("stain.puddle&&stain.support===table"));
 assert(run("B.Vector3.Distance(stain.mesh.position,table.root.position.add(stain.local.applyRotationQuaternion(table.root.rotationQuaternion)).add(V(0,.003,0).applyRotationQuaternion(table.root.rotationQuaternion)))<1e-6"));
 // Tip the support. The stain becomes a falling effect and lands on a lower
 // surface rather than staying suspended at the tabletop's former height.
 run("table.root.rotationQuaternion=Q.RotationAxis(V(0,0,1),1.1); table.down=true;coffeeEffectsTick(1/30)");
 assert(run("!stain.puddle&&stain.support===null&&stain.v.y<0"));
 run("for(let n=0;n<80;n++)coffeeEffectsTick(1/30)");
 assert(run("stain.puddle&&stain.support===null"));
 assert(Math.abs(run("stain.mesh.position.y")-.073)<1e-6);
 // Counter uses its real rendered top (1.41), not a floating column.
 run("globalThis.counterStain=testSpill(2.9,2.0,6.05);for(let n=0;n<45;n++)coffeeEffectsTick(1/30)");
 assert(run("counterStain.puddle&&!counterStain.support"));
 assert(Math.abs(run("counterStain.mesh.position.y")-1.413)<1e-6);
 // Remove an upright support under a stain. The effect falls to the floor.
 run("table.down=false;table.root.rotationQuaternion=Q.Identity();table.root.position.set(.2,.07,-1.7);globalThis.released=testSpill(.2,2,-1.7);for(let n=0;n<45;n++)coffeeEffectsTick(1/30)");
 assert(run("released.puddle&&released.support===table"));
 run("table.root.setEnabled(false);coffeeEffectsTick(1/30);for(let n=0;n<80;n++)coffeeEffectsTick(1/30)");
 assert(run("released.puddle&&!released.support"));
 assert(Math.abs(run("released.mesh.position.y")-.073)<1e-6);
 console.log('PASS canopy high/low views and restoration; exact tabletop contact, moving/tilted/removed support, counter and floor');
})().catch(e=>{console.error(e);process.exit(1)});
