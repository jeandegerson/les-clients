const game=require('./harness.cjs'),assert=require('node:assert/strict');
(async()=>{
 const g=await game({mobile:true});let p=g.d.performance;
 assert.equal(p.mobile,true);assert.equal(p.pixelBudget,240000);
 assert.ok(844*390/(p.scale*p.scale)<=240001);
 for(let i=0;i<60;i++)g.tick(1000/60);
 assert.equal(g.d.performance.menuRenders,1,'loaded menu is a static frame');
 const base=g.d.performance.renders;
 g.element('enter').onclick();
 for(let i=0;i<60;i++)g.tick(1000/60);
 p=g.d.performance;
 assert.ok(p.gameRenders>=28&&p.gameRenders<=31,'cap is 30 FPS on 60 Hz refresh');
 assert.equal(p.role,'host');
 const before=g.go('elapsed');for(let i=0;i<60;i++)g.tick(1000/60);assert.ok(Math.abs(g.go('elapsed')-before-1)<.07,'fixed-step physics remains real time at render cap');
 g.go('document.hidden=true');let renders=g.d.performance.renders;for(let i=0;i<60;i++)g.tick(1000/60);assert.equal(g.d.performance.renders,renders);
 g.go('document.hidden=false');g.element('leave').onclick();for(let i=0;i<60;i++)g.tick(1000/60);assert.equal(g.d.performance.menuRenders,2);
 console.log('PASS phone pixel budget, static menu, 30 FPS cap, 60 Hz physics and hidden-tab render suspension');
})().catch(e=>{console.error(e);process.exit(1)});
