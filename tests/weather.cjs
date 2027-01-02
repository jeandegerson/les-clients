const game=require('./harness.cjs'),assert=require('node:assert/strict');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 assert.equal(r('weatherVisual.drops.length'),144);
 assert.ok(r('weatherVisual.drops.every(d=>d.z<=-2.4&&d.z>=-12.2)'));
 const values=r('Array.from({length:961},(_,i)=>weatherAt(i))');
 assert.ok(values.every(w=>[w.rain,w.cloud,w.wet].every(n=>n>=0&&n<=1)));
 assert.equal(r('JSON.stringify(weatherAt(37))'),r('JSON.stringify(weatherAt(997))'));
 assert.ok(r('weatherAt(0).rain>.7&&weatherAt(400).rain===0&&weatherAt(400).wet>=0'));
 g.element('enter').onclick();r('syncAuthority();updateWeather(35,2000)');
 assert.ok(r('weatherVisual.rain.isEnabled()&&weatherVisual.pools.isEnabled()&&weatherVisual.light.isEnabled()'));
 assert.ok(r('weatherVisual.positions.every(Number.isFinite)&&weatherVisual.positions.some(n=>n!==0)'));
 const prev=r('weatherVisual.updates');r('updateWeather(35.03,2020)');assert.equal(r('weatherVisual.updates'),prev);
 r('updateWeather(500,4000)');assert.ok(r('!weatherVisual.rain.isEnabled()&&!weatherVisual.pools.isEnabled()&&!weatherVisual.light.isEnabled()'));
 assert.ok(r('Math.abs(sun.intensity-.91)<.001&&Math.abs(sky.intensity-.86)<.001&&scene.fogStart===32'));
 // No rain physics or persistent objects; both clients derive it from the existing clock.
 assert.ok(r("!things.some(f=>f.id?.includes('rain'))&&weatherVisual.rain.physicsBody==null&&weatherVisual.pools.physicsBody==null"));
 console.log('PASS shared periodic conditions, sheltered rain, bounded 144 mobile streaks, dry shutdown, original daylight, no physics or extra persistence');
})().catch(e=>{console.error(e);process.exit(1)})
