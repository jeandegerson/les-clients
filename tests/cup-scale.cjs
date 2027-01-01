const assert=require('node:assert/strict'),game=require('./harness.cjs')
;(async()=>{
 const g=await game({mobile:true}),r=g.go;
 const metrics=r(`(()=>{const f=props.find(f=>f.kind==='coffee'),m=f.root.getChildMeshes().find(m=>m!==f.liquid.mesh);
 f.root.computeWorldMatrix(true);m.computeWorldMatrix(true);espressoStream.computeWorldMatrix(true);
 const b=m.getBoundingInfo().boundingBox,s=f.shape.getBoundingBox(),held=f.heldShape.getBoundingBox(),saucer=f.saucer.getBoundingInfo().boundingBox,stream=espressoStream.getBoundingInfo().boundingBox;
 const p=f.root.position;
 return {scale:CUP_SCALE,shellMin:b.minimumWorld.subtract(p).asArray(),shellMax:b.maximumWorld.subtract(p).asArray(),
 shapeMin:s.minimum.asArray(),shapeMax:s.maximum.asArray(),heldMin:held.minimum.asArray(),heldMax:held.maximum.asArray(),saucerRadius:saucer.maximum.x,
 streamBottom:stream.minimumWorld.y,streamTop:stream.maximumWorld.y,cupTop:COFFEE_SPOT.y+CUP.top,mass:f.mass}})()`);
 const close=(a,b,tol=.0001)=>assert(Math.abs(a-b)<tol,`${a} ≠ ${b}`);
 close(metrics.shellMin[1],.035);close(metrics.shellMax[1],.035+(.185-.035)*metrics.scale,.002);
 close(metrics.shapeMin[1],metrics.shellMin[1]);close(metrics.heldMin[1],metrics.shapeMin[1]);
 close(metrics.shapeMax[2],.085*metrics.scale);close(metrics.heldMax[2],metrics.shapeMax[2]);
 close(metrics.saucerRadius,.131*metrics.scale);close(metrics.mass,.36*metrics.scale**3);
 close(metrics.streamBottom,metrics.cupTop,.001);
 assert(metrics.streamTop>metrics.streamBottom);
 for(const n of ['V(0,1,0)','V(.6,.8,0)','V(0,.7,.714).normalize()']){
  const m=r(`(()=>{const n=${n},h=coffeePlane(n,.4),p=coffeePolygon(n,h);return {volume:coffeeVolume(n,h),inside:p.every(v=>v.y>=CUP.bottom-.000001&&v.y<=CUP.top+.000001&&Math.hypot(v.x,v.z)<=CUP.r1+.000001)}})()`);
  close(m.volume,.4,.002);assert(m.inside);
 }
 console.log('PASS espresso proportions, actual mesh, collision body and grace shape, saucer, grip-relative brewing stream, scaled interior volume and preserved base anchor',metrics);
})().catch(e=>{console.error(e);process.exit(1)})
