// Isaaczilla. One minute, one town, and a pair of trainers the length of a house.
import {GiantTown} from './giant-town.mjs?v=148';
import {GiantGround,TREES,dice} from './giant-ground.mjs?v=161';
import {GiantFX} from './giant-fx.mjs?v=137';
import {cobble,drawFoot,drawLegs,drawPrint,UP} from './giant-legs.mjs?v=137';
import {WALK,LEAP,JUMP_COOL,MINUTE,HIP,FARMER,START,CHAIN,WORLD} from './giant-plan.mjs?v=148';
import {FARMER_SAYS,FARMER_RUNS} from './giant-script.mjs?v=137';
import {DECK_AREA} from './bridge-state.mjs?v=148';
import {speechBubble} from './speech.mjs?v=161';
import {topScore} from './giant-scores.mjs?v=137';
import {ripple,Snapshot} from './giant-dream.mjs?v=137';
import {GIANT_NOISES} from './giant-sound.mjs?v=145';
import {drawFolk,drawFarmer,drawHeli} from './giant-folk.mjs?v=137';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t);},out=t=>1-(1-clamp(t))**3;
export const TIMES={dream:2.5,shadow:[1.5,4.7],says:3.3,first:5.15,second:6.2,title:7.1,go:8.1};
const HEAVY='900 ';const face=(px,f='Impact,"Arial Black",sans-serif')=>HEAVY+px+'px '+f;
const comma=n=>Math.round(n).toLocaleString('en-GB');
const LOOK={light:['#ffffff',17],crack:['#ffe08a',21],car:['#ffd23f',25],police:['#7cc4ff',29],house:['#ff9f43',32],big:['#ff5d73',44],heli:['#7cf0d0',40],bridge:['#fff36b',62]};
const WORDS={house:['CRUNCH!','CRASH!','SMASH!','WALLOP!'],big:['KABOOM!','DEMOLISHED!','TIMBER!','FLATTENED!'],bridge:['THE BRIDGE!'],heli:['SWATTED!']};
export class GiantScene{
 constructor(layer,kind,g){
  this.l=layer;this.g=g;this.calm=layer.reduced();this.snap=Snapshot.of(document.getElementById('game'));this.ground=new GiantGround(g);
  this.fx=new GiantFX({calm:this.calm});this.town=new GiantTown({trees:TREES});this.t=0;this.phase='dream';this.cam={x:FARMER.x+30,y:FARMER.y-10,zoom:1};this.shake=0;this.slow=0;this.freeze=0;this.kick=0;
  this.pops=[];this.shown=0;this.bump=0;this.wrecks=[];this.timbers=[];this.sinking=[];this.span=null;this.farmer={...FARMER,a:.5,walk:0,color:'#7f6a45',age:0,z:0,mode:'dig'};this.dust=0;this.multAge=9;this.splash=null;
  this.best=topScore();this.again=!!g.story.two?.quest?.replay;this.stick=null;this.jump=null;this.wantJump=false;this.keys=layer.keys;this.pace=1/60;
  for(const f of this.town.feet)f.z=2600;this.town.body.z=HIP+2600;layer.sound.track('giant');cobble();this.wire();
 }
 // Two thumbs at once, which the layer's own touches were never meant for.
 wire(){
  const r=this.l.root,at=e=>{const b=r.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};};
  this.down=e=>{const p=at(e);if(this.phase==='farm'&&this.again&&this.t>1&&this.t<TIMES.first){this.t=TIMES.first;this.l.sound.seek('giant',TIMES.first);}if(this.phase!=='play')return;const j=this.button;if(j&&Math.hypot(p.x-j.x,p.y-j.y)<j.r*1.35){this.jump=e.pointerId;this.wantJump=true;this.pressed=.2;}else if(!this.stick)this.stick={id:e.pointerId,x:p.x,y:p.y,dx:0,dy:0};};
  this.move=e=>{const s=this.stick;if(!s||s.id!==e.pointerId)return;const p=at(e);let dx=p.x-s.x,dy=p.y-s.y;const d=Math.hypot(dx,dy);if(d>78){s.x+=dx*(d-78)/d;s.y+=dy*(d-78)/d;dx*=78/d;dy*=78/d;}s.dx=dx/50;s.dy=dy/50;};
  this.up=e=>{if(this.stick?.id===e.pointerId)this.stick=null;if(this.jump===e.pointerId)this.jump=null;};
  r.addEventListener('pointerdown',this.down);r.addEventListener('pointermove',this.move);r.addEventListener('pointerup',this.up);r.addEventListener('pointercancel',this.up);
 }
 leave(){const r=this.l.root;r.removeEventListener('pointerdown',this.down);r.removeEventListener('pointermove',this.move);r.removeEventListener('pointerup',this.up);r.removeEventListener('pointercancel',this.up);this.ground.close();this.l.sound.endTrack('giant',.8);this.l.sound.loop('heliLoop',false);}
 key(e,down){if(down&&!e.repeat&&['Space','Enter','KeyE'].includes(e.code)){this.l.audio.init();if(this.phase==='play')this.wantJump=true;return true;}return false;}
 play(kind,o){this.l.sound.play(kind,o);}
 get zoom(){return clamp(Math.sqrt(this.l.w*this.l.h/(2000*930)),.36,.66);}
 get input(){const k=this.keys;let x=(k.has('right')?1:0)-(k.has('left')?1:0),y=(k.has('down')?1:0)-(k.has('up')?1:0);if(this.stick){x=this.stick.dx;y=this.stick.dy;}const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}return {x,y,jump:this.wantJump};}
 rattle(n){this.shake=Math.max(this.shake,this.calm?n*.2:n);}
 // Never off the edge of the map.
 edge(c){const w=this.l.w/2/c.zoom+22,h=this.l.h/2/c.zoom+22;c.x=clamp(c.x,w,Math.max(w,WORLD.w-w));c.y=clamp(c.y,h,Math.max(h,WORLD.h-h));return c;}
 area(pad=0){const {x,y,zoom}=this.cam,w=this.l.w/2/zoom+pad,h=this.l.h/2/zoom+pad;return {left:x-w,right:x+w,top:y-h,bottom:y+h};}
 // ---- Time passing --------------------------------------------------------------------
 step(dt){
  // The clock keeps real time; everything else catches up in small steps.
  const real=Math.min(dt,.1);this.pace+=(real-this.pace)*.06;this.fx.full=clamp(1.7-this.pace*42,.35,1);
  let run=real;if(this.freeze>0){this.freeze-=real;run=real*.06;}else if(this.slow>0){this.slow-=real;run=real*.45;}
  this.t+=real;const b=this.town.body;
  const near=this.area(40),look={left:near.left+Math.cos(b.a)*620,right:near.right+Math.cos(b.a)*620,top:near.top+Math.sin(b.a)*420,bottom:near.bottom+Math.sin(b.a)*420};
  if(this.phase==='dream'||this.phase==='farm')this.ground.work(this.playArea(),near);else this.ground.work(near,look);
  if(this.phase==='dream'||this.phase==='farm')this.l.sound.warm(GIANT_NOISES,2600);this[RUN[this.phase]](real,run);
  if(this.due?.length){for(const d of this.due)d.at-=run;const now=this.due.filter(d=>d.at<=0);this.due=this.due.filter(d=>d.at>0);for(const d of now)d.fn();}
  const v=this.area();this.fx.step(run,v);this.shake=Math.max(0,this.shake-this.shake*real*4.6-real*2);this.kick*=Math.exp(-real*9);this.multAge+=real;this.bump=Math.max(0,this.bump-real*4.5);
  for(const w of this.wrecks)w.t+=run;this.wrecks=this.wrecks.filter(w=>w.t<w.life);for(const s of this.sinking)s.t+=run;this.sinking=this.sinking.filter(s=>s.t<s.life);
  for(const t of this.timbers){t.t+=run;if(t.t>=.42&&!t.done){t.done=true;this.ground.stump(t.o,t.a,t.n);this.fx.roll(t.o.x+Math.cos(t.a)*t.o.r,t.o.y+Math.sin(t.a)*t.o.r,10,5,{speed:120,size:16,life:.7,alpha:.5});}}this.timbers=this.timbers.filter(t=>!t.done);
  if(this.span)this.deck(run);this.flypops(real);
 }
 playArea(){const z=this.zoom,w=this.l.w/2/z,h=this.l.h/2/z;return {left:START.x-w,right:START.x+w+200,top:START.y-h-150,bottom:START.y+h};}
 dream(dt){
  // Do not leave the hall until there is somewhere to go.
  const ok=this.ground.ready(this.playArea())||this.t>6;if(this.t>TIMES.dream*.42&&!ok)this.t=TIMES.dream*.42;if(this.t<.1)this.play('dreamy');
  if(this.t>=TIMES.dream){this.phase='farm';this.t=0;this.snap.close();this.l.sound.startTrack('giant');}
 }
 farm(dt,run){
  const f=this.farmer,t=this.t,T=TIMES,town=this.town,[l,r]=town.feet;f.age+=dt;
  if(f.mode==='dig'&&t>T.says-.5)f.mode='stare';if(!f.said&&t>T.says){f.said=true;f.line={text:FARMER_SAYS,left:1.9};this.play('hmm');}
  if(f.line){f.line.left-=dt;if(f.line.left<=0)f.line=null;}
  // Down they come, one and then the other.
  for(const [foot,at,first] of [[r,T.first,true],[l,T.second,false]]){const u=clamp((t-at+.62)/.62);if(foot.landed)continue;foot.z=2600*(1-u*u);if(u>=1){foot.z=0;foot.landed=true;if(first)f.mode='run';town.stomp(foot,1);if(first){f.z=.1;f.vz=420;f.line={text:FARMER_RUNS,left:2};}}}
  town.body.z=HIP+Math.max(l.z,r.z)*.5+(r.landed?0:1500*(1-clamp((t-T.first+.6)/.6)));
  if(f.mode==='run'){f.z+=f.vz*dt;f.vz-=1100*dt;if(f.z<=0){f.z=0;f.vz=0;}f.x-=150*dt;f.y+=62*dt;f.walk+=dt*17;f.a=PI-.4;}
  this.events();const u=ease((t-T.first+.1)/1.9),z=mix(this.close,this.zoom,u);this.cam={x:mix(FARMER.x+30,START.x+60,u),y:mix(FARMER.y-14,START.y-110,u),zoom:z};this.edge(this.cam);
  if(t>=T.title&&!this.splash)this.splash={t:0,text:'ISAACZILLA'};if(this.splash)this.splash.t+=dt;
  if(t>=T.go){this.phase='play';this.t=0;town.mode='play';this.wantJump=false;this.splash={t:0,text:'SMASH!',small:true};this.play('giantGo');town.view=this.area();}
 }
 get close(){return clamp(Math.min(this.l.w,this.l.h*1.5)/560,.8,1.5);}
 follow(dt){const b=this.town.body,c=this.cam,z=this.zoom*(this.town.busy?.kind==='leap'?.9:1),k=Math.min(1,dt*2.7);c.x+=(b.x+Math.cos(b.a)*190-c.x)*k;c.y+=(b.y-(this.l.h>this.l.w?150:118)+Math.sin(b.a)*(this.l.h>this.l.w?200:90)-c.y)*k;c.zoom+=(z-c.zoom)*Math.min(1,dt*3.4);this.edge(c);}
 deck(dt){
  const s=this.span;s.t+=dt;if(s.t<.5){s.wait=!this.ground.ready(DECK_AREA)||[...this.ground.tiles.values()].some(t=>t.stale);if(s.wait&&s.hold<2.5){s.hold+=dt;s.t=Math.min(s.t,.45);}}
  for(const p of s.parts){const u=(s.t-.5-p.at)/.85;if(u>1&&!p.wet){p.wet=true;this.fx.splash(p.x,p.y+40,1.25);this.play('giantSplash',{level:.6});this.rattle(9);}}
  if(s.t>4)this.span=null;
 }
 // ---- What the town says has happened --------------------------------------------------
 events(){for(const e of this.town.take())this['on_'+e.type]?.(e);}
 on_lift(e){const f=e.foot;this.fx.roll(f.x+Math.cos(f.a)*77,f.y+Math.sin(f.a)*77,60,6,{speed:90,size:20,alpha:.42,life:.8});}
 on_stomp(e){
  const {x,y,foot,hard,splash}=e;this.rattle(splash?11:19*hard);this.kick=16*hard;
  if(splash){this.fx.splash(x,y,1.5*hard);this.play('giantSplash');return;}
  this.ground.footprint(foot,hard);this.play('giantStep',{level:.75+.25*hard,rate:.94+Math.random()*.1});const c=Math.cos(foot.a),s=Math.sin(foot.a);this.fx.ring(x,y,360*hard,{life:.6});this.fx.roll(x+c*60,y+s*60,86,15*hard,{speed:330,size:40});this.fx.roll(x-c*60,y-s*60,70,10*hard,{speed:270,size:36});this.fx.rubble(x,y,230,150,12*hard,['#6b5844','#8d7759','#4c3d30'],.8);
 }
 on_crouch(){this.play('giantCrouch');}
 on_spring(e){this.play('giantLeap');this.rattle(10);this.fx.roll(e.x,e.y,120,16,{speed:210,size:34});}
 on_land(e){
  this.rattle(46);this.kick=52;if(!this.calm)this.freeze=.075;this.slow=.22;this.play('giantLand');this.play('giantStep',{rate:.7});
  this.fx.ring(e.x,e.y,e.radius,{life:.75,width:44});this.fx.ring(e.x,e.y,e.radius*.72,{life:.55,width:26,colour:'#ffd98a'});this.fx.glow(e.x,e.y,0,e.radius*.8,.28,.6);
  if(e.splash){this.fx.splash(e.x,e.y,2.4);return;}
  this.ground.bigCrater(e.x,e.y,e.radius*.62);for(const f of e.feet)this.ground.footprint(f,1.4);this.fx.roll(e.x,e.y,150,34,{speed:720,size:58,life:1.6,alpha:.85});this.fx.roll(e.x,e.y,90,16,{speed:360,size:64,life:2});this.fx.rubble(e.x,e.y,420,320,46,['#6b5844','#8d7759','#4c3d30','#8b8078'],1.5);this.fx.spark(e.x,e.y,10,30,1.6);
 }
 on_crack({b,from,delay}){this.later(delay,()=>{const x=clamp(from.x,b.x+20,b.x+b.w-20),y=clamp(from.y,b.y+20,b.y+b.h-20);this.ground.cracks(b,from);this.play('giantCrack',{rate:.9+Math.random()*.2});this.fx.rubble(x,y,120,90,22,[b.colour,'#8b8078','#d8cbb4'],1);this.fx.column(x,y,9,{kind:'brick',size:34,rise:210,wide:46,life:1.4});this.fx.spark(x,y,30,12);this.fx.burn(x,y,{size:26,life:11,wide:20});this.rattle(12);});}
 on_fall({b,from,delay}){this.later(delay,()=>this.demolish(b,from));}
 later(delay,fn){if(!delay)fn();else(this.due??=[]).push({at:delay,fn});}
 demolish(b,from){
  const big=b.kind==='big',cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.sqrt(b.w*b.h)/200;this.rattle(big?32:21);if(big)this.slow=Math.max(this.slow,.12);
  this.play(big?'giantFall':'giantHouse',{rate:.92+Math.random()*.16});if(big||Math.random()<.4)this.play('giantGlass',{level:.7});
  if(b.tall){const img=this.ground.tall(b);this.sinking.push({b,img,t:0,life:b.id==='chimney'||b.id==='turbine'?1.25:1.9,tip:b.id==='chimney'||b.id==='turbine',a:cx>from.x?1:-1});this.ground.topple(b.id,b.tall);this.ground.ruin(b,null);}
  else{
   const img=this.ground.picture(b.x,b.y,b.w,b.h),R=dice(cx+cy),nx=Math.max(3,Math.min(8,Math.round(b.w/52))),ny=Math.max(2,Math.min(6,Math.round(b.h/52))),parts=[];
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=b.x+(i+.5)*b.w/nx,y=b.y+(j+.5)*b.h/ny,d=Math.hypot(x-from.x,y-from.y);parts.push({i,j,x,y,at:clamp(d/900,0,.5)+R()*.12,a:(R()-.5)*1.7,dx:(cx-x)*.25+(R()-.5)*40,dy:(cy-y)*.2+12+R()*22,up:R()*90});}
   this.wrecks.push({b,img,nx,ny,parts,t:0,life:1.35});this.ground.ruin(b,img);
  }
  const tones=[b.colour,b.colour,'#8b8078','#d8cbb4','#6d4b31'];this.fx.rubble(cx,cy,b.w,b.h,Math.round(26*k+14),tones,1.15,from);
  this.fx.roll(cx,cy,Math.max(b.w,b.h)*.42,Math.round(14+9*k),{kind:'brick',speed:300+60*k,size:46,life:1.7,alpha:.8});this.fx.column(cx,cy,Math.round(9+8*k),{kind:'dust',size:52,rise:250,wide:b.w*.4,life:2.4});this.fx.ring(cx,cy,Math.max(b.w,b.h)*.95,{life:.5});
  this.later(.16,()=>{this.fx.boom(cx+(Math.random()-.5)*b.w*.4,cy+(Math.random()-.5)*b.h*.3,big?1.5:.95);this.play('giantBoom',{level:big?1:.6,rate:big?.85:1.1});});
  if(big){this.later(.42,()=>{this.fx.boom(b.x+b.w*(.2+Math.random()*.6),b.y+b.h*(.3+Math.random()*.5),1.25);this.play('giantBoom',{level:.7});this.rattle(16);});this.later(.8,()=>{this.fx.column(cx,cy,12,{kind:'smoke',size:60,rise:330,wide:b.w*.3,life:3.4});this.fx.spark(cx,cy,30,24,1.2);});}
  const fires=big?3:Math.random()<.75?1:0;for(let i=0;i<fires;i++)this.fx.burn(b.x+b.w*(.2+Math.random()*.6),b.y+b.h*(.25+Math.random()*.55),{size:big?44:32,life:16+Math.random()*12,wide:big?44:26});
 }
 on_spanCrack({x,y}){this.rattle(24);this.play('giantCrack',{rate:.7});this.fx.rubble(x,y,170,120,34,['#8f8a80','#6f6a62','#c9c2b2'],1.1);this.fx.column(x,y,14,{size:48});this.ground.cracks({x:x-240,y:y-90,w:480,h:180,colour:'#8f8a80'},{x,y});}
 on_spanFall({x,y}){
  this.rattle(50);this.kick=40;if(!this.calm)this.freeze=.09;this.slow=.7;this.play('bridgeFall');this.play('giantLand',{rate:.8});const A={x:8130,y:800,w:900,h:310},img=this.ground.picture(A.x,A.y,A.w,A.h,.6),parts=[];
  for(let i=0;i<9;i++){const u=A.x+(i+.5)*A.w/9;parts.push({i,x:u,y:A.y+A.h/2,at:Math.abs(u-x)/900+Math.random()*.12,a:(Math.random()-.5)*.8});}this.span={t:0,hold:0,A,img,parts};this.ground.dropSpan();
  for(let i=0;i<5;i++)this.later(.1+i*.16,()=>{const u=8180+Math.random()*800;this.fx.boom(u,950-(u-8500)*.09,1.3);this.play('giantBoom',{level:.8,rate:.8+Math.random()*.3});this.rattle(26);});this.fx.rubble(x,y,700,150,60,['#8f8a80','#6f6a62','#c9c2b2','#e0b133'],1.5);
 }
 // Nobody can see a tree that is round the back of a cooling tower.
 behind(o){return this.town.targets.some(b=>b.tall&&b.left>0&&o.x>b.tall.x+20&&o.x<b.tall.x+b.tall.w-20&&o.y>b.tall.y+30&&o.y<b.y+b.h/2);}
 on_timber({o,a,delay}){if(this.behind(o))return;this.later(delay,()=>{this.timbers.push({o,a,t:0,n:o.n||0});if(Math.random()<.5)this.play('giantTwig',{level:.7,rate:.85+Math.random()*.4});this.fx.rubble(o.x,o.y,o.r*1.4,o.r,5,['#6d5038','#5e7a4c','#8a9a6a'],.7);});}
 on_pole({o,a,delay}){if(this.behind(o))return;this.later(delay,()=>{this.timbers.push({o,a,t:0,n:0});this.fx.spark(o.x,o.y,40,14,.8,'#cfe6ff');this.play('sizzle',{level:.35,rate:1.3});});}
 on_flat({v}){this.ground.squash(v);this.play('crunch',{rate:.8+Math.random()*.3});this.fx.spark(v.x,v.y,14,20);this.fx.rubble(v.x,v.y,70,40,10,[v.color||'#f0f2eb','#cfe3e8','#2a2f34'],.9);this.fx.roll(v.x,v.y,30,8,{kind:'grey',speed:230,size:24,life:.9});if(Math.random()<.6)this.fx.burn(v.x,v.y,{size:24,life:9,wide:16});}
 on_tossed(){this.play('giantHonk',{level:.55,rate:.85+Math.random()*.5});}
 on_bang({v}){this.ground.scorch(v.x,v.y,95);this.ground.squash(v);this.fx.boom(v.x,v.y,.95);this.play('giantBoom',{level:.55,rate:1.05+Math.random()*.3});this.rattle(9);this.fx.rubble(v.x,v.y,60,40,10,[v.color||'#f0f2eb','#2a2f34'],1.1);this.fx.burn(v.x,v.y,{size:26,life:10,wide:18});}
 on_dunk({v}){this.fx.splash(v.x,v.y,.9);this.play('giantSplash',{level:.5,rate:1.4});}
 on_plop(e){this.fx.splash(e.x,e.y,.35);}
 on_bump(e){this.fx.roll(e.x,e.y,6,3,{speed:60,size:10,life:.5,alpha:.5});}
 on_squeal(e){if(Math.random()<.35)this.play('skidLong',{level:.3});this.fx.roll(e.x,e.y,14,3,{kind:'grey',speed:40,size:14,life:.8,alpha:.5});}
 on_siren(){this.play('giantSiren',{level:.6});}
 on_bonk(e){this.play('boing',{level:.8,rate:.8+Math.random()*.4});this.fx.spark(e.x,e.y,14,8,.7);}
 on_heli(e){this.l.sound.loop('heliLoop',e.on,{level:.5});}
 on_swat(e){this.rattle(20);this.play('giantBoom');this.fx.boom(e.x,e.y-e.z*UP,1);this.fx.spark(e.x,e.y,e.z,40,1.2);}
 on_crash(e){this.l.sound.loop('heliLoop',false);this.ground.scorch(e.x,e.y,150);this.fx.boom(e.x,e.y,1.6);this.play('giantBoom',{rate:.8});this.rattle(22);this.fx.burn(e.x,e.y,{size:38,life:12,wide:30});}
 on_mult({m}){this.multAge=0;this.play('multUp',{rate:.9+m*.1});}
 on_lost(){this.play('multLost',{level:.5});}
 on_time(){this.play('giantGo',{rate:.7});}
 on_points(e){
  // A whole wood going over is one number, not forty.
  if(e.kind==='light'){const q=this.pops.find(p=>p.kind==='light'&&p.t<.16&&Math.hypot(p.x-e.x,p.y-e.y)<260);if(q){q.n+=e.n;q.size=Math.min(30,q.size+1.3);return;}}
  const p={...e,t:-(e.delay||0),size:LOOK[e.kind][1],colour:LOOK[e.kind][0],lean:(Math.random()-.5)*.22,word:WORDS[e.kind]&&(e.kind!=='house'||Math.random()<.55)?WORDS[e.kind][Math.random()*WORDS[e.kind].length|0]:null,dx:(Math.random()-.5)*60};if(this.pops.length>30){this.shown+=e.n;return;}this.pops.push(p);}
 // Up, a moment to be admired, and then off to be counted.
 flypops(dt){for(const p of this.pops){p.t+=dt;if(p.t>=this.stay(p)+.42){p.gone=true;this.shown+=p.n;this.bump=1;const now=performance.now();if(now-(this.ticked||0)>45){this.ticked=now;this.play('giantPing',{level:p.n>=1000?1:.55,rate:Math.min(1.9,.9+this.town.mult*.12+Math.min(.5,p.n/4000))});}}}this.pops=this.pops.filter(p=>!p.gone);}
 stay(p){return p.kind==='bridge'?1.5:p.n>=1000?.95:p.kind==='light'?.38:.62;}
 // The minute itself, and what comes after it.
 minute(dt,run){
  const town=this.town;town.view=this.area();const left=town.left,inp=this.input;let r=run;while(r>0){const s=Math.min(r,1/45);town.step(s,inp);if(town.busy?.kind==='leap'){this.wantJump=false;inp.jump=false;}r-=s;}
  // The clock belongs to the wall, not to the slow motion.
  if(town.mode==='play')town.left=Math.max(.0001,left-dt);
  if(this.wantJump){this.held=(this.held||0)+dt;if(this.held>.7||town.cool>.6){this.wantJump=false;this.held=0;}}else this.held=0;
  this.events();this.follow(dt);if(this.pressed)this.pressed=Math.max(0,this.pressed-dt);if(this.splash){this.splash.t+=dt;if(this.splash.t>1.3)this.splash=null;}
  const s=Math.ceil(town.left);if(s<=5&&s!==this.beeped&&town.mode==='play'&&s>0){this.beeped=s;this.play('countIn',{level:.8});}
  if(town.mode==='over'&&this.phase==='play'){this.phase='wake';this.t=0;this.stick=null;this.wantJump=false;}
 }
 wakeUp(dt,run){
  const t=this.t;this.minute(dt,run);if(t>2.1&&!this.hum){this.hum=true;this.play('dreamy',{rate:.9});this.l.sound.endTrack('giant',1.6);}
  if(t>=4.2){this.shown=this.town.score;Snapshot.last=Snapshot.of(this.l.canvas);const two=this.g.story.two;if(two?.quest)two.quest.result={score:this.town.score,tally:{...this.town.tally}};this.l.finish();}
 }
 // ---- The picture -----------------------------------------------------------------------
 draw(c,w,h){
  const t=this.t,T=TIMES;
  if(this.phase==='dream'){
   const u=t/T.dream,mixin=ease((u-.42)/.5);this.snap.draw(c,w,h);if(mixin>0){c.save();c.globalAlpha=mixin;this.world(c,w,h);c.restore();}
   ripple(this.l.canvas,c,w,h,this.calm?0:Math.sin(clamp(u*1.05)*PI*.5)*30*(u>.8?1:1),t);haze(c,w,h,.1+.5*Math.sin(clamp(u)*PI));return;
  }
  this.world(c,w,h);
  if(this.phase==='farm'){const k=1-clamp(t/1.5);if(k>0){ripple(this.l.canvas,c,w,h,this.calm?0:30*k*k,t+T.dream);haze(c,w,h,.5*k*Math.sin(PI*.94)+.1*k);}}
  if(this.phase==='wake'){this.calls(c,w,h,t);const k=clamp((t-2.1)/2.1);if(k>0){ripple(this.l.canvas,c,w,h,this.calm?0:34*k,t);haze(c,w,h,.75*k*k);}}
  this.hud(c,w,h);
 }
 // Somebody, a long way off, keeps saying his name.
 calls(c,w,h,t){
  const at=[[.24,.3,'Isaac!'],[.76,.46,'ISAAC!'],[.3,.68,'Isaac!'],[.7,.24,'ISAAC!'],[.5,.5,'ISAAC!!']],s=Math.min(w*.13,h*.15,64);c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  for(const [i,[x,y,text]] of at.entries()){const u=(t-.7-i*.6)/(i===4?1.4:1.15);if(u<=0||u>=1)continue;c.save();c.globalAlpha=Math.min(1,u*6,(1-u)*3);c.translate(w*x+(this.calm?0:Math.sin(t*5+i)*5),h*y-u*14);c.rotate((i%2?.06:-.06)+(this.calm?0:Math.sin(t*4+i)*.03));const k=(.62+i*.13)*(1+.25*Math.max(0,1-u*7));c.scale(k,k);inked(c,text,0,0,s,'#fff7e8',s*.09);c.restore();}
  c.restore();
 }
 world(c,w,h){
  const {cam,town,ground,fx,t}=this,z=cam.zoom,a=this.area(30),s=this.shake,j=this.t*61,sx=(Math.sin(j*1.7)+Math.sin(j*2.9+1))*.5*s*.62,sy=(Math.cos(j*2.1)+Math.sin(j*3.3+2))*.5*s*.62+this.kick*.35;
  this.jolt={x:sx,y:sy};c.save();c.translate(w/2+sx,h/2+sy);c.scale(z*(1+this.kick*.0009),z*(1+this.kick*.0009));c.translate(-cam.x,-cam.y);
  ground.draw(c,a);if(this.span)this.drawSpan(c);if(this.phase==='dream'||this.phase==='farm')this.eclipse(c);
  fx.drawGround(c);
  // Where he is about to put his foot.
  for(const f of town.feet){if(f.z<=1)continue;const b=town.busy;let q=f,a0=f.a;if(b?.kind==='step'&&b.foot===f){q=b.to;a0=b.a;}else if(b?.kind==='leap')q=b.to[f.side<0?0:1];if(b?.kind==='leap')a0=b.a;
   if(this.phase==='farm'){const k=clamp(1-f.z/2600);drawPrint(c,f.x+f.z*.1,f.y+f.z*.05,f.a,f.side,.16+.42*k,1.9-.9*k);continue;}
   const k=b?clamp(b.t/(b.kind==='leap'?LEAP.crouch+LEAP.air:b.T)):1,al=.2+.38*k*k;drawPrint(c,q.x+2,q.y+4,a0,f.side,al*.5,1.24-.2*k);drawPrint(c,q.x,q.y,a0,f.side,al,1.1-.1*k);if(b?.kind!=='step')drawPrint(c,f.x+f.z*.1,f.y+f.z*.06,f.a,f.side,.16,1+f.z/1400);}
  for(const f of town.feet)if(f.z<=1)drawPrint(c,f.x+9,f.y+9,f.a,f.side,.38,1.04);
  if(this.farmer.x>a.left-80)drawFarmer(c,this.farmer,this.t);
  const cars=[...town.cars,...town.police].filter(v=>v.x>a.left-90&&v.x<a.right+90&&v.y>a.top-90&&v.y<a.bottom+90),people=town.people.filter(p=>p.x>a.left&&p.x<a.right&&p.y>a.top&&p.y<a.bottom);
  for(const v of cars)if(v.z<4)this.car(c,v);for(const p of people)if(p.z<4)drawFolk(c,p,town.t);
  for(const k of this.wrecks)this.falling(c,k);for(const k of this.sinking)this.sink(c,k);
  this.woods(c,a);
  for(const f of [...town.feet].sort((p,q)=>p.y-q.y))drawFoot(c,f);
  fx.draw(c,true);for(const v of cars)if(v.z>=4)this.car(c,v);for(const p of people)if(p.z>=4)drawFolk(c,p,town.t);
  const b=town.body,ca=Math.cos(b.a),sa=Math.sin(b.a);if(town.feet.some(f=>f.z<1500))drawLegs(c,[...town.feet].sort((p,q)=>p.y-q.y),[...town.feet].sort((p,q)=>p.y-q.y).map(f=>({x:b.x-sa*f.side*68,y:b.y+ca*f.side*68,z:b.z})),{x:b.x,y:b.y-(b.z-HIP)*UP});
  if(town.heli)drawHeli(c,town.heli,town.t);fx.draw(c,false);c.restore();
  // The edges of a dream are never quite in focus.
  const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.42,w/2,h/2,Math.hypot(w,h)*.56);g.addColorStop(0,'#fff7e000');g.addColorStop(1,'#2a1f4a66');c.fillStyle=g;c.fillRect(0,0,w,h);
  this.talk(c,w,h);
 }
 car(c,v){
  if(v.law)v.flash=this.town.t;const s=this.ground.car(v),k=1+v.z/1100;if(v.z>=4){c.save();c.globalAlpha=.3;c.translate(v.x+v.z*.12,v.y+v.z*.1);c.rotate(v.a);c.fillStyle='#120d0a';c.fillRect(-40,-19,80,38);c.restore();}
  c.save();c.translate(v.x,v.y-v.z*UP);c.rotate(v.a);if(v.flying)c.scale(k,k*(.35+.65*Math.abs(Math.cos(v.roll))));else c.scale(k,k);c.drawImage(s.q,-s.w/2,-s.h/2,s.w,s.h);if(v.flying&&Math.cos(v.roll)<0){c.fillStyle='#23282cd0';c.fillRect(-39,-18,78,36);}c.restore();
 }
 woods(c,a){
  const town=this.town,C=512;for(let j=Math.floor((a.top-120)/C);j<=Math.floor((a.bottom+220)/C);j++)for(let i=Math.floor((a.left-120)/C);i<=Math.floor((a.right+120)/C);i++)for(const [n,o] of (town.cells.get(i+','+j)||[]).entries()){if(o.gone||this.behind(o)||o.x<a.left-90||o.x>a.right+90||o.y<a.top-90||o.y>a.bottom+200)continue;
   if(o.pole){const s=this.ground.pole();c.drawImage(s.q,o.x-s.w/2,o.y-20-s.h/2,s.w,s.h);continue;}o.n=n;const s=this.ground.tree(o.tree,n);c.drawImage(s.q,o.x-s.w/2,o.y-s.h/2,s.w,s.h);}
  for(const t of this.timbers){const {o,a:q}=t,u=clamp(t.t/.42)**2;c.save();c.translate(o.x,o.y);
   if(o.pole){const s=this.ground.pole();c.rotate((q+PI/2)*u);c.drawImage(s.q,-s.w/2,-20-s.h/2,s.w,s.h);}else{const s=this.ground.tree(o.tree,t.n);c.translate(Math.cos(q)*o.r*1.25*u,Math.sin(q)*o.r*1.25*u);c.rotate(q*u);c.scale(1+.1*u,1-.14*u);c.drawImage(s.q,-s.w/2,-s.h/2,s.w,s.h);}c.restore();}
 }
 // Bits of house, on their way to being bits of rubble.
 falling(c,k){
  const {b,img,nx,ny}=k,pw=b.w/nx,ph=b.h/ny,sw=img.width/nx,sh=img.height/ny;
  for(const p of k.parts){const v=k.t-p.at;if(v<0){const j=Math.min(1,k.t*6)*2.4;c.drawImage(img,p.i*sw,p.j*sh,sw,sh,p.x-pw/2+Math.sin(k.t*70+p.i)*j,p.y-ph/2+Math.cos(k.t*64+p.j)*j,pw+.8,ph+.8);continue;}
   const u=clamp(v/.62);if(u>=1)continue;const lift=Math.sin(u*PI)*p.up*(1-u*.4),s=1-.42*u*u;c.save();c.globalAlpha=u>.7?(1-u)/.3:1;c.translate(p.x+p.dx*u,p.y+p.dy*u-lift*UP);c.rotate(p.a*u);c.scale(s,s);c.drawImage(img,p.i*sw,p.j*sh,sw,sh,-pw/2,-ph/2,pw+.8,ph+.8);c.fillStyle='rgba(20,12,8,'+.55*u+')';c.fillRect(-pw/2,-ph/2,pw+.8,ph+.8);c.restore();}
 }
 // Tall things go straight down, or straight over.
 sink(c,k){
  const {b,img,t,life}=k,B=b.tall,u=clamp(t/life),foot=b.y+b.h/2;if(!k.next||t>k.next){k.next=t+.07;this.fx.column(b.x+b.w/2,foot,3,{size:60,rise:170,wide:b.w*.6,life:1.9});this.fx.rubble(b.x+b.w/2,foot,b.w,b.h,4,[b.colour,'#8b8078'],1);}
  c.save();if(k.tip){c.translate(b.x+b.w/2,foot);c.rotate(k.a*1.5*u*u*u);c.translate(-b.x-b.w/2,-foot);c.drawImage(img,B.x,B.y,B.w,B.h);if(u>.93&&!k.down){k.down=true;const d=b.id==='turbine'?370:400;this.fx.roll(b.x+b.w/2+k.a*d*.5,foot,60,22,{speed:260,size:46});this.fx.boom(b.x+b.w/2+k.a*d*.8,foot,1.2);this.play('giantBoom');this.rattle(28);for(let i=0;i<7;i++)this.ground.scorch(b.x+b.w/2+k.a*d*i/7,foot,60);}}
  else{const d=(foot-B.y)*u*u,j=Math.sin(t*66)*5*(1-u);c.beginPath();c.rect(B.x-60,B.y-60,B.w+120,foot+b.h*.4-B.y+60);c.clip();c.translate(B.x+B.w/2+j,foot);c.rotate(k.a*.1*u);c.drawImage(img,-B.w/2,B.y-foot+d,B.w,B.h);}
  c.restore();
 }
 drawSpan(c){
  const {A,img,parts,t}=this.span,pw=A.w/9,sw=img.width/9;for(const p of parts){const v=t-.5-p.at,u=clamp(v/.85),j=v<0?Math.sin(t*80+p.i*2)*3:0;if(u>=1)continue;c.save();c.globalAlpha=u>.8?(1-u)/.2:1;c.translate(p.x+j,p.y+u*u*120);c.rotate(p.a*u);c.scale(1-.3*u,1-.36*u);c.drawImage(img,p.i*sw,0,sw,img.height,-pw/2,-A.h/2,pw+1,A.h);c.fillStyle='rgba(16,34,46,'+.6*u+')';c.fillRect(-pw/2,-A.h/2,pw+1,A.h);c.restore();}
 }
 // Something very large, standing between one farmer and the sun.
 eclipse(c){
  const [s,e]=TIMES.shadow,t=this.phase==='farm'?this.t:0,u=clamp((t-s)/(e-s));if(u<=0)return;const gone=clamp((t-TIMES.first)/1.4),x=mix(FARMER.x-2500,FARMER.x-560,1-(1-u)**1.7),q=shadowOf();c.save();c.globalAlpha=.66*(1-gone);c.drawImage(q,x,FARMER.y-1060,2300,2120);c.restore();
 }
 talk(c,w,h){
  const {cam}=this,all=this.town.voices.filter(v=>!(v.wait>0)).map(v=>({v,x:v.actor.x,y:v.actor.y-(v.actor.z||0)*UP,text:v.text}));if(this.farmer.line)all.push({v:this.farmer,x:this.farmer.x,y:this.farmer.y-this.farmer.z*UP-8*cam.zoom,text:this.farmer.line.text});if(!all.length)return;
  c.save();c.font='700 14px "Courier New",monospace';c.textAlign='center';c.textBaseline='top';
  const had=[];for(const o of all){const b=speechBubble(c,o,o.text,cam,w,h,{shakeX:this.jolt.x,shakeY:this.jolt.y});if(b.top<(this.phase==='farm'?4:62)||b.left<4||b.left+b.width>w-4||had.some(q=>b.left<q.left+q.width+3&&b.left+b.width+3>q.left&&b.top<q.top+q.height+9&&b.top+b.height+9>q.top)||b.y>h-8||this.phase==='play'&&b.top+b.height>h-132&&(b.left+b.width>w-140||b.left<150))continue;had.push(b);c.fillStyle='#2c2944ed';c.beginPath();c.roundRect(b.left,b.top,b.width,b.height,6);c.fill();c.beginPath();c.moveTo(b.x-5,b.y-1);c.lineTo(b.x,b.y+7);c.lineTo(b.x+5,b.y-1);c.fill();c.fillStyle='#fbd3df';for(const [i,l] of b.lines.entries())c.fillText(l,b.x,b.top+10+i*18);}
  c.restore();
 }
 // ---- The score, the clock and the button ---------------------------------------------------
 hud(c,w,h){
  const {town,cam}=this,tall=h>w,inset=this.inset??=safe(this.l.root),top=Math.max(tall?14:10,inset.top+6),on=this.phase==='play'?ease(this.t/.4):this.phase==='wake'?1-ease((this.t-1.4)/.8):0;
  c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  if(on>0){
   const slide=(1-on)*-110,cx=w/2,pw=tall?178:208,ph=54,y=top+slide,bump=1+this.bump*.11;
   c.fillStyle='#1b1430d9';c.strokeStyle='#ffb6c6';c.lineWidth=2.5;c.beginPath();c.roundRect(cx-pw/2,y,pw,ph,14);c.fill();c.stroke();
   c.save();c.translate(cx,y+ph/2+1);c.scale(bump,bump);inked(c,comma(this.shown),0,0,comma(this.shown).length>7?31:36,this.bump>.4?'#fff36b':'#ffffff',5);c.restore();
   if(this.best&&on>=1){const beat=this.shown>this.best.s;c.font=face(13,'Arial,sans-serif');c.lineWidth=4;c.strokeStyle='#1b1430';const s=beat?'NEW BEST!':'TO BEAT: '+comma(this.best.s);c.strokeText(s,cx,y+ph+12);c.fillStyle=beat?'#7cf0d0':'#ffe0e4';c.fillText(s,cx,y+ph+12);}
   // How many he is worth just now, and how long he has to keep it up.
   if(town.mult>1){const k=clamp(1-town.fresh/CHAIN.hold),r=25,x=cx+pw/2+33,pop=1+.5*Math.max(0,1-this.multAge/.25),col=['','','#ffd23f','#ff9f43','#ff5d73'][town.mult];c.save();c.translate(x,y+ph/2);c.scale(pop,pop);c.fillStyle='#1b1430e6';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.lineWidth=5;c.strokeStyle='#ffffff2e';c.beginPath();c.arc(0,0,r-2,0,TAU);c.stroke();c.strokeStyle=col;c.lineCap='round';c.beginPath();c.arc(0,0,r-2,-PI/2,-PI/2+TAU*k);c.stroke();inked(c,'x'+town.mult,0,1,25,col,4);c.restore();}
   // The clock.
   {const left=town.left,s=Math.ceil(left-.0002),r=25,x=cx-pw/2-33,hot=left<10,pulse=hot&&left>0?1+.16*Math.max(0,1-(1-(left%1))*4):1;c.save();c.translate(x,y+ph/2);c.scale(pulse,pulse);c.fillStyle=hot?'#7a1326e6':'#1b1430e6';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.lineWidth=5;c.strokeStyle='#ffffff2e';c.beginPath();c.arc(0,0,r-2,0,TAU);c.stroke();c.strokeStyle=hot?'#ff5d73':'#8cebe0';c.lineCap='round';c.beginPath();c.arc(0,0,r-2,-PI/2,-PI/2+TAU*left/MINUTE);c.stroke();inked(c,String(Math.max(0,s)),0,1,24,'#fff',4);c.restore();}
   this.target={x:cx,y:y+ph/2};
  }
  if(this.phase==='play'){this.jumpButton(c,w,h,inset,on);this.stickRing(c,w,h,inset,on);}
  this.drawPops(c,w,h,top);if(this.splash)this.title(c,w,h);c.restore();
 }
 jumpButton(c,w,h,inset,on){
  const r=47,x=w-Math.max(28,inset.right+16)-r,y=h-Math.max(26,inset.bottom+16)-r+(1-on)*150,cool=this.town.cool,ready=cool<=0;this.button={x,y,r};if(ready&&!this.wasReady&&this.wasReady!==undefined){this.readyAt=this.t;this.play('giantReady');}this.wasReady=ready;
  const pop=1+.18*Math.max(0,1-(this.t-(this.readyAt??-9))/.35)-(this.pressed?.08:0);c.save();c.translate(x,y);c.scale(pop,pop);
  if(ready){const k=.5+.5*Math.sin(this.t*5);c.globalAlpha=.24+.2*k;c.fillStyle='#ffd23f';c.beginPath();c.arc(0,0,r+7+5*k,0,TAU);c.fill();c.globalAlpha=1;}
  c.fillStyle=ready?'#ff8fab':'#3a2c50e0';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
  if(!ready){c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();const u=1-cool/JUMP_COOL,v=r-2*r*u;c.fillStyle='#ff8fab9e';c.beginPath();c.moveTo(-r,r);c.lineTo(-r,v);for(let i=0;i<=8;i++)c.lineTo(-r+i*r/4,v+Math.sin(this.t*5+i*1.1)*2.6);c.lineTo(r,r);c.fill();c.restore();}
  c.lineWidth=3;c.strokeStyle=ready?'#fff0e2':'#ffc19566';c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
  if(ready){c.fillStyle='#2b1b30';c.font=face(22);c.fillText('JUMP',0,10);// Two feet, off the ground.
   for(const s of [-1,1]){c.beginPath();c.ellipse(s*9,-15,6,11,0,0,TAU);c.fill();}}
  else inked(c,String(Math.ceil(cool)),0,1,32,'#fff',5);c.restore();
 }
 stickRing(c,w,h,inset,on){
  const s=this.stick,touch=this.l.touch();if(!s&&!touch)return;const x=s?s.x:Math.max(30,inset.left+18)+56,y=s?s.y:h-Math.max(30,inset.bottom+18)-56;c.save();c.globalAlpha=on*(s?1:.6);
  c.fillStyle='#33264166';c.strokeStyle='#ffe0e4aa';c.lineWidth=1.5;c.beginPath();c.arc(x,y,58,0,TAU);c.fill();c.stroke();let dx=0,dy=0;if(s){const m=Math.hypot(s.dx,s.dy),k=m>1?1/m:1;dx=s.dx*k*40;dy=s.dy*k*40;}
  c.fillStyle='#ffb6c6d0';c.strokeStyle='#ffe8ec';c.beginPath();c.arc(x+dx,y+dy,22,0,TAU);c.fill();c.stroke();if(!s){c.font=face(12,'Arial,sans-serif');c.fillStyle='#2b1b30';c.fillText('STOMP',x,y+.5,40);}c.restore();
 }
 drawPops(c,w,h,top){
  const {cam}=this,to=this.target||{x:w/2,y:top+27};
  for(const p of this.pops){if(p.t<0)continue;const hold=this.stay(p),x0=clamp((p.x-cam.x)*cam.zoom+w/2+p.dx*cam.zoom,60,w-60),y0=clamp((p.y-cam.y)*cam.zoom+h/2-26-34*out(p.t/hold),84,h-40);let x=x0,y=y0,s=1,a=1;
   if(p.t<.16){const u=p.t/.16;s=.3+1.05*u;}else if(p.t<.26)s=1.35-.35*(p.t-.16)/.1;
   if(p.t>hold){const u=clamp((p.t-hold)/.42),e=u*u;p.sx??=x0;p.sy??=y0;x=mix(p.sx,to.x,e)+Math.sin(u*PI)*(p.sx<to.x?-46:46);y=mix(p.sy,to.y,e);s=1-.62*e;a=1-.25*e;}
   c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(p.lean*(p.t>hold?0:1));c.scale(s,s);const size=p.size*(w<500?.86:1);if(p.word&&p.t<hold)inked(c,p.word,0,-size*.86,size*.62,'#ffffff',5);inked(c,'+'+comma(p.n),0,0,size,p.kind==='bridge'?gold(c,size):p.colour,Math.max(4,size*.16));c.restore();}
 }
 title(c,w,h){
  const {t,text,small}=this.splash,u=clamp(t/.16),s=2.6-1.6*u*u,fade=1-clamp((t-(small?.7:.85))/.25);if(fade<=0)return;if(u>=1&&!this.splash.hit){this.splash.hit=true;this.rattle(small?14:30);this.play(small?'giantCrack':'giantLand',{level:.8});}
  c.save();c.globalAlpha=fade*Math.min(1,u*2);c.translate(w/2,h*(h>w?.36:.46));c.rotate(-.045);c.scale(s,s);let px=Math.min(small?88:104,w/(text.length*.56));inked(c,text,0,0,px,gold(c,px),px*.16);c.restore();
 }
}
const RUN={dream:'dream',farm:'farm',play:'minute',wake:'wakeUp'};
function gold(c,s){const g=c.createLinearGradient(0,-s*.5,0,s*.5);g.addColorStop(0,'#fff7b8');g.addColorStop(.45,'#ffd23f');g.addColorStop(.55,'#ff8a2e');g.addColorStop(1,'#ff3b5c');return g;}
export function inked(c,text,x,y,size,fill,edge=5){c.font=face(size);c.lineWidth=edge*2;c.strokeStyle='#1b1024';c.strokeText(text,x,y);c.fillStyle=fill;c.fillText(text,x,y);}
export function haze(c,w,h,k){if(k<=0)return;const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.16,w/2,h/2,Math.hypot(w,h)*.55);g.addColorStop(0,'rgba(255,240,252,'+Math.min(1,k*.75)+')');g.addColorStop(1,'rgba(214,190,255,'+Math.min(1,k*1.3)+')');c.fillStyle=g;c.fillRect(0,0,w,h);}
export function safe(root){const p=document.createElement('i');p.style.cssText='position:absolute;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';root.append(p);const s=getComputedStyle(p),f=v=>parseFloat(v)||0,o={top:f(s.paddingTop),right:f(s.paddingRight),bottom:f(s.paddingBottom),left:f(s.paddingLeft)};p.remove();return o;}
// A boy, from underneath, with his arms out. Painted small so that it comes up soft.
let shape=null;
function shadowOf(){
 if(shape)return shape;const W=230,H=212,mk=()=>{const q=document.createElement('canvas');q.width=W;q.height=H;return q;},hard=mk(),q=mk(),c=hard.getContext('2d'),d=q.getContext('2d');c.fillStyle=c.strokeStyle='#0d1230';c.lineCap='round';
 // Head to the east, and he has not brushed his hair.
 c.beginPath();c.arc(182,106,25,0,TAU);c.fill();c.beginPath();for(const [a,l] of [[-1.1,36],[-.7,40],[-.25,37],[.2,41],[.6,36],[1,38]]){c.moveTo(182+Math.cos(a-.2)*22,106+Math.sin(a-.2)*22);c.lineTo(182+Math.cos(a)*l,106+Math.sin(a)*l);c.lineTo(182+Math.cos(a+.2)*22,106+Math.sin(a+.2)*22);}c.fill();
 c.beginPath();c.roundRect(56,68,96,76,24);c.fill();for(const s of [-1,1]){c.lineWidth=25;c.beginPath();c.moveTo(136,106+s*32);c.quadraticCurveTo(128,106+s*76,170,106+s*82);c.stroke();c.lineWidth=30;c.beginPath();c.moveTo(64,106+s*21);c.lineTo(22,106+s*24);c.stroke();}
 // A long way up, so the edges are soft.
 d.globalAlpha=.055;for(let i=0;i<48;i++){const r=8.5*Math.sqrt((i+.5)/48),a=i*2.4;d.drawImage(hard,Math.cos(a)*r,Math.sin(a)*r);}
 return shape=q;
}
