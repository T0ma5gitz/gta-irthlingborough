// The infected: what each kind notices, what it does about it, and what happens to
// whoever is in the way. They keep to the dark. A torch in the face is the same as
// daylight to anything that can still see.
import {shambler,runner,screamer,bloater,bloaterBall,abomination,fallen,splat,spray,mist,dust,slash,blood,rings,takeLights,blobby,dot,line,rnd} from './after-bodies.mjs?v=177';
import {makePosts,lights,glare,INDOORS,BELOW} from './after-posts.mjs?v=177';
import {puff} from './after-life.mjs?v=177';
const TAU=Math.PI*2,{sin,cos,hypot,atan2,min,max,random}=Math,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ramp=(t,a,b)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t);},turn=(a,b)=>atan2(sin(b-a),cos(b-a)),pick=l=>l[Math.floor(random()*l.length)];
const KIND={shambler:{r:11,hp:1,tall:30,wide:7},runner:{r:11,hp:1,tall:30,wide:7},screamer:{r:11,hp:1,tall:32,wide:6},bloater:{r:22,hp:1,tall:42,wide:24},abomination:{r:30,hp:3,tall:52,wide:32}};
const CELL=26,SPAN=33,SIDE=SPAN*2+1,MOST=42;
// The way to him from anywhere nearby, round whatever is in between.
class Way{
 constructor(hit,r){this.hit=hit;this.r=r;this.known=new Map();this.d=new Int16Array(SIDE*SIDE);this.q=new Int32Array(SIDE*SIDE);this.age=9;}
 shut(i,j){const k=i*8192+j;let v=this.known.get(k);if(v===undefined){v=this.hit((i+.5)*CELL,(j+.5)*CELL,this.r)?1:0;if(this.known.size>26000)this.known.clear();this.known.set(k,v);}return v;}
 aim(x,y){const i=Math.floor(x/CELL),j=Math.floor(y/CELL);if(i===this.i&&j===this.j&&this.age<1.2)return;this.age=0;this.i=i;this.j=j;const {d,q}=this;d.fill(-1);let h=0,t=0;const mid=SPAN*SIDE+SPAN;d[mid]=0;q[t++]=mid;
  while(h<t){const c=q[h++],u=c%SIDE,v=(c-u)/SIDE,n=d[c]+1;for(let k=0;k<4;k++){const a=u+(k===0)-(k===1),b=v+(k===2)-(k===3);if(a<0||b<0||a>=SIDE||b>=SIDE)continue;const e=b*SIDE+a;if(d[e]>=0||this.shut(i+a-SPAN,j+b-SPAN))continue;d[e]=n;q[t++]=e;}}this.n=t;}
 at(x,y){const u=Math.floor(x/CELL)-this.i+SPAN,v=Math.floor(y/CELL)-this.j+SPAN;return u<0||v<0||u>=SIDE||v>=SIDE?-1:this.d[v*SIDE+u];}
 next(x,y){const u=Math.floor(x/CELL)-this.i+SPAN,v=Math.floor(y/CELL)-this.j+SPAN;let best=this.at(x,y),to=null;if(best<0)best=9999;const at=(a,b)=>a<0||b<0||a>=SIDE||b>=SIDE?-1:this.d[b*SIDE+a];
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const k=at(u+a,v+b);if(k<0||a&&b&&(at(u+a,v)<0||at(u,v+b)<0))continue;const c=k-(a&&b?.4:0);if(c<best){best=c;to=[(u+a+this.i-SPAN+.5)*CELL,(v+b+this.j-SPAN+.5)*CELL];}}return to;}
}
export class Horde{
 constructor(w){
  this.w=w;this.hit=(x,y,r)=>{const g=w.g;return g.interior?g.isBlocked(x,y,r):g.worldBlocked(x,y,r);};
  this.posts=makePosts(w.map,(x,y,r)=>w.g.worldBlocked(x,y,r));this.lamps=lights(w.map.fx);this.when='night';this.safe=false;this.met=new Set();this.night=0;this.list=[];this.marks=[];this.fx=[];this.due=[];this.t=0;this.hp=100;this.hush=0;this.clear();
 }
 clear(){for(const e of this.list)if(e.post)e.post.on=false;this.list=[];this.marks=[];this.fx=[];this.due=[];this.dead=[];this.small=new Way(this.hit,13);this.big=new Way(this.hit,24);this.push={x:0,y:0};this.held=0;this.shake=0;this.quiet=this.w.time||0;}
 // He has just come through a door, or been put down somewhere.
 arrive(){
  const w=this.w,g=w.g,p=g.player;this.clear();this.fresh=true;this.gate={x:p.x,y:p.y};const id=g.interior;this.haven={id,x:p.x,y:p.y,a:p.a};if(this.when==='none')return;
  if(id&&BELOW[id]){for(const [k,x,y,a,who=0] of BELOW[id]){const s=this.spot(x,y,KIND[k].r);if(s&&hypot(s.x-p.x,s.y-p.y)>190&&!this.gone?.has(id+x+y))this.add(k,s.x,s.y,{a,who,key:id+x+y});}return;}
  if(id&&INDOORS[id]){const room=w.size,lamps=w.rooms.lamps||[];for(const k in INDOORS[id])for(let i=0;i<INDOORS[id][k];i++){if(this.gone?.has(id+k+i))continue;let best=null,top=-1;for(let n=0;n<40;n++){const x=40+random()*(room.width-80),y=40+random()*(room.height-80),q=KIND[k].r;if(this.hit(x,y,q+4))continue;const d=hypot(x-p.x,y-p.y);if(d<170||this.list.some(e=>hypot(e.x-x,e.y-y)<60))continue;const v=min(...lamps.map(l=>hypot(l.x-x,l.y-y)),260)+random()*70;if(v>top){top=v;best={x,y};}}if(best)this.add(k,best.x,best.y,{key:id+k+i});}}
 }
 spot(x,y,r,reach=260){for(let i=0;i<90;i++){const d=reach*Math.sqrt(i/90),a=i*2.4,u=x+cos(a)*d,v=y+sin(a)*d;if(!this.hit(u,v,r))return {x:u,y:v};}return null;}
 add(k,x,y,o={}){const K=KIND[k],e={k,x,y,ox:x,oy:y,a:o.a??random()*TAU,r:K.r,hp:K.hp,mode:'idle',t:0,walk:random()*9,seed:random()*99,who:0,lit:0,cool:1+random()*2,say:random()*4,look:random()*.2,goal:null,...o};this.list.push(e);return e;}
 say(k,e,o={}){this.w.hear?.('voice',{k,x:e.x,y:e.y,...o});}
 later(len,draw,o={}){this.fx.push({t:0,len,draw,...o});if(this.fx.length>46)this.fx.shift();}
 mark(m){this.marks.push({t:this.t,life:60,...m});if(this.marks.length>230)this.marks.shift();}
 jolt(x,y,k){const p=this.w.g.player,d=hypot(x-p.x,y-p.y);this.shake=max(this.shake,k*clamp(1.2-d/620));}
 // ---- What they can tell
 clearLine(ax,ay,bx,by,r=3){const d=hypot(bx-ax,by-ay),n=Math.ceil(d/15);for(let i=1;i<n;i++)if(this.hit(ax+(bx-ax)*i/n,ay+(by-ay)*i/n,r))return false;return true;}
 get bright(){const w=this.w;return this.when==='night'&&!w.g.interior&&w.dark<.42;}
 sense(e,dt){
  const w=this.w,p=w.g.player;e.d=hypot(p.x-e.x,p.y-e.y);e.to=atan2(p.y-e.y,p.x-e.x);
  if((e.look-=dt)<0){e.look=.16+random()*.1;e.see=e.d<680&&this.clearLine(e.x,e.y,p.x,p.y);}
  // The beam, and only the beam. She has no use for eyes.
  const off=Math.abs(turn(w.look,atan2(e.y-p.y,e.x-p.x))),in_=w.torch&&e.see&&e.k!=='screamer'&&(e.d<330+e.r&&off<.33+e.r/max(40,e.d)*.8||e.d<44&&off<1);
  // So is anything else that still throws a decent light.
  let bulb=null;if(!w.g.interior&&e.k!=='screamer')for(const f of this.lamps)if(Math.abs(f.x-e.x)<130&&hypot(f.x-e.x,f.y-e.y)<glare(f)){bulb=f;break;}e.bulb=bulb;
  if(bulb&&!['bite','maul','charge','roll','fuse'].includes(e.mode)){const a=atan2(e.y-bulb.y,e.x-bulb.x);this.move(e,cos(a)*34,sin(a)*34,dt);}
  e.beam=in_;e.lit=clamp(e.lit+dt*(in_||bulb?4.2:-1.6));
 }
 loud(x,y,reach,stone=false){const n=this.noise;if(n&&this.t-n.t<.2&&n.reach>reach)return;this.noise={x,y,reach,stone,t:this.t};}
 heard(e,k=1){const n=this.noise;return n&&(!n.stone||e.k==='screamer')&&this.t-n.t<.25&&hypot(n.x-e.x,n.y-e.y)<n.reach*k;}
 // ---- Getting about
 move(e,vx,vy,dt){const r=e.r-2;let hit=false;const x=e.x+vx*dt,y=e.y+vy*dt;if(!this.hit(x,e.y,r))e.x=x;else hit=true;if(!this.hit(e.x,y,r))e.y=y;else hit=true;return hit;}
 face(e,a,k,dt){e.a+=clamp(turn(e.a,a),-k*dt,k*dt);}
 // Straight at him if there is nothing in between, otherwise the way round.
 course(e){const p=this.w.g.player;if(e.see&&this.clearLine(e.x,e.y,p.x,p.y,e.r*.8))return e.to;const f=e.r>16?this.big:this.small,n=f.next(e.x,e.y)||(f===this.big?this.small.next(e.x,e.y):null);return n?atan2(n[1]-e.y,n[0]-e.x):e.to;}
 stroll(e,v,dt,reach){
  if(!e.goal||(e.goal.t-=dt)<0){if(random()<.45)e.goal={t:1.5+random()*5,stop:true};else{const a=random()*TAU,d=random()*reach;e.goal={t:7,x:e.ox+cos(a)*d,y:e.oy+sin(a)*d};}}
  const g=e.goal;if(g.stop)return 0;const d=hypot(g.x-e.x,g.y-e.y);if(d<12){e.goal=null;return 0;}this.face(e,atan2(g.y-e.y,g.x-e.x),1.3,dt);if(this.move(e,cos(e.a)*v,sin(e.a)*v,dt))e.goal=null;return v;
 }
 go(e,m){e.mode=m;e.t=0;}
 // ---- Him
 hurt(n,from,o={}){
  if(this.down||this.safe||this.w.fade>.4)return;this.hp-=n;this.ache=3.6;this.sting=1;if(from){const a=atan2(this.w.g.player.y-from.y,this.w.g.player.x-from.x),k=o.knock||0;this.push={x:cos(a)*k,y:sin(a)*k};}this.say('hurt',this.w.g.player);if(this.hp<=0)this.fall(o.a);
 }
 fall(a){this.hp=0;this.down={t:0,a:this.w.g.player.a};this.w.hear?.('down');}
 // What his legs are allowed to do about it.
 pace(input,dt){
  if(this.down)return {axisX:0,axisY:0};const k=this.held>0?.34:1;this.held=max(0,this.held-dt);if(k===1)return input;let x=(input.right?1:0)-(input.left?1:0)+(input.axisX||0),y=(input.down?1:0)-(input.up?1:0)+(input.axisY||0);const m=max(1,hypot(x,y));return {axisX:x/m*k,axisY:y/m*k};
 }
 // ---- Every frame
 step(dt,input,view){
  const w=this.w,g=w.g,p=g.player;this.t+=dt;this.view=view;this.small.age+=dt;this.big.age+=dt;
  this.ache=max(0,(this.ache||0)-dt);if(!this.ache&&!this.down)this.hp=min(100,this.hp+dt*17);this.sting=max(0,(this.sting||0)-dt*2.6);this.shake=max(0,this.shake-dt*(5+this.shake*4));
  const P=this.push,v=hypot(P.x,P.y);if(v>4){const r=10;if(!this.hit(p.x+P.x*dt,p.y,r))p.x+=P.x*dt;if(!this.hit(p.x,p.y+P.y*dt,r))p.y+=P.y*dt;const k=Math.exp(-dt*5);P.x*=k;P.y*=k;}
  if(this.down){this.down.t+=dt;if(this.down.t>3.1){const h=this.haven;this.down=null;this.hp=100;this.sting=this.ache=0;h.id?w.enter(h.id,h.x,h.y,h.a):w.go(h.x,h.y,h.a);return;}}
  for(const f of this.fx){f.t+=dt;if(f.at&&f.t>=f.at){const q=f.at;f.at=0;f.then(q);}}this.fx=this.fx.filter(f=>f.t<f.len);this.marks=this.marks.filter(m=>this.t-m.t<m.life);
  if(this.when==='none'){if(this.list.length)this.clear();return;}
  // Running is heard a long way off. Walking, hardly at all.
  if(g.playerMoving&&!this.down){const m=min(1,hypot((input.right?1:0)-(input.left?1:0)+(input.axisX||0),(input.down?1:0)-(input.up?1:0)+(input.axisY||0)));this.loud(p.x,p.y,input.sprint?320:m*m*150);}
  if(this.hp<50&&!this.down&&(this.beat=(this.beat||0)-dt)<0){this.beat=.86;this.say('heart',p);}
  this.crowd(dt,p);
  if(this.list.some(e=>e.chase)){this.small.aim(p.x,p.y);if(this.list.some(e=>e.chase&&e.r>16))this.big.aim(p.x,p.y);}
  for(const e of this.list){if(e.dead)continue;this.sense(e,dt);e.t+=dt;e.cool-=dt;e.say-=dt;if(e.knock)e.knock=max(0,e.knock-dt);if(e.stones&&(e.leak=(e.leak||0)-dt)<0){e.leak=.5/e.stones;this.mark({k:'splat',x:e.x+(random()-.5)*26,y:e.y+(random()-.5)*26,r:3+random()*4,n:random()*99,life:22});}if(e.fling){const f=e.fling;this.move(e,f.x,f.y,dt);const k=Math.exp(-dt*4);f.x*=k;f.y*=k;if(hypot(f.x,f.y)<8)e.fling=null;}this[e.k](e,dt,p);}
  // Nobody stands inside anybody else, and he cannot walk through them either.
  const l=this.list;for(let i=0;i<l.length;i++){const a=l[i];if(a.dead)continue;for(let j=i+1;j<l.length;j++){const b=l[j];if(b.dead)continue;const q=(a.r+b.r)*.92,dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);if(d<q&&d>.01){const o=(q-d)/2,m=a.r/(a.r+b.r),ux=dx/d,uy=dy/d;if(!this.hit(a.x-ux*o*(1-m)*2,a.y-uy*o*(1-m)*2,a.r-2)){a.x-=ux*o*(1-m)*2;a.y-=uy*o*(1-m)*2;}if(!this.hit(b.x+ux*o*m*2,b.y+uy*o*m*2,b.r-2)){b.x+=ux*o*m*2;b.y+=uy*o*m*2;}}}
   const q=a.r+(a.k==='runner'?15:7),dx=p.x-a.x,dy=p.y-a.y,d=hypot(dx,dy);if(!this.down&&d<q&&d>.01&&a.mode!=='roll'&&a.mode!=='charge'){const o=q-d,ux=dx/d,uy=dy/d;if(!this.hit(p.x+ux*o,p.y+uy*o,10)){p.x+=ux*o;p.y+=uy*o;}}}
  this.list=l.filter(e=>!e.dead);
  // Somewhere to come round again: the last place nobody had noticed him.
  if(this.list.some(e=>e.chase||e.d<260))this.quiet=this.t;else if(!this.down&&this.t-this.quiet>5&&hypot(p.x-this.haven.x,p.y-this.haven.y)>60&&!this.hit(p.x,p.y,13)){this.haven={id:g.interior,x:p.x,y:p.y,a:p.a};this.quiet=this.t-2;}
  this.greet(p);
 }
 // Anybody whose place is just out of sight is there by the time it comes into view.
 crowd(dt,p){
  const w=this.w,v=this.view,out=(x,y,q=46)=>!v||x<v.left-q||x>v.right+q||y<v.top-q||y>v.bottom+q;
  for(let i=this.due.length-1;i>=0;i--){const d=this.due[i];if((d.wait-=dt)>0)continue;this.due.splice(i,1);if(this.list.length<MOST&&(d.seen||out(d.x,d.y,20)))this.add(d.k,d.x,d.y,{who:Math.floor(random()*4),a:atan2(p.y-d.y,p.x-d.x),mode:d.k==='runner'?'run':'hunt',chase:true,sure:26,horde:true});}
  for(const e of this.list){if(e.key||e.brought&&e.d<1600)continue;if(e.d>1180||e.d>900&&e.horde&&!e.chase||this.bright&&e.d>300&&out(e.x,e.y)&&!e.brought){e.dead=true;if(e.post)e.post.on=false;}}
  if(w.dark<.3)this.dusk=false;
  if(w.g.interior||this.when==='brought'||this.when==='night'&&w.dark<.5){this.fresh=false;return;}
  if(this.dusk!==true&&w.dark>.5){this.dusk=true;this.night++;}
  if((this.scan=(this.scan||0)-dt)>0&&!this.fresh)return;this.scan=.4;
  // The nearest first, and the rare ones before anybody.
  let few=this.list.filter(e=>e.k==='shambler').length;const near=[];for(const q of this.posts){if(q.on||q.done===this.night)continue;const d=hypot(q.x-p.x,q.y-p.y);if(d<880)near.push([q.k==='shambler'?d+2000:d,q]);}near.sort((a,b)=>a[0]-b[0]);
  for(const [,q] of near){const d=hypot(q.x-p.x,q.y-p.y);if(this.list.length>=MOST-4||q.k==='shambler'&&few>=27)break;if(q.k==='shambler')few++;if(this.fresh?d<250||this.gate&&hypot(q.x-this.gate.x,q.y-this.gate.y)<250:!out(q.x,q.y))continue;q.on=true;this.add(q.k,q.x,q.y,{a:q.a,who:q.who,pack:q.pack,post:q});}
  this.fresh=false;
 }
 // By day they would rather be anywhere else.
 flee(e,dt){if(!this.bright||e.brought)return false;e.chase=false;e.shy=(e.shy||0)+dt;this.face(e,e.to+Math.PI,2.4,dt);const v=e.k==='runner'?120:e.k==='abomination'?80:46;this.move(e,cos(e.a)*v,sin(e.a)*v,dt);e.walk+=dt*(e.k==='runner'?9:5);if(e.shy>9)e.fade=(e.fade??1)-dt;if(e.fade<0){e.dead=true;if(e.post)e.post.on=false;}return true;}
 rouse(e,say){if(!e.chase){e.chase=true;if(say){this.say(say,e);e.say=2+random()*2;}}}
 lose(e,after){e.sure=(e.see&&e.d<640)||e.d<60?after:(e.sure??after)-this.dt;if(e.sure<0){e.chase=false;e.goal=null;e.ox=e.x;e.oy=e.y;this.go(e,'idle');}}
 notices(e,dark,lit){const w=this.w;return !this.down&&(e.see&&e.d<(w.torch||this.bright?lit:dark)||e.d<62||this.heard(e,e.k==='screamer'?1:.9));}
 die(e){if(e.dead)return;e.dead=true;if(e.post)e.post.done=this.night,e.post.on=false;if(e.key)(this.gone??=new Set()).add(e.key);}
 // ---- Shamblers: one good leg, and no hurry.
 shambler(e,dt){
  this.dt=dt;if(this.flee(e,dt))return;const limp=f=>max(0,1-cos(e.walk*f))*.9;let v=0;
  if(e.say<0){if(e.d<520)this.say(['breathA','breathB','breathC'][e.who%3],e,{rate:.9+(e.seed%1)*.2});e.say=2.9+random()*(e.chase?1:3);}
  e.reach=e.reach||0;
  if(e.mode==='idle'){if(this.stroll(e,13*limp(1),dt,120))v=1;e.reach+=-e.reach*min(1,dt*3);if(this.notices(e,210,310)){this.rouse(e,'groan');e.sure=8;this.go(e,'hunt');}}
  else if(e.mode==='hunt'){
   if(e.lit>.55){if(!e.hid){e.hid=true;this.say('flinch',e,{rate:.72});}this.face(e,e.to+1.9*(e.seed%2<1?1:-1),3,dt);this.move(e,-cos(e.to)*9,-sin(e.to)*9,dt);e.cower=min(1,(e.cower||0)+dt*5);}
   else{e.hid=e.hid&&e.lit>.1;e.cower=max(0,(e.cower||0)-dt*2);this.face(e,this.course(e),2.2,dt);const s=42*limp(1)*(1-(e.cower||0));this.move(e,cos(e.a)*s,sin(e.a)*s,dt);v=1;e.reach=mix(e.reach,clamp((110-e.d)/60),min(1,dt*4));
    if(e.d<31&&e.see&&!this.down&&e.cool<0&&Math.abs(turn(e.a,e.to))<.7)this.go(e,'bite');this.lose(e,9);}}
  else{// It goes for you, and if you are still there, that is that.
   e.reach=1;this.face(e,e.to,2.4,dt);const s=e.t<.42?46:0;this.move(e,cos(e.a)*s,sin(e.a)*s,dt);if(e.t>.42&&!e.bit){e.bit=true;if(e.d<31&&Math.abs(turn(e.a,e.to))<1&&!this.down&&e.lit<.8){this.say('bite',e);const p=this.w.g.player,a=e.to;this.later(3,(c,u)=>blood(c,p.x,p.y,u,14,e.seed,a));this.hurt(100,e,{knock:0});}}if(e.t>1){e.bit=false;e.cool=.8;this.go(e,'hunt');}}
  e.walk+=dt*(v?3.1:.7);if(v&&(e.foot=(e.foot||0)+dt*3.1)>TAU){e.foot=0;if(e.d<260)this.say('scuff',e);}
 }
 // ---- Runners: a strong rubber band round the waist, and then it gives.
 runner(e,dt,p){
  this.dt=dt;if(this.flee(e,dt))return;if(e.say<0){if(e.chase?e.d<520:e.d<300)this.say('pant',e,{rate:.9+(e.seed%1)*.25,level:e.chase?1:.5});e.say=e.chase?.8+random()*.6:2.2+random()*3;}
  if(e.mode==='idle'){e.walk+=dt*.8;if(random()<dt*.35)e.a+=(random()-.5)*1.1;if(this.notices(e,270,400)){this.go(e,'wake');e.wait=random()*.25;for(const o of this.list)if(o!==e&&o.k==='runner'&&o.mode==='idle'&&hypot(o.x-e.x,o.y-e.y)<250){this.go(o,'wake');o.wait=.15+random()*.6;}}}
  else if(e.mode==='wake'){this.face(e,e.to,5,dt);if(e.t>e.wait&&!e.chase)this.rouse(e,pick(['shriekA','shriekB','shriekC']));if(e.t>e.wait+.45){e.sure=11;this.go(e,'run');}}
  else if(e.mode==='run'){
   if(e.lit>.5&&(e.bulb||!(e.brave>0))){if(!e.hid){e.hid=true;this.say('flinch',e,{rate:1.15});}e.stun=e.bulb?0:(e.stun||0)+dt;this.face(e,e.to+2.2*(e.seed%2<1?1:-1),5,dt);this.move(e,-cos(e.to)*26,-sin(e.to)*26,dt);e.walk+=dt*3;e.skid=1;if(e.stun>1.5+(e.seed%1)){e.stun=0;e.brave=2.2;e.side=random()<.5?-1:1;e.hid=false;}}
   else{e.skid=0;e.brave=(e.brave||0)-dt;e.stun=max(0,(e.stun||0)-dt*.5);if(e.lit<.1)e.hid=false;const way=this.course(e)+(e.brave>1.1?e.side*.95:sin(this.t*1.3+e.seed)*.16);this.face(e,way,e.d<90?8:4.6,dt);e.walk+=dt*9.6;const s=(e.horde?184:192)*(1+.5*sin(e.walk*.667));this.move(e,cos(e.a)*s,sin(e.a)*s,dt);if(e.d<30&&!this.down)this.go(e,'maul');this.lose(e,e.horde?9:11);}}
  else{// Everything it has got, all at once.
   if(this.down){if(this.down.t>2)e.chase=false;}else if(e.d>50){e.claw=null;this.go(e,'run');e.stun=0;e.skid=0;return;}
   e.claw=(e.claw??random())+dt*(2.2+(e.seed%1)*.4);e.walk+=dt*6;this.face(e,e.to+sin(this.t*(9+e.seed%3))*.25,9,dt);const s=e.d>28?150:0;this.move(e,cos(e.to)*s,sin(e.to)*s,dt);
   if((e.swing=(e.swing??.1)-dt)<0){e.swing=.3+random()*.16;const x=p.x+(random()-.5)*16,y=p.y+(random()-.5)*16,a=random()*TAU,n=random()*99;this.later(.26,(c,u)=>slash(c,x,y,a,u,12),{top:true});if(random()<.6){const d=e.to;this.later(2.4,(c,u)=>blood(c,x,y,u,5,n,d));}this.say('claw',e,{rate:.9+random()*.3});if(random()<.3)this.say('maul',e,{rate:.9+random()*.2});if(!this.down){this.held=.3;this.hurt(11,e,{knock:34});}}}
 }
 // ---- Screamers: nothing to see with, so keep still, or go slowly.
 screamer(e,dt){
  this.dt=dt;if(this.flee(e,dt))return;e.bow=e.bow||0;e.up=e.up||0;e.open=e.open||0;const calm=()=>{e.bow+=-e.bow*min(1,dt*5);e.up+=-e.up*min(1,dt*3);e.open+=-e.open*min(1,dt*5);};
  const step=(v)=>{this.move(e,cos(e.a)*v,sin(e.a)*v,dt);e.walk+=dt*5;if((e.pace=(e.pace||0)+v*dt)>23){e.pace=0;const a=e.a,x=e.x,y=e.y;this.mark({k:'print',x,y,a,px:e.px??x,py:e.py??y,life:45});e.px=x;e.py=y;}};
  const wake=()=>{this.go(e,'bow');e.chase=false;this.say('gasp',e);};
  if(e.mode==='idle'||e.mode==='still'){calm();
   if((e.ping=(e.ping??random()*2)-dt)<0){e.ping=e.mode==='still'?.85:1.9+random()*.5;this.say('click',e,{rate:.86+random()*.12});const s=e;this.later(1.3,(c,u)=>rings(c,s.x+cos(s.a)*12,s.y+sin(s.a)*12,u/1.25,3,70,'240,240,150',s.a+sin(s.seed+s.ping)*.3),{top:true});e.clicked=this.t;}
   const near=e.d<27&&!this.down,on=this.heard(e);
   if(near)wake();
   else if(e.mode==='still'){this.face(e,e.toward,2.2,dt);if(on&&e.t>.55)wake();else if(e.t>3.2){e.goal=null;this.go(e,'idle');}}
   else if(on&&e.cool<0){if(hypot(this.noise.x-e.x,this.noise.y-e.y)<150&&this.noise.reach>200)wake();else{e.toward=atan2(this.noise.y-e.y,this.noise.x-e.x);e.ping=.1;this.go(e,'still');}}
   else{const g=e.goal;if(!g||(g.t-=dt)<0||hypot(g.x-e.x,g.y-e.y)<14){const a=random()*TAU,d=60+random()*130;e.goal={x:e.ox+cos(a)*d,y:e.oy+sin(a)*d,t:12};}const q=e.goal;this.face(e,atan2(q.y-e.y,q.x-e.x),1.4,dt);const x=e.x,y=e.y;step(33);if(hypot(e.x-x,e.y-y)<8*dt)e.goal=null;}}
  else if(e.mode==='bow'){e.bow=ramp(e.t,0,.45)+.06*sin(e.t*9);this.face(e,e.to,1.6,dt);if(e.t>1.35){this.go(e,'scream');this.say('scream',e);this.jolt(e.x,e.y,2.6);this.call(e);const s=e;this.later(3,(c,u)=>rings(c,s.x,s.y,(u%1.1)/1.1,4,230),{top:true});}}
  else if(e.mode==='scream'){e.bow*=Math.exp(-dt*14);e.up=ramp(e.t,0,.25);e.open=ramp(e.t,.05,.3)*(1-ramp(e.t,2.7,3.1));if(e.t<2.7)this.shake=max(this.shake,1.3*clamp(1.1-e.d/620));if(e.t>3.2){e.cool=24;e.ox=e.x;e.oy=e.y;this.go(e,'rest');}}
  else{calm();if(e.t>5)this.go(e,'idle');}
 }
 // Then they all come: two in ten walking, the rest not.
 call(s){
  const g=this.w.g,p=g.player;this.loud(s.x,s.y,900);this.small.age=9;this.small.aim(p.x,p.y);for(const e of this.list)if((e.k==='runner'||e.k==='shambler')&&e.mode==='idle'&&hypot(e.x-s.x,e.y-s.y)<760){this.go(e,e.k==='runner'?'wake':'hunt');e.wait=random()*.8;if(e.k==='shambler')this.rouse(e,'groan');e.sure=20;}
  const inside=!!g.interior,n=inside?6:10,v=this.view,w=this.small,spots=[];
  for(let j=0;j<SIDE;j++)for(let i=0;i<SIDE;i++){const d=w.d[j*SIDE+i];if(d<(inside?15:12))continue;const x=(i+w.i-SPAN+.5)*CELL,y=(j+w.j-SPAN+.5)*CELL;if(v&&x>v.left-40&&x<v.right+40&&y>v.top-40&&y<v.bottom+40)continue;spots.push([x,y]);}
  const door=inside&&!spots.length?this.gate:null;
  for(let i=0;i<n;i++){const q=spots.length?pick(spots):door&&i<4?[door.x+(random()-.5)*20,door.y]:null;if(q)this.due.push({k:i%5===0?'shambler':'runner',x:q[0],y:q[1],wait:(door?1.6+i*.9:.5+random()*1.5),seen:!!door});}
 }
 // ---- Bloaters: slow, until they roll.
 bloater(e,dt,p){
  this.dt=dt;if(this.flee(e,dt))return;e.fall=e.fall||0;e.grab=e.grab||0;let go=0;const tramp=()=>{const f=Math.floor(e.walk/Math.PI);if(f!==e.step){e.step=f;if(e.d<420)this.say('heavy',e,{rate:.9+random()*.2});}};
  if(e.mode==='idle'||e.mode==='hunt'){
   e.fall+=-e.fall*min(1,dt*6);if(e.mode==='idle'){go=this.stroll(e,16,dt,90)?1:0;if(this.notices(e,240,340)){e.sure=10;e.chase=true;e.cool=1.2;this.go(e,'hunt');}}
   else if(e.lit>.5){this.face(e,e.to+1.2,1.4,dt);e.cool=max(e.cool,.5);}
   else{this.face(e,this.course(e),1.5,dt);const s=44*(.45+.55*Math.abs(sin(e.walk)));this.move(e,cos(e.a)*s,sin(e.a)*s,dt);go=1;if(e.cool<0&&e.see&&e.d<265&&e.d>60&&Math.abs(turn(e.a,e.to))<.5)this.go(e,'tuck');else if(e.d<=60&&!this.down)this.go(e,'fuse');else this.lose(e,10);}
   if(go){e.walk+=dt*4.4;tramp();if(e.t>2&&random()<dt/15&&e.mode!=='tuck')this.go(e,'trip');}e.still=!go;}
  else if(e.mode==='trip'){// One clear fall, flat on its front, and up again.
   const u=e.t;e.still=true;e.fall=clamp(u/.42)**2*(1-ramp(u,2.1,3.3));e.grab=ramp(u,-.1,.25)*(1-ramp(u,2.6,3.4));if(u<.42)this.move(e,cos(e.a)*64,sin(e.a)*64,dt);if(u>.42&&!e.hit){e.hit=true;const x=e.x+cos(e.a)*52,y=e.y+sin(e.a)*52,n=e.seed;this.say('flop',e);this.jolt(e.x,e.y,3);this.mark({k:'splat',x:x+cos(e.a)*8,y:y+sin(e.a)*8,r:14,n});this.later(1.6,(c,u)=>spray(c,x,y,u,12,n,{speed:62,up:70,size:2,keep:.5,dir:e.a,span:2}));const ex=e.x,ey=e.y;this.later(1,(c,u)=>dust(c,ex,ey,u,12,38,4));}e.quake=u>.42&&u<1.5?sin((u-.42)*26)*Math.exp(-(u-.42)*5):0;if(u>3.5){e.hit=false;e.fall=e.grab=e.quake=0;this.go(e,e.chase?'hunt':'idle');}}
  else if(e.mode==='tuck'){e.still=true;this.face(e,e.to,4,dt);e.fall=ramp(e.t,0,.4)*.35;if(e.t===0||!e.wound){e.wound=true;this.say('groan',e,{rate:.62});}if(e.t>.5){e.roll=.5;e.wound=false;this.go(e,'roll');}}
  else if(e.mode==='roll'){const s=min(330,90+e.t*420);this.face(e,e.to,.85,dt);const hit=this.move(e,cos(e.a)*s,sin(e.a)*s,dt);e.roll+=s*dt/30;if((e.puff=(e.puff||0)-dt)<0){e.puff=.16;const x=e.x-cos(e.a)*20,y=e.y-sin(e.a)*20,n=random()*99;this.later(.7,(c,u)=>dust(c,x,y,u,4,12,n));this.mark({k:'splat',x,y,r:5+random()*4,n,life:20});}for(const o of this.list)if(o!==e&&!o.dead&&o.r<16&&hypot(o.x-e.x,o.y-e.y)<e.r+o.r+4)this.gore(o,e.a);if(hit||e.d<46&&!this.down||e.t>1.75){this.jolt(e.x,e.y,2.5);this.go(e,'fuse');}}
  else if(e.mode==='fuse'){if(!e.wound){e.wound=true;this.say('swell',e);e.ball=e.roll!==undefined;}e.full=clamp(e.t/.98);if(e.t>=.98)this.boom(e);}
  if(e.mode!=='fuse'&&e.mode!=='tuck')e.wound=false;
 }
 // ---- A stone, going that way, has just hit this one.
 strike(e,a,x,y){
  if(e.dead)return;const n=random()*99;
  // There is nothing in there to hurt. It just goes in.
  if(e.k==='abomination'){this.say('thup',e);this.later(1.6,(c,u)=>spray(c,x,y,u,6,n,{speed:46,up:60,size:1.7,dir:a+Math.PI,span:1.8,keep:.6}));e.sure=14;if(!e.chase){e.chase=true;e.cool=1.3;this.say('roar',e);this.go(e,'hunt');}return;}
  this.say('thock',e);this.later(2.4,(c,u)=>{spray(c,x,y,u,9,n,{speed:74,up:76,size:2,dir:a+Math.PI,span:2.4,keep:1});spray(c,x,y,u,8,n+30,{speed:120,up:60,size:2,dir:a+Math.PI,span:1.6,kind:2});});
  if(e.k==='bloater'){e.stones=(e.stones||0)+1;e.knock=.4;this.jolt(x,y,1.4);this.mark({k:'splat',x:x-cos(a)*14,y:y-sin(a)*14,r:8+e.stones*3,n});if(e.stones>=3){this.boom(e);return;}this.say('groan',e,{rate:.6});e.sure=10;if(!e.chase){e.chase=true;e.cool=1;if(e.mode==='idle')this.go(e,'hunt');}return;}
  this.fell(e,a);
 }
 fell(e,a){
  const back=Math.abs(turn(e.a,a))<Math.PI/2;this.die(e);this.say('drop',e);if(e.k!=='screamer')this.say(e.k==='runner'?'flinch':'groan',e,{rate:e.k==='runner'?.72:1.15,level:.8});
  this.dead.push({k:e.k,who:e.who,x:e.x,y:e.y,a,back,n:e.seed,t:this.t});if(this.dead.length>26)this.dead.shift();
 }
 // Something small is in the way of something big.
 gore(e,dir){if(e.dead)return;const {x,y,seed:n}=e;this.die(e);this.say('splat',e,{rate:1.3,level:.6});this.mark({k:'splat',x,y,r:15,n});this.later(3.6,(c,u)=>{spray(c,x,y,u,16,n,{speed:95,up:95,size:2.3,keep:2,dir,span:2.6});spray(c,x,y,u,7,n+40,{speed:70,up:110,size:3,kind:1,keep:2.4,col:['#4d6672','#3f4658','#dcc08f']});});}
 blast(x,y,near,wide,from){
  const p=this.w.g.player,d=hypot(p.x-x,p.y-y);if(!this.down&&d<wide&&(d<near||this.clearLine(x,y,p.x,p.y)))this.hurt(d<near?100:mix(74,14,(d-near)/(wide-near)),{x,y},{knock:mix(420,120,clamp(d/wide))});
  for(const e of this.list){if(e===from||e.dead)continue;const q=hypot(e.x-x,e.y-y);if(q>wide*.86)continue;if(e.k==='abomination')this.wound(e,1);else if(e.k==='bloater'){if(e.mode!=='fuse')this.go(e,'fuse');e.t=max(e.t,.55);}else this.gore(e,atan2(e.y-y,e.x-x));}
  this.loud(x,y,620);
 }
 boom(e){
  const {x,y}=e,n=e.seed;this.die(e);this.say('burst',e);this.jolt(x,y,9);this.flash={x,y,t:this.t,r:300};
  this.mark({k:'scorch',x,y,r:92,n,life:120});this.mark({k:'splat',x,y,r:78,n,life:110});this.mark({k:'splat',x:x-32,y:y+28,r:44,n:n+7,life:110});this.mark({k:'splat',x:x+30,y:y-32,r:40,n:n+3,life:110});for(let i=0;i<11;i++){const a=i/11*TAU+n,d=78+rnd(i+n)*56,u=x+cos(a)*d,v=y+sin(a)*d;if(!this.hit(u,v,2))this.mark({k:'splat',x:u,y:v,r:7+rnd(i+4)*9,n:i*9+n,life:90});}
  this.later(5,(c,u)=>{spray(c,x,y,u,58,n,{speed:150,up:150,size:3.2,keep:2.4,pool:70});spray(c,x,y,u,30,n+88,{speed:70,up:215,size:4.3,keep:2.4,pool:70});spray(c,x,y,u,24,n+140,{speed:120,up:170,size:3.4,kind:1,keep:3,col:['#d9d5c2','#4b4250','#8f3b33','#cdbb4b']});spray(c,x,y,u,54,n+200,{speed:230,up:120,size:3,kind:2});mist(c,x,y,u,2.8,118,14,6);});
  this.later(.8,(c,u)=>rings(c,x,y,u/.8,2,190,'250,246,120'),{top:true});this.blast(x,y,70,182,e);
 }
 // ---- The Abomination
 abomination(e,dt,p){
  this.dt=dt;const k=e.half?.74:1;if(this.flee(e,dt))return;e.squash=e.squash||0;e.reach=e.reach||0;let v=0;const pace=s=>{e.walk+=dt*s;const f=Math.floor(e.walk/2.9);if(f!==e.step){e.step=f;if(e.d<760)this.say('stomp',e,{rate:(e.half?1.25:1)*(.85+random()*.3)});if(e.chase)this.jolt(e.x,e.y,.8*k);}};
  if((e.ooze=(e.ooze||0)+hypot(e.x-(e.lx??e.x),e.y-(e.ly??e.y)))>11){e.ooze=0;this.mark({k:'slick',x:e.x-cos(e.a)*16*k,y:e.y-sin(e.a)*16*k,px:e.sx,py:e.sy,r:(9+5*sin(e.walk*.9)+rnd(e.walk)*6)*k,n:Math.floor(e.walk*9),life:26});e.sx=e.x-cos(e.a)*16*k;e.sy=e.y-sin(e.a)*16*k;if(random()<.16)this.mark({k:'splat',x:e.x+(random()-.5)*64*k,y:e.y+(random()-.5)*64*k,r:5+random()*8,n:random()*999,life:26});}e.lx=e.x;e.ly=e.y;
  if(e.say<0){if(e.d<900)this.say(random()<.5?'many':'manyB',e,{rate:e.half?1.22:1});e.say=2.4+random()*(e.chase?2:5);}
  const calm=()=>{e.squash+=-e.squash*min(1,dt*7);e.reach+=-e.reach*min(1,dt*6);};
  if(e.mode==='idle'){calm();if(this.stroll(e,26,dt,150))pace(3.6);else e.walk+=dt*1.2;if(this.notices(e,330,470)){this.say('roar',e);this.jolt(e.x,e.y,2.4);e.chase=true;e.sure=14;e.cool=1.3;this.go(e,'hunt');}}
  else if(e.mode==='hunt'){calm();this.face(e,this.course(e)+sin(e.walk*.5)*.5,2.6,dt);const s=(e.half?134:112)*(.55+.45*sin(e.walk*.9)**2)*(1-e.lit*.45)*(e.d<52?.2:1);this.move(e,cos(e.a)*s,sin(e.a)*s,dt);pace(7);
   if(e.d<56*k+8&&!this.down&&e.cool<.6){e.cool=1.5;this.say('claw',e,{rate:.6});this.hurt(e.half?26:38,e,{knock:330});}
   if(e.cool<0&&e.see&&e.d<430&&!this.down){if(e.d>150&&!e.half&&random()<.5)this.go(e,'rip');else if(e.d>90&&this.clearLine(e.x,e.y,p.x,p.y,e.r*.7)){this.go(e,'wind');this.say('roar',e,{rate:e.half?1.3:1});}else e.cool=.5;}this.lose(e,14);}
  else if(e.mode==='wind'){const T=e.half?.75:1.05;e.squash=-.1*ramp(e.t,0,T*.8);e.walk+=dt*9;if(e.t<T-.22)this.face(e,e.to,3.4,dt);this.move(e,-cos(e.a)*16,-sin(e.a)*16,dt);
   // Right in the eye. It loses its place.
   e.glare=(e.glare||0)+(e.beam?dt:-dt);if(e.glare>.62){e.glare=0;e.cool=2.6;this.say('flinch',e,{rate:.5,level:1.6});this.go(e,'daze');e.daze=1.1;}else if(e.t>T){e.glare=0;this.go(e,'charge');}}
  else if(e.mode==='charge'){e.squash=.16;const s=min(470,160+e.t*1500)*(e.half?.9:1),x=e.x,y=e.y;const hit=this.move(e,cos(e.a)*s,sin(e.a)*s,dt);pace(17);if((e.puff=(e.puff||0)-dt)<0){e.puff=.07;const n=random()*99;this.later(.9,(c,u)=>dust(c,x,y+14,u,4,18,n));}
   for(const o of this.list)if(o!==e&&!o.dead&&hypot(o.x-e.x,o.y-e.y)<e.r+o.r+6){if(o.r<16)this.gore(o,e.a);else if(o.k==='bloater'&&o.mode!=='fuse')this.go(o,'fuse');}
   if(!e.struck&&e.d<44*k+12&&!this.down){e.struck=true;this.say('slam',e,{level:.6,rate:1.2});this.hurt(e.half?46:68,e,{knock:640});this.jolt(e.x,e.y,6);}
   if(hit){this.say('slam',e);this.jolt(e.x,e.y,7);const ex=e.x+cos(e.a)*36*k,ey=e.y+sin(e.a)*36*k,n=random()*99;this.later(2.6,(c,u)=>{dust(c,ex,ey,u,14,30,n);spray(c,ex,ey,u,20,n,{speed:100,up:100,size:2.6,keep:1.2,dir:e.a+Math.PI,span:2.6});});this.mark({k:'splat',x:ex,y:ey,r:22,n});e.cool=1.6;e.struck=false;this.go(e,'daze');e.daze=1.7;this.wound(e,1);}
   else if(e.t>(e.half?.75:.95)){e.struck=false;e.cool=2+random()*1.4;this.go(e,'daze');e.daze=.7;}}
  else if(e.mode==='daze'){calm();e.walk+=dt*2.4;e.shudder=sin(e.t*44)*1.6*clamp(1-e.t/e.daze);if(e.t>e.daze){e.shudder=0;this.go(e,'hunt');}}
  else if(e.mode==='rip'){// Round the back, get a grip, and pull.
   const u=e.t;e.reach=u<1.9?ramp(u,.15,1.05)*.5+ramp(u,1.35,1.65)*.5:0;e.walk+=dt*3;if(u<1.35)this.face(e,e.to,2.4,dt);const wx=e.x-cos(e.a)*34,wy=e.y-sin(e.a)*34;if(u>.9&&!e.torn){e.torn=true;this.say('tear',e);const n=random()*99,a=e.a+Math.PI;this.later(2.6,(c,t)=>{for(let i=0;i<4;i++)spray(c,wx,wy,t-i*.14,5,n+i*17,{speed:80,up:95,size:2.1,dir:a,span:2.2,keep:.1});spray(c,wx,wy,t-.55,24,n,{speed:95,up:120,size:2.6,dir:a,span:2.8,keep:1.4});spray(c,wx,wy,t-.55,18,n+9,{speed:140,up:90,size:2.4,dir:a,span:2.4,kind:2});mist(c,wx,wy,t-.55,1.2,36,6,4);});}
   if(u>1.62&&!e.thrown){e.thrown=true;this.lob(e,p);}if(u>2.15){e.torn=e.thrown=false;e.cool=2.2+random()*1.6;this.go(e,'hunt');}}
 }
 lob(e,p){
  const x0=e.x+cos(e.a-.5)*52,y0=e.y+sin(e.a-.5)*52,lead=.28,x1=p.x+cos(p.a)*(this.w.g.playerMoving?145*lead:0),y1=p.y+sin(p.a)*(this.w.g.playerMoving?145*lead:0),far=hypot(x1-x0,y1-y0),T=.5+far/620,n=random()*99,fly=f=>[mix(x0,x1,f),mix(y0,y1,f),sin(f*Math.PI)*(30+far*.12)];this.say('whoosh',e);
  this.later(T+1.4,(c,u)=>{for(let i=0;i<9;i++){const t0=.06+i*T/10,[X,Y,Z]=fly(t0/T),t=u-t0,drop=Math.sqrt(2*Z/260)+.01;if(t>0&&t<drop){const h=Z-130*t*t,s=1.5+rnd(i*3+n)*2.6,q=(rnd(i*5+n)-.5)*9;dot(c,X+q,Y+q-h,s+.9,'#6f690b');line(c,[[X+q,Y+q-h-s*1.6],[X+q,Y+q-h]],'#ded61a',s);dot(c,X+q,Y+q-h,s,'#ded61a');}}
   if(u<T){const [x,y,z]=fly(u/T),R=14+z*.07;c.fillStyle='#10161a70';c.beginPath();c.ellipse(x+5,y+8,14,10,0,0,TAU);c.fill();c.save();c.translate(x,y-z);c.rotate(u*11);c.fillStyle='#6f690b';blobby(c,0,0,R+1.6,5,11,.3,u*9);c.fill();c.fillStyle='#ded61a';blobby(c,-.6,-.8,R,5,11,.3,u*9);c.fill();line(c,[[-R*.5,-R*.3],[-R*.25,-R*.55],[R*.1,-R*.6]],'#faf7a4',2.2);c.restore();}},
   {top:true,at:T,then:()=>{this.say('splat',{x:x1,y:y1});this.jolt(x1,y1,4.5);this.flash={x:x1,y:y1,t:this.t,r:170};this.mark({k:'splat',x:x1,y:y1,r:50,n,life:80});this.mark({k:'splat',x:x1-20,y:y1+20,r:28,n:n+5,life:80});for(let i=0;i<8;i++){const a=i/8*TAU+n,d=56+rnd(i+n)*34;this.mark({k:'splat',x:x1+cos(a)*d,y:y1+sin(a)*d,r:6+rnd(i)*7,n:n+i*7,life:70});}
    this.later(3.6,(c,u)=>{spray(c,x1,y1,u,40,n,{speed:125,up:135,size:3,keep:1.8,pool:46});spray(c,x1,y1,u,18,n+50,{speed:55,up:190,size:3.8,keep:1.8,pool:46});spray(c,x1,y1,u,36,n+90,{speed:190,up:105,size:2.8,kind:2});mist(c,x1,y1,u,2.4,84,11,8);});this.later(.6,(c,u)=>rings(c,x1,y1,u/.6,2,110,'250,246,120'),{top:true});
    const q=this.w.g.player,d=hypot(q.x-x1,q.y-y1);if(d<96&&!this.down)this.hurt(d<38?58:mix(40,12,(d-38)/58),{x:x1,y:y1},{knock:220});for(const o of this.list)if(!o.dead&&o.r<16&&hypot(o.x-x1,o.y-y1)<52)this.gore(o,atan2(o.y-y1,o.x-x1));}});
 }
 // It can only take so many walls. Then there are two of it, and then there are none.
 wound(e,n){
  if(e.dead||e.born&&this.t-e.born<1.4)return;e.hp-=n;if(e.hp>0)return;const {x,y,a,seed:s}=e;this.die(e);this.say('tear',e,{rate:.8});this.say('splat',e,{rate:.8});this.jolt(x,y,6);this.flash={x,y,t:this.t,r:220};const R=e.half?46:64;this.mark({k:'splat',x,y,r:R,n:s,life:110});for(let i=0;i<7;i++){const q=i/7*TAU+s,d=R*(1.1+rnd(i+s)*.5);this.mark({k:'splat',x:x+cos(q)*d,y:y+sin(q)*d,r:6+rnd(i)*7,n:s+i,life:90});}
  this.later(4.6,(c,u)=>{spray(c,x,y,u,42,s,{speed:120,up:140,size:3.2,keep:2.4,pool:R*.7});spray(c,x,y,u,34,s+90,{speed:190,up:110,size:2.8,kind:2});mist(c,x,y,u,2,80,9,s);});
  if(!e.half)for(const d of [-1,1]){const b=this.spot(x+cos(a+d*1.57)*30,y+sin(a+d*1.57)*30,20,120)||{x,y};const h=this.add('abomination',b.x,b.y,{a:a+d*1.57,half:true,hp:2,r:21,part:d<0?1:2,chase:true,sure:16,mode:'daze',daze:1.1,born:this.t,cool:2.4,brought:e.brought,key:e.key&&e.key+d,fling:{x:cos(a+d*1.57)*230,y:sin(a+d*1.57)*230}});h.key=null;h.brought=true;}
 }
 // ---- The first time he gets a proper look at one
 greet(p){
  const v=this.view,w=this.w;if(this.down||!v||w.fade>.05||!w.meet)return;for(const e of this.list){if(this.met.has(e.k)||!e.see||e.horde&&e.k!=='runner')continue;const m=e.r+14;if(e.x<v.left+m||e.x>v.right-m||e.y<v.top+m||e.y>v.bottom-m)continue;if(!(e.beam||this.bright||e.d<(e.k==='shambler'||e.k==='runner'?110:190)))continue;e.eyed=(e.eyed||0)+this.dt;if(e.eyed<(e.chase&&e.d<150?.12:.3))continue;this.met.add(e.k);w.meet(e.k);return;}
 }
 // ---- Drawing. What is on the ground, who is standing on it, and what is in the air.
 seen(x,y,q){const v=this.view;return !v||x>v.left-q&&x<v.right+q&&y>v.top-q&&y<v.bottom+q;}
 under(c){
  for(const d of this.dead){const t=this.t-d.t,left=clamp((80-t)/8),s=26*(1-Math.exp(-t*7));if(!left||!this.seen(d.x,d.y,70))continue;c.globalAlpha=left;this.base=c.getTransform();fallen(c,{...d,t,x:d.x+cos(d.a)*s,y:d.y+sin(d.a)*s});c.globalAlpha=1;}
  const slick=this.marks.filter(m=>m.k==='slick'&&this.seen(m.x,m.y,40));
  for(const m of this.marks)if(m.k==='scorch'&&this.seen(m.x,m.y,110)){c.globalAlpha=.55*this.left(m);c.fillStyle='#14120a';blobby(c,m.x,m.y,m.r,m.n,16,.1);c.fill();c.globalAlpha=1;}
  for(const [f,o] of [['#6f690b',1.4],['#c3bb1b',0]])for(const m of slick){const k=this.left(m);if(k<=0)continue;if(m.px!==undefined&&hypot(m.x-m.px,m.y-m.py)<50)line(c,[[m.px,m.py],[m.x,m.y]],f,(m.r*1.1+o*2)*k);dot(c,m.x+sin(m.n)*3,m.y+cos(m.n*1.3)*3,(m.r*.72+o)*k,f);}
  for(const m of slick)if(m.n%3===0)line(c,[[m.x-3,m.y-m.r*.3],[m.x+2,m.y-m.r*.36]],'#f3ee8a',1.1*this.left(m));
  for(const m of this.marks){if(!this.seen(m.x,m.y,100))continue;const k=this.left(m);if(k<=0)continue;if(m.k==='splat')splat(c,m.x,m.y,m.r,m.n,min(k,ramp(this.t-m.t,0,.16)));else if(m.k==='print'){c.globalAlpha=k;const s=sin(m.a),o=cos(m.a);if(hypot(m.x-m.px,m.y-m.py)<40&&(m.x!==m.px||m.y!==m.py)){line(c,[[m.px-s*6,m.py+o*6],[m.x-s*6,m.y+o*6]],'#6f690b',4.6);line(c,[[m.px-s*6,m.py+o*6],[m.x-s*6,m.y+o*6]],'#cdc51a',2.8);}c.save();c.translate(m.x+s*6,m.y-o*6);c.rotate(m.a);c.fillStyle='#8f880f';c.beginPath();c.ellipse(1,0,4.8,2.5,0,0,TAU);c.fill();c.fillStyle='#d2ca17';c.beginPath();c.ellipse(1.5,0,3.7,1.7,0,0,TAU);c.fill();c.fillStyle='#8f880f';c.fillRect(-2.4,-2,1.1,4);c.restore();c.globalAlpha=1;}}
 }
 left(m){const u=this.t-m.t;return clamp((m.life-u)/(m.life*.25));}
 // Whether he is standing in any of it.
 wet(x,y){let b=0;for(const m of this.marks){const r=m.k==='splat'?m.r*.8:m.k==='slick'?m.r*.8:0;if(r&&Math.abs(m.x-x)<r&&Math.abs(m.y-y)<r&&hypot(m.x-x,m.y-y)<r)b=max(b,clamp(.35+m.r/70)*this.left(m));}return b;}
 bodies(c,front,p){
  const n=c.night,t=this.t;this.base=c.getTransform();
  for(const e of this.list){if(!this.seen(e.x,e.y,90)||(e.y>p.y)!==front)continue;const K=KIND[e.k];n?.caster(e.x,e.y,K.wide*(e.half?.74:1),K.tall);if(e.fade!==undefined)c.globalAlpha=clamp(e.fade);const s={x:e.x,y:e.y,a:e.a,walk:e.walk};
   if(e.k==='shambler')shambler(c,{...s,who:e.who,reach:max(e.reach,(e.cower||0)*1.1),a:e.a+sin(e.walk*.5)*.14,jit:(e.cower||0)*sin(t*37)*.22+(sin(t*.9+e.seed)>.86?sin(t*41)*.34:0)});
   else if(e.k==='runner')runner(c,{...s,who:e.who%4,a:e.a+sin(e.walk*.33)*.07+(e.mode==='idle'&&sin(t*1.3+e.seed)>.8?sin(t*47)*.16:0),pull:e.mode==='idle'?.2+.2*sin(t*3+e.seed):e.skid?1.2:.5+.5*cos(e.walk*.667),claw:e.mode==='maul'?e.claw:e.skid?.2:undefined});
   else if(e.k==='screamer')screamer(c,{...s,a:e.a+(e.mode==='still'?sin(t*5)*.05:0),still:!['idle'].includes(e.mode),bow:e.bow,up:e.up,open:e.open,click:t-(e.clicked??-9)<.45});
   else if(e.k==='bloater'){const q=e.full||0,j=max(e.mode==='fuse'?q*q*1.8:0,(e.knock||0)*5);if(e.mode==='roll'||e.mode==='fuse'&&e.ball)bloaterBall(c,{x:e.x+sin(t*70)*j,y:e.y+cos(t*63)*j,a:e.a,roll:e.roll,full:q*q*1.3+(q&&sin(t*(18+q*16))>0?.16:0)});else bloater(c,{...s,x:e.x+sin(t*70)*j,y:e.y+cos(t*63)*j,still:e.still,fall:e.fall,grab:e.grab,quake:(e.quake||0)+j*.6});}
   else abomination(c,{...s,x:e.x+(e.shudder||0),k:e.half?.74:1,seed:e.part||0,squash:e.squash,reach:e.reach});
   c.globalAlpha=1;}
 }
 air(c){for(const f of this.fx)if(!f.top)f.draw(c,f.t);for(const f of this.fx)if(f.top)f.draw(c,f.t);}
 // Eyes, veins, and anything full to bursting: seen in the dark whether you want to or not.
 light(n){
  for(const l of takeLights(this.base||{a:1,d:1,e:0,f:0}))n.glow(l.x,l.y,l.r*.9,'#e6e02a',l.k*.5);
  const f=this.flash;if(f){const k=1-(this.t-f.t)/.5;if(k>0){n.point(f.x,f.y,f.r,'#f4ef6a',k);n.glow(f.x,f.y,f.r*.4,'#fbf98e',k*.5);}else this.flash=null;}
  for(const m of this.marks)if(m.r>12&&m.k==='splat'&&this.seen(m.x,m.y,60))n.glow(m.x,m.y,m.r*1.2,'#cfd838',.08*this.left(m));
 }
 // Red at the edges, and then all the way in.
 veil(c,w,h,still){
  const hurt=clamp(1-this.hp/100),d=this.down?.t||0,k=max(hurt*.85,this.sting*.5,this.down?1:0);if(k<.02)return;const g=c.createRadialGradient(w/2,h/2,min(w,h)*mix(.5,.14,k),w/2,h/2,hypot(w,h)*.56),beat=still?0:hurt>.35&&!this.down?.1*max(0,sin(this.t*7.4))**4:0;g.addColorStop(0,'rgba(150,10,6,'+(.2*k).toFixed(3)+')');g.addColorStop(1,'rgba(112,4,2,'+min(1,.86*k+beat).toFixed(3)+')');c.fillStyle=g;c.fillRect(0,0,w,h);
  if(d>1.5){c.fillStyle='rgba(4,5,7,'+ramp(d,1.5,2.8).toFixed(3)+')';c.fillRect(0,0,w,h);}
 }
 // The ones that never stop: whichever is nearest.
 get drones(){const near=(k,f)=>this.list.filter(e=>e.k===k&&!e.dead&&f(e)).sort((a,b)=>a.d-b.d)[0],o=[];const a=near('bloater',e=>e.mode!=='roll'),b=near('bloater',e=>e.mode==='roll'),c=near('abomination',()=>true);if(a)o.push(['wheeze',a]);if(b)o.push(['roll',b]);if(c)o.push(['mutter',c]);return o;}
 // For trying them out.
 bring(k){const w=this.w,p=w.g.player;if(this.when==='none')this.when='brought';for(const d of [250,200,150,110,80])for(const o of [0,.5,-.5,1,-1,2,-2,3]){const x=p.x+cos(w.look+o)*d,y=p.y+sin(w.look+o)*d;if(!this.hit(x,y,KIND[k].r+2)&&this.clearLine(p.x,p.y,x,y)){this.add(k,x,y,{a:w.look+o+Math.PI,who:Math.floor(random()*4),brought:true});return true;}}return false;}
}
