const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),B=require('babylonjs'),supabase=require('@supabase/supabase-js');
function game(){let els={},now=1000,queued;function element(id){return els[id]??={id,hidden:false,textContent:'',innerHTML:'',value:'',addEventListener(){}}}let ctx={fillRect(){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(){},measureText(){return{width:10}}};class Texture extends B.Texture{constructor(){super(null)}getContext(){return ctx}update(){}}class Engine extends B.NullEngine{constructor(){super({renderWidth:844,renderHeight:390,textureSize:256})}setHardwareScalingLevel(){}resize(){}}
let w={BABYLON:{...B,Engine,DynamicTexture:Texture},supabase,addEventListener(){}};let s={console,Math,Date,crypto:require('crypto').webcrypto,performance:{now:()=>now},devicePixelRatio:2,document:{hidden:false,getElementById:element,addEventListener(){}},window:w,supabase,requestAnimationFrame(f){queued=f}};vm.createContext(s);vm.runInContext(fs.readFileSync('config.js','utf8'),s);s.LC_CONFIG=w.LC_CONFIG;vm.runInContext(fs.readFileSync('game.js','utf8'),s);return{run:code=>vm.runInContext(code,s),element,d:w.LC_DEBUG,tick(){now+=134;queued(now)}}}
(async()=>{let a=game(),b=game(),code='TEST'+Date.now().toString(36).toUpperCase();for(let g of [a,b]){g.element('room').value=code;g.element('join').onclick()}
let until=Date.now()+12000;while(Date.now()<until&&(!(a.d.state.start&&b.d.state.start)||a.d.remote.size!==1||b.d.remote.size!==1)){a.tick();b.tick();await new Promise(r=>setTimeout(r,140))}
console.log('match state',a.d.state,b.d.state,'remote count',a.d.remote.size,b.d.remote.size);assert.equal(a.d.state.players.length,2);assert.equal(b.d.state.players.length,2);assert.ok(a.d.state.start);assert.ok(b.d.state.start);assert.equal(a.d.remote.size,1);assert.equal(b.d.remote.size,1);a.run("local.x=-2.9;local.z=-3.56;local.vz=2;walk(.033)")
assert.ok(a.d.tables[3].down)
for(let i=0;i<15&&!b.d.tables[3].down;i++){a.tick();b.tick();await new Promise(r=>setTimeout(r,100))}
assert.ok(b.d.tables[3].down)
a.run("local.x=-1.98;local.z=-3.24;local.rebound=0;local.vz=2;walk(.033)")
assert.ok(a.d.chairs[6+1].down)
a.run("local.x=0;local.z=3;local.rebound=0;local.vz=2;npcs[4].x=0;npcs[4].z=3.5;walk(.033)")
assert.ok(a.d.npcs[4].hard)
a.run("local.x=0;local.z=2;local.rebound=0;local.vz=2;const peer=Array.from(remote.values())[0];peer.x=0;peer.z=2.5;walk(.033)")
for(let i=0;i<18&&!b.d.local.hard;i++){await new Promise(r=>setTimeout(r,100))}
assert.ok(b.d.local.hard)
console.log('PASS shared table fall, chair, waiter and remote player knockdown')
a.element('leave').onclick();b.element('leave').onclick();console.log('PASS two real game clients entered the same match and replicated avatars');process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
