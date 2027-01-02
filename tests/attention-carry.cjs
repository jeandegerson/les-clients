const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();r('syncAuthority();for(let j=0;j<20;j++)simulate(timestep)');
 // Isolated perception geometry: same-level companion oblique and near.
 r(`globalThis.person=npcs[0];local.x=-1;local.z=2;local.yaw=0;person.x=-.2;person.z=3;person.hard=false;local.root.position.y=.13;person.root.position.y=-.13;local.socialLook=null;
 for(let j=0;j<40;j++){elapsed+=timestep;socialGlance(local,[local,person],timestep,true)}`);
 const gaze=r('({yaw:local.socialLook.yaw,pitch:local.socialLook.pitch,target:local.socialLook.target?.id})');
 assert(gaze.target==='npc0'&&gaze.yaw>.3&&gaze.yaw<=.66&&Math.abs(gaze.pitch)<=.29,JSON.stringify(gaze));
 // Actual existing use priority, no lingering head turn during mouth contact.
 r('socialGlance(local,[local,person],timestep,false)');assert(r('local.socialLook.yaw===0&&local.socialLook.pitch===0&&!local.socialLook.target'));
 r('person.z=1;person.x=-1;local.socialLook=null;elapsed+=.2;socialGlance(local,[local,person],timestep,true)');assert(r('!local.socialLook.target'),'no stare backwards');
 r('person.z=3;person.x=-.2;local.socialLook=null;colliders.push({x:-.6,z:2.5,w:.35,d:.14});elapsed+=.2;socialGlance(local,[local,person],timestep,true);colliders.pop()');assert(r('!local.socialLook.target'),'wall obstructs glance');
 r('person.root.position.y=-2.67;local.socialLook=null;elapsed+=.2;socialGlance(local,[local,person],timestep,true)');assert(r('!local.socialLook.target'),'different floor');
 // Exercise actual wrist rotation and acceleration, no liquid immunity.
 r(`local.use=null;local.hard=false;local.pulledBy=null;local.grip=null;local.wishX=local.wishZ=local.vx=local.vz=0;local.root.rotationQuaternion=Q.RotationYawPitchRoll(0,.3,.28);globalThis.testCup=props.find(p=>p.kind==='coffee')`);
 assert(r('steadyCupCarry(local)'));
 const wrist=r('gripTransform(testCup,local,true).rotation.toEulerAngles().asArray()');
 r('local.wishZ=2.2');assert(!r('steadyCupCarry(local)'));
 const fast=r('gripTransform(testCup,local,true).rotation.toEulerAngles().asArray()');
 assert(Math.abs(wrist[0])+Math.abs(wrist[2])<.7*(Math.abs(fast[0])+Math.abs(fast[2])));
 r('local.wishZ=0;local.use="pour";local.usePose=1');assert(!r('steadyCupCarry(local)'));assert(r('Math.abs(gripTransform(testCup,local,true).rotation.toEulerAngles().x)>1'));
 r('local.use=null;testCup.owner=local.id;coffeeReset(testCup);testCup.root.rotationQuaternion=Q.RotationAxis(V(0,0,1),Math.PI/2);for(let i=0;i<180;i++)coffeeStep(testCup,timestep)');assert(r('testCup.liquid.fill<.005'),'gravity still empties a tilted cup carried by a steady person');
 console.log('PASS bounded same-level social gaze, occlusion, rear/level exclusion, use cancellation, gentle wrist and physically spillable cups');
})().catch(e=>{console.error(e);process.exit(1)});
