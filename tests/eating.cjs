const game=require('./harness.cjs'),assert=require('node:assert/strict');
(async()=>{
 const g=await game({mobile:true}),r=g.go;g.element('enter').onclick();
 r(`syncAuthority();globalThis.a=local;globalThis.f=props.find(p=>p.kind==='croissant'&&p.id==='bread0');
 for(let i=0;i<50;i++)simulate(timestep);
 function putNear(f,a){releaseBody(f);f.root.position.set(a.x+.15,.78,a.z+.40);makeItemBody(f)}
 putNear(f,a);act(a,'grab',f);contextualActions()`);
 assert.equal(g.element('useAction').textContent,'Eat');assert.equal(g.element('useAction').hidden,false);
 g.element('useAction').onclick();
 assert(r('a.use==="eat"&&f.bites===0&&!f.used&&f.root.isEnabled()'));
 r('for(let i=0;i<23;i++)simulate(timestep)');
 assert(r('f.bites===0&&!f.used'));
 let stats=r(`(()=>{let nearest=Infinity,frames=[];
  for(let i=0;i<88;i++){simulate(timestep);nearest=Math.min(nearest,B.Vector3.Distance(f.root.position.add(pastryTip(f).applyRotationQuaternion(f.root.rotationQuaternion)),mouthPoint(a)));if(i%12===0)frames.push([+(elapsed-a.useStart).toFixed(2),f.bites,+a.usePose.toFixed(2),+nearest.toFixed(3)])}
 return {nearest,frames,bites:f.bites}})()`);
 console.log('first bite',stats);
 assert(stats.nearest<.055,"pastry should actually approach the lips before a bite");
 assert(r('f.bites===1&&f.biteForms[1].isEnabled()&&!f.biteForms[0].isEnabled()&&!f.used'));
 // Movement interrupts the action, but the already consumed section stays gone.
 r('a.wishX=2.2;simulate(timestep);a.wishX=0;act(a,"drop");for(let i=0;i<25;i++)simulate(timestep)');
 assert(r('!a.use&&!f.owner&&!f.used&&f.bites===1&&!!f.rb'));
 r('putNear(f,a);act(a,"grab",f);contextualActions()');
 assert(r('f.bites===1&&f.owner===a.id'));
 g.element('useAction').onclick();
 r('for(let i=0;i<260;i++)simulate(timestep);contextualActions()');
 console.log('finished',r('[f.bites,f.used,f.owner,a.hold,a.use,f.replaceAt]'));
 assert(r('f.used&&f.bites===3&&!f.owner&&!f.rb&&!a.hold&&!a.use&&!held&&!f.root.isEnabled()&&f.replaceAt===0'));
 r('elapsed+=60;simulate(timestep)');
 assert(r('f.used&&f.bites===3&&!stockReady(f,CROISSANT_ORDER)'));
 // A second existing pastry can be consumed while seated.
 g.element('leave').onclick();g.element('enter').onclick();
 r(`syncAuthority();globalThis.a=local;globalThis.f=props.find(p=>p.kind==='croissant'&&p.id==='bread1');
 globalThis.c=chairs[6];a.x=c.x;a.z=c.z-.85;
 for(let i=0;i<50;i++)simulate(timestep);
 sit(a,c);for(let i=0;i<175;i++)simulate(timestep);
 putNear(f,a);act(a,'grab',f);contextualActions()`);
 assert(r('a.seat===c&&a.settled&&f.owner===a.id'));
 assert.equal(g.element('useAction').textContent,'Eat');g.element('useAction').onclick();
 const seated=r(`(()=>{for(let j=0;j<365;j++)simulate(timestep);return [f.bites,f.used,a.seat===c,a.hard]})()`);
 console.log('seated',seated);
 assert(r('f.bites===3&&f.used&&a.seat===c&&!a.hard'));
 console.log('PASS contextual Eat, mouth-contact bites, visible partial pastry, interrupted drop/regrab, finite stock and seated consumption')
})().catch(e=>{console.error(e);process.exit(1)})
