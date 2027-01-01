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
   if(g.positions[3*i]>.14&&y<.814&&g.matricesIndices[i*4]===5&&z<.036){
    const grip=Math.min(1,(.814-y)/.046);
    g.matricesIndices.set([5,11,0,0],i*4);g.matricesWeights.set([1-grip,grip,0,0],i*4);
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
  // A tapered dark inner lip strip follows the jaw at the lower edge.
  // In the rest pose both edges coincide. No extra material or draw call.
  const start=g.positions.length/3;
  const more={positions:[],normals:[],uvs:[],matricesIndices:[],matricesWeights:[],colors:[],indices:[]};
  for(let i=0;i<=16;i++){
   const t=i/8-1,full=1-t*t;
   for(let j=0;j<2;j++){
    more.positions.push(.026*t,1.599-.002*t*t,.1545-.010*t*t);
    more.normals.push(0,0,1);more.uvs.push(0,0);
    more.matricesIndices.push(1,10,0,0);more.matricesWeights.push(1-full*j,full*j,0,0);
    more.colors.push(.08,.018,.016,1)
   }
   if(i){const k=start+2*i;more.indices.push(k-2,k,k-1,k-1,k,k+1)}
  }
  for(const key in more){
   const source=g[key],out=new source.constructor(source.length+more[key].length);
   out.set(source);out.set(more[key],source.length);g[key]=out
  }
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
  solid('linen apron',.89,.85,.76);solid('bow tie',.055,.048,.043);solid('cotton tote',.82,.72,.52);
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
  solid('cotton tote',.81,.72,.54);
  const mat=materials['cotton tote'];
  // A soft canvas bag with folded bottom and an inset top seam.
  const pos=[],idx=[],rows=[[.65,.045,.105,.236],[.69,.070,.130,.250],[.95,.065,.121,.239],[.98,.048,.105,.234]];
  for(const [y,w,d,x] of rows)for(let k=0;k<8;k++){let t=k*Math.PI/4;pos.push(x+Math.sin(t)*w,y,Math.cos(t)*d-.012)}
  for(let j=1;j<rows.length;j++)for(let k=0;k<8;k++){let a=(j-1)*8+k,b=(j-1)*8+(k+1)%8,c=j*8+k,d=j*8+(k+1)%8;idx.push(a,b,d,a,d,c)}
  for(let k=1;k<7;k++)idx.push(0,k+1,k,24,24+k,25+k);
  const bag=new B.Mesh('folded canvas tote',scene),v=new B.VertexData();v.positions=pos;v.indices=idx;v.normals=[];B.VertexData.ComputeNormals(pos,idx,v.normals);v.applyToMesh(bag);bag.material=mat;bag.parent=a.body;bag.isPickable=false;
  const strap=(name,points)=>{const path=points.map(p=>new B.Vector3(...p));let m=B.MeshBuilder.CreateRibbon(name,{pathArray:[path.map(p=>p.add(new B.Vector3(-.012,0,0))),path.map(p=>p.add(new B.Vector3(.012,0,0)))],sideOrientation:B.Mesh.DOUBLESIDE},scene);m.material=mat;m.parent=a.body;m.isPickable=false};
  strap('canvas shoulder strap',[[.16,1.44,-.09],[.19,1.43,.11],[.19,1.21,.156],[.23,.98,.115]]);
  strap('canvas rear strap',[[.16,1.44,-.09],[.19,1.26,-.146],[.23,.98,-.116]]);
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
  a.fingers=new B.TransformNode('finger curl',scene);a.fingers.parent=a.fore[1];a.fingers.position.set(-.018,-.236,0);
  new B.Bone('grip',s,bones[5],B.Matrix.Translation(-.018,-.236,0),null,null,11).linkTransformNode(a.fingers);
  s.computeAbsoluteMatrices(true);
  dress(a,s);a.root.onDisposeObservable.add(()=>s.dispose());
 };
 return api;
}
global.CafeHumans={create,decode};
})(typeof window!=='undefined'?window:globalThis);
