// Nose yaw and momentum heading are independent. Rates are in radians/second.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function resetGrip(m){
 m.transfer=m.yaw=m.loss=m.release=m.neutral=m.water=0;
 m.manualDrift=m.initiated=m.spin=false;
}
export function waterContact(wet,speed){
 return smooth((wet-.62)/.38)*smooth((Math.abs(speed)-362)/265);
}
// At motorway speed soften small joystick inputs without losing full lock.
// Braking loads the front axle. Under power the rear tyres settle again.
export function steerVehicle(c,m,spec,input,steer,turn,wet,pace,dt,previousSpeed){
 if(!Number.isFinite(m.loss))resetGrip(m);
 const speed=Math.abs(c.speed),hand=input.brake&&!input.down&&speed>55;
 const slip=angle(c.a-m.angle),side=Math.abs(slip),throttle=input.up&&!input.down?1:0;
 const load=wet*pace*pace,water=waterContact(wet,speed);
 m.water=water;
 if(hand&&!m.spin){m.initiated=true;m.release=.32;}
 if(speed<=55){resetGrip(m);c.a+=turn*dt;m.angle=c.a;return;}
 const decel=(Math.abs(previousSpeed??c.speed)-speed)/Math.max(.001,dt);
 const loadTarget=clamp(decel/320,-.55,1)*pace;
 m.transfer+=(loadTarget-m.transfer)*(1-Math.exp(-dt*8));
 const high=smooth((pace-.4)/.6);
 turn*=1-.24*high*(1-Math.abs(steer));
 if(speed>55&&!m.spin)turn*=1+m.transfer*.09;
 if(!hand&&!m.spin&&!m.initiated&&!wet&&!m.loss&&!m.yaw&&side<.002){
  c.a+=turn*dt;m.angle=c.a;return;
 }
 // Small steps keep the breakaway point and direction changes stable across refresh rates.
 const count=Math.ceil(dt*120)||1,h=dt/count;
 const grip=spec.driftGrip*(1-.16*m.transfer),limit=spec.driftMax||.88;
 for(let i=0;i<count;i++){
  const diff=angle(c.a-m.angle),abs=Math.abs(diff);
  const lateral=Math.abs(Math.sin(diff)),forward=Math.max(0,Math.cos(diff));
  const correction=turn*diff<0?Math.abs(steer):0;
  const demand=load*(.82*Math.abs(steer)+.17*Math.abs(m.yaw)+.7*lateral+
   (input.down?.22:.105*throttle)*Math.abs(steer));
  const overload=smooth((demand-.33)/.69);
  const loose=hand?1:m.initiated?smooth(abs/.31)*(.57+.37*throttle):0;
  const target=Math.max(loose,overload,water*.82);
  const recovery=3.1+4*correction+1.8*(1-throttle)-1.25*load;
  m.loss+=(target-m.loss)*(1-Math.exp(-h*(target>m.loss?10:recovery)));
  const loss=m.loss;
  const authority=1-.57*water;
  const rotation=turn*authority*(1+loss*(.12+.16*throttle));
  // The rear wheels continue rotating the chassis when lateral load exceeds grip.
  const feedback=Math.sin(diff)*loss*(.42+.74*throttle+.43*load)*pace;
  const yawTarget=rotation+feedback;
  const response=m.spin?.45+2.8*(1-smooth((speed-45)/120)):14-9*loss+correction*3;
  const old=m.yaw;
  m.yaw+=((m.spin?rotation*.23:yawTarget)-old)*(1-Math.exp(-response*h));
  const inertia=m.spin?1:loss*.68;
  const yaw=rotation*(1-inertia)+(old+m.yaw)*.5*inertia;
  c.a+=yaw*h;
  const regain=grip*(1.23-.26*throttle)*(1-.23*load);
  const contact=1-loss;
  // At low demand the rolling tyres constrain the heading almost rigidly.
  // Fade this constraint continuously into the dry steering response.
  const rate=(regain+13*contact*contact+correction*.62+
   (m.initiated?0:24*contact**4*(1-load)/(load+loss+.01)))*(1-.64*water);
  // During a spin the tyres scrub across the road, carrying momentum through
  // broadside rather than suddenly reversing travel when the heading wraps.
  const spinGrip=.09+7*(1-smooth((speed-20)/95));
  const relax=m.spin?spinGrip:rate;
  const offset=angle(c.a-m.angle);
  m.angle+=(m.spin&&speed>95?Math.sin(offset):offset)*(1-Math.exp(-h*relax));
  if(!m.spin&&abs>Math.max(1.14,limit+.17-.12*load)&&diff*m.yaw>0){
   m.spin=true;m.initiated=m.manualDrift=false;m.release=0;
  }
  if(m.spin){
   c.speed*=Math.exp(-h*(.33+.58*lateral)*(1-.21*wet));
   if(abs<.15&&Math.abs(m.yaw)<1.05&&speed<180)m.spin=false;
  }else if(loss>.01){
   c.speed*=Math.exp(-h*loss*lateral*(.024+.06*(1-forward))*spec.driftDrag/30);
  }
 }
 const slipNow=Math.abs(angle(c.a-m.angle));
 if(m.initiated){
  m.release=Math.max(0,m.release-dt);
  const sliding=slipNow>.075&&speed*Math.sin(slipNow)>12;
  if(sliding)m.neutral=.38;
  else m.neutral=Math.max(0,m.neutral-dt);
  if(!hand&&!m.release&&!m.neutral||water>=.58){m.initiated=false;m.neutral=0;}
 }
 if(!hand&&!m.initiated&&!m.spin&&m.loss<.001&&slipNow<.002&&load===0)resetGrip(m);
}
