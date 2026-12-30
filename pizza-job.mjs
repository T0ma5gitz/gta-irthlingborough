// The worst pizza in Northamptonshire, from order to escape. A true story, more
// or less: the cheese, the wasp, and leaving the wasp to it.
import {Errand} from './errand.mjs?v=134';
import {SHOW} from './pod-plan.mjs?v=148';
import {TABLE,PIZZA_TABLE,COUNTER,HATCH,SEAT,ROUND,HOP_TO} from './pizza-plan.mjs?v=148';
import {setBroken} from './east-props.mjs?v=148';
const PI=Math.PI,TAU=PI*2,UP=-PI/2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=u=>{u=clamp(u);return u*u*(3-2*u);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),rand=(a,b)=>a+Math.random()*(b-a);
export const ORDER='ORDER';
export const ORDER_SAYS=[['Chef','Hey kid, can I interest you in a pizza?'],['me','Yes please, but go easy on the cheese.'],['Chef','Coming right up.']];
const BRO='bro...',BITES=[2.5,3.7,4.9,6.2,7.6,9],SWARM=3.3,SHOO=9.7,DIVE=12.2,LEAVE=12.75;
export class Pizzeria{
 constructor(two){this.two=two;this.t=0;}
 get chef(){const q=this.two.quest;return q?.pizza&&q.chef?q.chef:{x:COUNTER.x+Math.sin(this.t*.43)*16+Math.sin(this.t*.17)*14,y:HATCH.y+7,a:PI/2+Math.sin(this.t*.43+1)*.35,box:0,show:1};}
 near(g){const two=this.two;return !two.state.said.pizza&&!g.interior&&!g.riding&&!two.duty&&two.phase==='free'&&!g.family.arriving&&!g.wanted&&!g.pursuitActive&&!g.access.sequence&&!two.finale&&dist(g.player,COUNTER)<54;}
 order(g){if(this.two.quest)this.two.dropQuest(g);this.two.quest=new PizzaTrip();this.two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return true;}
 step(dt){this.t+=dt;}
}
export class PizzaTrip extends Errand{
 id='pizza';pizza=true;oddJob=true;unsaved=true;who=null;
 constructor(){super();Object.assign(this,{chat:[],line:null,marks:{},clock:0,queued:false,puffs:[],flame:0,rock:0,slice:1,bite:0,wave:0,wasp:null,hold:null,lid:0,down:false,looked:false});this.state={phase:'order',elapsed:0,said:{}};this.chef={x:COUNTER.x,y:HATCH.y+7,a:PI/2,box:0,show:1};}
 get mission(){return 0;}
 get identity(){return this.phase;}
 get locked(){return true;}
 get cinematic(){return true;}
 get scene(){return this.phase==='closeup'?'pizza':null;}
 get solo(){return true;}
 get fade(){return 0;}
 snapshot(){return {id:this.id};}
 retry(){return false;}
 blocked(){return false;}
 drive(){return false;}
 roomView(){return null;}
 onEnterInterior(){}
 onLeaveInterior(){}
 doorShut(){return true;}
 objective(){return null;}
 actionLabel(){return '';}
 act(){return true;}
 begin(g){SHOW.pizza=true;setBroken(TABLE,false);g.family?.heelys?.stop();g.playerMoving=false;}
 end(g){SHOW.pizza=true;g.player.lift=0;this.hum=null;}
 next(phase){this.state.phase=phase;this.state.elapsed=0;this.marks={};this.queued=false;}
 sceneDone(kind,g){if(kind!=='pizza')return;this.slice=1;this.next('eat');this.took=true;this.puffs=[];}
 dialogueDone(key,g){if(key!=='pizza-order')return false;this.next('cook');g.emit('lockInput');return true;}
 cameraTarget(g,w,h){
  const p=this.phase,e=this.state.elapsed,tall=w<h,at=(x,y,z)=>({x,y,zoom:z,lead:0}),shop=clamp(Math.min(w/360,h/(tall?430:300)),.95,1.7),table=clamp(Math.min(w/245,h/(tall?330:235)),1.05,2.4);
  const A=at(COUNTER.x+18,COUNTER.y-50+h*(tall?.14:.17)/shop,shop),B=at(COUNTER.x+18,COUNTER.y-42,shop),C=at(PIZZA_TABLE.x,PIZZA_TABLE.y+4,table),mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,zoom:a.zoom+(b.zoom-a.zoom)*u,lead:0});
  if(p==='order')return A;if(p==='cook')return mix(A,B,ease(e/.8));if(p==='carry')return mix(B,C,ease(e/2));return C;
 }
 puff(x,y,o={}){this.puffs.push({x,y,vx:rand(-7,7),vy:-rand(12,26),r:rand(3,6),grow:rand(5,10),life:rand(.9,1.6),age:0,k:'#e9eef0',op:.5,...o});if(this.puffs.length>90)this.puffs.shift();}
 step(dt,g){
  const e=this.state.elapsed+=dt,q=g.player,sound=(kind,o={})=>g.emit('a2Sound',{kind,...o}),face=(to,k=9)=>{q.a+=turn(to-q.a)*Math.min(1,dt*k);};this.clock+=dt;g.time+=dt;this.speak(dt);
  g.east?.step(g,dt);for(const p of this.puffs){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*.6);p.r+=p.grow*dt;}this.puffs=this.puffs.filter(p=>p.age<p.life);
  if(this.phase==='order')this.ordering(dt,g,e,face);
  else if(this.phase==='cook')this.cook(dt,g,e,sound,face);
  else if(this.phase==='carry')this.carry(dt,g,e,sound);
  else if(this.phase==='open'){
   face(UP);Object.assign(q,SEAT,{walk:0});const was=this.lid;this.lid=ease((e-.7)/.55);if(was<=0&&this.lid>0)sound('boxLid');this.steam(dt,this.lid);if(e>2.5){this.next('closeup');g.emit('scene');}
  }else if(this.phase==='eat')this.eat(dt,g,e,sound,face);
  else if(this.phase==='hop')this.hop(dt,g,e,sound);
 }
 ordering(dt,g,e,face){
  const q=g.player;if(dist(q,COUNTER)>2)this.walk(q,COUNTER,80,dt);else{q.walk=0;face(UP);}this.chef.x+=(COUNTER.x-this.chef.x)*Math.min(1,dt*5);
  if(e>.8&&!this.queued){this.queued=true;const me=g.family.name,lines=ORDER_SAYS.map(([who,text])=>[who==='me'?me:who,'',text,{exact:true}]);lines.at(-1)[3].after='story:a2-pizza-order';g.emit('extraDialog',{lines});}
 }
 // In the back, out of sight, something happens to a pizza.
 cook(dt,g,e,sound,face){
  const c=this.chef,q=g.player;face(UP);q.walk=0;Object.assign(q,{x:q.x+(COUNTER.x-q.x)*Math.min(1,dt*6),y:q.y+(COUNTER.y-q.y)*Math.min(1,dt*6)});SHOW.pizza=e>5;
  const away=ease((e-.15)/.7)*(1-ease((e-4.2)/.6));c.y=HATCH.y+7-away*22;c.show=1-away;c.a=e<1?PI/2+PI*ease(e/.3):PI/2;
  this.rock=Math.sin(ease((e-1)/.4)*PI/2)*(1-ease((e-3.5)/.45));this.flame=ease((e-1.9)/.25)*(1-ease((e-3.15)/.35))*(.75+.25*Math.sin(e*31));
  this.at('rattle',1,()=>sound('kitchenRow'));this.at('whoomph',1.9,()=>sound('flameUp'));this.at('bang',3.25,()=>{sound('kitchenPop');for(let i=0;i<22;i++)this.puff(HATCH.x+128+rand(-10,10),HATCH.y-78+rand(-5,5),{vy:-rand(14,52),vx:rand(-26,26),r:rand(5,11),grow:rand(10,19),life:rand(1.1,2.2),k:i%3?'#8f969a':'#5d6468',op:.62});});
  if(this.flame>.3&&Math.random()<dt*14)this.puff(HATCH.x+rand(10,90),HATCH.y+4,{k:'#767d82',op:.4});
  if(e>4.2)c.box=1;this.at('ding',4.85,()=>sound('orderBell'));
  if(e>5.35){c.box=0;this.next('carry');this.down=false;this.leg=0;this.hold={box:true};sound('boxLid',{level:.5,rate:1.2});}
 }
 carry(dt,g,e,sound){
  const q=g.player,way=[...ROUND,SEAT];if(e<.35)return;const to=way[this.leg];
  if(to){if(this.walk(q,to,this.leg===3?52:92,dt))this.leg++;this.paces=(this.paces||0)+92*dt;if(this.paces>46){this.paces=0;this.foot=1-(this.foot||0);g.emit('footstep',{surface:'road',side:this.foot});}return;}
  q.walk=0;this.hold=null;this.down=true;sound('boxDown');this.next('open');
 }
 steam(dt,k){if(k>.3&&Math.random()<dt*9*k)this.puff(PIZZA_TABLE.x+rand(-8,8),PIZZA_TABLE.y+rand(-8,2),{vx:rand(-3,3),vy:-rand(9,17),r:rand(1.5,3),grow:rand(3,6),life:rand(1,1.9),op:.36,k:'#fff'});}
 // Six bites, and then company.
 eat(dt,g,e,sound,face){
  const q=g.player,W=this.wasp;Object.assign(q,{x:SEAT.x,y:SEAT.y,walk:0});this.steam(dt,1-ease(e/9));this.at('bro',.7,()=>this.me(BRO,2,0));
  const n=BITES.filter(t=>e>=t).length;if(n!==this.bites){this.bites=n;if(n){sound('munch',{rate:.94+Math.random()*.14});this.bite=1;this.slice=1-n/6*.66;}}this.bite=Math.max(0,this.bite-dt*2.4);
  if(e>SWARM){
   const t=e-SWARM,u=clamp(t/(DIVE-SWARM)),dive=ease((e-DIVE)/.45),r=(430*Math.exp(-t*1.25)+132-104*ease(u))*(1-dive*.75);this.spin=(this.spin??-.6)+dt*(1.35+1.5*u+Math.sin(t*2.1)*.5);
   const cx=SEAT.x+(dive?0:Math.sin(t*.8)*8),cy=SEAT.y-12+dive*4,dodge=this.wave*Math.max(0,Math.sin(t*6.5))*16,x=cx+Math.cos(this.spin)*(r+dodge)*1.05,y=cy+Math.sin(this.spin)*(r+dodge)*.82,o=W||{x,y};
   this.wasp={x,y,z:17+Math.sin(t*4.1)*6,a:Math.atan2(y-o.y,x-o.x),t};
   if(t>.9)face(Math.atan2(y-q.y,x-q.x),3.2+u*4);else face(UP,5);this.hum={level:clamp(1.15-r/260,.05,1),rate:.92+u*.16+Math.sin(this.spin)*.05};
  }else face(UP);
  this.wave=ease((e-SHOO)/.3)*(1-ease((e-LEAVE+.1)/.2));this.at('shoo',SHOO,()=>sound('whoosh',{level:.5}));this.at('shoo2',SHOO+1,()=>sound('whoosh',{level:.5,rate:1.1}));this.at('shoo3',SHOO+1.9,()=>sound('whoosh',{level:.6,rate:1.2}));
  if(e>LEAVE){this.next('hop');this.from={x:q.x,y:q.y};this.took=false;this.fall={x:q.x+10,y:q.y-12,t:0};sound('boing',{level:.35,rate:1.5});}
 }
 // Up, back, and well away from it.
 hop(dt,g,e,sound){
  const q=g.player,u=clamp(e/.62),k=ease(u);Object.assign(q,{x:this.from.x+(HOP_TO.x-this.from.x)*k,y:this.from.y+(HOP_TO.y-this.from.y)*k,lift:Math.sin(u*PI)*34});
  const W=this.wasp;W.t+=dt;const r=30*(1-ease(e/1.2))+15,s=this.spin+=dt*3,x=PIZZA_TABLE.x+Math.cos(s)*r,y=PIZZA_TABLE.y+Math.sin(s)*r*.7;W.a=Math.atan2(y-W.y,x-W.x);W.x+=(x-W.x)*Math.min(1,dt*6);W.y+=(y-W.y)*Math.min(1,dt*6);W.z=16+Math.sin(W.t*4)*5;this.hum={level:.7*(1-ease(e/2)*.6)};
  q.a+=turn(Math.atan2(PIZZA_TABLE.y-q.y,PIZZA_TABLE.x-q.x)-q.a)*Math.min(1,dt*10);if(u>=1)this.at('land',.62,()=>{q.lift=0;for(const side of [0,1])g.emit('footstep',{surface:'road',side});});
  if(e>1.75){const w=g.wildlife.east?.wasp;if(w)Object.assign(w,{x:W.x,y:W.y,z:W.z,a:W.a});const two=g.story.two;two.state.said.pizza=true;this.end(g);two.quest=null;g.resetDrivingInputs?.(true);g.emit('save');}
 }
}
