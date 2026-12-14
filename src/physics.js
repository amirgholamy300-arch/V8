export class VehiclePhysics{
 constructor(){this.mass=1420;this.speed=0;this.yaw=0;this.yawRate=0;this.vx=0;this.vz=0;this.steer=0;this.throttle=0;this.brake=0;this.handbrake=0;this.gear=1;this.rpm=900;this.health=100;this.damage=0;this.suspension=[0,0,0,0];this.position={x:0,z:0};this.velocity={x:0,z:0};this.onGround=true}
 step(dt,input,colliders,assist=true){const s=this;const sub=Math.max(1,Math.ceil(dt/(1/120)));const h=dt/sub;let impact=0;
 for(let n=0;n<sub;n++){const forwardX=Math.sin(s.yaw),forwardZ=Math.cos(s.yaw),rightX=Math.cos(s.yaw),rightZ=-Math.sin(s.yaw);const vLong=s.velocity.x*forwardX+s.velocity.z*forwardZ;const vLat=s.velocity.x*rightX+s.velocity.z*rightZ;
 const targetSteer=input.steer*(1-Math.min(Math.abs(vLong)/65,.72))*.62;s.steer+=(targetSteer-s.steer)*Math.min(1,h*7);
 const engine=input.throttle*(s.gear<0?-1:1)*Math.max(0,1-Math.abs(vLong)/58)*7200;const braking=input.brake*14500+(input.handbrake?3800:0);const drag=vLong* Math.abs(vLong)*.42+vLong*26;
 let longitudinal=(engine-Math.sign(vLong||1)*braking-drag)/s.mass;
 let lateralForce=-vLat*(input.handbrake?1.8:5.8);if(assist)lateralForce+=Math.max(-4500,Math.min(4500,-vLat*170));const ay=lateralForce/s.mass;
 s.velocity.x+=forwardX*longitudinal*h+rightX*ay*h;s.velocity.z+=forwardZ*longitudinal*h+rightZ*ay*h;
 const yawTarget=s.steer*vLong/2.75;s.yawRate+=(yawTarget-s.yawRate)*Math.min(1,h*(input.handbrake?2.5:5.5));s.yaw+=s.yawRate*h;
 s.velocity.x*=Math.max(0,1-h*(input.handbrake?.22:.055));s.velocity.z*=Math.max(0,1-h*(input.handbrake?.22:.055));
 s.position.x+=s.velocity.x*h;s.position.z+=s.velocity.z*h;s.speed=Math.hypot(s.velocity.x,s.velocity.z);
 s.rpm= Math.max(.85,Math.min(7.2,.9+s.speed*(s.gear===1?.105:.073)+input.throttle*.8));
 if(s.speed>1){const next=Math.min(5,Math.max(1,Math.floor(s.speed/11)+1));s.gear=next}
 for(const c of colliders){const dx=s.position.x-c.x,dz=s.position.z-c.z,dist=Math.hypot(dx,dz),min=c.r+1.15;if(dist<min){const nx=dx/(dist||1),nz=dz/(dist||1),closing=s.velocity.x*nx+s.velocity.z*nz;if(closing<0){impact=Math.max(impact,-closing);s.velocity.x-=1.55*closing*nx;s.velocity.z-=1.55*closing*nz;s.position.x= c.x+nx*min;s.position.z=c.z+nz*min;s.yawRate+=Math.max(-1,Math.min(1,(nx*Math.cos(s.yaw)-nz*Math.sin(s.yaw))))*Math.min(2,-closing*.08);}}}
 }
 if(impact>4){s.damage=Math.min(100,s.damage+Math.min(35,(impact-3)*.65));s.health=100-s.damage}
 return {impact,health:s.health,speed:s.speed,rpm:s.rpm,gear:s.gear};
 }
 reset(){this.speed=0;this.yaw=0;this.yawRate=0;this.velocity.x=0;this.velocity.z=0;this.position.x=0;this.position.z=0;this.damage=0;this.health=100;this.gear=1;this.rpm=.9}
}