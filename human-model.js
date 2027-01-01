/* Compact CC0 skinned human meshes; the existing physical joints drive the rig. */
(function(global){
'use strict';
const names=['skin-long','skin-short','jacket','waiter','shoes','hair-curly','hair-short','eyes','brows'];
const files=['skin-young.jpg','skin-mature.jpg','jacket-navy.jpg','jacket-earth.jpg','waiter.jpg','shoes.jpg','hair-curly.png','hair-short.png','eyes.jpg','brows.png'];
const base='characters/';
function decode(buffer){
 const d=new DataView(buffer),n=d.getUint32(4,true),m=d.getUint32(8,true);
 if(d.getUint32(0,false)!==0x48554d31||!n||n>65535||m%3||buffer.byteLength!==12+n*24+m*2)throw Error('Invalid human mesh');
 let p=12;
 const floats=(count,width,read,div)=>{let out=new Float32Array(count);for(let i=0;i<count;i++,p+=width)out[i]=d[read](p,true)/div;return out};
 const positions=floats(n*3,2,'getInt16',10000),normals=floats(n*3,1,'getInt8',127),uvs=floats(n*2,2,'getUint16',65535),matricesIndices=floats(n*4,1,'getUint8',1),matricesWeights=floats(n*4,1,'getUint8',255),rgb=floats(n*3,1,'getUint8',255),colors=new Float32Array(n*4),indices=new Uint16Array(m);
 for(let i=0;i<n;i++){colors.set(rgb.subarray(i*3,i*3+3),i*4);colors[i*4+3]=1}
 for(let i=0;i<m;i++,p+=2)indices[i]=d.getUint16(p,true);
 return {positions,normals,uvs,matricesIndices,matricesWeights,colors,indices};
}
function create(B,scene){
 const meshes={},materials={},geometries={},api={ready:false};
 function material(file){
  const mat=new B.StandardMaterial('human '+file,scene);mat.diffuseColor=new B.Color3(1,1,1);mat.specularColor=new B.Color3(.025,.025,.025);mat.specularPower=20;
  if(file.endsWith('.png')){mat.backFaceCulling=false;mat.transparencyMode=B.Material.MATERIAL_ALPHATEST;mat.alphaCutOff=.42;mat.useAlphaFromDiffuseTexture=true}
  materials[file]=mat;
  return new Promise((resolve,reject)=>{const t=new B.Texture(base+file+'?v=0130',scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,resolve,()=>reject(Error('Human texture '+file)));mat.diffuseTexture=t;t.hasAlpha=file.endsWith('.png');});
 }
 api.load=async()=>{try{await Promise.all([...names.map(async n=>{let r=await fetch(base+n+'.bin?v=0130');if(!r.ok)throw Error(n);meshes[n]=decode(await r.arrayBuffer())}),...files.map(material)]);api.ready=true;return true}catch(e){console.warn('Human assets unavailable',e);return false}};
 // Add one visual hinge without changing the nine physical joints or the
 // network pose array. The skin stays shared across all instances.
 function jawWeights(g){
  for(let i=0;i<g.positions.length/3;i++){
   const x=Math.abs(g.positions[3*i]),y=g.positions[3*i+1],z=g.positions[3*i+2];
   // Curl the four fingers around the crust while leaving the thumb free.
   const fore=g.matricesIndices[i*4],hand=fore===4||fore===5;
   if(hand&&x>.14&&y<.825){
    const u=Math.max(0,Math.min(1,(.825-y)/.062));
    // Continuous weights across each finger, including the dorsal surface.
    // A soft thumb mask retains a natural separate thumb at the grip.
    const thumb=Math.max(0,Math.min(1,(.207-x)/.028))*Math.max(0,Math.min(1,(z-.018)/.039));
    const grip=u*u*(3-2*u)*(1-.78*thumb);
    g.matricesIndices.set([fore,fore===5?11:12,0,0],i*4);g.matricesWeights.set([1-grip,grip,0,0],i*4);
   }
   if(y<1.54||y>1.609||z<.062||x>.078)continue;
   const unit=v=>Math.max(0,Math.min(1,v));
   const chin=unit((y-1.54)/.028)*unit((z-.062)/.057)*unit((.078-x)/.047);
   const lower=unit((1.601-y)/(.003+x*.33));
   const weight=chin*lower;
   if(!weight)continue;
   g.matricesIndices.set([1,10,0,0],4*i);
   g.matricesWeights.set([1-weight,weight,0,0],4*i)
  }
  // The MakeHuman head ends at the underside of the jaw. Blend a real
  // neck into the torso so turns and seated poses never expose the chair
  // upholstery through the open collar. Shared skin atlas, no extra draw.
  const start=g.positions.length/3;
  const more={positions:[],normals:[],uvs:[],matricesIndices:[],matricesWeights:[],colors:[],indices:[]};
  const add=(x,y,z,nx,ny,nz,u,v,b0,b1,w,r=1,gg=1,b=1)=>{
   more.positions.push(x,y,z);more.normals.push(nx,ny,nz);more.uvs.push(u,v);
   more.matricesIndices.push(b0,b1,0,0);more.matricesWeights.push(1-w,w,0,0);more.colors.push(r,gg,b,1);
  };
  const rings=[[1.36,.103,.086,.012,0],[1.42,.078,.071,.010,.08],[1.48,.061,.061,.012,.46],[1.525,.054,.056,.009,.88],[1.554,.046,.046,.008,1]],n=16;
  for(const [y,rx,rz,cz,w] of rings)for(let k=0;k<n;k++){
   const t=k*2*Math.PI/n,xx=Math.cos(t),zz=Math.sin(t);
   add(rx*xx,y,cz+rz*zz,xx,0,zz,.365+.018*xx,.922+.008*zz,0,1,w,.96,.94,.92)
  }
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){
   const a=start+j*n+k,b=start+j*n+(k+1)%n,c=a+n,d=b+n;more.indices.push(a,b,c,b,d,c)
  }
  // Rounded, recessed lip interior: it follows the actual mandible rather
  // than unfolding a pitch-black geometric wedge over the face.
  const mouth=start+more.positions.length/3;
  for(let i=0;i<=16;i++){
   const t=i/8-1,full=1-t*t;
   for(let j=0;j<2;j++){
    const x=.0235*t,y=1.599-.002*t*t,z=.1515-.009*t*t;
    add(x,y,z,0,0,1,.87,.48,1,10,full*j,.27+.045*j,.105+.035*j,.10+.025*j)
   }
   if(i){const k=mouth+2*i;more.indices.push(k-2,k,k-1,k-1,k,k+1)}
  }
  // A narrow, warm upper tooth edge behind the upper lip. Hidden at rest
  // and increasingly exposed as the jaw opens.
  const teeth=start+more.positions.length/3;
  for(let i=0;i<=12;i++){
   const t=i/6-1,full=1-t*t;
   for(const j of [0,1])add(.0175*t,1.5986-.0032*j*full,.1527-.007*t*t,0,0,1,.88,.55,1,10,0,.84,.92,.94);
   if(i){const k=teeth+2*i;more.indices.push(k-2,k,k-1,k-1,k,k+1)}
  }
  for(const key in more){
   const source=g[key],out=new source.constructor(source.length+more[key].length);
   out.set(source);out.set(more[key],source.length);g[key]=out
  }
 }
 function shirtBacking(g){
  const start=g.positions.length/3,more={positions:[],normals:[],uvs:[],matricesIndices:[],matricesWeights:[],colors:[],indices:[]};
  // A curved chest lining under the open lapels leaves a normal shallow
  // neckline instead of exposing the entire torso or a hole in the mesh.
  const rows=[[1.29,.081,.109],[1.35,.076,.106],[1.40,.068,.098],[1.446,.060,.084]];
  for(let j=0;j<rows.length;j++)for(let k=0;k<=8;k++){
   const [y,w,z]=rows[j],t=k/4-1;
   more.positions.push(t*w,y-(j===3?.014*(1-t*t):0),z-.015*t*t);
   more.normals.push(0,.10,1);more.uvs.push(.59+.01*t,.90+.009*j);
   more.matricesIndices.push(0,0,0,0);more.matricesWeights.push(1,0,0,0);
   const shade=.92+.045*Math.cos(t*Math.PI);more.colors.push(shade,shade,shade,1);
   if(j&&k){const i=start+j*9+k;more.indices.push(i-10,i,i-9,i-10,i-1,i)}
  }
  for(const key in more){const source=g[key],out=new source.constructor(source.length+more[key].length);out.set(source);out.set(more[key],source.length);g[key]=out}
 }
 function mesh(a,skeleton,name,file,geometry=meshes[name]){
  const m=new B.Mesh('human '+name,scene);
  let shared=geometries[name];
  // All actors of a model reuse the same immutable vertex/index buffers;
  // each keeps its own joint transforms and skeleton.
  if(!shared||shared.isDisposed()){
   if(name.startsWith('skin-')&&!geometry.hasJaw){
    jawWeights(geometry);Object.defineProperty(geometry,'hasJaw',{value:true})
   }
   if(name==='jacket'&&!geometry.hasBacking){shirtBacking(geometry);Object.defineProperty(geometry,'hasBacking',{value:true})}
   const data=new B.VertexData();Object.assign(data,geometry);
   shared=geometries[name]=new B.Geometry('human asset '+name,scene,data,false)
  }
  shared.applyToMesh(m);
  m.parent=a.body;m.skeleton=skeleton;m.numBoneInfluencers=4;m.computeBonesUsingShaders=true;m.material=materials[file];m.isPickable=false;m.alwaysSelectAsActiveMesh=false;
  // The ragdoll may fall beyond the standing mesh's original bounds.
  m.refreshBoundingInfo();m.doNotSyncBoundingInfo=false;return m;
 }
 function solid(name,r,g,b){
  if(materials[name])return;const m=new B.StandardMaterial(name,scene);m.diffuseColor=new B.Color3(r,g,b);m.specularColor=new B.Color3(.02,.02,.02);m.backFaceCulling=false;materials[name]=m;
 }
 function apron(a,skeleton){
  solid('linen apron',.89,.85,.76);solid('bow tie',.055,.048,.043);solid('cotton tote',.64,.55,.39);
  const row=[ [.89,.163,.124],[.70,.177,.145],[.53,.192,.17],[.37,.202,.176]],pos=[],idx=[],bones=[],weights=[],uv=[],colors=[];
  for(let j=0;j<row.length;j++){const [y,w,z]=row[j];for(let k=0;k<5;k++){
   const x=(k-2)*w/2;pos.push(x,y,z-(Math.abs(x)/w)*.025+(k%2)*.007);uv.push(k/4,j/3);
   bones.push(0,6,7,0);const t=j===0?0:j===1?.63:1,left=(2-k)/4+.5;weights.push(1-t,t*left,t*(1-left),0);colors.push(1,1,1,1);
   if(j&&k){const i=j*5+k;idx.push(i-6,i-5,i,i-6,i,i-1)}
  }}
  const normals=[];B.VertexData.ComputeNormals(pos,idx,normals);mesh(a,skeleton,'apron','linen apron',{positions:pos,normals,uvs:uv,indices:idx,matricesIndices:bones,matricesWeights:weights,colors});
  const tie=new B.Mesh('black bow tie',scene),v=new B.VertexData();v.positions=[-.054,1.434,.123,-.052,1.395,.139,0,1.414,.145,.054,1.434,.123,.052,1.395,.139];v.indices=[0,1,2,2,4,3];v.normals=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);v.applyToMesh(tie);tie.material=materials['bow tie'];tie.parent=a.body;tie.isPickable=false;
 }
 function tote(a){
  solid('cotton tote',.64,.55,.39);
  const mat=materials['cotton tote'];mat.specularColor=new B.Color3(0,0,0);
  // A soft canvas bag with folded bottom and an inset top seam.
  const pos=[],idx=[],colors=[],rows=[[.65,.035,.093,.224],[.69,.057,.112,.235],[.81,.061,.116,.231],[.94,.054,.111,.224],[.98,.037,.097,.221]];
  for(const [y,w,d,x] of rows)for(let k=0;k<8;k++){let t=k*Math.PI/4;pos.push(x+Math.sin(t)*w,y,Math.cos(t)*d-.012);const tint=.88+.08*Math.sin(t+.9)+.035*Math.sin(k*2.8+y*14);colors.push(tint,tint,tint,1)}
  for(let j=1;j<rows.length;j++)for(let k=0;k<8;k++){let a=(j-1)*8+k,b=(j-1)*8+(k+1)%8,c=j*8+k,d=j*8+(k+1)%8;idx.push(a,b,d,a,d,c)}
  for(let k=1;k<7;k++)idx.push(0,k+1,k,32,32+k,33+k);
  const bag=new B.Mesh('folded canvas tote',scene),v=new B.VertexData();v.positions=pos;v.indices=idx;v.colors=colors;v.normals=[];B.VertexData.ComputeNormals(pos,idx,v.normals);v.applyToMesh(bag);bag.material=mat;bag.parent=a.body;bag.isPickable=false;
  const strap=(name,points)=>{const path=points.map(p=>new B.Vector3(...p));let m=B.MeshBuilder.CreateRibbon(name,{pathArray:[path.map(p=>p.add(new B.Vector3(-.012,0,0))),path.map(p=>p.add(new B.Vector3(.012,0,0)))],sideOrientation:B.Mesh.DOUBLESIDE},scene);m.material=mat;m.parent=a.body;m.isPickable=false};
  strap('canvas shoulder strap',[[.16,1.44,-.075],[.175,1.432,.085],[.192,1.32,.122],[.196,1.17,.135],[.224,.98,.086]]);
  strap('canvas rear strap',[[.16,1.44,-.075],[.182,1.36,-.106],[.195,1.19,-.128],[.218,.98,-.105]]);
 }
 // The same anatomical mesh and texture set is used by every person,
 // including pavement walkers. Only clothing/hair combinations vary.
 const appearances=[
  {mature:true,earth:true,short:true},
  {mature:false,earth:false,short:false},
  {mature:false,earth:true,short:true},
  {mature:true,earth:false,short:true},
  {mature:false,earth:true,short:false}
 ];
 function dress(a,s){
  for(const old of a.body.getChildMeshes())old.dispose(false,false);
  const waiter=a.waiter,npc=a.id==='npc0',look=appearances[a.appearance];
  const mature=waiter||(look?look.mature:npc),earth=!waiter&&(look?look.earth:npc||a.style%3===0);
  const short=waiter||(look?look.short:mature||earth);
  mesh(a,s,waiter?'skin-short':'skin-long',mature?'skin-mature.jpg':'skin-young.jpg');
  mesh(a,s,waiter?'waiter':'jacket',waiter?'waiter.jpg':earth?'jacket-earth.jpg':'jacket-navy.jpg');
  mesh(a,s,'shoes','shoes.jpg');const hair=short?'hair-short':'hair-curly';mesh(a,s,hair,hair+'.png');mesh(a,s,'eyes','eyes.jpg');mesh(a,s,'brows','brows.png');
  if(waiter)apron(a,s);else if(!earth)tote(a);
  a.human={skeleton:s,appearance:a.appearance,triangles:a.body.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0)};
 }
 api.restyle=a=>{if(!api.ready)return;if(!a.human)api.apply(a);else if(a.human.appearance!==a.appearance)dress(a,a.human.skeleton)};
 api.apply=a=>{
  if(!api.ready||a.human)return;
  const s=new B.Skeleton('human rig '+a.id,'human-'+a.id,scene);
  const root=new B.Bone('torso',s,null,B.Matrix.Identity(),null,null,0);
  a.head.scaling.setAll(1);
  const nodes=[a.head,...a.arms,...a.fore,...a.legs,...a.shins],parents=[0,0,0,2,3,0,0,6,7],bones=[root];
  for(let i=0;i<nodes.length;i++){const n=nodes[i],bone=new B.Bone(n.name+' '+i,s,bones[parents[i]],B.Matrix.Translation(n.position.x,n.position.y,n.position.z),null,null,i+1);bone.linkTransformNode(n);bones.push(bone)}
  a.jaw=new B.TransformNode('jaw',scene);a.jaw.parent=a.head;a.jaw.position.set(0,.101,.046);
  new B.Bone('mandible',s,bones[1],B.Matrix.Translation(0,.101,.046),null,null,10).linkTransformNode(a.jaw);
  a.fingers=new B.TransformNode('finger curl',scene);a.fingers.parent=a.fore[1];a.fingers.position.set(-.018,-.222,0);
  new B.Bone('grip',s,bones[5],B.Matrix.Translation(-.018,-.222,0),null,null,11).linkTransformNode(a.fingers);
  a.leftFingers=new B.TransformNode('left finger curl',scene);a.leftFingers.parent=a.fore[0];a.leftFingers.position.set(.018,-.222,0);
  new B.Bone('left grip',s,bones[4],B.Matrix.Translation(.018,-.222,0),null,null,12).linkTransformNode(a.leftFingers);
  s.computeAbsoluteMatrices(true);
  dress(a,s);a.root.onDisposeObservable.add(()=>s.dispose());
 };
 return api;
}
global.CafeHumans={create,decode};
})(typeof window!=='undefined'?window:globalThis);
