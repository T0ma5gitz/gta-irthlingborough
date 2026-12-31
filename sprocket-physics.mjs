// Sprocket League: the arena, the ball and six rocket cars. Distances are in
// the original's own units (a car is about 118 long), x across the pitch, y
// from the blue goal to the orange one, z up. Nothing in here draws anything.
export const FIELD={x:4096,y:5120,z:2044,cut:8064,ramp:280,goal:{x:893,z:643,deep:880,round:120}};
export const BALL_R=93,TOP=2300,SONIC=2200,GRAVITY=650,STEP=1/120;
export const CAR={l:59,w:42,h:18,ride:17,mass:180,ahead:12,above:6};
const G=FIELD.goal,R=FIELD.ramp,SQ=Math.SQRT1_2,LIP=220;
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],scale=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const add=(a,b,k=1)=>{a[0]+=b[0]*k;a[1]+=b[1]*k;a[2]+=b[2]*k;return a;};
export const unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
export function spin(v,w,dt){// v turned by an angular velocity
 const l=len(w),a=l*dt;if(a<1e-7)return v;const k=[w[0]/l,w[1]/l,w[2]/l],c=Math.cos(a),s=Math.sin(a),d=dot(k,v)*(1-c),x=cross(k,v);
 return [v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d];
}
// ---- The arena -----------------------------------------------------------
// An eight-sided room with every edge rounded off, so a wall is just more
// floor. Each contact is how much clear space there is, and which way is out.
const IX=FIELD.x-R,IY=FIELD.y-R,IC=FIELD.cut-R*Math.SQRT2;
const segment=(px,py,ax,ay,bx,by)=>{const ux=bx-ax,uy=by-ay,t=clamp(((px-ax)*ux+(py-ay)*uy)/(ux*ux+uy*uy));return [ax+ux*t,ay+uy*t];};
function room(p){
 const sx=p[0]<0?-1:1,sy=p[1]<0?-1:1,x=Math.abs(p[0]),y=Math.abs(p[1]),z=p[2],dz=z<R?z-R:z>FIELD.z-R?z-FIELD.z+R:0;
 let ox=0,oy=0;
 if(x>IX||y>IY||x+y>IC){
  let best=1e9;for(const [a,b,c,d] of [[IX,0,IX,IC-IX],[IX,IC-IX,IC-IY,IY],[IC-IY,IY,0,IY]]){const q=segment(x,y,a,b,c,d),e=Math.hypot(x-q[0],y-q[1]);if(e<best){best=e;ox=x-q[0];oy=y-q[1];}}
 }
 if(ox||oy||dz){const l=Math.hypot(ox,oy,dz);return {d:R-l,n:[-ox*sx/l,-oy*sy/l,-dz/l]};}
 const px=IX-x,py=IY-y,pc=(IC-x-y)*SQ,pf=z-R,pt=FIELD.z-R-z,m=Math.min(px,py,pc,pf,pt);
 return {d:R+m,n:m===pf?[0,0,1]:m===pt?[0,0,-1]:m===px?[-sx,0,0]:m===py?[0,-sy,0]:[-sx*SQ,-sy*SQ,0]};
}
function net(p,sy){// inside a goal: a rounded box with no front
 const r=G.round,x=p[0],y=Math.abs(p[1]),z=p[2],ix=G.x-r,iy=FIELD.y+G.deep-r,ox=x>ix?x-ix:x<-ix?x+ix:0,oy=y>iy?y-iy:0,oz=z<r?z-r:z>G.z-r?z-G.z+r:0;
 if(ox||oy||oz){const l=Math.hypot(ox,oy,oz);return {d:r-l,n:[-ox/l,-oy*sy/l,-oz/l]};}
 return {d:r+Math.min(z-r,iy-y),n:z-r<iy-y?[0,0,1]:[0,-sy,0]};
}
export function contacts(p){
 const x=Math.abs(p[0]),y=Math.abs(p[1]),z=p[2],sx=p[0]<0?-1:1,sy=p[1]<0?-1:1;
 if(y<IY-40||x>G.x+LIP)return [room(p)];
 if(x<G.x&&z<G.z){
  if(y>=FIELD.y)return [net(p,sy)];
  // In the mouth: open floor, and the frame to clip on the way through.
  const out=[{d:z,n:[0,0,1]}],dy=FIELD.y-y;
  for(const [a,b] of [[[sx*(x-G.x),0],0],[[0,z-G.z],1]]){const v=[a[0],-dy*sy,a[1]],l=Math.hypot(...v)||1;out.push({d:l,n:[v[0]/l,v[1]/l,v[2]/l]});}
  return out;
 }
 if(y>FIELD.y&&z<G.z+200&&x<G.x+200)return [net([clamp(p[0],-G.x+1,G.x-1),p[1],Math.min(z,G.z-1)],sy)];
 const full=room(p);if(x<G.x||z>=R)return [full];
 // The ramp dies away beside each post.
 const t=clamp((x-G.x)/LIP),n=unit([full.n[0]*t,full.n[1]*t,lerp(1,full.n[2],t)]);
 return [{d:lerp(z,full.d,t),n},{d:FIELD.y-y,n:[0,-sy,0]}];
}
const nearest=p=>{const c=contacts(p);let m=c[0];for(const k of c)if(k.d<m.d)m=k;return m;};
export {nearest};
// ---- The ball ------------------------------------------------------------
export const newBall=()=>({p:[0,0,BALL_R],v:[0,0,0],w:[0,0,0],f:[0,1,0],u:[0,0,1],touch:0});
export function stepBall(b,dt,hit){
 b.v[2]-=GRAVITY*dt;const drag=1-.0305*dt;b.v[0]*=drag;b.v[1]*=drag;b.v[2]*=drag;
 const speed=len(b.v);if(speed>6000)b.v=scale(b.v,6000/speed);add(b.p,b.v,dt);
 for(const k of contacts(b.p)){
  if(k.d>=BALL_R)continue;const n=k.n,vn=dot(b.v,n);add(b.p,n,BALL_R-k.d);
  if(vn>=0)continue;
  const push=-vn*(vn<-26?1.6:1),arm=scale(n,-BALL_R),slip=add([b.v[0]-n[0]*vn,b.v[1]-n[1]*vn,b.v[2]-n[2]*vn],cross(b.w,arm)),s=len(slip);
  add(b.v,n,push);
  if(s>1e-3){const g=-.2857*Math.min(1,2*-vn/s),dv=scale(slip,g);add(b.v,dv);add(b.w,cross(arm,dv),1/(.4*BALL_R*BALL_R));}
  if(vn<-60)hit?.(-vn,n);
 }
 const w=len(b.w);if(w>6)b.w=scale(b.w,6/w);
}
export function turnBall(b,dt){b.f=unit(spin(b.f,b.w,dt));b.u=spin(b.u,b.w,dt);b.u=unit(add(b.u,b.f,-dot(b.u,b.f)));}
// Where it is going, a slice every thirtieth of a second.
export function foresee(ball,seconds=4){
 const b={p:[...ball.p],v:[...ball.v],w:[...ball.w]},out=[];
 for(let i=0;i<seconds*30;i++){stepBall(b,1/60);stepBall(b,1/60);out.push({t:(i+1)/30,p:[...b.p],v:[...b.v]});if(Math.abs(b.p[1])>FIELD.y+BALL_R)break;}
 return out;
}
export const inGoal=p=>p[1]>FIELD.y+BALL_R?1:p[1]<-FIELD.y-BALL_R?-1:0;
// ---- The cars ------------------------------------------------------------
const BENDS=[[0,.0069],[500,.00398],[1000,.00235],[1500,.001375],[1750,.0011],[2300,.00088]];
const bend=v=>{for(let i=1;i<BENDS.length;i++)if(v<=BENDS[i][0]){const [a,c]=BENDS[i-1],[b,d]=BENDS[i];return lerp(c,d,(v-a)/(b-a));}return BENDS.at(-1)[1];};
const pull=v=>v<1400?lerp(1600,160,v/1400):v<1410?lerp(160,0,(v-1400)/10):0;
export const newCar=(o={})=>({p:[0,0,CAR.ride],v:[0,0,0],w:[0,0,0],f:[0,1,0],u:[0,0,1],n:[0,0,1],ground:true,boost:34,yaw:0,steer:0,roll:0,air:0,hold:0,jumped:false,spare:true,flip:null,down:false,lit:false,sonic:0,gone:0,stuck:0,seen:0,...o});
export const right=c=>cross(c.f,c.u);
export const idle=()=>({x:0,y:0,gas:0,jump:false,boost:false,slide:false});
function square(c){c.f=unit(c.f);c.u=unit(add(c.u,c.f,-dot(c.u,c.f)));}
function lean(c,n,k){// bring the wheels round to a surface
 const a=cross(c.u,n),s=len(a);if(s<1e-5)return;const angle=Math.atan2(s,dot(c.u,n))*k,w=scale(a,angle/s);c.f=spin(c.f,w,1);c.u=spin(c.u,w,1);square(c);
}
function leap(c,emit){c.ground=false;c.jumped=true;c.spare=true;c.air=0;c.hold=.2;add(c.v,c.u,292);add(c.p,c.u,3);emit('jump',c);}
function flip(c,q,emit){
 c.spare=false;c.hold=0;const m=Math.hypot(q.x,q.y);
 if(m<.38){add(c.v,c.u,292);emit('jump',c,true);return;}
 const x=q.x/m,y=q.y/m,h=unit([c.f[0],c.f[1],1e-6]),r=[h[1],-h[0],0],s=clamp(Math.abs(dot(c.v,c.f))/TOP);
 add(c.v,h,y>0?500*y:533*y*(1+.5*s));add(c.v,r,500*x*(1+.9*s));
 // Nose down for forwards, over the shoulder for sideways: exactly one turn.
 c.flip={t:0,axis:[-y,x]};c.w=[0,0,0];emit('flip',c);
}
export function stepCar(c,q,dt,emit=()=>{}){
 const press=q.jump&&!c.down;c.down=q.jump;c.lit=q.boost&&c.boost>0;
 if(c.ground)drive(c,q,dt,press,emit);else fly(c,q,dt,press,emit);
 if(c.lit){c.boost=Math.max(0,c.boost-33.3*dt);const v=dot(c.v,c.f);if(v<TOP)add(c.v,c.f,Math.min(991.7*dt,TOP-v));}
 const speed=len(c.v);if(speed>TOP)c.v=scale(c.v,TOP/speed);
 c.sonic=speed>=SONIC?1:speed>2100?Math.max(0,c.sonic-dt):0;
 c.roll+=dot(c.v,c.f)*dt/17;c.steer+=(q.x-c.steer)*Math.min(1,dt*14);
}
function drive(c,q,dt,press,emit){
 const n=c.n,r=right(c);let vf=dot(c.v,c.f),vs=dot(c.v,r);
 const gas=c.lit?1:q.gas,speed=Math.abs(vf);
 if(gas){if(vf*gas<-1)vf+=Math.sign(gas)*Math.min(3500*dt,speed+1);else if(!c.lit||speed<1410)vf+=gas*pull(speed)*dt;}
 else vf-=Math.sign(vf)*Math.min((q.lift||525)*dt,speed);
 const slide=q.slide&&speed>120;vs*=Math.exp(-(slide?1.5:13)*dt);
 const want=q.x*(slide?Math.sign(vf)*Math.min(4.1,1.4+speed*.0021):bend(speed)*vf);
 c.yaw+=(want-c.yaw)*Math.min(1,dt*(slide?7:18));
 const turn=scale(c.u,-c.yaw);
 c.v=[0,1,2].map(i=>c.f[i]*vf+r[i]*vs);c.f=spin(c.f,turn,dt);square(c);
 // Gravity still counts on a wall; the tyres only hold so much of it.
 c.v[2]-=GRAVITY*dt;const away=dot(c.v,n);
 if(n[2]<-.45&&speed<1500||n[2]<-.2&&speed<500){c.ground=false;c.jumped=false;c.spare=true;c.air=0;c.flip=null;c.w=[0,0,0];add(c.p,c.v,dt);return;}
 add(c.v,n,-away);
 if(press){leap(c,emit);c.w=scale(c.u,-c.yaw*.5);return;}
 const pace=len(c.v);add(c.p,c.v,dt);
 let best=null;for(const k of contacts(c.p)){const a=dot(k.n,c.u);if(a>.35&&(!best||k.d<best.d))best=k;}
 if(!best||best.d>CAR.ride+26){c.ground=false;c.jumped=false;c.spare=true;c.air=0;c.flip=null;c.w=scale(c.u,-c.yaw);return;}
 add(c.p,best.n,clamp(CAR.ride-best.d,-420*dt,60));c.n=best.n;
 const vn=dot(c.v,best.n);add(c.v,best.n,-vn);const l=len(c.v);if(l>1&&vn<0)c.v=scale(c.v,Math.min(pace,l*1.02+Math.abs(vn)*.98)/l);
 lean(c,best.n,Math.min(1,dt*32));
 // Nose or tail into something that is not the floor, like a post.
 for(const s of [1,-1]){const e=add([...c.p],c.f,CAR.l*s*.9);for(const k of contacts(e))if(k.d<8&&dot(k.n,c.u)<.35){
  // Down the wall beside a post, where there is no ramp: kick off it and land level.
  if(k.n[2]>.7&&c.n[2]<.5){add(c.p,k.n,8-k.d);c.v=add(scale(c.u,Math.max(260,pace*.75)),[0,0,1],130);Object.assign(c,{ground:false,jumped:false,spare:true,air:0,flip:null,w:scale(right(c),5.2*s)});return;}
  add(c.p,k.n,8-k.d);const h=dot(c.v,k.n);if(h<0){add(c.v,k.n,-h*1.15);if(h<-300)emit('bump',c,-h);}}}
}
const CORNERS=[];for(const x of [1,-1])for(const y of [1,-1])for(const z of [1,-1])CORNERS.push([CAR.l*x,CAR.w*y,CAR.h*z]);
function fly(c,q,dt,press,emit){
 c.air+=dt;
 if(c.hold>0){if(q.jump){add(c.v,c.u,1458*dt);c.hold-=dt;}else c.hold=0;}
 if(press&&c.stuck>.12){add(c.v,[0,0,1],300);c.w=scale(c.f,(dot(right(c),[0,0,1])<0?1:-1)*-5.2);c.stuck=0;c.spare=false;emit('jump',c);}
 else if(press&&c.spare&&(!c.jumped||c.air<1.45))flip(c,q,emit);
 c.v[2]-=GRAVITY*dt;
 const r=right(c);
 if(c.flip){
  const f=c.flip;f.t+=dt;if(f.t<.21&&f.t>.13||f.t>=.21&&c.v[2]<0&&f.t<.5)c.v[2]*=Math.pow(.35,dt*60);
  if(f.r===undefined)f.r=r;
  const w=add(scale(r,f.axis[0]*9.4),c.f,f.axis[1]*9.4);
  if(f.t>=.668){c.flip=null;c.w=[0,0,0];}else c.w=w;
 }else{
  const x=q.slide?0:q.yaw??q.x,roll=q.slide?q.x:q.roll??0,y=-q.y;
  let wp=dot(c.w,r),wy=-dot(c.w,c.u),wr=dot(c.w,c.f);
  wp+=(12.5*y-(q.steady?8:2.8)*(1-Math.abs(y))*wp)*dt;wy+=(9.1*x-(q.steady?7:1.9)*(1-Math.abs(x))*wy)*dt;wr+=(38*roll-4.5*wr)*dt;
  c.w=add(add(scale(r,wp),c.u,-wy),c.f,wr);const l=len(c.w);if(l>5.5)c.w=scale(c.w,5.5/l);
  // Hands off on the way down: it comes round to land on its wheels.
  if(!q.x&&!q.y&&!c.lit&&c.v[2]<120&&c.air>.25){const g=nearest(c.p);if(g.d<900){const a=cross(c.u,g.n);if(dot(c.u,g.n)<-.95)add(a,c.f,.4);c.w=scale(c.w,Math.exp(-3*dt));add(c.w,a,14*dt);}}
 }
 c.f=spin(c.f,c.w,dt);c.u=spin(c.u,c.w,dt);square(c);add(c.p,c.v,dt);
 // Wheels first is a landing. Anything else is a bounce.
 let touching=false;
 for(const k of contacts(c.p)){
  const up=dot(c.u,k.n);
  if(k.d<CAR.ride+4&&up>.62&&dot(c.v,k.n)<40&&c.air>.05&&!(c.flip&&c.flip.t<.45)){
   const vn=dot(c.v,k.n);if(vn<-120)emit('land',c,-vn);add(c.v,k.n,-vn);add(c.p,k.n,Math.max(0,CAR.ride-k.d));Object.assign(c,{ground:true,n:k.n,yaw:0,flip:null,jumped:false,spare:true,hold:0,stuck:0});c.w=[0,0,0];return;
  }
 }
 const side=right(c);
 for(let i=0;i<2;i++){
  let worst=null;
  for(const o of CORNERS){const a=add(add(scale(c.f,o[0]),side,o[1]),c.u,o[2]),e=add([...c.p],a);for(const k of contacts(e))if(k.d<0&&(!worst||k.d<worst.k.d))worst={k,a};}
  if(!worst)break;touching=true;const {k,a}=worst,n=k.n;add(c.p,n,-k.d);
  const at=add(cross(c.w,a),c.v),vn=dot(at,n);if(vn>=0)continue;
  const arm=cross(a,n),inertia=2400,j=-(1+(vn<-200?.28:0))*vn/(1+dot(arm,arm)/inertia);
  add(c.v,n,j);add(c.w,arm,j/inertia);
  const t=add(at,n,-vn),s=len(t);if(s>1){const g=-Math.min(.28*j,s*.35)/s;add(c.v,t,g);add(c.w,cross(a,t),g/inertia*.5);}
  const l=len(c.w);if(l>5.5)c.w=scale(c.w,5.5/l);if(vn<-250)emit('bump',c,-vn);
 }
 c.stuck=touching?c.stuck+dt:Math.max(0,c.stuck>1?.2:c.stuck-dt*.5);
 // On its lid, going nowhere: over it goes.
 if(c.stuck>.35){const g=nearest(c.p),a=cross(c.u,g.n);if(len(a)<.25)add(a,c.f,.8);c.w=scale(unit(a),4.6);if(c.stuck<9){add(c.v,g.n,190);c.stuck=9;}}
}
// ---- One thing hitting another -------------------------------------------
const kick=v=>v<500?.65:v<2300?lerp(.65,.55,(v-500)/1800):lerp(.55,.3,clamp((v-2300)/2300));
export function strike(c,b,emit){
 const r=right(c),m=add(add([...c.p],c.f,CAR.ahead),c.u,CAR.above),o=sub(b.p,m),l=[dot(o,c.f),dot(o,r),dot(o,c.u)];
 if(Math.abs(l[0])>CAR.l+BALL_R||Math.abs(l[1])>CAR.w+BALL_R||Math.abs(l[2])>CAR.h+BALL_R)return false;
 const e=[clamp(l[0],-CAR.l,CAR.l),clamp(l[1],-CAR.w,CAR.w),clamp(l[2],-CAR.h,CAR.h)],g=[l[0]-e[0],l[1]-e[1],l[2]-e[2]],d=len(g);
 if(d>=BALL_R)return false;
 const local=d>.01?scale(g,1/d):[0,0,1],n=add(add(scale(c.f,local[0]),r,local[1]),c.u,local[2]);
 add(b.p,n,BALL_R-d);
 const arm=add(add(scale(c.f,e[0]),r,e[1]),c.u,e[2]),at=add(cross(c.w,arm),c.v),rel=sub(b.v,at),vn=dot(rel,n);
 if(vn<0){
  const j=-vn/(1/30+1/CAR.mass);add(b.v,n,j/30);add(c.v,n,-j/CAR.mass);
  const slip=add(add([...rel],n,-vn),cross(b.w,scale(n,-BALL_R))),s=len(slip);if(s>1){const k=-.2857*Math.min(1,2*-vn/s),dv=scale(slip,k);add(b.v,dv);add(b.w,cross(scale(n,-BALL_R),dv),1/(.4*BALL_R*BALL_R));}
 }
 // The famous extra shove: from the middle of the car, flattened and squared up.
 if(c.seen<=0){
  const dv=Math.min(4600,len(sub(b.v,c.v))+Math.max(0,-vn)*.6),h=sub(b.p,c.p);h[2]*=.35;let k=unit(h);k=unit(add(k,c.f,-.35*dot(k,c.f)));
  const force=Math.min(4600,Math.max(-vn,0)<30?0:dv);add(b.v,k,force*kick(force));if(force>0){c.seen=.12;emit('hit',c,force);}else emit('touch',c,0);
 }
 return true;
}
export function crash(a,b,emit){
 const o=sub(b.p,a.p);if(Math.abs(o[0])>170||Math.abs(o[1])>170||Math.abs(o[2])>110)return;
 for(const s of [1,-1])for(const t of [1,-1]){
  const pa=add([...a.p],a.f,28*s),pb=add([...b.p],b.f,28*t),d=sub(pb,pa),l=len(d);if(l>=80||l<.01)continue;
  const n=scale(d,1/l),vn=dot(sub(b.v,a.v),n);
  if(vn<0){
   for(const [x,y,k] of [[a,b,1],[b,a,-1]])if(x.team!==y.team&&x.sonic>0&&dot(x.f,scale(n,k))>.6&&dot(x.v,scale(n,k))>1500&&!y.gone){emit('demo',x,y);return;}
   const hard=-vn;add(a.v,n,vn*.62);add(b.v,n,-vn*.62);
   if(hard>500){const hit=dot(a.f,n)*dot(a.v,n)>-dot(b.f,n)*dot(b.v,n)*-1&&dot(a.v,n)>-dot(b.v,n)?b:a;add(hit.v,[0,0,1],hard*.16);if(hit.ground){hit.ground=false;hit.air=0;hit.jumped=false;hit.spare=true;hit.w=[(Math.random()-.5)*3,(Math.random()-.5)*3,0];}emit('bump',hit,hard);}
  }
  const push=(80-l)/2;add(a.p,n,-push);add(b.p,n,push);
 }
}
// ---- Boost ---------------------------------------------------------------
const half=[[0,-4240],[-1792,-4184],[1792,-4184],[-940,-3308],[940,-3308],[0,-2816],[-3584,-2484],[3584,-2484],[-1788,-2300],[1788,-2300],[-2048,-1036],[0,-1024],[2048,-1036]];
export const newPads=()=>[...half,[-1024,0],[1024,0],...half.map(([x,y])=>[x,-y])].map(([x,y])=>({x,y,big:false,wait:0})).concat([[-3584,0],[3584,0],[-3072,-4096],[3072,-4096],[-3072,4096],[3072,4096]].map(([x,y])=>({x,y,big:true,wait:0})));
export function gather(c,pads,emit){
 if(c.boost>=100||c.p[2]>150)return;
 for(const p of pads)if(!p.wait&&Math.hypot(p.x-c.p[0],p.y-c.p[1])<(p.big?210:146)){c.boost=Math.min(100,c.boost+(p.big?100:12));p.wait=p.big?10:4;emit('pad',c,p);}
}
