import * as THREE from 'three';

export function createVehicle(scene){
 const root=new THREE.Group();scene.add(root);
 const shell=new THREE.Group();root.add(shell);shell.visible=false;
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
 let impactKick=0,impactPhase=0;
 for(const z of [1.32,-1.32])for(const x of [-.93,.93]){
  const steer=new THREE.Group();steer.position.set(x*1.08,.48,z*1.02);root.add(steer);
  const spin=new THREE.Group();steer.add(spin);
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.445,.445,.34,48),rubber);tire.rotation.z=Math.PI/2;tire.castShadow=true;spin.add(tire);
  const sidewall=new THREE.Mesh(new THREE.TorusGeometry(.345,.045,10,48),rubber);sidewall.rotation.y=Math.PI/2;sidewall.position.x=.175*Math.sign(x);spin.add(sidewall);
  const hub=new THREE.Group();spin.add(hub);
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.32,40),rimDark);barrel.rotation.z=Math.PI/2;hub.add(barrel);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(.225,.225,.325,40),chrome);disc.rotation.z=Math.PI/2;hub.add(disc);
  for(let n=0;n<10;n++){
   const a=n*Math.PI/5;
   const spoke=new THREE.Mesh(new THREE.BoxGeometry(.05,.32,.065),rim);
   spoke.position.set(0,Math.cos(a)*.12,Math.sin(a)*.12);spoke.rotation.x=-a;spoke.castShadow=true;hub.add(spoke);
  }
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.35,28),carbon);cap.rotation.z=Math.PI/2;hub.add(cap);
  const caliper=box(.07,.2,.09,paintDark,.19,-.02,.04,hub);
  wheels.push({steer,spin,front:z>0,x,z});
 }
 // Pronounced wheel arches and slim fender lips.
 for(const z of [1.32,-1.32])for(const x of [-.93,.93]){
  const arch=new THREE.Mesh(new THREE.TorusGeometry(.45,.065,10,40,Math.PI),paintDark);
  arch.rotation.z=0;arch.position.set(x,.48,z);shell.add(arch);
  const lip=new THREE.Mesh(new THREE.TorusGeometry(.455,.018,6,40,Math.PI),chrome);
  lip.rotation.z=0;lip.position.set(x,.49,z);shell.add(lip);
 }

 // Smooth sculpted sports-car fallback. It is used only if the remote GLB cannot load.
 const fallbackBody=new THREE.Group();root.add(fallbackBody);
 function loft(stations,centerY,material,segments=32){
  const vertices=[],indices=[];
  stations.forEach((s,j)=>{for(let k=0;k<segments;k++){const a=2*Math.PI*k/segments;vertices.push(Math.cos(a)*s.w,centerY+Math.sin(a)*s.h,s.z)}});
  for(let j=0;j<stations.length-1;j++)for(let k=0;k<segments;k++){const a=j*segments+k,b=j*segments+(k+1)%segments,c=(j+1)*segments+(k+1)%segments,d=(j+1)*segments+k;indices.push(a,b,d,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,material);mesh.castShadow=true;mesh.receiveShadow=true;fallbackBody.add(mesh);return mesh;
 }
 const bodyMat=paint,glassMat=new THREE.MeshPhysicalMaterial({color:0x101e2b,metalness:.32,roughness:.12,clearcoat:1,transparent:true,opacity:.96});
 loft([{z:-2.08,w:.68,h:.22},{z:-1.88,w:.88,h:.34},{z:-1.35,w:.96,h:.4},{z:-.45,w:.98,h:.43},{z:.85,w:.96,h:.42},{z:1.62,w:.88,h:.34},{z:2.08,w:.68,h:.2}],.72,bodyMat);
 loft([{z:-1.12,w:.55,h:.12},{z:-.88,w:.68,h:.27},{z:-.48,w:.69,h:.36},{z:.32,w:.66,h:.34},{z:.78,w:.58,h:.22},{z:.98,w:.48,h:.1}],1.22,glassMat);
 loft([{z:-.78,w:.58,h:.07},{z:-.48,w:.61,h:.09},{z:.22,w:.59,h:.09},{z:.55,w:.53,h:.07}],1.54,bodyMat);
 // Subtle front splitter, rear diffuser, lights and sculpted side sills.
 const addDetail=(w,h,l,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),mat);m.position.set(x,y,z);m.castShadow=true;fallbackBody.add(m);return m};
 addDetail(1.72,.055,.28,carbon,0,.43,2.0);addDetail(1.72,.07,.25,carbon,0,.43,-2.0);
 for(const side of [-1,1]){addDetail(.24,.075,.035,led,side*.69,.91,1.96);addDetail(.34,.07,.035,redLed,side*.65,.91,-1.94);addDetail(.08,.12,2.55,paintDark,side*.94,.59,-.05)}
 // Load the complete GLB scene without slicing triangles. The previous
 // triangle-centroid extraction accidentally cut the tyres away.
 let importedMaterials=[],importedRoot=null,importedBaseY=0,selectedTint=0xffffff;
 async function loadRealCar(){
  try{
   const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/loaders/GLTFLoader.js');
   const loader=new GLTFLoader();
   const asset='https://cdn.mint.gg/owned-artifacts/a48562173ee793d79703636cb0ccc623ae9b75bd3299837797fbad45f7dc6946';
   const gltf=await new Promise((resolve,reject)=>loader.load(asset,resolve,undefined,reject));
   const model=gltf.scene;model.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(model);
   const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
   if(!Number.isFinite(size.z)||size.z<.1)throw new Error('Invalid GLB dimensions');
   const scale=4.15/size.z,wrapper=new THREE.Group();
   model.scale.setScalar(scale);
   model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
   wrapper.add(model);
   model.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m){importedMaterials.push(m);if(m.color)m.color.setHex(selectedTint)}})});
   importedRoot=wrapper;importedBaseY=0;root.add(wrapper);
   // Keep the four independent animated wheel assemblies on the vehicle root.
   shell.visible=false;fallbackBody.visible=false;
  }catch(err){console.warn('Real car model unavailable; using procedural fallback.',err)}
 }

 // Start loading the detailed sports-car GLB; hide the blocky fallback only after success.
 loadRealCar();

 return{
  root,body:shell,shell,wheels,paint,
  update(dt,p,impact,terrainHeight=()=>0){
   if(impact>3){impactKick=Math.max(impactKick,Math.min(.32,impact*.009));impactPhase=0}
   else impactPhase+=dt*30;
   impactKick*=Math.exp(-dt*7.5);
   const hitWobble=Math.sin(impactPhase)*impactKick;
   const cx=p.position.x,cz=p.position.z,centerY=terrainHeight(cx,cz),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
   root.position.set(cx,centerY,cz);root.rotation.y=p.yaw;
   const heights=wheels.map(w=>{const wx=c*w.x+s*w.z,wz=-s*w.x+c*w.z;return terrainHeight(cx+wx,cz+wz)-centerY});
   const front=(heights[0]+heights[1])*.5,rear=(heights[2]+heights[3])*.5,left=(heights[0]+heights[2])*.5,right=(heights[1]+heights[3])*.5;
   const avg=heights.reduce((a,b)=>a+b,0)*.25,susp=p.suspension.reduce((a,b)=>a+b,0)*.25;
   shell.position.y=avg-susp*.55;shell.rotation.x=p.pitch-Math.atan2(front-rear,2.64)+hitWobble*.55;shell.rotation.z=-p.roll+Math.atan2(right-left,1.86)+hitWobble*.3;fallbackBody.position.y=avg-susp*.55;fallbackBody.rotation.x=shell.rotation.x;fallbackBody.rotation.z=shell.rotation.z;if(importedRoot){importedRoot.position.y=importedBaseY+avg-susp*.55;importedRoot.rotation.x=shell.rotation.x;importedRoot.rotation.z=shell.rotation.z;}
   wheels.forEach((w,i)=>{w.steer.rotation.y=w.front?p.steer:0;w.spin.rotation.x-=p.wheelOmega[i]*dt;w.steer.position.y=(w.baseY??.48)+heights[i]+p.suspension[i]});
  },
  setColor(hex){paint.color.setHex(hex);paintDark.color.setHex(new THREE.Color(hex).multiplyScalar(.55).getHex());selectedTint=hex===0xb72d24?0xffffff:hex;importedMaterials.forEach(m=>{if(m.color)m.color.setHex(selectedTint)})}
 };
}
