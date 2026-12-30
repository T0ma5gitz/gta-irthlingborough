// The destruction derby: eight of them, one caravan, one bowl. It has its own simple physics so
// that a hit is a hit; the game's own bodywork, dents and debris do the rest.
import {bodyContact,bodyShape} from './impact-physics.mjs?v=151';
import {BOWL} from './pod-plan.mjs?v=148';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Model, colour, number, then how quick, how strong off the line, how it steers
// and how much of a beating it takes. The lorry is slow and very hard to kill.
const FIELD=[
 ['hatchback','#c2a24a',8,{top:196,pull:176,lock:2.35,tough:.95}],
 ['pickup','#4f6f8c',51,{top:184,pull:160,lock:2.05,tough:1.15}],
 ['boxvan','#e7e2d3',14,{top:158,pull:120,lock:1.6,tough:1.75}],
 ['saloon','#7c8f5a',27,{top:176,pull:140,lock:1.95,tough:1.05,towing:true}],
 ['van','#a5553f',33,{top:172,pull:140,lock:1.85,tough:1.35}],
 ['hatchback','#8d5f93',66,{top:200,pull:180,lock:2.4,tough:.9}]
];
const RING=FIELD.length+2,ring=(i,n)=>{const t=PI/2+i*PI*2/n;return {x:BOWL.x+Math.cos(t)*(BOWL.rx-78),y:BOWL.y+Math.sin(t)*(BOWL.ry-96),a:turn(t+PI)};};
const EDGE=30;
export class Derby{
 // Anybody can have a go: own is somebody's real car, and how it drives.
 constructor(rng=Math.random,own=null){
  this.rng=rng;this.time=0;this.wait=2.4;this.over=null;this.pairs=new Map();this.events=[];
  const mk=(i,model,color,more)=>({...ring(i,RING),key:'street-'+model,type:'traffic',model,color,mission:true,temporary:true,speed:0,kx:0,ky:0,spin:0,hp:100,steer:0,stun:0,tough:1,...more});
  this.flee=0;this.van=own?Object.assign(own.body,{...ring(0,RING),me:true,speed:0,kx:0,ky:0,spin:0,hp:100,steer:0,stun:0,...own.spec}):mk(0,'icecream','#d8382e',{me:true,top:226,pull:250,lock:2.55});
  this.rivals=FIELD.map(([m,c,no,more],i)=>mk(i+1+(i>2?1:0),m,c,{no,mode:'charge',t:0,nerve:rng(),...more}));
  // The black one went in the crusher. This is what he brings these days.
  this.him=mk(4,own?'podillac':'muscle',own?'#6d1426':'#17191e',{podfather:true,top:232,pull:216,lock:2.45,tough:2.1,mode:'charge',t:0,nerve:.5});this.rivals.push(this.him);
  this.cars=[this.van,...this.rivals];
  // Somebody has turned up with the caravan still on.
  const c=this.rivals.find(c=>c.towing);c.tow=mk(0,'caravan','#efe9da',{trailer:true,on:true,hp:60,kx:0});this.follow(c,1);this.cars.push(c.tow);
 }
 // On the hook: it goes where it is pulled, a little late.
 follow(c,k=1){const t=c.tow;if(!t?.on)return;const L=bodyShape(c).length/2+9,l=bodyShape(t).length/2+9,h={x:c.x-Math.cos(c.a)*L,y:c.y-Math.sin(c.a)*L};let a=k===1&&!this.time?c.a:Math.atan2(h.y-t.y,h.x-t.x);a=c.a+clamp(turn(a-c.a),-1.25,1.25);Object.assign(t,{a:turn(a),x:h.x-Math.cos(a)*l,y:h.y-Math.sin(a)*l,speed:c.speed*Math.cos(turn(a-c.a)),kx:0,ky:0,spin:0});}
 loose(t,why){if(!t.on)return;t.on=false;t.hp=0;t.spin=(this.rng()-.5)*4;this.events.push({type:'loose',car:t,why});}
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
  const alive=this.cars.filter(o=>o!==c&&o.hp>0&&!o.trailer),chasing=this.rivals.filter(o=>o!==c&&o.hp>0&&o.target===this.van).length;
  // He came here for one person. When he gets bored of that, whoever is nearest will do.
  if(c.podfather){c.target=this.left<2||c.nerve<.5?this.van:alive.filter(o=>!o.me).sort((a,b)=>dist(a,c)-dist(b,c))[0]||this.van;return;}
  let best=null,score=1e9;for(const o of alive){if(o.me&&chasing>=(this.sitting?4:this.left<3?1:2))continue;const s=dist(c,o)*(.6+this.rng()*.8)*(o.me?(this.sitting?.2:1):1)*(o.podfather&&alive.length>2?1.5:1);if(s<score){score=s;best=o;}}
  c.target=best||(this.left<2?this.van:null);
 }
 // She has got a cage on, and she is looking this way. Anywhere but here.
 run(c,dt){
  const v=this.van,d=dist(c,v);
  // While she is still changing they stop and stare, and then start edging away from her.
  if(this.flee===1){c.stare=(c.stare||0)+dt;if(c.stare<1.6+c.nerve*1.5||Math.abs(c.speed)>95)return {gas:0,steer:0};}else c.stare=0;
  c.stuck=Math.abs(c.speed)<16?(c.stuck||0)+dt:0;if(c.mode==='back'){if((c.t-=dt)<=0){c.mode='away';c.stuck=0;}return {gas:-1,steer:c.swing};}if(c.stuck>.5){this.reverse(c,.45);return {gas:-1,steer:c.swing};}
  if((c.pickAt=(c.pickAt??0)-dt)<=0||c.bolt&&dist(c,c.bolt)<70){c.pickAt=.45+this.rng()*.4;let best=-1e9;for(let i=0;i<14;i++){const t=i*PI/7+c.nerve,p={x:BOWL.x+Math.cos(t)*BOWL.rx*.76,y:BOWL.y+Math.sin(t)*BOWL.ry*.82},to=Math.atan2(p.y-c.y,p.x-c.x),near=Math.abs(turn(Math.atan2(v.y-c.y,v.x-c.x)-to))<.7&&d<300?320:0,s=Math.min(520,dist(p,v))-Math.abs(turn(to-c.a))*74-near-(dist(p,c)<120?160:0);if(s>best){best=s;c.bolt=p;}}}
  let want=Math.atan2(c.bolt.y-c.y,c.bolt.x-c.x);const ahead={x:c.x+Math.cos(c.a)*80,y:c.y+Math.sin(c.a)*80};
  for(const o of this.cars)if(o!==c&&o!==c.tow&&o!==v&&o.visible!==false&&dist(ahead,o)<58){const side=turn(Math.atan2(o.y-c.y,o.x-c.x)-c.a);want=c.a+(side>0?-1:1)*1;}
  // Too close: out from under her, whichever side is nearer.
  if(this.flee===2&&d<165&&v.speed>60){const off=turn(Math.atan2(c.y-v.y,c.x-v.x)-v.a);if(Math.abs(off)<.8){let out=v.a+(off>=0?1:-1)*1.25;const p={x:c.x+Math.cos(out)*90,y:c.y+Math.sin(out)*90};if(((p.x-BOWL.x)/(BOWL.rx-24))**2+((p.y-BOWL.y)/(BOWL.ry-24))**2>1)out=v.a-(off>=0?1:-1)*1.25;want=out;}}
  return {gas:1,steer:clamp(turn(want-c.a)*2.6,-1,1)};
 }
 // Gone over, rather than into. Nothing left to blow up.
 squash(c){if(c.hp<=0&&c.deadAt!=null&&!c.trailer)return;c.hp=0;c.speed=c.kx=c.ky=0;c.deadAt=this.time;if(c.trailer)this.loose(c,'flat');else{if(c.tow)this.loose(c.tow,'dead');if(!this.left)this.over='won';}}
 think(c,dt){
  if(this.flee)return this.run(c,dt);if(c.bolt){c.bolt=null;c.mode='charge';c.t=0;}
  c.t-=dt;if(c.stun>0)return {gas:0,steer:0};
  // Going round and round each other gets nobody anywhere: off for a run-up instead.
  c.dry=(c.dry||0)+dt;if(c.mode==='charge'&&c.dry>4.5&&c.target&&dist(c,c.target)<190){c.mode='away';c.t=1.25;c.dry=0;const o=c.target;c.far=Math.atan2(BOWL.y-(o.y+c.y)/2,BOWL.x-(o.x+c.x)/2);}
  if(c.mode==='away'){if(c.t<=0){c.mode='charge';c.t=3;}else return {gas:1,steer:clamp(turn(c.far-c.a)*2,-1,1)};}
  if(c.mode==='back'){if(c.t<=0){c.mode='charge';c.t=2.2+this.rng()*2.2;this.pick(c);}return {gas:-1,steer:c.swing};}
  if(c.t<=0||c.target&&c.target.hp<=0){c.t=2.4+this.rng()*2.6;c.nerve=this.rng();this.pick(c);}
  let to;if(c.target){const o=c.target,lead=clamp(dist(c,o)/260,0,.7);to={x:o.x+Math.cos(o.a)*o.speed*lead,y:o.y+Math.sin(o.a)*o.speed*lead};}
  else{const t=Math.atan2((c.y-BOWL.y)/BOWL.ry,(c.x-BOWL.x)/BOWL.rx)+.55;to={x:BOWL.x+Math.cos(t)*BOWL.rx*.68,y:BOWL.y+Math.sin(t)*BOWL.ry*.74};}
  // Round the ones that have already stopped, and off the tyres.
  let want=Math.atan2(to.y-c.y,to.x-c.x);const ahead={x:c.x+Math.cos(c.a)*85,y:c.y+Math.sin(c.a)*85};
  for(const o of this.cars)if(o!==c&&o!==c.tow&&(o.hp<=0||o.trailer)&&dist(ahead,o)<66){const side=turn(Math.atan2(o.y-c.y,o.x-c.x)-c.a);want=c.a+(side>0?-1:1)*1.1;}
  if(((ahead.x-BOWL.x)/(BOWL.rx-26))**2+((ahead.y-BOWL.y)/(BOWL.ry-26))**2>1&&!(c.target&&dist(c,c.target)<110)){const home=Math.atan2(BOWL.y-c.y,BOWL.x-c.x);if(Math.abs(turn(home-c.a))>.5)want=home;}
  const off=turn(want-c.a);c.stuck=Math.abs(c.speed)<16?(c.stuck||0)+dt:0;if(c.stuck>.55||Math.abs(off)>2.5&&this.rng()<dt*2.5)this.reverse(c);
  // Leaning on somebody and getting nowhere: back off and take another run at it.
  c.lean=Math.abs(c.speed)<34&&this.cars.some(o=>o!==c&&o!==c.tow&&o.hp>0&&dist(c,o)<98)?(c.lean||0)+dt:0;if(c.lean>2){c.lean=0;this.reverse(c,1.1);}
  return {gas:Math.abs(off)>1.4?.45:1,steer:clamp(off*2.6,-1,1)};
 }
 reverse(c,t=.65){c.mode='back';c.t=t+this.rng()*.5;c.swing=this.rng()<.5?-1:1;c.stuck=0;}
 step(dt,input={}){
  this.events=[];if(this.wait>0){this.wait-=dt;if(this.wait<=0)this.events.push({type:'go'});return;}
  this.time+=dt;const n=Math.max(1,Math.ceil(dt*90)),h=dt/n;
  for(let i=0;i<n;i++)this.advance(h,input);
  // Both out in the same crash, with nobody else left: his is the one still ticking over.
  if(this.van.hp<=0&&!this.left){this.van.hp=1;delete this.van.deadAt;this.over='won';this.events=this.events.filter(e=>!(e.type==='out'&&e.car.me));}
 }
 advance(dt,input){
  this.steerVan(dt,input);
  for(const c of this.rivals){c.stun=Math.max(0,c.stun-dt);if(c.hp<=0){c.speed*=Math.exp(-3*dt);continue;}const {gas,steer}=this.think(c,dt),last=(c.podfather&&this.left<2)||this.flee===2,top=c.top*(.62+.38*c.hp/100)*(this.flee===2?1.5:last?1.04:1);c.steer+=clamp(steer-c.steer,-6*dt,6*dt);
   if(gas<0)c.speed=Math.max(-95,c.speed-(c.speed>0?380:220)*dt);else c.speed=Math.min(top*gas+(c.speed>top*gas?(c.speed-top*gas)*.97:0),c.speed+c.pull*gas*dt);
   c.a=turn(c.a+c.steer*c.lock*clamp(c.speed/95,-1,1)*dt);}
  for(const c of this.cars){
   if(c.on)continue;if(c.hp<=0)c.speed*=Math.exp(-2.4*dt);const k=Math.exp(-3.1*dt);c.x+=(Math.cos(c.a)*c.speed+c.kx)*dt;c.y+=(Math.sin(c.a)*c.speed+c.ky)*dt;c.a=turn(c.a+c.spin*dt);c.kx*=k;c.ky*=k;c.spin*=Math.exp(-3.6*dt);this.fence(c);this.follow(c,dt);
  }
  for(let i=0;i<this.cars.length;i++)for(let j=i+1;j<this.cars.length;j++)this.meet(this.cars[i],this.cars[j]);
 }
 // The tyre wall gives a little and takes a little.
 fence(c){
  const rx=BOWL.rx-EDGE,ry=BOWL.ry-EDGE,u=(c.x-BOWL.x)/rx,v=(c.y-BOWL.y)/ry,q=Math.hypot(u,v);if(q<=1)return;c.x=BOWL.x+u/q*rx;c.y=BOWL.y+v/q*ry;
  let nx=u/rx,ny=v/ry;const m=Math.hypot(nx,ny);nx/=m;ny/=m;const vx=Math.cos(c.a)*c.speed+c.kx,vy=Math.sin(c.a)*c.speed+c.ky,out=vx*nx+vy*ny;if(out<=0)return;
  c.kx-=nx*out*.55;c.ky-=ny*out*.55;const along=Math.abs(Math.cos(c.a)*-ny+Math.sin(c.a)*nx);c.speed*=along>.75?.985:.6;
  const slide=Math.atan2(nx,-ny),way=Math.cos(slide-c.a)>0?slide:slide+PI;if(along>.5)c.a=turn(c.a+turn(way-c.a)*.09);
  if(out>70&&(this.time-(c.bump||-1))>.5){c.bump=this.time;if(c.me)this.hurt(c,out/100*1.8);this.events.push({type:'wall',car:c,force:out});}
 }
 hurt(c,n){if(this.flee&&c.me)return;const was=c.hp;c.hp=Math.max(c.podfather&&this.left>1?16:0,c.hp-n);if(was>0&&c.hp<=0){c.deadAt=this.time;if(c.trailer){c.hp=0;this.loose(c,'hit');return;}if(c.tow)this.loose(c.tow,'dead');this.blast(c);this.events.push({type:'out',car:c});if(c.me)this.over='lost';else if(!this.left)this.over='won';}}
 // Going up in a ball of flame moves whoever is standing next to it.
 blast(c){for(const o of this.cars){const d=dist(o,c);if(o===c||o.on||d>170||d<1)continue;const f=(1-d/170)*165/bodyShape(o).mass;o.kx+=(o.x-c.x)/d*f;o.ky+=(o.y-c.y)/d*f;o.spin+=(this.rng()-.5)*f/60;}}
 // Which part of him was it? Nose, flank or tail.
 where(c,p){const a=Math.abs(turn(Math.atan2(p.y-c.y,p.x-c.x)-c.a));return a<.62?'front':a>2.45?'rear':'side';}
 meet(a,b){
  // What is flat stays flat, and she goes over the top of everything else.
  if(a.crushed||b.crushed||this.flee===2&&(a.me||b.me))return;
  if(a.tow===b&&b.on||b.tow===a&&a.on)return;
  const hit=bodyContact(a,b,0);if(!hit)return;const {normal:n}=hit,ma=bodyShape(a).mass*(a.hp>0?1:1.5),mb=bodyShape(b).mass*(b.hp>0?1:1.5),d=hit.depth+.2;
  a.x-=n.x*d*mb/(ma+mb);a.y-=n.y*d*mb/(ma+mb);b.x+=n.x*d*ma/(ma+mb);b.y+=n.y*d*ma/(ma+mb);
  const va={x:Math.cos(a.a)*a.speed+a.kx,y:Math.sin(a.a)*a.speed+a.ky},vb={x:Math.cos(b.a)*b.speed+b.kx,y:Math.sin(b.a)*b.speed+b.ky},closing=(va.x-vb.x)*n.x+(va.y-vb.y)*n.y;if(closing<=4)return;
  const j=closing*1.3/(1/ma+1/mb),t={x:-n.y,y:n.x};
  for(const [c,m,s] of [[a,ma,-1],[b,mb,1]]){const ix=n.x*j/m*s,iy=n.y*j/m*s,f={x:Math.cos(c.a),y:Math.sin(c.a)},p=ix*f.x+iy*f.y,was=c.speed;c.speed=clamp(c.speed+p,-150,c.top||240);const kept=c.speed-was;c.kx+=ix-f.x*kept;c.ky+=iy-f.y*kept;const r={x:hit.point.x-c.x,y:hit.point.y-c.y};c.spin=clamp(c.spin+(r.x*iy-r.y*ix)/950,-3.4,3.4);}
  const key=this.cars.indexOf(a)*20+this.cars.indexOf(b),last=this.pairs.get(key)??-9;if(closing<34||this.time-last<.42)return;this.pairs.set(key,this.time);
  const power=(Math.min(closing,360)/100)**1.35,za=this.where(a,hit.point),zb=this.where(b,hit.point),pain={front:.42,side:1.15,rear:1.75};
  for(const [c,o,z,oz] of [[a,b,za,zb],[b,a,zb,za]]){if(c.hp<=0)continue;let n=power*8.6*((c.podfather||c.plough)&&z==='front'?.2:pain[z])*(bodyShape(o).mass>1.8?1.35:1)/(c.tough||1);
   // The van was built for ice cream, not for this, but it was built properly.
   if(c.me)n*=(this.sitting?.7:.12)*(z==='front'?.6:1)*(o.podfather?1.05:1);else if(!o.me)n*=this.flee?0:.2;else n*=.96*(o.punch||1);if(o.hp<=0)n*=.35;this.hurt(c,n);if(o.me)this.events.push({type:'mine',car:c,zone:z,force:closing});}
  a.dry=b.dry=0;
  // Nose first with a plough on: up it goes, and off to one side.
  for(const [c,o,z] of [[a,b,za],[b,a,zb]])if(c.plough&&z==='front'&&!o.trailer&&closing>70&&bodyShape(o).mass<4){const s=Math.sign(-(o.x-c.x)*Math.sin(c.a)+(o.y-c.y)*Math.cos(c.a))||1,f=closing*.62;o.kx-=Math.sin(c.a)*s*f;o.ky+=Math.cos(c.a)*s*f;o.spin=clamp(o.spin+s*1.7,-3.4,3.4);this.events.push({type:'scoop',car:o,side:s,force:closing});}
  for(const c of [a,b])if(!c.me&&!c.trailer&&c.hp>0){c.stun=Math.max(c.stun,(.12+closing/900)*(c.podfather?.55:1));if(c.mode==='charge')this.reverse(c,c.podfather?.2:.4);}
  this.events.push({type:'hit',a,b,force:closing,mine:a.me||b.me,contact:{...hit,closing,va,vb,ra:{x:hit.point.x-a.x,y:hit.point.y-a.y},rb:{x:hit.point.x-b.x,y:hit.point.y-b.y},slip:Math.abs((va.x-vb.x)*t.x+(va.y-vb.y)*t.y)}});
 }
}
