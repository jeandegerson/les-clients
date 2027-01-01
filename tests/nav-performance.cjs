const assert=require('node:assert/strict'),game=require('./harness.cjs');
(async()=>{
 const g=await game({mobile:true}),r=g.go;
 // Reference is the original v0.19 planner, including exactly its nearest
 // cell tie breaks and diagonal corner restriction. Compare full paths.
 r(`globalThis.originalServiceRoute=function(a,x,z){
 const step=.26,x0=-4.68,z0=-5.18,nx=37,nz=48,N=nx*nz;
 const X=i=>x0+(i%nx)*step,Z=i=>z0+Math.floor(i/nx)*step;
 const open=new Uint8Array(N),prev=new Int16Array(N);prev.fill(-2);
 let start=-1,goal=-1,ds=Infinity,dg=Infinity;
 for(let i=0;i<N;i++){
  const px=X(i),pz=Z(i);
  if(!pass(px,pz)||pieces.some(f=>!f.down&&Math.hypot(px-f.x,pz-f.z)<(f.table?.79:.46))||
     people().some(o=>o!==a&&!o.hard&&Math.hypot(px-o.x,pz-o.z)<.44))continue;
  open[i]=1;
  const s=(px-a.x)**2+(pz-a.z)**2,g=(px-x)**2+(pz-z)**2;
  if(s<ds){ds=s;start=i}if(g<dg){dg=g;goal=i}
 }
 if(start<0||goal<0||dg>.45)return [];
 const queue=[start];prev[start]=-1;
 for(let k=0;k<queue.length&&prev[goal]===-2;k++){
  const i=queue[k],cx=i%nx,cz=Math.floor(i/nx);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   if(cx+dx<0||cx+dx>=nx||cz+dz<0||cz+dz>=nz)continue;
   const j=i+dx+dz*nx;if(!open[j]||prev[j]!==-2)continue;
   if(dx&&dz&&(!open[i+dx]||!open[i+dz*nx]))continue;
   prev[j]=i;queue.push(j)
  }
 }
 if(prev[goal]===-2)return [];
 const path=[];for(let j=goal;j!==-1;j=prev[j])path.push([X(j),Z(j)]);
 return path.reverse()
 };
 globalThis.w=npcs.find(n=>n.waiter);
 globalThis.destinations=[[0,-3.7],[-3.4,-4.5],[3.6,5.5],[-3.2,6.2],[1.9,-4.6],[-1.4,2.1],[8,8]];
 globalThis.routes=fun=>destinations.map(p=>fun(w,...p));
 `);
 const compare=()=>assert(r('JSON.stringify(routes(serviceRoute))===JSON.stringify(routes(originalServiceRoute))'));
 compare();
 r('chairs[4].x=0;chairs[4].z=-.13;tables[3].x=-1.4;tables[3].z=-4.4;local.x=.12;local.z=1.1;w.x=.2;w.z=-3.4');
 compare();
 r('chairs[4].down=true;local.hard=true;tables[3].x=-2.9;tables[3].z=-2.75;w.x=1.84;w.z=5.1');
 compare();
 for(let k=0;k<3;k++)r('routes(serviceRoute);routes(originalServiceRoute)');
 const bench=(fn)=>{const t=process.hrtime.bigint();for(let i=0;i<20;i++)r('routes('+fn+')');return Number(process.hrtime.bigint()-t)/1e6};
 const old=bench('originalServiceRoute'),fast=bench('serviceRoute');
 console.log('PASS 21 exact path comparisons during moving/tipped obstacles and actor changes. 140 routes each: original '+old.toFixed(1)+'ms, optimized '+fast.toFixed(1)+'ms, '+(old/fast).toFixed(2)+'x faster');
})().catch(e=>{console.error(e);process.exit(1)});
