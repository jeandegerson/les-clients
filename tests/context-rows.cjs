const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 g.element('enter').onclick();r('syncAuthority();think=()=>{}');
 r('releaseBody(local);local.x=chairs[6].x;local.z=chairs[6].z-.85;for(let i=0;i<40;i++)simulate(timestep);contextualActions()');
 assert(!g.element('seatAction').hidden);assert(g.element('chairActions').hidden);assert.equal(g.element('seatAction').textContent,'Sit');assert.equal(g.element('contextName').textContent,'Chair:');
 g.element('seatAction').onclick();r('for(let i=0;i<175;i++)simulate(timestep);clearSelection();angle=Math.PI;tapped=null;contextualActions()');
 assert(r('local.seat===chairs[6]'));assert(!g.element('chairActions').hidden);assert.equal(g.element('seatAction').textContent,'Stand');
 // Re-read while seated should never label standing as a newspaper operation.
 r('(()=>{const f=props.find(p=>p.kind==="paper");releaseBody(f);f.root.position.set(local.x+.3,local.root.position.y+1,local.z);makeItemBody(f);act(local,"grab",f)})();contextualActions()');
 assert(!g.element('chairActions').hidden);assert(!g.element('actions').hidden);assert.equal(g.element('contextName').textContent,'Newspaper:');assert.equal(g.element('useAction').textContent,'Read');assert.equal(g.element('grab').textContent,'Put down');
 g.element('useAction').onclick();r('contextualActions()');assert.equal(g.element('useAction').textContent,'Stop reading');assert.equal(g.element('seatAction').textContent,'Stand');
 g.element('seatAction').onclick();r('contextualActions()');assert(r('!local.seat'));assert(g.element('chairActions').hidden);assert.equal(g.element('contextName').textContent,'Newspaper:');
 r('act(local,"drop");clearSelection();angle=-Math.PI/2;tapped=null;for(const f of things){releaseBody(f);f.used=true}contextualActions()');assert(g.element('chairActions').hidden&&g.element('actions').hidden);
 console.log('PASS seated chair control remains separate from held newspaper actions, standing selected chair grouped, empty rows hidden, contextual buttons function');
})().catch(e=>{console.error(e);process.exit(1)})
