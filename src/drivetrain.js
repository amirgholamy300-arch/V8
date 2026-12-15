// APEX v0.3 — compact longitudinal RWD powertrain model.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class Drivetrain {
 constructor(){this.gear=1;this.rpm=900;this.engineTemp=88;this.shiftTimer=0;this.gearbox='auto';this.ratios=[-3.1,0,3.35,2.1,1.42,1.0,.78];this.finalDrive=3.7;this.idle=850;this.redline=6800;this.maxTorque=650}
 step(dt,controls,speed){
  this.shiftTimer=Math.max(0,this.shiftTimer-dt);
  if(controls.toggleManual)this.gearbox=this.gearbox==='auto'?'manual':'auto';
  if(controls.gearUp&&this.gearbox==='manual')this.shift(1);
  if(controls.gearDown&&this.gearbox==='manual')this.shift(-1);
  if(controls.reverse&&Math.abs(speed)<1.1){this.gear=-1;this.shiftTimer=.25}
  else if(this.gear===-1&&!controls.reverse&&Math.abs(speed)<1.1)this.gear=1;
  const forwardGear=Math.max(1,this.gear),ratio=this.ratios[forwardGear+1]||this.ratios[3];
  const wheelRpm=Math.abs(speed)/.34*60/(Math.PI*2)*ratio*this.finalDrive;
  const target=clamp(Math.max(this.idle,wheelRpm+controls.throttle*1150),this.idle,this.redline);
  this.rpm+=(target-this.rpm)*Math.min(1,dt*(this.shiftTimer>0?3:7));
  if(this.gearbox==='auto'&&this.shiftTimer<=0&&this.gear>0){if(this.rpm>6100&&this.gear<5)this.shift(1);else if(this.rpm<1900&&this.gear>1)this.shift(-1)}
  const torque=this.maxTorque*(1-Math.pow((this.rpm-3900)/3900,2)*.28);
  const ratioNow=this.gear===-1?this.ratios[0]:this.gear===0?0:this.ratios[this.gear+1];
  const driveForce=controls.throttle*torque*ratioNow*this.finalDrive*1.2/.34;
  this.engineTemp=clamp(this.engineTemp+controls.throttle*.035-dt*.8,70,125);
  return{driveForce,rpm:this.rpm/1000,gear:this.gear===-1?'R':this.gear===0?'N':this.gear,temperature:this.engineTemp,gearbox:this.gearbox};
 }
 shift(dir){const next=clamp(this.gear+dir,1,5);if(next!==this.gear){this.gear=next;this.shiftTimer=.28}}
 reset(){this.gear=1;this.rpm=this.idle;this.engineTemp=88;this.shiftTimer=0}
}
