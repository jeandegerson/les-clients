const game=require('./harness.cjs'),assert=require('node:assert/strict');
(async()=>{let a=await game({live:true}),b=await game({live:true}),code='TEST'+Date.now().toString(36).toUpperCase();for(let g of [a,b]){if(process.env.CAFE_PUBLIC_TEST==='1')g.element('enter').onclick();else g.go('begin('+JSON.stringify(code)+')')}
let until=Date.now()+12000;while(Date.now()<until&&(!(a.d.state.start&&b.d.state.start)||a.d.remote.size!==1||b.d.remote.size!==1)){a.tick();b.tick();await new Promise(r=>setTimeout(r,140))}
console.log('match state',a.d.state,b.d.state,'remote count',a.d.remote.size,b.d.remote.size);assert.equal(a.d.state.players.length,2);assert.equal(b.d.state.players.length,2);assert.ok(a.d.state.start);assert.ok(b.d.state.start);assert.equal(a.d.remote.size,1);assert.equal(b.d.remote.size,1);const [h,g]=a.go('authority()')?[a,b]:[b,a];
h.go("tables[3].rb.applyImpulse(V(13,0,0),V(-2.9,.12,-2.75))")
for(let j=0;j<24;j++){h.tick();g.tick();await new Promise(r=>setTimeout(r,100))}
console.log('host and guest',h.d.tables[3].x,g.d.tables[3].x)
assert.ok(Math.abs(h.d.tables[3].x+2.9)>.12)
assert.ok(Math.abs(h.d.tables[3].x-g.d.tables[3].x)<.35)
h.go("(()=>{const target=[...remote.values()][0];releaseBody(local);releaseBody(target);local.x=target.x=-.9;local.z=-4.2;target.z=-2.45;keys.KeyW=true;camYaw=0})()")
let hostFall=false,guestFall=false
for(let i=0;i<108;i++){
 if(i===22)h.go('keys.KeyW=false')
 h.tick();g.tick()
 hostFall||=!![...h.d.remote.values()][0].hard
 guestFall||=!!g.d.local.hard&&g.d.local.netJoints?.length===36&&g.d.local.shins.every(n=>n.rotationQuaternion)
 await new Promise(r=>setTimeout(r,65))
}
console.log('remote fall and recovery',hostFall,guestFall,g.d.local.hard)
assert.ok(hostFall&&guestFall&&!g.d.local.hard)
h.go("(()=>{const target=[...remote.values()][0];releaseBody(local);releaseBody(target);local.x=target.x=-.9;local.z=-2.6;target.z=-3.38})()")
async function advanceBoth(n){
 for(let i=0;i<n;i++){h.tick();g.tick();await new Promise(r=>setTimeout(r,85))}
}
await advanceBoth(10)
g.go("request('grab',[...remote.values()][0])")
await advanceBoth(10)
assert.ok(h.d.local.pulledBy&&g.go("held===[...remote.values()][0]"))
const z=h.d.local.z
g.go('keys.KeyS=true')
await advanceBoth(18)
g.go('keys.KeyS=false')
console.log('drag distance',z-h.d.local.z)
assert.ok(z-h.d.local.z>.15)
h.go('action()')
await advanceBoth(9)
assert.ok(!h.d.local.pulledBy&&!g.go('held'))
console.log('PASS guest pulled host and host broke free')
h.go("(()=>{const p=props[0];releaseBody(p);p.root.position.set(.5,1.3,-1.6);makeItemBody(p)})()")
await advanceBoth(22)
assert.ok(h.d.props[0].used&&g.d.props[0].used&&!g.d.props[0].root.isEnabled())
console.log('PASS broken cup replicated')
a.element('leave').onclick();b.element('leave').onclick();console.log('PASS two real game clients entered the same match and replicated avatars');process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
