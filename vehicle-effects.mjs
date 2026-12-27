export const GHOST_SECONDS=3;
export function ghostOpacity(remaining){
 if(!(remaining>0))return 1;
 const age=GHOST_SECONDS-Math.min(GHOST_SECONDS,remaining);
 return .25+.75*(.5+.5*Math.cos(age*Math.PI*6));
}
export function launchSmoke(car,rng=Math.random){
 const puffs=[];
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const duration=.56+rng()*.10;
  puffs.push({kind:'smoke',source:'launch',x:car.x-Math.cos(car.a)*24-Math.sin(car.a)*20*side+(rng()-.5)*3,
   y:car.y-Math.sin(car.a)*24+Math.cos(car.a)*20*side+(rng()-.5)*3,
   vx:-Math.cos(car.a)*(12+rng()*9)+(rng()-.5)*8,vy:-Math.sin(car.a)*(12+rng()*9)+(rng()-.5)*8,
   life:duration,duration,size:6.5+rng()*2,growth:13,opacity:.53});
 }
 return puffs;
}
export function launchKickPose(car,age){
 if(!Number.isFinite(age)||age<0||age>=.65)return {dx:0,dy:0,lift:0,angle:0};
 const envelope=(1-age/.65)**2,kick=Math.sin(age*67)*envelope;
 return {dx:-Math.sin(car.a)*kick*2.6,dy:Math.cos(car.a)*kick*2.6,
  lift:Math.abs(Math.sin(age*49))*envelope*2.3,angle:kick*.045};
}

export function boostKickPose(car,age){
 if(!(age>=0))return {dx:0,dy:0,lift:0,angle:0};
 const first=launchKickPose(car,age),w=Math.sin(age*57)*.6;
 return {dx:first.dx-Math.sin(car.a)*w,dy:first.dy+Math.cos(car.a)*w,lift:first.lift,angle:first.angle+w*.012};
}
export function drawBoostFlame(c,car,time){
 c.save();c.translate(car.x,car.y);c.rotate(car.a);
 const flicker=.5+.5*Math.sin(time*73),length=48+flicker*24;
 // The jet is a light source: a warm pool on the road and a hot core of its own.
 if(c.night){
  const at=d=>[car.x-Math.cos(car.a)*d,car.y-Math.sin(car.a)*d],k=.86+.14*flicker+.05*Math.sin(time*41),[x,y]=at(46),[u,v]=at(39),[p,q]=at(62);
  c.night.point(x,y,205*k,'#ff9a45',.95*k);c.night.glow(x,y,105*k,'#ff7a28',.34);c.night.glow(p,q,40*k,'#ff7a32',.42);c.night.glow(u,v,17,'#ffe3a8',.9);
 }
 for(const [color,extent,width] of [['#ff914146',length+13,12],['#f16a3e',length,8],['#ffd67f',length*.76,5],['#d0f7ff',length*.31,3]]){
  c.fillStyle=color;c.beginPath();c.moveTo(-29,-width);c.quadraticCurveTo(-43,-width*1.4,-31-extent,Math.sin(time*91)*3);c.quadraticCurveTo(-46,width*1.5,-29,width);c.closePath();c.fill();
 }
 c.restore();
}

// Distance-based emission avoids dust at rest and stays consistent at any
// simulation rate. A local, bounded sampler also covers nearby traffic/cops.
export class TerrainTrails {
 constructor(){this.states=new WeakMap();}
 sample(body,dt,surface,rng=Math.random){
  const prior=this.states.get(body),state={x:body.x,y:body.y,travel:prior?.travel||0};this.states.set(body,state);
  if(!prior||!(dt>0)||!['dirt','grass'].includes(surface))return [];
  const travel=Math.hypot(body.x-prior.x,body.y-prior.y),speed=travel/dt;
  if(speed<24||travel>Math.max(80,Math.abs(body.speed||0)*dt*2+10)){state.travel=0;return [];}
  const bike=['bike','moto'].includes(body.type),spacing=bike?20:24;state.travel+=travel;
  const count=Math.min(4,Math.floor(state.travel/spacing));state.travel%=spacing;
  const particles=[],a=body.a||0,ca=Math.cos(a),sa=Math.sin(a),rear=bike?23:body.type==='f1'?29:22,track=bike?0:body.type==='f1'?22:15;
  for(let i=0;i<count;i++)for(const side of bike?[0]:[-1,1]){
   const life=surface==='dirt'?.7+rng()*.25:.45+rng()*.2;
   particles.push({kind:surface==='dirt'?'dust':'grass',source:'terrain',surface,x:body.x-ca*rear-sa*track*side+(rng()-.5)*5,y:body.y-sa*rear+ca*track*side+(rng()-.5)*5,vx:-ca*(12+speed*.035)+(rng()-.5)*18,vy:-sa*(12+speed*.035)+(rng()-.5)*18,life,duration:life,size:bike?4.5:6.5,growth:surface==='dirt'?14:0,opacity:surface==='dirt'?.62:.95,angle:rng()*Math.PI,spin:(rng()-.5)*9});
  }
  return particles;
 }
}
