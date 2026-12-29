// Lights out at HMP Nene View. Everybody comes out for a look round, sits down
// and behaves, right up until Grandma gets involved.
import {interiorBlocked} from './interiors.mjs?v=128';
import {cellAt,TIER,PONG} from './prison-rooms.mjs?v=128';
import {footRoute} from './foot-route.mjs?v=96';
import {FIN_SAYS} from './finale-script.mjs?v=128';
const PI=Math.PI,U=-PI/2,D=PI/2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),pick=a=>a[Math.floor(Math.random()*a.length)];
const bad=(x,y,r=11)=>interiorBlocked('prison',x,y,r);
// Where everybody ends up once they have worked out nobody is stopping them.
const SEATS=[{x:1340,y:247,a:U},{x:1440,y:247,a:U},{x:1700,y:247,a:U},{x:1820,y:247,a:U},{x:1400,y:341,a:U},{x:1720,y:341,a:U}];
export const POOL={x:960,y:560,w:156,h:88,black:{x:1072,y:599}},FOOD={x:1240,y:60,w:640,h:56};
const LEFT={x:942,y:604,a:0},RIGHT={x:1134,y:604,a:PI},MARK={x:872,y:668,a:-.35},WATCHER={x:1040,y:532,a:D};
const CELLS=[0,1,2,3,4,5,6,7,9];
const HOMES=[SEATS[0],LEFT,SEATS[1],MARK,SEATS[2],RIGHT,SEATS[3],WATCHER,SEATS[4]];
const GUARDS=[{x:470,y:430,a:D},{x:840,y:372,a:D},{x:1560,y:150,a:D},{x:1055,y:890,a:U}];
const HALL={x:60,y:360,w:1090,h:420},CANTEEN={x:1215,y:130,w:690,h:330},CORRIDOR={x:60,y:840,w:1300,h:100},RECEPTION={x:780,y:1000,w:580,h:120};
export const MENU=['#d99a3a','#7fa659','#b0693a','#e9d9a0','#c14a3f','#e8e2cf','#f0c33a'];
let serial=0;
const make=(kit,p,more={})=>({id:'riot-'+serial++,name:'',role:kit==='guard'?'officer':'worker',kit,color:kit==='guard'?'#34465a':'#eceae2',trim:kit==='guard'?'#1d2631':'#34483f',x:p.x,y:p.y,a:p.a||0,walk:Math.random()*6,lift:0,mode:'idle',wait:0,mess:[],...more});
export class Riot{
 constructor(){
  this.people=[];this.food=[];this.splats=[];this.puffs=[];this.stars=[];this.calls=[];this.clock=0;this.level=0;this.holding=null;this.black='table';this.fight=null;this.game=null;this.fed=false;this.fouled=false;this.quietFor=2;this.next=0;this.crumbs=0;
  CELLS.forEach((i,k)=>this.people.push(make('stripes',{x:cellAt(i).x+10,y:104,a:D},{cell:i,home:HOMES[k],late:.4+((k*37)%11)*.24,mode:'cell'})));
  this.people.push(make('stripes',{x:PONG.x-26,y:PONG.mid,a:0},{mode:'pong',side:-1}),make('stripes',{x:PONG.x+PONG.w+26,y:PONG.mid,a:PI},{mode:'pong',side:1}));
  for(const p of GUARDS)this.people.push(make('guard',p,{mode:'stand',post:p}));
  [this.p1,this.mark,this.p2]=[LEFT,MARK,RIGHT].map(h=>this.people.find(p=>p.home===h));this.p1.color=this.p2.color='#eceae2';this.mark.big=1.24;
 }
 get diners(){return this.people.filter(p=>p.home&&SEATS.includes(p.home));}
 get guards(){return this.people.filter(p=>p.kit==='guard');}
 get done(){return this.fed&&this.fouled;}
 say(actor,text,seconds=2.2,wait=0){this.calls.push({actor,text,left:seconds,wait});}
 get voices(){return this.calls.filter(c=>c.wait<=0).map(c=>({actor:c.actor,text:c.text,id:'riot-'+c.text,exact:true}));}
 // Straight to their places, for anyone arriving part-way through.
 settle(){for(const p of this.people)if(p.home){Object.assign(p,p.home,{mode:'home',path:null});}}
 // Out of the cell, along the landing, down the stairs, and wherever they like.
 route(p,to){return footRoute(p,to,(x,y)=>bad(x,y,10),8,20,2600)||[{...to}];}
 walk(p,to,speed,dt){const d=dist(p,to);if(d<3)return true;const n=Math.min(d,speed*dt);p.a+=turn(Math.atan2(to.y-p.y,to.x-p.x)-p.a)*Math.min(1,dt*12);p.x+=(to.x-p.x)/d*n;p.y+=(to.y-p.y)/d*n;p.walk+=n/14;return d-n<3;}
 dash(p,area,speed,dt){
  if(!p.to||p.wait>0){p.wait-=dt;if(!p.to||p.wait<=0){for(let i=0;i<9;i++){const q={x:area.x+Math.random()*area.w,y:area.y+Math.random()*area.h};if(!bad(q.x,q.y)&&dist(q,p)>70){p.to=q;break;}}p.wait=0;}return;}
  const d=dist(p,p.to);if(d<8){p.to=null;p.wait=Math.random()*.35;return;}
  const n=speed*dt,a=Math.atan2(p.to.y-p.y,p.to.x-p.x),x=p.x+Math.cos(a)*n,y=p.y+Math.sin(a)*n;p.a+=turn(a-p.a)*Math.min(1,dt*13);p.walk+=n/13;
  if(!bad(x,y)){p.x=x;p.y=y;}else if(!bad(x,p.y))p.x=x;else if(!bad(p.x,y))p.y=y;else p.to=null;
  if((p.stuck=(p.stuck||0)+dt)>3){p.stuck=0;p.to=null;}
 }
 // ---- Food -------------------------------------------------------------------
 lob(from,to,owner=null,colour=pick(MENU)){const d=typeof to.x==='number'?dist(from,to):120;this.food.push({x:from.x,y:from.y,sx:from.x,sy:from.y,tx:to.x+(Math.random()-.5)*10,ty:to.y+(Math.random()-.5)*10,t:0,span:clamp(d/430,.28,.8),colour,who:to.kit||to.player?to:null,owner,spin:Math.random()*9,kind:Math.floor(Math.random()*4)});}
 splat(x,y,colour,size=1){this.splats.push({x,y,colour,size:size*(.75+Math.random()*.7),a:Math.random()*6.3,n:Math.floor(Math.random()*999)});if(this.splats.length>190)this.splats.shift();}
 grab(){this.holding=pick(MENU);}
 throwAt(her){const near=this.target(her);if(!near||!this.holding)return false;her.a=Math.atan2(near.y-her.y,near.x-her.x);this.lob(her,near,'her',this.holding);this.holding=null;if(!this.fight)this.fight={t:0,victim:near,step:0};return true;}
 target(her){return this.diners.filter(p=>p.mode==='home'||this.fight).filter(p=>dist(p,her)<270).sort((a,b)=>dist(a,her)-dist(b,her))[0]||null;}
 brew(dt,g,sound){
  const f=this.fight;if(!f||f.over)return;f.t+=dt;const at=(n,when,fn)=>{if(f.step===n&&f.t>=when){f.step++;fn();}},v=f.victim;
  f.blamed??=this.diners.filter(p=>p!==v).sort((a,b)=>dist(a,v)-dist(b,v))[0];const b=f.blamed;
  at(0,.95,()=>{v.mode='stand';v.jump=.35;this.say(v,FIN_SAYS.who,1.7);});
  at(1,2.5,()=>{this.say(g.player,FIN_SAYS.he,1.4);g.player.a=Math.atan2(b.y-g.player.y,b.x-g.player.x);});
  at(2,3.7,()=>{v.a=Math.atan2(b.y-v.y,b.x-v.x);this.say(v,FIN_SAYS.him,1.8);this.lob(v,b);});
  at(3,4.7,()=>{b.mode='stand';b.jump=.3;this.say(b,FIN_SAYS.me,1.6);const o=pick(this.diners.filter(p=>p!==b&&p!==v));this.lob(b,o);});
  at(4,6.2,()=>{const o=this.diners.find(p=>p!==b&&p!==v);this.say(o,FIN_SAYS.fight,2);sound('riotRoar');for(const p of this.diners){p.mode='foodie';p.to=null;p.arm=Math.random();}for(const p of this.guards.slice(2,3))p.mode='plead';this.fed=true;f.over=true;this.raise(g);});
  if(f.step>2)for(const p of [v,b])if(p.mode==='stand')p.a+=turn(Math.atan2((p===v?b:v).y-p.y,(p===v?b:v).x-p.x)-p.a)*Math.min(1,dt*7);
 }
 // ---- Pool -------------------------------------------------------------------
 nearTable(her){return this.black==='table'&&her.x>POOL.x-34&&her.x<POOL.x+POOL.w+34&&her.y>POOL.y-34&&her.y<POOL.y+POOL.h+34&&this.p1.mode==='home'&&this.p2.mode==='home';}
 take(){this.black='her';}
 nearMark(her){return this.black==='her'&&dist(her,this.mark)<56;}
 plant(){this.black='pocket';this.game={t:0,step:0};}
 foul(dt,g,sound){
  const f=this.game;if(!f||f.over)return;f.t+=dt;const at=(n,when,fn)=>{if(f.step===n&&f.t>=when){f.step++;fn();}},{p1,p2,mark}=this,face=(p,q,k=7)=>{p.a+=turn(Math.atan2(q.y-p.y,q.x-p.x)-p.a)*Math.min(1,dt*k);};
  at(0,1.1,()=>this.say(p1,FIN_SAYS.black,1.9));
  at(1,3,()=>this.say(p2,FIN_SAYS.look,1.6));
  at(2,4.7,()=>{for(const p of [p1,p2]){p.mode='stand';}this.say(p1,FIN_SAYS.pocket,2.1);});
  at(3,6.9,()=>{this.say(mark,FIN_SAYS.how,1.9);mark.jump=.3;});
  at(4,8.8,()=>this.say(g.player,FIN_SAYS.saw,1.5));
  at(5,10.1,()=>{this.say(p1,FIN_SAYS.cheat,1.6);sound('riotRoar');});
  at(6,10.6,()=>{for(const p of [p1,p2,mark])p.mode='brawl';p1.foe=mark;p2.foe=mark;mark.foe=p1;const w=this.people.find(p=>p.home===WATCHER);w.mode='run';w.zone=HALL;this.black='floor';this.fouled=true;f.over=true;this.raise(g);});
  if(f.step===1||f.step===2){face(p1,p2);face(p2,p1);}if(f.step>2){face(p1,mark);face(p2,mark);face(mark,p1);}
 }
 // Every new fight starts two more.
 raise(g){
  this.level=(this.fed?1:0)+(this.fouled?1:0);this.shake=1;
  const spots=this.level>1?[[90,900],[1300,900],[300,900],[1330,880],[820,1040],[1330,1080],[200,890],[1180,900]]:[[1330,890],[1250,910],[120,900]];
  spots.forEach(([x,y],i)=>this.people.push(make(i%3===2?'guard':'stripes',{x,y,a:0},{mode:'run',zone:this.level>1?[HALL,CORRIDOR,CORRIDOR,RECEPTION][i%4]:HALL,path:this.level>1&&i%4===3?null:undefined})));
  for(const p of this.people)if(p.mode==='run'&&p.path===undefined&&p.zone===HALL&&p.y>820){p.path=this.route(p,{x:200+Math.random()*700,y:660+Math.random()*60});p.mode='join';}
  if(this.level>1){
   for(const p of this.people){if(p.mode==='pong')continue;if(p.kit==='guard'){p.mode='wrestle';p.foe=null;}else if(['home','stand','idle'].includes(p.mode)){p.mode='run';p.zone=HALL;}}
   const loose=this.people.filter(p=>p.kit!=='guard'&&p.mode==='run'&&p.zone===HALL);
   for(let i=0;i+1<loose.length;i+=2)if(i%4===0){loose[i].mode='ride';loose[i].foe=loose[i+1];}else{loose[i].mode='brawl';loose[i].foe=loose[i+1];loose[i+1].mode='brawl';loose[i+1].foe=loose[i];}
  }else for(const p of this.guards)if(p.mode==='stand')p.mode=Math.random()<.6?'wrestle':'plead';
 }
 // ---- Everybody, every frame ---------------------------------------------------
 step(dt,g,sound){
  this.clock+=dt;const her=g.player;this.her=her;
  for(const c of this.calls)if(c.wait>0)c.wait-=dt;else c.left-=dt;this.calls=this.calls.filter(c=>c.left>0);
  this.brew(dt,g,sound);this.foul(dt,g,sound);
  for(const p of this.people)this[p.mode]?.(p,dt,g,sound);
  for(const p of this.people){if(p.jump>0){p.jump-=dt;p.lift=Math.max(0,Math.sin(clamp(p.jump/.35)*PI)*12);}else if(p.mode!=='ride')p.lift=p.hopped||0;for(const m of p.mess)m.age+=dt;}
  this.fly(dt,sound);this.shout(dt);
  for(const s of this.stars){s.life-=dt*1.7;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=90*dt;}this.stars=this.stars.filter(s=>s.life>0);
  for(const s of this.puffs){s.life-=dt*1.5;s.r+=dt*22;s.x+=s.vx*dt;s.y+=s.vy*dt;}this.puffs=this.puffs.filter(s=>s.life>0);
  this.next-=dt;if(this.level&&this.next<=0){this.next=(this.level>1?1.5:3)+Math.random();sound('riotMurmur',{level:.35+.35*this.level});}
 }
 fly(dt,sound){
  for(const f of this.food){f.t+=dt/f.span;const u=Math.min(1,f.t);if(f.who){f.tx+=(f.who.x-f.tx)*.2;f.ty+=(f.who.y-f.ty)*.2;}f.x=f.sx+(f.tx-f.sx)*u;f.y=f.sy+(f.ty-f.sy)*u;f.z=Math.sin(u*PI)*34+8*(1-u);
   if(u<1)continue;this.crumbs++;const loud=this.her&&dist(this.her,f)<420;if(loud)sound('splat',{rate:.75+Math.random()*.6,level:f.owner==='her'?1:.45});
   if(f.who&&f.who.mess){f.who.mess.push({colour:f.colour,u:(Math.random()-.5)*12,v:(Math.random()-.5)*14,r:3+Math.random()*3,age:0});if(f.who.mess.length>6)f.who.mess.shift();f.who.jump=.3;}
   this.splat(f.x+(Math.random()-.5)*16,f.y+(Math.random()-.5)*16,f.colour,f.owner==='her'?1.5:1);for(let i=0;i<4;i++)this.splat(f.x+(Math.random()-.5)*50,f.y+(Math.random()-.5)*44,f.colour,.32);}
  this.food=this.food.filter(f=>f.t<1);
 }
 shout(dt){
  this.quietFor-=dt;if(!this.level||this.quietFor>0||this.fight&&!this.fight.over||this.game&&!this.game.over||this.calls.length>2||!this.her)return;
  this.quietFor=(this.level>1?.75:1.5)+Math.random()*1.1;const near=this.people.filter(p=>dist(p,this.her)<430&&p.mode!=='pong'&&!this.calls.some(c=>c.actor===p));if(!near.length)return;
  const p=pick(near),list=p.kit==='guard'?FIN_SAYS.guards:p.mode==='foodie'?FIN_SAYS.food:FIN_SAYS.rowdy;let i=this[list===FIN_SAYS.guards?'g':'r']=((this[list===FIN_SAYS.guards?'g':'r']??-1)+1);const text=list[i%list.length];if(!this.calls.some(c=>c.text===text))this.say(p,text,1.7);
 }
 cell(p,dt){
  // Hands on hips in the doorway. Is this allowed?
  if(!this.open)return;p.late-=dt;if(p.late>0)return;const x=28+(p.cell+.5)*TIER.cell+7;p.step??=0;
  if(p.step===0){if(this.walk(p,{x,y:142},46,dt)){p.step=1;p.late=.5+Math.random()*.6;}return;}
  if(p.step===1){if(this.walk(p,{x,y:186},58,dt)){p.path=this.route(p,p.home);p.mode='join';p.pace=62+Math.random()*24;}}
 }
 join(p,dt){while(p.path?.length&&dist(p,p.path[0])<4)p.path.shift();if(p.path?.length){this.walk(p,p.path[0],p.pace||(this.level?190:72),dt);return;}if(p.home&&p.home.x!==undefined&&!this.level){p.mode='home';}else p.mode=p.home&&!this.level?'home':'run';}
 home(p,dt){const h=p.home;p.x+=(h.x-p.x)*Math.min(1,dt*6);p.y+=(h.y-p.y)*Math.min(1,dt*6);p.a+=turn(h.a-p.a)*Math.min(1,dt*6);p.munch=(p.munch||0)+dt;
  if(p===this.p1||p===this.p2){const s=p===this.p1?0:PI,k=Math.sin(this.clock*.8+s);p.cue=k>.2?clamp((k-.2)*2):0;}}
 stand(p,dt){if(p.kit!=='guard')return;const near=this.people.filter(q=>q.kit!=='guard').sort((a,b)=>dist(a,p)-dist(b,p))[0];if(near)p.a+=turn(Math.atan2(near.y-p.y,near.x-p.x)-p.a)*Math.min(1,dt*3);}
 pong(p,dt){const k=Math.sin(this.clock*3.4);p.y=PONG.mid+Math.sin(this.clock*1.7)*16;p.a=p.side<0?0:PI;p.bat={side:p.side,color:p.side<0?'#c8322a':'#23282e',swing:clamp(k*p.side)};p.walk+=dt*2;}
 plead(p,dt){this.dash(p,p.y<480&&p.x>1200?CANTEEN:p.y>820?CORRIDOR:HALL,96,dt);p.hopped=Math.abs(Math.sin(this.clock*8))*2.4;}
 run(p,dt){this.dash(p,p.zone||HALL,215,dt);}
 brawl(p,dt){
  const q=p.foe;if(!q)return;const d=dist(p,q)||1;p.spin=(p.spin??Math.random()*6)+dt*2.6;p.a+=turn(Math.atan2(q.y-p.y,q.x-p.x)-p.a)*Math.min(1,dt*10);
  const lunge=Math.max(0,Math.sin(this.clock*5+p.walk*.02+(p.big?PI:0))),want=25-lunge*9,ux=(q.x-p.x)/d,uy=(q.y-p.y)/d,s=(d-want)*5,nx=p.x+(ux*s-uy*46)*dt,ny=p.y+(uy*s+ux*46)*dt;if(!bad(nx,ny)){p.x=nx;p.y=ny;}else if(!bad(nx,p.y))p.x=nx;p.walk+=dt*9;p.hopped=lunge*3;
  if(d<46&&Math.random()<dt*3.2){const x=(p.x+q.x)/2,y=(p.y+q.y)/2;this.puffs.push({x,y,r:6,life:1,vx:(Math.random()-.5)*30,vy:-12});if(Math.random()<.5)this.stars.push({x,y:y-8,vx:(Math.random()-.5)*110,vy:-60-Math.random()*50,life:1,n:Math.random()*3|0});}
 }
 // On somebody's shoulders, going wherever they are going.
 ride(p,dt){const q=p.foe;if(!q){p.mode='run';return;}q.mode==='run'||(q.mode='run');const d=dist(p,q);if(d>16&&!p.up){this.walk(p,q,260,dt);return;}p.up=true;p.x=q.x-Math.cos(q.a)*5;p.y=q.y-Math.sin(q.a)*5+.1;p.a=q.a;p.lift=15+Math.sin(this.clock*13)*2;}
 wrestle(p,dt){
  if(!p.foe||p.foe.mode==='pong'||p.foe.mode==='cell')p.foe=this.people.filter(q=>q.kit!=='guard'&&!['pong','cell','ride'].includes(q.mode)&&!q.held&&Math.abs(q.y-p.y)<330&&(q.x>1200)===(p.x>1200)&&(q.y>820)===(p.y>820)).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null;
  const q=p.foe;if(!q){this.dash(p,p.y>820?CORRIDOR:p.x>1200?CANTEEN:HALL,170,dt);return;}
  const d=dist(p,q);p.a+=turn(Math.atan2(q.y-p.y,q.x-p.x)-p.a)*Math.min(1,dt*10);p.walk+=dt*10;
  if(d>25){const a=Math.atan2(q.y-p.y,q.x-p.x),n=190*dt,x=p.x+Math.cos(a)*n,y=p.y+Math.sin(a)*n;if(!bad(x,y)){p.x=x;p.y=y;}else if(!bad(x,p.y))p.x=x;else if(!bad(p.x,y))p.y=y;else p.foe=null;return;}
  // Shoving, one way and then the other.
  const shove=Math.sin(this.clock*2.3+p.walk*.01)*74*dt,ux=(q.x-p.x)/(d||1),uy=(q.y-p.y)/(d||1);for(const r of [p,q]){const x=r.x+ux*shove,y=r.y+uy*shove;if(!bad(x,y)){r.x=x;r.y=y;}}p.hopped=Math.abs(Math.sin(this.clock*11))*2;if(Math.random()<dt*1.6)this.puffs.push({x:(p.x+q.x)/2,y:(p.y+q.y)/2,r:5,life:1,vx:0,vy:-14});if((p.bored=(p.bored||0)+dt)>5){p.bored=0;p.foe=null;}
 }
}
// Grab, throw, run, slip, grab.
Riot.prototype.foodie=function(p,dt){
 p.arm=(p.arm??Math.random())-dt;this.dash(p,CANTEEN,178,dt);if(p.arm>0)return;p.arm=.5+Math.random()*1.1;const all=this.people.filter(q=>q!==p&&q.x>1200&&q.y<480),to=Math.random()<.2&&this.her?.x>1200&&this.her.y<480?{x:this.her.x+(Math.random()-.5)*90,y:this.her.y+(Math.random()-.5)*90}:pick(all);if(to&&this.food.length<16){p.a=Math.atan2(to.y-p.y,to.x-p.x);this.lob(p,to);}
};
