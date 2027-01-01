const assert=require('node:assert/strict'),fs=require('node:fs');
require('../human-model.js');
const list=fs.readdirSync('characters').filter(n=>n.endsWith('.bin'));assert.equal(list.length,9);
let total=0;
for(const name of list){const f=fs.readFileSync('characters/'+name),d=global.CafeHumans.decode(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)),n=d.positions.length/3;total+=d.indices.length/3;
 assert(d.indices.every(i=>i<n),name+' index bounds');assert(d.matricesIndices.every(i=>i<10),name+' bone bounds');
 for(let i=0;i<n;i++){const sum=d.matricesWeights.slice(i*4,i*4+4).reduce((a,b)=>a+b);assert(Math.abs(sum-1)<.001,name+' normalized weights')}
}
assert(total<32000);console.log('PASS real human asset decode, index bounds, ten-joint weights and bounded topology',total,'triangles across all assets');
