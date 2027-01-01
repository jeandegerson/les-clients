const game=require('./harness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const g=await game({mobile:true}),run=g.go;
 g.element('enter').onclick();run('syncAuthority()');
 run(`local.x=0;local.z=-4;local.hard=false;local.busy=false;angle=0;
 for(const a of npcs){a.x=4;a.z=4;a.root.position.set(4,0,4)}
 for(const f of things){releaseBody(f);f.used=true;f.root.setEnabled(false)}
 globalThis.cup=props.find(f=>f.kind==='coffee');cup.root.setEnabled(true);cup.used=false;cup.root.position.set(.77,.9,-4);cup.root.rotationQuaternion=Q.Identity();
 for(const m of cup.root.getChildMeshes())m.computeWorldMatrix(true);
 globalThis.ray=new B.Ray(V(.77,2,-4),V(0,-1,0),3);contextualActions()`);
 assert.equal(run('selected'),null,'out of look cone');
 assert(run('tapTarget(ray)===cup'),'direct ray selects a nearby visible cup outside look cone');
 run('tapped=tapTarget(ray);contextualActions()');
 assert.equal(g.element('contextName').textContent,'Coffee:');
 assert(run('selected===cup'));
 run('local.x=-2;contextualActions()');
 assert(run('!tapped&&!selected&&tapTarget(ray)===null'),'out of reach invalidates direct selection');
 run('local.x=0;cup.used=true;contextualActions()');
 assert(run('tapTarget(ray)===null'),'unavailable items cannot be selected');
 // Opaque cover is a real visual obstruction to tap selection.
 run("cup.used=false;globalThis.cover=box('test occluder',.77,1.5,-4,.5,.12,.5,'oak',null,null,false);cover.computeWorldMatrix(true)");
 assert(run('tapTarget(ray)===null'),'ray cannot select through an opaque fixture');
 run('cover.dispose();local.x=0;local.z=3;local.root.rotationQuaternion=Q.Identity();focus=null;angle=camYaw=0;pitch=elevation=.27;orbit(1)');
 assert(run('Math.abs(B.Vector3.Distance(camera.position,focus)-CAMERA_RANGE)<.001'));
 assert.equal(run('CAMERA_RANGE'),4.78);
 run('window.innerWidth=844;window.innerHeight=390;orbit(1)');
 assert.equal(run('camera.fov'),.76,'landscape framing is tighter');
 run('globalThis.landEye=camera.position.clone();window.innerWidth=390;window.innerHeight=844;orbit(1)');
 assert.equal(run('camera.fov'),.92,'portrait retains original lens');
 assert(run('B.Vector3.DistanceSquared(landEye,camera.position)<.0000001'),'orientation never alters the camera distance/angle');

 assert(!fs.readFileSync('index.html','utf8').includes('id="lens"'));
 assert(!fs.readFileSync('game.js','utf8').includes('function pinch'));
 assert(fs.readFileSync('style.css','utf8').includes('-webkit-user-select:none'));
 // Structural decoration is grouped, unlike furniture and the bar.
 assert(run("partition({name:'front window frame upper',position:V(0,2.66,-.08)})==='front'"));
 assert(run("partition({name:'café window glazing',position:V(1.94,1.71,.05)})==='front'"));
 assert(run("partition({name:'facade stringcourse',position:V(0,3.45,-.05)})==='front'"));
 assert(run("partition({name:'side sill',position:V(5.17,4.0,3.7)})==='right'"));
 assert(run("partition({name:'balcony iron rail',cameraScreen:'west block',position:V(-8,1.5,3)})==='west block'"));
 assert(run("screens.get('west block').bounds.length>50 && screens.get('east block').bounds.length>50"));
 run("camera.position.set(-8,2.5,3.7);fadeScreens(V(-4,1.0,3.7),1)");
 assert(run("screens.get('west block').alpha<.1&&screens.get('left').alpha<.1&&screens.get('right').alpha===1"));
 run("camera.position.set(-3,2.5,3.7);fadeScreens(V(-4,1.0,3.7),1)");
 assert(run("screens.get('west block').alpha===1&&screens.get('left').alpha===1"));
 // The avatar can nearly touch a wall while the camera is on the same
 // side. No endpoint padding, nearby decorations, or tangent ray may
 // remove that wall from the view.
 for(const [group,eye,target] of [
  ['right',[.05,2.4,3.1],[4.75,1.0,3.1]],
  ['left',[-.05,2.4,3.1],[-4.75,1.0,3.1]],
  ['rear',[0,2.3,2.45],[0,1,7.17]],
  ['front',[2,2.2,4.98],[2,1,.20]]
 ]){
  run(`camera.position.set(${eye});fadeScreens(V(${target}),1)`);
  assert.equal(run(`screens.get('${group}').alpha`),1,group+' is ahead, not between camera and actor');
 }
 run('camera.position.set(7,2.3,3.1);fadeScreens(V(4.71,1,3.1),1)');
 assert(run("screens.get('right').alpha<.1"),'same nearby wall does fade from opposite side');
 run('camera.position.set(.05,2.4,3.1);fadeScreens(V(4.71,1,3.1),1)');
 assert.equal(run("screens.get('right').alpha"),1,'right wall returns once camera crosses behind actor');
 console.log('PASS fixed wider orbit, direct visible tap selection, reach/occlusion validation, complete architectural groups and restoration');
})().catch(e=>{console.error(e);process.exit(1)})
