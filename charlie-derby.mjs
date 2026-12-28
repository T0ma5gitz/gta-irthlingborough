// The destruction derby: seven cars, one bowl. It has its own simple physics so
// that a hit is a hit; the game's own bodywork, dents and debris do the rest.
import {bodyContact,bodyShape} from './impact-physics.mjs?v=124';
import {BOWL} from './pod-plan.mjs?v=124';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const FIELD=[['saloon','#7c8f5a'],['hatchback','#c2a24a'],['suv','#4f6f8c'],['standard','#a5553f'],['saloon','#6f4f72']];
const ring=(i,n)=>{const t=PI/2+i*PI*2/n;return {x:BOWL.x+Math.cos(t)*(BOWL.rx-78),y:BOWL.y+Math.sin(t)*(BOWL.ry-96),a:turn(t+PI)};};
const EDGE=30;
export class Derby{
 constructor(rng=Math.random){
  this.rng=rng;this.time=0;this.wait=2.4;this.over=null;this.pairs=new Map();this.events=[];
  const mk=(i,model,color,more)=>({...ring(i,7),key:'street-'+model,type:'traffic',model,color,mission:true,temporary:true,speed:0,kx:0,ky:0,spin:0,hp:100,steer:0,stun:0,...more});
  this.van=mk(0,'icecream','#d8382e',{me:true,top:226,pull:250,lock:2.55});
  this.rivals=FIELD.map(([m,c],i)=>mk(i+1+(i>2?1:0),m,c,{no:[27,8,51,14,33][i],top:178+i*6,pull:150,lock:2.1,mode:'charge',t:0,nerve:rng()}));
  this.him=mk(4,'supercar','#f4f5f3',{podfather:true,top:222,pull:200,lock:2.3,mode:'charge',t:0,nerve:.5});this.rivals.push(this.him);
  this.cars=[this.van,...this.rivals];
 }
 get left(){return this.rivals.filter(c=>c.hp>0).length;}
 // Parked in the middle of a derby: everybody has noticed.
 get sitting(){return this.time-(this.moved||0)>3;}
 get damage(){return 1-this.van.hp/100;}
 // Straight on, foot down, like the rest of the driving in the game.
 steerVan(dt,input){
  const c=this.van,want=clamp((input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),-1,1);c.steer+=clamp(want-c.steer,-7*dt,7*dt);
  if(c.hp<=0)return;const top=c.top*(.72+.28*c.hp/100);
  if(input.down||input.brake)c.speed=c.speed>6?Math.max(0,c.speed-430*dt):input.down?Math.max(-120,c.speed-260*dt):0;
  else if(input.up)c.speed=Math.min(top,c.speed+(c.speed<0?520:c.pull*(1-.45*Math.max(0,c.speed)/top))*dt);
  else c.speed-=Math.sign(c.speed)*Math.min(Math.abs(c.speed),95*dt);
  if(Math.abs(c.speed)>55&&(input.up||input.down))this.moved=this.time;if(c.speed>top)c.speed-=120*dt;c.a=turn(c.a+c.steer*c.lock*clamp(c.speed/95,-1,1)*(1-.2*Math.max(0,c.speed)/top)*dt);
 }
 // Who shall I hit? Never more than two of them after the van at once.
 pick(c){
  const alive=this.cars.filter(o=>o!==c&&o.hp>0),chasing=this.rivals.filter(o=>o!==c&&o.hp>0&&o.target===this.van).length;
  if(c.podfather&&this.left>1&&c.nerve<.62){c.target=null;return;}
  let best=null,score=1e9;for(const o of alive){if(o.me&&chasing>=(this.sitting?4:this.left<3?1:2))continue;const s=dist(c,o)*(.6+this.rng()*.8)*(o.me?(this.sitting?.2:1):1)*(o.podfather&&alive.length>2?1.5:1);if(s<score){score=s;best=o;}}
  c.target=best||(this.left<2?this.van:null);
 }
 think(c,dt){
  c.t-=dt;if(c.stun>0)return {gas:0,steer:0};
  if(c.mode==='back'){if(c.t<=0){c.mode='charge';c.t=2.2+this.rng()*2.2;this.pick(c);}return {gas:-1,steer:c.swing};}
  if(c.t<=0||c.target&&c.target.hp<=0){c.t=2.4+this.rng()*2.6;c.nerve=this.rng();this.pick(c);}
  let to;if(c.target){const o=c.target,lead=clamp(dist(c,o)/260,0,.7);to={x:o.x+Math.cos(o.a)*o.speed*lead,y:o.y+Math.sin(o.a)*o.speed*lead};}
  else{const t=Math.atan2((c.y-BOWL.y)/BOWL.ry,(c.x-BOWL.x)/BOWL.rx)+.55;to={x:BOWL.x+Math.cos(t)*BOWL.rx*.68,y:BOWL.y+Math.sin(t)*BOWL.ry*.74};}
  // Round the ones that have already stopped, and off the tyres.
  let want=Math.atan2(to.y-c.y,to.x-c.x);const ahead={x:c.x+Math.cos(c.a)*85,y:c.y+Math.sin(c.a)*85};
  for(const o of this.cars)if(o!==c&&o.hp<=0&&dist(ahead,o)<62){const side=turn(Math.atan2(o.y-c.y,o.x-c.x)-c.a);want=c.a+(side>0?-1:1)*1.1;}
  if(((ahead.x-BOWL.x)/(BOWL.rx-26))**2+((ahead.y-BOWL.y)/(BOWL.ry-26))**2>1&&!(c.target&&dist(c,c.target)<110)){const home=Math.atan2(BOWL.y-c.y,BOWL.x-c.x);if(Math.abs(turn(home-c.a))>.5)want=home;}
  const off=turn(want-c.a);c.stuck=Math.abs(c.speed)<16?(c.stuck||0)+dt:0;if(c.stuck>.55||Math.abs(off)>2.5&&this.rng()<dt*2.5)this.reverse(c);
  return {gas:Math.abs(off)>1.4?.45:1,steer:clamp(off*2.6,-1,1)};
 }
 reverse(c,t=.65){c.mode='back';c.t=t+this.rng()*.5;c.swing=this.rng()<.5?-1:1;c.stuck=0;}
 step(dt,input={}){
  this.events=[];if(this.wait>0){this.wait-=dt;if(this.wait<=0)this.events.push({type:'go'});return;}
  this.time+=dt;const n=Math.max(1,Math.ceil(dt*90)),h=dt/n;
  for(let i=0;i<n;i++)this.advance(h,input);
 }
 advance(dt,input){
  this.steerVan(dt,input);
  for(const c of this.rivals){c.stun=Math.max(0,c.stun-dt);if(c.hp<=0){c.speed*=Math.exp(-3*dt);continue;}const {gas,steer}=this.think(c,dt),last=c.podfather&&this.left<2,top=c.top*(.62+.38*c.hp/100)*(last?1.04:1);c.steer+=clamp(steer-c.steer,-6*dt,6*dt);
   if(gas<0)c.speed=Math.max(-95,c.speed-(c.speed>0?380:220)*dt);else c.speed=Math.min(top*gas+(c.speed>top*gas?(c.speed-top*gas)*.97:0),c.speed+c.pull*gas*dt);
   c.a=turn(c.a+c.steer*c.lock*clamp(c.speed/95,-1,1)*dt);}
  for(const c of this.cars){
   if(c.hp<=0)c.speed*=Math.exp(-2.4*dt);const k=Math.exp(-3.1*dt);c.x+=(Math.cos(c.a)*c.speed+c.kx)*dt;c.y+=(Math.sin(c.a)*c.speed+c.ky)*dt;c.a=turn(c.a+c.spin*dt);c.kx*=k;c.ky*=k;c.spin*=Math.exp(-3.6*dt);this.fence(c);
  }
  for(let i=0;i<this.cars.length;i++)for(let j=i+1;j<this.cars.length;j++)this.meet(this.cars[i],this.cars[j]);
 }
 // The tyre wall gives a little and takes a little.
 fence(c){
  const rx=BOWL.rx-EDGE,ry=BOWL.ry-EDGE,u=(c.x-BOWL.x)/rx,v=(c.y-BOWL.y)/ry,q=Math.hypot(u,v);if(q<=1)return;c.x=BOWL.x+u/q*rx;c.y=BOWL.y+v/q*ry;
  let nx=u/rx,ny=v/ry;const m=Math.hypot(nx,ny);nx/=m;ny/=m;const vx=Math.cos(c.a)*c.speed+c.kx,vy=Math.sin(c.a)*c.speed+c.ky,out=vx*nx+vy*ny;if(out<=0)return;
  c.kx-=nx*out*.55;c.ky-=ny*out*.55;const along=Math.abs(Math.cos(c.a)*-ny+Math.sin(c.a)*nx);c.speed*=along>.75?.985:.6;
  const slide=Math.atan2(nx,-ny),way=Math.cos(slide-c.a)>0?slide:slide+PI;if(along>.5)c.a=turn(c.a+turn(way-c.a)*.09);
  if(out>70&&(this.time-(c.bump||-1))>.5){c.bump=this.time;if(c.me)this.hurt(c,out/100*1.4);this.events.push({type:'wall',car:c,force:out});}
 }
 hurt(c,n){const was=c.hp;c.hp=Math.max(c.podfather&&this.left>1?16:0,c.hp-n);if(was>0&&c.hp<=0){c.deadAt=this.time;this.events.push({type:'out',car:c});if(c.me)this.over='lost';else if(!this.left)this.over='won';}}
 // Which part of him was it? Nose, flank or tail.
 where(c,p){const a=Math.abs(turn(Math.atan2(p.y-c.y,p.x-c.x)-c.a));return a<.62?'front':a>2.45?'rear':'side';}
 meet(a,b){
  const hit=bodyContact(a,b,0);if(!hit)return;const {normal:n}=hit,ma=bodyShape(a).mass*(a.hp>0?1:1.5),mb=bodyShape(b).mass*(b.hp>0?1:1.5),d=hit.depth+.2;
  a.x-=n.x*d*mb/(ma+mb);a.y-=n.y*d*mb/(ma+mb);b.x+=n.x*d*ma/(ma+mb);b.y+=n.y*d*ma/(ma+mb);
  const va={x:Math.cos(a.a)*a.speed+a.kx,y:Math.sin(a.a)*a.speed+a.ky},vb={x:Math.cos(b.a)*b.speed+b.kx,y:Math.sin(b.a)*b.speed+b.ky},closing=(va.x-vb.x)*n.x+(va.y-vb.y)*n.y;if(closing<=4)return;
  const j=closing*1.3/(1/ma+1/mb),t={x:-n.y,y:n.x};
  for(const [c,m,s] of [[a,ma,-1],[b,mb,1]]){const ix=n.x*j/m*s,iy=n.y*j/m*s,f={x:Math.cos(c.a),y:Math.sin(c.a)},p=ix*f.x+iy*f.y,was=c.speed;c.speed=clamp(c.speed+p,-150,c.top||240);const kept=c.speed-was;c.kx+=ix-f.x*kept;c.ky+=iy-f.y*kept;const r={x:hit.point.x-c.x,y:hit.point.y-c.y};c.spin=clamp(c.spin+(r.x*iy-r.y*ix)/950,-3.4,3.4);}
  const key=this.cars.indexOf(a)*10+this.cars.indexOf(b),last=this.pairs.get(key)??-9;if(closing<34||this.time-last<.42)return;this.pairs.set(key,this.time);
  const power=(Math.min(closing,360)/100)**1.35,za=this.where(a,hit.point),zb=this.where(b,hit.point),pain={front:.42,side:1.15,rear:1.75};
  for(const [c,o,z,oz] of [[a,b,za,zb],[b,a,zb,za]]){if(c.hp<=0)continue;let n=power*8.6*pain[z]*(bodyShape(o).mass>1.8?1.35:1);
   // The van was built for ice cream, not for this, but it was built properly.
   if(c.me)n*=(this.sitting?.62:.2)*(z==='front'?.6:1);else if(!o.me)n*=.2;else n*=1.25;if(o.hp<=0)n*=.35;this.hurt(c,n);if(o.me)this.events.push({type:'mine',car:c,zone:z,force:closing});}
  for(const c of [a,b])if(!c.me&&c.hp>0){c.stun=Math.max(c.stun,.12+closing/900);if(c.mode==='charge')this.reverse(c,.4);}
  this.events.push({type:'hit',a,b,force:closing,mine:a.me||b.me,contact:{...hit,closing,va,vb,ra:{x:hit.point.x-a.x,y:hit.point.y-a.y},rb:{x:hit.point.x-b.x,y:hit.point.y-b.y},slip:Math.abs((va.x-vb.x)*t.x+(va.y-vb.y)*t.y)}});
 }
}
