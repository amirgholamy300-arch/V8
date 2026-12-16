export function createInput(){
 const keys=new Set(),touch={steer:0,throttle:0,brake:0},actions={},padPrev={};let toggleManual=false,gearUpPulse=false,gearDownPulse=false;
 const clear=()=>{keys.clear();touch.steer=touch.throttle=touch.brake=0;Object.keys(actions).forEach(k=>actions[k]=false)};
 addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat)toggleManual=true;if(e.code==='KeyE'&&!e.repeat)gearUpPulse=true;if(e.code==='KeyQ'&&!e.repeat)gearDownPulse=true;keys.add(e.code);if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 const bind=(selector,down,up)=>document.querySelectorAll(selector).forEach(b=>{const on=e=>{e.preventDefault();e.stopPropagation();if(b.setPointerCapture&&e.pointerId!==undefined)b.setPointerCapture(e.pointerId);down(b)};const off=e=>{e.preventDefault();up(b)};b.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,off));b.addEventListener('contextmenu',e=>e.preventDefault())});
 bind('[data-steer]',b=>touch.steer=+b.dataset.steer,b=>{if(touch.steer===+b.dataset.steer)touch.steer=0});
 bind('[data-pedal]',b=>touch[b.dataset.pedal]=1,b=>touch[b.dataset.pedal]=0);
 bind('[data-action]',b=>{const k=b.dataset.action;if(k==='gearUp')gearUpPulse=true;else if(k==='gearDown')gearDownPulse=true;else actions[k]=true},b=>{actions[b.dataset.action]=false});
 const dead=v=>Math.abs(v)<.13?0:Math.sign(v)*((Math.abs(v)-.13)/.87);
 function read(){
  let padSteer=0,padThrottle=0,padBrake=0,padHand=false,padReverse=false,padUp=false,padDown=false,padManual=false;
  const pads=navigator.getGamepads?.()||[];for(const p of pads){if(!p)continue;padSteer=dead(p.axes?.[0]||0);const btn=i=>p.buttons?.[i]?.value||0,edge=i=>{const now=btn(i)>.5,was=!!padPrev[i];padPrev[i]=now;return now&&!was};padThrottle=Math.max(btn(7),btn(0));padBrake=Math.max(btn(6),btn(1));padHand=btn(2)>.45;padReverse=btn(3)>.45;padUp=edge(5);padDown=edge(4);padManual=edge(9);break}
  const steer=touch.steer||padSteer||((keys.has('KeyA')||keys.has('ArrowLeft'))?-1:0)+((keys.has('KeyD')||keys.has('ArrowRight'))?1:0);
  // The mobile steering pad is mirrored; invert touch steering exactly once. Keyboard/gamepad keep their standard axes.
  const resolvedSteer=touch.steer!==0?-touch.steer:(padSteer||((keys.has('KeyA')||keys.has('ArrowLeft'))?-1:0)+((keys.has('KeyD')||keys.has('ArrowRight'))?1:0));
  const result={steer:resolvedSteer,throttle:Math.max(touch.throttle,padThrottle,keys.has('KeyW')||keys.has('ArrowUp')?1:0),brake:Math.max(touch.brake,padBrake,keys.has('KeyS')||keys.has('ArrowDown')?1:0),handbrake:keys.has('Space')||!!actions.handbrake||padHand,reverse:keys.has('KeyX')||!!actions.reverse||padReverse,gearUp:gearUpPulse||padUp,gearDown:gearDownPulse||padDown,toggleManual:toggleManual||padManual};
  toggleManual=gearUpPulse=gearDownPulse=false;return result
 }
 return{read,pressed:k=>keys.has(k)}
}