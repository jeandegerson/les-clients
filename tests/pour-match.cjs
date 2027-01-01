const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const a=await game({live:true,audioMock:true}),b=await game({live:true,audioMock:true}),room='VOICEPOUR'+Date.now().toString(36).toUpperCase(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function wait(fn,ms=22000){let end=Date.now()+ms;while(Date.now()<end&&!fn()){a.tick(34);b.tick(34);await sleep(34)}assert(fn(),'live condition reached')}
 try{
  a.go('begin('+JSON.stringify(room)+')');await wait(()=>a.d.state.start&&a.go('authority()'));
  b.go('begin('+JSON.stringify(room)+')');await wait(()=>b.d.state.start&&a.d.remote.size===1&&b.d.remote.size===1);
  a.go(`think=()=>{};const guest=[...remote.values()][0];
   releaseBody(guest);guest.x=0;guest.z=-4.1;guest.seat=null;guest.hard=false;guest.yaw=0;guest.root.position.set(0,.071,-4.1);buildPerson(guest);
   const cup=props.find(p=>p.id==='coffee1');releaseBody(cup);cup.used=false;cup.owner=null;cup.root.setEnabled(true);cup.root.position.set(.2,.96,-3.9);cup.root.rotationQuaternion.copyFrom(originQ());cup.liquid.fill=.86;
   act(guest,'grab',cup)`);
  await wait(()=>b.go("local.hold==='coffee1'"));
  b.go("request('pour',props.find(p=>p.id==='coffee1'))");
  await wait(()=>a.go("[...remote.values()][0].use==='pour'"));
  await wait(()=>b.go("local.use==='pour'&&local.usePose>.5"));
  await wait(()=>a.go("props.find(p=>p.id==='coffee1').liquid.fill<.30"));
  await wait(()=>b.go("props.find(p=>p.id==='coffee1').liquid.fill<.30"));
  assert(a.go("props.filter(p=>p.id==='coffee1').length===1&&[...remote.values()][0].hold==='coffee1'"));
  console.log('PASS guest contextual Pour, host ownership and liquid validation, replicated gesture and conserved physical cup',room)
 }finally{for(const g of [a,b])if(g.d.state.playing)g.element('leave').onclick()}
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
