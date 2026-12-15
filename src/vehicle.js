import * as THREE from 'three';

export function createVehicle(scene){
 const root=new THREE.Group();scene.add(root);
 const shell=new THREE.Group();root.add(shell);
 const paint=new THREE.MeshStandardMaterial({color:0xb72d24,metalness:.78,roughness:.2});
 const paintDark=new THREE.MeshStandardMaterial({color:0x741b19,metalness:.65,roughness:.26});
 const carbon=new THREE.MeshStandardMaterial({color:0x10151a,metalness:.35,roughness:.42});
 const glass=new THREE.MeshPhysicalMaterial({color:0x102536,metalness:.22,roughness:.1,transparent:true,opacity:.91,clearcoat:1});
 const rubber=new THREE.MeshStandardMaterial({color:0x080a0c,roughness:.88});
 const rim=new THREE.MeshStandardMaterial({color:0xc4d0d8,metalness:.96,roughness:.17});
 const rimDark=new THREE.MeshStandardMaterial({color:0x343d46,metalness:.8,roughness:.3});
 const chrome=new THREE.MeshStandardMaterial({color:0x9caab4,metalness:.95,roughness:.2});
 const led=new THREE.MeshStandardMaterial({color:0xeaf7ff,emissive:0xc4e8ff,emissiveIntensity:2.2});
 const redLed=new THREE.MeshStandardMaterial({color:0xff2820,emissive:0xc20a05,emissiveIntensity:2});
 const amber=new THREE.MeshStandardMaterial({color:0xffb52c,emissive:0xff8a10,emissiveIntensity:1.2});
 const seatMat=new THREE.MeshStandardMaterial({color:0x171c22,roughness:.8});
 const floorMat=new THREE.MeshStandardMaterial({color:0x090d12,roughness:.95});
 function box(w,h,l,mat,x,y,z,target=shell){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;target.add(m);return m}
 function cyl(rt,rb,h,segments,mat,x,y,z,target=shell){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),mat);m.position.set(x,y,z);m.castShadow=true;target.add(m);return m}
 function panel(points,mat,z){const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.018,bevelThickness:.018});const m=new THREE.Mesh(geo,mat);m.position.z=z;m.castShadow=true;m.receiveShadow=true;shell.add(m);return m}

 // Low, wide silhouette with a sculpted lower sill and separate upper body line.
 box(1.9,.26,4.18,carbon,0,.62,0);
 box(1.98,.34,3.8,paint,0,.83,-.02);
 box(1.9,.18,1.42,paint,0,1.02,1.12); // long bonnet
 box(1.82,.17,.76,paint,0,1.04,-1.56); // rear deck
 box(1.84,.12,2.52,paintDark,0,.66,-.02);
 // Front and rear shoulders, lower side sculpting and skirts.
 for(const side of [-1,1]){
  const shoulder=box(.12,.22,2.78,paint,side*.91,.94,-.02);shoulder.rotation.z=side*.035;
  box(.1,.17,2.65,carbon,side*.97,.57,-.03);
  box(.025,.055,1.12,paintDark,side*1.005,.83,-.22);
  box(.045,.065,.34,chrome,side*1.018,.98,-.53);
  box(.13,.11,.25,carbon,side*1.035,1.32,.34);
  // Door lower blade and rear-quarter vent.
  const blade=box(.035,.12,.92,paintDark,side*.995,.72,-.53);blade.rotation.x=-.04;
  for(let i=0;i<3;i++)box(.025,.025,.18,chrome,side*1.015,.82,-1.12+i*.11);
 }
 // Fastback cabin: roof, sloped windshield, rear glass and framed side glazing.
 box(1.49,.13,1.58,paint,0,1.67,-.29);
 const wind=box(1.45,.045,.66,glass,0,1.43,.67);wind.rotation.x=-.55;
 const rearWind=box(1.4,.045,.56,glass,0,1.42,-1.12);rearWind.rotation.x=.58;
 for(const side of [-1,1]){
  const sideGlass=box(.035,.38,1.25,glass,side*.765,1.43,-.25);
  box(.065,.48,.075,paint,side*.77,1.43,.39);
  box(.065,.48,.075,paint,side*.77,1.43,-.88);
  box(.055,.5,.065,paintDark,side*.77,1.43,-.23);
  box(.055,.09,.19,carbon,side*.83,1.38,.26);
  // wing mirrors with a metallic mirror face
  const mirror=box(.19,.12,.25,carbon,side*1.08,1.39,.33);mirror.rotation.z=side*.12;
  box(.15,.065,.015,chrome,side*1.08,1.4,.46);
 }
 // Front fascia: layered bumper, wide grille, mesh-like vertical bars, splitter and intake ducts.
 box(1.98,.23,.22,carbon,0,.59,2.02);
 box(1.68,.22,.07,carbon,0,.82,2.055);
 box(1.14,.19,.045,floorMat,0,.81,2.1);
 for(let x=-.51;x<=.51;x+=.085)box(.025,.16,.025,chrome,x,.81,2.13);
 box(1.98,.065,.32,carbon,0,.49,2.05);
 box(1.7,.045,.34,paintDark,0,.51,2.12);
 for(const side of [-1,1]){
  box(.39,.14,.07,led,side*.72,1.04,2.015);
  box(.28,.055,.05,amber,side*.72,.91,2.035);
  box(.3,.13,.06,carbon,side*.72,.72,2.055);
  box(.18,.06,.035,led,side*.72,.72,2.09);
 }
 // Rear bumper and continuous LED tail-light signature.
 box(1.98,.2,.22,carbon,0,.59,-2.02);
 box(1.78,.11,.06,redLed,0,1.01,-1.985);
 for(const side of [-1,1]){box(.42,.14,.06,redLed,side*.68,1.02,-1.99);box(.28,.07,.07,amber,side*.7,.86,-2.02)}
 box(1.72,.1,.25,carbon,0,.48,-2.08);
 box(1.5,.055,.18,paintDark,0,.44,-2.15);
 for(const x of [-.61,-.43,.43,.61]){const ex=cyl(.075,.085,.16,16,chrome,x,.53,-2.17);ex.rotation.x=Math.PI/2;const inner=cyl(.05,.05,.165,16,floorMat,x,.53,-2.17);inner.rotation.x=Math.PI/2}
 // Hood creases, twin vents, front badge and subtle center ridge.
 for(const side of [-1,1]){
  const crease=box(.025,.018,1.12,paintDark,side*.61,1.12,1.12);crease.rotation.x=-.018;
  box(.16,.035,.42,carbon,side*.43,1.125,1.25);
  for(let i=0;i<3;i++)box(.018,.012,.34,chrome,side*(.43-.045+i*.045),1.147,1.25);
 }
 cyl(.075,.075,.025,24,chrome,0,1.13,1.91).rotation.x=Math.PI/2;
 // Sport rear wing, pedestal mounts and end plates.
 for(const side of [-1,1]){box(.055,.28,.09,carbon,side*.62,1.29,-1.75);box(.07,.24,.1,carbon,side*.78,1.29,-1.75)}
 box(1.82,.075,.38,carbon,0,1.43,-1.78);
 box(1.7,.025,.32,paint,0,1.48,-1.78);
 // Interior visible through glass: dashboard, seats, headrests and steering wheel.
 box(1.28,.13,.35,carbon,0,1.18,.52);
 box(1.12,.08,.28,floorMat,0,1.12,.29);
 for(const x of [-.39,.39]){
  const seat=box(.38,.4,.42,seatMat,x,1.23,-.52);seat.rotation.x=-.12;
  const back=box(.39,.42,.13,seatMat,x,1.47,-.72);back.rotation.x=-.12;
  box(.25,.16,.12,seatMat,x,1.73,-.76);
 }
 const wheelGroup=new THREE.Group();wheelGroup.position.set(-.42,1.34,.39);shell.add(wheelGroup);
 const steering=new THREE.Mesh(new THREE.TorusGeometry(.14,.018,8,24),chrome);wheelGroup.add(steering);
 // Wheels: rubber sidewalls, dark barrels, machined multi-spoke rims and brake hardware.
 const wheels=[];
 for(const z of [1.32,-1.32])for(const x of [-.93,.93]){
  const steer=new THREE.Group();steer.position.set(x,.47,z);root.add(steer);
  const spin=new THREE.Group();steer.add(spin);
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.405,.405,.31,40),rubber);tire.rotation.z=Math.PI/2;tire.castShadow=true;spin.add(tire);
  const sidewall=new THREE.Mesh(new THREE.TorusGeometry(.315,.035,8,40),rubber);sidewall.rotation.y=Math.PI/2;sidewall.position.x=.158*Math.sign(x);spin.add(sidewall);
  const hub=new THREE.Group();hub.rotation.z=Math.PI/2;spin.add(hub);
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.275,.275,.32,32),rimDark);hub.add(barrel);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(.205,.205,.325,32),chrome);hub.add(disc);
  for(let n=0;n<10;n++){
   const a=n*Math.PI/5;
   const spoke=box(.055,.31,.045,rim,Math.cos(a)*.12,Math.sin(a)*.12,0,hub);
   spoke.rotation.z=a;
  }
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.34,24),carbon);hub.add(cap);
  const caliper=box(.08,.2,.07,paintDark,.22,0,.02,hub);caliper.rotation.z=.2;
  wheels.push({steer,spin,front:z>0,x,z});
 }
 // Pronounced wheel arches and slim fender lips.
 for(const z of [1.32,-1.32])for(const x of [-.93,.93]){
  const arch=new THREE.Mesh(new THREE.TorusGeometry(.45,.065,10,40,Math.PI),paintDark);
  arch.rotation.z=0;arch.position.set(x,.48,z);shell.add(arch);
  const lip=new THREE.Mesh(new THREE.TorusGeometry(.455,.018,6,40,Math.PI),chrome);
  lip.rotation.z=0;lip.position.set(x,.49,z);shell.add(lip);
 }

 // Load a genuine textured sports-car GLB. Keep the procedural model as a
 // fallback so the game remains playable if the external asset cannot load.
 let importedMaterials=[],importedRoot=null,importedBaseY=0,selectedTint=0xffffff;
 async function loadRealCar(){
  try{
   const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/loaders/GLTFLoader.js');
   const loader=new GLTFLoader();
   const asset='https://cdn.mint.gg/owned-artifacts/a48562173ee793d79703636cb0ccc623ae9b75bd3299837797fbad45f7dc6946';
   const gltf=await new Promise((resolve,reject)=>loader.load(asset,resolve,undefined,reject));
   const sourceMeshes=[];
   gltf.scene.updateMatrixWorld(true);
   gltf.scene.traverse(o=>{if(o.isMesh){const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);sourceMeshes.push({geometry:g,material:o.material})}});
   if(!sourceMeshes.length)throw new Error('GLB contains no mesh');
   const modelRoot=new THREE.Group();
   const scale=2.37;
   const allBoxes=sourceMeshes.map(x=>{x.geometry.computeBoundingBox();return x.geometry.boundingBox});
   const minY=Math.min(...allBoxes.map(b=>b.min.y));
   const maxX=Math.max(...allBoxes.map(b=>b.max.x));
   const minX=Math.min(...allBoxes.map(b=>b.min.x));
   const minZ=Math.min(...allBoxes.map(b=>b.min.z));
   const maxZ=Math.max(...allBoxes.map(b=>b.max.z));
   const sizeX=maxX-minX,sizeZ=maxZ-minZ;
   const wheelX=sizeX*.36,wheelZ=sizeZ*.295;
   const firstBox=allBoxes[0],wheelY=minY+(firstBox.max.y-firstBox.min.y)*.28;
   const centers=[];
   for(const z of [wheelZ,-wheelZ])for(const x of [-wheelX,wheelX])centers.push({x,y:wheelY,z});
   const wheelParts=centers.map(()=>[]);
   for(const item of sourceMeshes){
    const src=item.geometry.index?item.geometry.toNonIndexed():item.geometry;
    const attrs=Object.keys(src.attributes).filter(k=>['position','normal','uv','uv1','color','tangent'].includes(k));
    const buckets={body:Object.fromEntries(attrs.map(k=>[k,[]]))};
    centers.forEach((_,i)=>buckets['w'+i]=Object.fromEntries(attrs.map(k=>[k,[]])));
    const pos=src.attributes.position;
    for(let i=0;i<pos.count;i+=3){
     const cx=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3;
     const cy=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3;
     const cz=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;
     let wi=-1,best=Infinity;
     centers.forEach((c,j)=>{
      const axial=Math.abs(cx-c.x),radial=Math.hypot(cy-c.y,cz-c.z);
      const score=axial*2+Math.abs(radial-.16);
      if(axial<.105&&radial>.075&&radial<.235&&Math.abs(cz-c.z)<.17&&score<best){best=score;wi=j}
     });
     const bucket=wi<0?buckets.body:buckets['w'+wi];
     for(const k of attrs){const a=src.attributes[k];for(let v=0;v<3;v++)for(let n=0;n<a.itemSize;n++)bucket[k].push(a.array[(i+v)*a.itemSize+n])}
    }
    const makeGeometry=(data,offset=null)=>{
     const g=new THREE.BufferGeometry();
     for(const k of attrs){const a=src.attributes[k],arr=data[k];if(arr.length)g.setAttribute(k,new THREE.BufferAttribute(new a.array.constructor(arr),a.itemSize,a.normalized))}
     if(g.attributes.position){if(offset){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)-offset.x,p.getY(i)-offset.y,p.getZ(i)-offset.z)}g.computeBoundingSphere()}
     return g;
    };
    const bodyGeo=makeGeometry(buckets.body);
    if(bodyGeo.attributes.position.count){const bodyMesh=new THREE.Mesh(bodyGeo,item.material);bodyMesh.castShadow=true;bodyMesh.receiveShadow=true;modelRoot.add(bodyMesh)}
    centers.forEach((c,j)=>{
     const geo=makeGeometry(buckets['w'+j],c);
     if(geo.attributes.position.count)wheelParts[j].push({geometry:geo,material:item.material});
    });
    if(!importedMaterials.includes(item.material))importedMaterials.push(item.material);
   }
   modelRoot.scale.setScalar(scale);
   importedBaseY=-minY*scale;modelRoot.position.y=importedBaseY;importedRoot=modelRoot;
   root.add(modelRoot);
   wheels.forEach(w=>root.remove(w.steer));wheels.length=0;
   centers.forEach((c,i)=>{
    const steer=new THREE.Group();
    steer.position.set(c.x*scale,(c.y-minY)*scale,c.z*scale);
    root.add(steer);
    const spin=new THREE.Group();steer.add(spin);
    wheelParts[i].forEach(part=>{const mesh=new THREE.Mesh(part.geometry,part.material);mesh.castShadow=true;mesh.receiveShadow=true;spin.add(mesh)});
    wheels.push({steer,spin,front:c.z>0,x:c.x*scale,z:c.z*scale,baseY:(c.y-minY)*scale});
   });
   importedMaterials.forEach(m=>{if(m.color)m.color.setHex(selectedTint)});
   shell.visible=false;
  }catch(err){console.warn('Real car model unavailable; using procedural fallback.',err)}
 }
 loadRealCar();

 return{
  root,body:shell,shell,wheels,paint,
  update(dt,p,impact,terrainHeight=()=>0){
   const cx=p.position.x,cz=p.position.z,centerY=terrainHeight(cx,cz),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
   root.position.set(cx,centerY,cz);root.rotation.y=p.yaw;
   const heights=wheels.map(w=>{const wx=c*w.x+s*w.z,wz=-s*w.x+c*w.z;return terrainHeight(cx+wx,cz+wz)-centerY});
   const front=(heights[0]+heights[1])*.5,rear=(heights[2]+heights[3])*.5,left=(heights[0]+heights[2])*.5,right=(heights[1]+heights[3])*.5;
   const avg=heights.reduce((a,b)=>a+b,0)*.25,susp=p.suspension.reduce((a,b)=>a+b,0)*.25;
   shell.position.y=avg-susp*.55;shell.rotation.x=p.pitch-Math.atan2(front-rear,2.64);shell.rotation.z=-p.roll+Math.atan2(right-left,1.86);if(importedRoot){importedRoot.position.y=importedBaseY+avg-susp*.55;importedRoot.rotation.x=shell.rotation.x;importedRoot.rotation.z=shell.rotation.z;}
   wheels.forEach((w,i)=>{w.steer.rotation.y=w.front?p.steer:0;w.spin.rotation.x-=p.wheelOmega[i]*dt;w.steer.position.y=(w.baseY??.47)+heights[i]+p.suspension[i]});
  },
  setColor(hex){paint.color.setHex(hex);paintDark.color.setHex(new THREE.Color(hex).multiplyScalar(.55).getHex());selectedTint=hex===0xb72d24?0xffffff:hex;importedMaterials.forEach(m=>{if(m.color)m.color.setHex(selectedTint)})}
 };
}
