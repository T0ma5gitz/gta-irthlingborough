import {VEHICLES} from './vehicles.mjs?v=151';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dot=(a,b)=>a.x*b.x+a.y*b.y;
// Impact detection must use the same boundary as continuous separation, or
// small physics steps can push cars apart before a collision is reported.
export const VEHICLE_CONTACT_MARGIN=6;
export function bodyShape(body){if(body.type==='bike'||body.type==='moto')return {length:60,width:22,mass:.22};const v=VEHICLES[body.type==='traffic'&&body.model?'street-'+body.model:body.form||body.type];return v?{length:v.length,width:v.width,mass:v.mass}:{length:76,width:36,mass:body.police?1.6:1.3};}
function frame(body){const a=body.a||0;return {f:{x:Math.cos(a),y:Math.sin(a)},s:{x:-Math.sin(a),y:Math.cos(a)},...bodyShape(body)};}
const radius=(b,n)=>Math.abs(dot(b.f,n))*b.length/2+Math.abs(dot(b.s,n))*b.width/2;
export function bodyContact(a,b,margin=0){
 const dx=a.x-b.x,dy=a.y-b.y,apart=dx*dx+dy*dy;if(apart>(120+margin)**2&&(apart>(200+margin)**2||a.model!=='trailer'&&b.model!=='trailer'))return null;
 if(a.cab===b||b.cab===a)return null;
 const fa=frame(a),fb=frame(b),delta={x:b.x-a.x,y:b.y-a.y};let depth=Infinity,normal=null;
 for(const axis of [fa.f,fa.s,fb.f,fb.s]){const d=dot(delta,axis),overlap=radius(fa,axis)+radius(fb,axis)+margin-Math.abs(d);if(overlap<=0)return null;if(overlap<depth){depth=overlap;normal={x:axis.x*(d<0?-1:1),y:axis.y*(d<0?-1:1)};}}
 // Deep overlap can occur in an old checkpoint or a scripted spawn. Resolve
 // along the centre line rather than ejecting a nose-to-tail pair sideways.
 const dist=Math.hypot(delta.x,delta.y);if(depth>15&&dist>.01){normal={x:delta.x/dist,y:delta.y/dist};depth=radius(fa,normal)+radius(fb,normal)-dist;}
 const tangent={x:-normal.y,y:normal.x},an=dot(a,normal),bn=dot(b,normal),at=dot(a,tangent),bt=dot(b,tangent),ra=radius(fa,tangent),rb=radius(fb,tangent),t=(Math.max(at-ra,bt-rb)+Math.min(at+ra,bt+rb))/2,n=(an+radius(fa,normal)+bn-radius(fb,normal))/2;
 return {normal,depth,point:{x:normal.x*n+tangent.x*t,y:normal.y*n+tangent.y*t}};
}
const cross=(r,v)=>r.x*v.y-r.y*v.x;
export class ImpactPhysics {
 constructor(){this.bodies=new WeakMap();}
 state(body){let s=this.bodies.get(body);if(!s){s={vx:0,vy:0,omega:0,ox:0,oy:0,heading:0,age:0,strength:0,follow:false};this.bodies.set(body,s);}return s;}
 clear(body){this.bodies.delete(body);}
 velocity(body,speed=body.speed||0,angle=body.a||0){const s=this.bodies.get(body);return {x:Math.cos(angle)*speed+(s?.vx||0),y:Math.sin(angle)*speed+(s?.vy||0)};}
 absorbDrive(body,speed,angle=body.a||0,minimum=-150){const s=this.state(body),p=s.vx*Math.cos(angle)+s.vy*Math.sin(angle),next=Math.max(minimum,speed+p);s.vx-=(next-speed)*Math.cos(angle);s.vy-=(next-speed)*Math.sin(angle);return next;}
 translate(body,dx,dy,move){const x=body.x,y=body.y;move(body,dx,dy);const s=this.state(body);if(s.follow){s.ox+=body.x-x;s.oy+=body.y-y;}}
 resolve(a,b,{aSpeed=a.speed||0,aAngle=a.a||0,bSpeed=b.speed||0,bAngle=b.a||0,move=()=>{},margin=0}={}){
  const hit=bodyContact(a,b,margin);if(!hit)return null;const sa=this.state(a),sb=this.state(b),va=this.velocity(a,aSpeed,aAngle),vb=this.velocity(b,bSpeed,bAngle),fa=frame(a),fb=frame(b);let n=hit.normal;
  if(Math.hypot(a.x-b.x,a.y-b.y)<.01){const dx=va.x-vb.x,dy=va.y-vb.y,d=Math.hypot(dx,dy);if(d>1)n={x:dx/d,y:dy/d};}
  const ra={x:hit.point.x-a.x,y:hit.point.y-a.y},rb={x:hit.point.x-b.x,y:hit.point.y-b.y},ia=fa.mass*(fa.length**2+fa.width**2)/12,ib=fb.mass*(fb.length**2+fb.width**2)/12,relative={x:vb.x-sb.omega*rb.y-va.x+sa.omega*ra.y,y:vb.y+sb.omega*rb.x-va.y-sa.omega*ra.x},closing=Math.max(0,-dot(relative,n));
  const denom=1/fa.mass+1/fb.mass+cross(ra,n)**2/ia+cross(rb,n)**2/ib,j=Math.min(closing,650)*(1.24+.24*clamp(closing/450,0,1))/denom,t={x:-n.y,y:n.x},friction=clamp(-dot(relative,t)/(1/fa.mass+1/fb.mass+cross(ra,t)**2/ia+cross(rb,t)**2/ib),-j*.22,j*.22),impulse={x:n.x*j+t.x*friction,y:n.y*j+t.y*friction};
  sa.vx-=impulse.x/fa.mass;sa.vy-=impulse.y/fa.mass;sb.vx+=impulse.x/fb.mass;sb.vy+=impulse.y/fb.mass;sa.omega=clamp(sa.omega-cross(ra,impulse)/ia,-1.8,1.8);sb.omega=clamp(sb.omega+cross(rb,impulse)/ib,-1.8,1.8);
  const strength=clamp(Math.max(closing,Math.hypot(relative.x,relative.y)*.3)/250,.08,1);for(const s of [sa,sb]){s.age=0;s.strength=Math.max(s.strength,strength);}
  const push=Math.min(18,Math.max(0,hit.depth-1)*.65),total=fa.mass+fb.mass;this.translate(a,-n.x*push*fb.mass/total,-n.y*push*fb.mass/total,move);this.translate(b,n.x*push*fa.mass/total,n.y*push*fa.mass/total,move);
  return {...hit,normal:n,closing,strength,ra,rb,va,vb,slip:Math.abs(dot(relative,t))};
 }
 age(s,dt){s.age+=dt;s.strength*=Math.exp(-5*dt);if(s.strength<.001)s.strength=0;}
 stepFree(body,dt,move){const s=this.bodies.get(body);if(!s)return;this.age(s,dt);const wet=this.light?.wet||0,damping=2.05*(1-.32*wet),decay=Math.exp(-damping*dt),x=body.x,y=body.y;move(body,s.vx*(1-decay)/damping,s.vy*(1-decay)/damping);if(Math.abs(body.x-x)<Math.abs(s.vx*dt)*.1)s.vx=0;if(Math.abs(body.y-y)<Math.abs(s.vy*dt)*.1)s.vy=0;s.vx*=decay;s.vy*=decay;const drag=5*(1-.18*wet),spin=Math.exp(-drag*dt);const angle=s.omega*(1-spin)/drag;body.a+=angle;s.omega*=spin;
  // A blocked follower moves freely for a few frames. Preserve that extra
  // travel as a lane offset when navigation becomes available again.
  if(wet&&s.follow){s.ox+=body.x-x;s.oy+=body.y-y;s.heading+=angle;}
 }
 follow(body,base,dt,move){
  const s=this.state(body);s.follow=true;this.age(s,dt);
  // The lane is the moving equilibrium. A softer spring preserves the
  // impact impulse while remaining critically damped through recovery.
  const wet=this.light?.wet||0,rate=2.4*(1-.32*wet);
  if(wet&&body.roadSpeed>30){
   const bend=Math.sin(base.a-body.a+s.heading);
   const slip=wet*Math.min(1,(body.roadSpeed/120)**2)*bend*27;
   s.ox+=Math.sin(base.a)*slip;s.oy-=Math.cos(base.a)*slip;
  }
  for(const [offset,velocity,w] of [['ox','vx',rate],['oy','vy',rate],['heading','omega',4*(1-.1*wet)]]){const z=s[velocity]+w*s[offset],e=Math.exp(-w*dt);s[offset]=(s[offset]+z*dt)*e;s[velocity]=(s[velocity]-w*z*dt)*e;}
  const x=base.x+s.ox,y=base.y+s.oy;move(body,x-body.x,y-body.y);s.ox=body.x-base.x;s.oy=body.y-base.y;body.a=base.a+s.heading;
 }
 pose(body){const s=this.bodies.get(body),v=s?.strength||0,t=(s?.age||0)*23;return {dx:Math.sin(t)*v*1.3,dy:Math.sin(t*1.2)*v,lift:Math.abs(Math.sin(t*.8))*v*3,angle:Math.sin(t)*v*.065};}
}

// Continuous contact correction is separate from the damage/impact cooldown.
// Try the free body first when one car is pinned against scenery.
export function separateVehicleBodies(bodies,move,passes=12){
 for(let pass=0;pass<passes;pass++){let contact=false;
  for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
   const a=bodies[i],b=bodies[j],hit=bodyContact(a,b,VEHICLE_CONTACT_MARGIN);if(!hit||hit.depth<.001)continue;contact=true;
   const {normal:n}=hit,total=bodyShape(a).mass+bodyShape(b).mass,d=hit.depth+.01,shareA=bodyShape(b).mass/total,ax=a.x,ay=a.y,bx=b.x,by=b.y;
   move(a,-n.x*d*shareA,-n.y*d*shareA);move(b,n.x*d*(1-shareA),n.y*d*(1-shareA));
   const moved=-(a.x-ax)*n.x-(a.y-ay)*n.y+(b.x-bx)*n.x+(b.y-by)*n.y,left=Math.max(0,d-moved);
   if(left>.001){const x=b.x,y=b.y;move(b,n.x*left,n.y*left);const rest=left-((b.x-x)*n.x+(b.y-y)*n.y);if(rest>.001)move(a,-n.x*rest,-n.y*rest);}
  }if(!contact)break;
 }
}
