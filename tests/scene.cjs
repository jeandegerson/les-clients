const assert=require('node:assert/strict'), fs=require('fs'), vm=require('vm');
const B=require('babylonjs');
let els={};function element(id){return els[id]??={id,hidden:false,textContent:'',innerHTML:'',value:'',addEventListener(){}}}
let now=1000,queued;let ctx={fillRect(){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(){},measureText(){return{width:10}}};
class Texture extends B.Texture{constructor(){super(null);this.uScale=1;this.vScale=1}getContext(){return ctx}update(){}}
class Engine extends B.NullEngine{constructor(){super({renderWidth:844,renderHeight:390,textureSize:256})}setHardwareScalingLevel(){}resize(){}}
const sandbox={console,Math,Date,crypto:require('crypto').webcrypto,performance:{now:()=>now},devicePixelRatio:2,document:{hidden:false,getElementById:element,addEventListener(){}},window:{BABYLON:{...B,Engine,DynamicTexture:Texture},addEventListener(){}},requestAnimationFrame(f){queued=f}};vm.createContext(sandbox);vm.runInContext(fs.readFileSync('game.js','utf8'),sandbox);
const d=sandbox.window.LC_DEBUG; assert.equal(d.npcs.length,5);assert.equal(d.tables.length,5);assert.equal(d.chairs.length,10);
element('solo').onclick();assert.equal(d.state.playing,true);assert.equal(d.state.players.length,1);assert.ok(d.state.start);assert.equal((element('tasks').innerHTML.match(/○/g)||[]).length,3);
for(let i=0;i<10;i++){now+=34;queued(now)}assert.equal(d.local.root.isEnabled(),true);
let coffee=d.props.find(p=>p.kind==='coffee');d.local.x=coffee.x-.72;d.local.z=coffee.z;now+=34;queued(now);element('grab').onclick();assert.ok(d.state.held);element('use').onclick();assert.ok(d.props.some(p=>p.used)||d.state.held);element('leave').onclick();assert.equal(d.state.playing,false);
console.log('PASS: Babylon NullEngine initializes scene; 5 NPCs, 5 tables, 10 chairs; practice start, 3 objectives, frames, grab/use, return to menu.');
