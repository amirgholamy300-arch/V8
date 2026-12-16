// APEX v0.5 — corrected steering direction for the +Z-forward vehicle coordinate frame.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const approach=(v,t,a)=>v<t?Math.min(t,v+a):Math.max(t,v-a);
export class VehiclePhysics{
 constructor(){this.mass=1420;this.iz=2350;this.a=1.18;this.b=1.54;this.wheelBase=this.a+this.b;this.position={x:0,z:0};this.velocity={x:0,z:0};this.yaw=0;this.yawRate=0;this.speed=0;this.steer=0;this.gear=1;this.rpm=.9;this.damage=0;this.health=100;this.damageZones={front:0,rear:0,left:0,right:0};this.suspension=[0,0,0,0];this.suspensionVelocity=[0,0,0,0];this.wheelLoad=[this.mass*9.81/4,this.mass*9.81/4,this.mass*9.81/4,this.mass*9.81/4];this.wheelOmega=[0,0,0,0];this.wheelSlip=[0,0,0,0];this.pitch=0;this.roll=0;this.odometer=0;this.lastImpact=0}
 step(dt,input,colliders=[],assist=true,terrainHeight=null){const count=Math.max(1,Math.ceil(dt/(1/120))),h=dt/count;let impact=0,lastHit=null;
 for(let k=0;k<count;k++){
  const fx=Math.sin(this.yaw),fz=Math.cos(this.yaw),rx=Math.cos(this.yaw),rz=-Math.sin(this.yaw);
  let vLong=this.velocity.x*fx+this.velocity.z*fz,vLat=this.velocity.x*rx+this.velocity.z*rz;
  let gradeLong=0;
  if(typeof terrainHeight==='function'){const e=.5,gx=(terrainHeight(this.position.x+e,this.position.z)-terrainHeight(this.position.x-e,this.position.z))/(2*e),gz=(terrainHeight(this.position.x,this.position.z+e)-terrainHeight(this.position.x,this.position.z-e))/(2*e);gradeLong=-9.81*(gx*fx+gz*fz);}
  // Input convention: negative = left, positive = right. Keep this sign unchanged for +Z-forward / +X-right coordinates.
  const steerInput=clamp(input.steer,-1,1);
  const maxAngle=.48/(1+Math.max(0,Math.abs(vLong)-12)*.045);
  const targetSteer=steerInput*maxAngle;
  this.steer+=(targetSteer-this.steer)*Math.min(1,h*(Math.abs(steerInput)>0?7:10));
  const frontSpeed=vLong-this.yawRate*0+0;
  const frontLat=vLat+this.a*this.yawRate;
  const rearLat=vLat-this.b*this.yawRate;
  const lowSpeedBlend=clamp(Math.abs(vLong)/4,0,1);
  const alphaFront=Math.atan2(frontLat,Math.max(1.5,Math.abs(frontSpeed)))-this.steer*Math.sign(vLong||1);
  const alphaRear=Math.atan2(rearLat,Math.max(1.5,Math.abs(vLong)));
  let frontForce=-alphaFront*56000*lowSpeedBlend;
  let rearForce=-alphaRear*76000*lowSpeedBlend;
  const staticFront=this.mass*9.81*this.b/this.wheelBase,staticRear=this.mass*9.81*this.a/this.wheelBase;
  const longAccel=(input.driveForce||0)/this.mass;
  const brakeForce=Math.min(Math.abs(vLong)*this.mass*3.8,(input.brake||0)*this.mass*8+(input.handbrake?this.mass*2.8:0));
  const brakeAccel= vLong===0?0:-Math.sign(vLong)*brakeForce/this.mass;
  const gradeBrake=(input.brake||0)*8+(input.handbrake?2.8:0);
  const gradeAccel=Math.sign(gradeLong)*Math.max(0,Math.abs(gradeLong)-gradeBrake);
  const aero=.18*vLong*Math.abs(vLong)+7*vLong;
  let accelLong=longAccel+brakeAccel-aero/this.mass+gradeAccel;
  const transfer=clamp(-accelLong*this.mass*.48/this.wheelBase,-this.mass*2.8,this.mass*2.8);
  const frontLoad=clamp(staticFront+transfer, this.mass*9.81*.12,this.mass*9.81*.88);
  const rearLoad=this.mass*9.81-frontLoad;
  const gripFront=(assist?1.02:.94)*frontLoad*1.08,gripRear=(input.handbrake?.48:1)*rearLoad*1.08;
  frontForce=clamp(frontForce,-gripFront,gripFront);rearForce=clamp(rearForce,-gripRear,gripRear);
  const lateralAccel=(frontForce*Math.cos(this.steer)+rearForce)/this.mass;
  const yawAccel=(this.a*frontForce*Math.cos(this.steer)-this.b*rearForce)/this.iz;
  // Suppress excessive body sideslip: the chassis should follow its heading instead of translating sideways like a crab.
  const slipAngle=Math.atan2(vLat,Math.max(2.5,Math.abs(vLong)));
  const sideslipCorrection=assist&&!input.handbrake?clamp(slipAngle*10,-7,7):0;
  const rightAccel=lateralAccel-vLong*this.yawRate-sideslipCorrection;
  this.velocity.x+=(fx*accelLong+rx*rightAccel)*h;
  this.velocity.z+=(fz*accelLong+rz*rightAccel)*h;
  this.yawRate+=yawAccel*h;
  if(assist&&Math.abs(vLong)>3&&!input.handbrake){const desired=vLong*Math.tan(this.steer)/this.wheelBase;this.yawRate+=(desired-this.yawRate)*Math.min(1,h*3.2)}
  this.yawRate*=Math.max(0,1-h*(input.handbrake?1.4:.22));
  this.yaw+=this.yawRate*h;
  this.position.x+=this.velocity.x*h;this.position.z+=this.velocity.z*h;
  vLong=this.velocity.x*Math.sin(this.yaw)+this.velocity.z*Math.cos(this.yaw);
  vLat=this.velocity.x*Math.cos(this.yaw)-this.velocity.z*Math.sin(this.yaw);
  this.speed=Math.hypot(this.velocity.x,this.velocity.z);this.odometer+=this.speed*h;
  this.pitch=clamp(-accelLong*.025,-.18,.18);this.roll=clamp(-lateralAccel*.035,-.2,.2);
  const cornerLoads=[frontLoad*.5,frontLoad*.5,rearLoad*.5,rearLoad*.5],latTransfer=clamp(-lateralAccel*this.mass*.42,-this.mass*1.7,this.mass*1.7);
  for(let i=0;i<4;i++){const side=i%2===0?-1:1,load=clamp(cornerLoads[i]+latTransfer*side*.5,100,this.mass*9.81*.48);this.wheelLoad[i]+=(load-this.wheelLoad[i])*Math.min(1,h*8);const targetTravel=clamp((this.mass*9.81/4-this.wheelLoad[i])/27000,-.16,.16);this.suspensionVelocity[i]+=(targetTravel-this.suspension[i])*h*18;this.suspension[i]=clamp(this.suspension[i]+this.suspensionVelocity[i]*h,-.2,.2);this.wheelOmega[i]=vLong/.34;this.wheelSlip[i]=Math.abs(i<2?alphaFront:alphaRear)}
  if(input.handbrake){const sideVelocity=this.velocity.x*rx+this.velocity.z*rz;this.velocity.x-=rx*sideVelocity*Math.min(1,h*1.8);this.velocity.z-=rz*sideVelocity*Math.min(1,h*1.8)}
  for(const c of colliders){
   let dx,dz,nx,nz,penetration;
   if(c.type==='box'){
    // SAT between the car's oriented 4.18 x 1.96 m footprint and the building AABB.
    const fx=Math.sin(this.yaw),fz=Math.cos(this.yaw),rx=Math.cos(this.yaw),rz=-Math.sin(this.yaw);
    const axes=[[1,0],[0,1],[fx,fz],[rx,rz]];
    let minOverlap=Infinity,bestX=0,bestZ=0,separated=false;
    for(const [ax,az] of axes){
     const carRadius=2.09*Math.abs(ax*fx+az*fz)+.98*Math.abs(ax*rx+az*rz);
     const boxRadius=c.halfX*Math.abs(ax)+c.halfZ*Math.abs(az);
     const delta=(this.position.x-c.x)*ax+(this.position.z-c.z)*az;
     const overlap=carRadius+boxRadius-Math.abs(delta);
     if(overlap<=0){separated=true;break}
     if(overlap<minOverlap){minOverlap=overlap;const sign=delta>=0?1:-1;bestX=ax*sign;bestZ=az*sign}
    }
    if(separated)continue;
    nx=bestX;nz=bestZ;penetration=minOverlap;
   }else{
    dx=this.position.x-c.x;dz=this.position.z-c.z;
    const d=Math.hypot(dx,dz),min=(c.r||1.5)+2.25;
    if(d>=min)continue;
    nx=dx/(d||1);nz=dz/(d||1);penetration=min-d;
   }
   // Small positional slop prevents repeated deep penetration without a violent bounce.
   const closing=this.velocity.x*nx+this.velocity.z*nz;
   this.position.x+=nx*(penetration+.012);this.position.z+=nz*(penetration+.012);
   if(closing<0){
    const hit=-closing;impact=Math.max(impact,hit);lastHit={nx,nz};
    // Absorb most of the normal energy, with a small speed-dependent rebound.
    const restitution=hit>18?.11:.055;
    const normalImpulse=closing*(1+restitution);
    this.velocity.x-=normalImpulse*nx;this.velocity.z-=normalImpulse*nz;
    // Tyre/body friction removes some tangential slide without unrealistically stopping the car.
    const tx=-nz,tz=nx,tangent=this.velocity.x*tx+this.velocity.z*tz;
    const tangentImpulse=clamp(tangent*.22,-hit*.32,hit*.32);
    this.velocity.x-=tx*tangentImpulse;this.velocity.z-=tz*tangentImpulse;
    // An off-centre side impact transfers angular momentum into chassis yaw.
    const localSide=nx*Math.cos(this.yaw)-nz*Math.sin(this.yaw);
    this.yawRate+=clamp(localSide*hit*.035,-1.8,1.8);
    this.yawRate*=.94;
   }
  }
 }
 if(impact>5&&lastHit){const localZ=lastHit.nx*Math.sin(this.yaw)+lastHit.nz*Math.cos(this.yaw),localX=lastHit.nx*Math.cos(this.yaw)-lastHit.nz*Math.sin(this.yaw),zone=Math.abs(localZ)>.65?(localZ>0?'front':'rear'):(localX>0?'left':'right');this.damageZones[zone]=clamp(this.damageZones[zone]+(impact-4)*.7,0,100);this.damage=Object.values(this.damageZones).reduce((a,b)=>a+b,0)/4;this.health=100-this.damage}
 this.lastImpact=impact;
 return{impact,health:this.health,damageZones:{...this.damageZones},speed:this.speed,rpm:this.rpm,gear:this.gear,slip:Math.max(...this.wheelSlip),pitch:this.pitch,roll:this.roll}}
 reset(){this.position.x=this.position.z=this.velocity.x=this.velocity.z=this.yaw=this.yawRate=this.speed=this.steer=0;this.damage=0;this.health=100;this.damageZones={front:0,rear:0,left:0,right:0};this.gear=1;this.rpm=.9;this.suspension.fill(0);this.suspensionVelocity.fill(0);this.wheelLoad.fill(this.mass*9.81/4);this.wheelOmega.fill(0);this.wheelSlip.fill(0);this.pitch=this.roll=0}
}