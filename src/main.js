import * as THREE from 'three';import {VehiclePhysics} from './physics.js';import {Drivetrain} from './drivetrain.js';import {createVehicle} from './vehicle.js';import {createWorld} from './world.js';import {createInput} from './input.js';
const $=id=>document.getElementById(id),canvas=$('view');const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,700);let mapName='hills';const world=createWorld(scene,mapName),physics=new VehiclePhysics(),drivetrain=new Drivetrain(),vehicle=createVehicle(scene),input=createInput();let running=false,paused=false,cameraMode='chase',assist=true,last=performance.now(),cameraDragYaw=0,cameraDragPitch=0,dragPointer=null,lastPointerX=0,lastPointerY=0,impactShake=0,impactShakePhase=0;
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
const camTarget=new THREE.Vector3(),camPos=new THREE.Vector3();
function setCamera(dt){
 const p=physics.position,y=physics.yaw,groundY=world.terrainHeight(p.x,p.z);
 const cameraYaw=y+cameraDragYaw,up=new THREE.Vector3(0,1,0);
 let offset;
 if(cameraMode==='hood')offset=new THREE.Vector3(0,1.8,1.15).applyAxisAngle(new THREE.Vector3(1,0,0),cameraDragPitch).applyAxisAngle(up,cameraYaw);
 else{
  const distance=cameraMode==='orbit'?10:8,height=cameraMode==='orbit'?5:4.2;
  offset=new THREE.Vector3(0,height,-distance).applyAxisAngle(new THREE.Vector3(1,0,0),cameraDragPitch).applyAxisAngle(up,cameraYaw);
 }
 const lookOffset=new THREE.Vector3(0,1.1,1.8).applyAxisAngle(up,cameraYaw);
 camTarget.set(p.x+lookOffset.x,groundY+lookOffset.y,p.z+lookOffset.z);
 camPos.set(p.x+offset.x+Math.sin(impactShakePhase*1.7)*impactShake,groundY+offset.y+Math.abs(Math.sin(impactShakePhase*2.3))*impactShake*.7,p.z+offset.z+Math.cos(impactShakePhase*1.3)*impactShake);
 camera.position.lerp(camPos,1-Math.exp(-dt*4));camera.lookAt(camTarget)
}
// Dedicated on-screen drag handle plus free-screen dragging for touch devices.
function beginCameraDrag(e){if(!running||paused||dragPointer!==null||e.button>0)return;dragPointer=e.pointerId;lastPointerX=e.clientX;lastPointerY=e.clientY;e.currentTarget.setPointerCapture?.(e.pointerId);e.preventDefault()}
function moveCameraDrag(e){if(dragPointer!==e.pointerId)return;const dx=e.clientX-lastPointerX,dy=e.clientY-lastPointerY;lastPointerX=e.clientX;lastPointerY=e.clientY;cameraDragYaw-=dx*.012;cameraDragPitch=Math.max(-.65,Math.min(.85,cameraDragPitch+dy*.009))}
function endCameraDrag(e){if(dragPointer===e.pointerId)dragPointer=null}
canvas.addEventListener('pointerdown',beginCameraDrag);canvas.addEventListener('pointermove',moveCameraDrag);
const cameraDragControl=$('cameraDrag');cameraDragControl.addEventListener('pointerdown',beginCameraDrag);document.addEventListener('pointermove',moveCameraDrag);
document.addEventListener('pointerup',endCameraDrag);document.addEventListener('pointercancel',endCameraDrag);
function resetCar(){physics.reset();drivetrain.reset();vehicle.root.position.set(0,0,0)}
function changeMap(name,force=false){if(name===mapName&&!force)return;mapName=name;world.setMap(name);resetCar();$('mapSelect').value=name;$('bootMap').value=name;$('mapLabel').textContent=name==='city'?'CITY STREETS':'MOUNTAIN ROADS'}
function setPaint(name){const colors={red:0xb72d24,blue:0x1265b8,black:0x20262d,white:0xd9e1e8,green:0x16734a,yellow:0xe5b927};vehicle.setColor(colors[name]||colors.red);$('paintSelect').value=name;$('bootPaint').value=name}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.04,(now-last)/1000||.016);last=now;if(running&&!paused){const controls=input.read(),power=drivetrain.step(dt,controls,physics.speed);physics.rpm=power.rpm;physics.gear=power.gear;const result=physics.step(dt,{...controls,driveForce:power.driveForce},world.colliders,assist,world.terrainHeight);if(result.impact>3){impactShake=Math.max(impactShake,Math.min(.42,result.impact*.012));impactShakePhase=0}else{impactShake*=Math.exp(-dt*8);impactShakePhase+=dt*34}vehicle.update(dt,physics,result.impact,world.terrainHeight);$('speed').textContent=String(Math.round(result.speed*3.6)).padStart(3,'0');$('gear').textContent=power.gear;$('rpm').textContent=power.rpm.toFixed(1);$('health').textContent=Math.round(result.health)+'%';$('healthbar').style.width=result.health+'%';setCamera(dt)}renderer.render(scene,camera)}requestAnimationFrame(loop);
function start(){running=true;paused=false;$('boot').classList.add('hidden');$('pauseMenu').classList.add('hidden');$('hud').classList.remove('hidden');$('touch').classList.toggle('hidden',matchMedia('(pointer:fine)').matches);$('loading').classList.add('hidden');setCamera(.016)}
function pause(){paused=true;$('pauseMenu').classList.remove('hidden')}
$('start').addEventListener('click',()=>{changeMap($('bootMap').value,true);setPaint($('bootPaint').value);start()});$('pause').addEventListener('click',pause);$('resume').addEventListener('click',()=>{$('pauseMenu').classList.add('hidden');paused=false});$('reset').addEventListener('click',resetCar);
$('camera').addEventListener('change',e=>cameraMode=e.target.value);$('assist').addEventListener('change',e=>assist=e.target.value==='on');$('mapSelect').addEventListener('change',e=>changeMap(e.target.value));$('bootMap').addEventListener('change',e=>changeMap(e.target.value));$('paintSelect').addEventListener('change',e=>setPaint(e.target.value));$('bootPaint').addEventListener('change',e=>setPaint(e.target.value));
addEventListener('keydown',e=>{if(e.code==='Escape'&&running)paused?($('pauseMenu').classList.add('hidden'),paused=false):pause();if(e.code==='KeyR')resetCar();if(e.code==='KeyC'&&!e.repeat){cameraMode=cameraMode==='chase'?'hood':cameraMode==='hood'?'orbit':'chase';$('camera').value=cameraMode}});
addEventListener('gamepadconnected',e=>{$('loading').textContent='CONTROLLER CONNECTED · '+e.gamepad.id;$('loading').classList.remove('hidden');setTimeout(()=>$('loading').classList.add('hidden'),2200)});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});$('loading').textContent='WORLD READY · PRESS START ENGINE';
