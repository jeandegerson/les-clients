const assert=require('node:assert/strict');
const game=require('./harness.cjs');
(async()=>{
const g=await game({mobile:true}),r=g.go;
for(let i=0;i<10;i++)for(let j of [.86,.32,.07]){
g.element('enter').onclick();r('syncAuthority();think=()=>{}');
const result=r(`(()=>{const c=chairs[${i}],a=local,p=props[0];for(const [k,n] of npcs.entries()){releaseBody(n);n.seat=null;n.x=-.8+k*1.6;n.z=-1;n.wishX=n.wishZ=0;buildPerson(n)}
releaseBody(a);a.hard=false;a.seat=c;a.yaw=c.ang;a.x=c.x;a.z=c.z;buildPerson(a);for(let k=0;k<180;k++)simulate(timestep);
if(!a.seat||!a.settled||a.hard)return {seat:!!a.seat,settled:a.settled,hard:a.hard};
releaseBody(p);p.root.position.set(a.x+.25,a.root.position.y+1.1,a.z+.1);p.liquid.fill=${j};p.liquid.drunk=0;p.liquid.slosh=V();makeItemBody(p);act(a,'grab',p);
for(let k=0;k<30;k++)simulate(timestep);
const fill=p.liquid.fill,sh=[a.x,a.z],cPos=c.root.position.clone(),tn=tableOfChair(c),tp=tn?.root.position.clone();
act(a,'drink',p);let maxClose=1,maxTilt=0,minHand=1,minRim=1,contacts=0,samples=[],fallen=false,maxLoss=0;
for(let k=0;k<210;k++){simulate(timestep);fallen||=a.hard;const m=mouthPoint(a),lip=p.root.position.add(V(0,.175,-.065).applyRotationQuaternion(p.root.rotationQuaternion)),d=B.Vector3.Distance(lip,m),target=m.add(V(.111,.104,0).subtract(V(0,.175,-.065)).applyRotationQuaternion(p.root.rotationQuaternion));minHand=Math.min(minHand,B.Vector3.Distance(target,handPoint(a,1)));minRim=Math.min(minRim,d);maxTilt=Math.max(maxTilt,Math.abs(a.sipAngle));contacts+=+p.drinking;if(k%30===0)samples.push([k,+d.toFixed(2),+p.liquid.fill.toFixed(3),+p.liquid.drunk.toFixed(3),+a.sipAngle.toFixed(2)])}
return {seat:!!a.seat,fallen,drunk:+p.liquid.drunk.toFixed(3),spill:+(fill-p.liquid.fill-p.liquid.drunk).toFixed(3),minRim:+minRim.toFixed(3),minHand:+minHand.toFixed(3),maxTilt:+maxTilt.toFixed(3),contacts,done:!a.use,shift:+Math.hypot(a.x-sh[0],a.z-sh[1]).toFixed(3),chair:+B.Vector3.Distance(cPos,c.root.position).toFixed(3),table:tn?+B.Vector3.Distance(tp,tn.root.position).toFixed(3):0}
})()`);assert(result.seat&&!result.fallen&&result.done, 'remains seated throughout and finishes sip: '+JSON.stringify(result));
assert(Math.abs(result.drunk-Math.min(j,.26))<.012, 'drinks expected measured amount: '+JSON.stringify(result));
assert(Math.abs(result.spill)<.006, 'normal sip does not spill: '+JSON.stringify(result));
assert(result.minRim<.08&&result.contacts>0&&result.maxTilt>.2, 'cup reaches mouth and tips: '+JSON.stringify(result));
assert(result.shift<.03&&result.chair<.03&&result.table<.03, 'no avatar or furniture instability: '+JSON.stringify(result));
g.element('leave').onclick();
}
console.log('PASS 30 seated sipping fixtures: all 10 chairs, full, partly full and nearly empty cups, actual lip contact and no instability or spillage');
})().catch(e=>{console.error(e);process.exit(1)})
