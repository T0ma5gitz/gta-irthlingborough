// The animals of Act 2: two geese by the river, a ginger stray among the
// Christmas trees, a red kite over everything, and one wasp. None of them is a
// character. They say what animals say.
import {FARM_SHOP} from './farm-shop-room.mjs?v=145';
import {PIZZA_TABLE,LEFTOVERS} from './pizza-plan.mjs?v=148';
import {ROUTE,PERCHES} from './kite-route.mjs?v=148';
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),rand=(a,b)=>a+Math.random()*(b-a),any=l=>l[Math.floor(Math.random()*l.length)];
const swing=(p,to,rate)=>{p.a=turn(p.a+clamp(turn(to-p.a),-rate,rate));};
// Not on the doorstep, where the shop would answer first.
const SHOP_DOOR=FARM_SHOP.door;
export const GRAZING={x:8535,y:3762,r:86},TREES={x:10880,y:5900,w:760,h:330};
export const KITE={speed:172,high:118,stay:17};
const SAYS={goose:['Goose','Honk!','gooseHonk'],cat:['Cat','Meow.','catMeow'],kite:['Red kite','Wheee-oo-oo-oo!','kiteCall'],wasp:['Wasp','Bzzzzzzz.','waspZip']};
export class EastWildlife{
 constructor(){
  this.t=0;this.geese=[[0,0],[-34,22]].map(([x,y],i)=>({id:'goose'+i,kind:'goose',x:GRAZING.x+x,y:GRAZING.y+y,a:.6+i,walk:0,wait:1+i*2,peck:0,flap:0,lead:!i}));
  this.cat={id:'cat',kind:'cat',x:11235,y:5945,a:.4,walk:0,wait:2.5,sit:1,goal:null,run:0};
  const i=Math.floor(Math.random()*ROUTE.length),p=ROUTE[i];
  this.kite={id:'kite',kind:'kite',x:p.x,y:p.y,z:KITE.high,a:0,bank:0,flap:0,i,state:'fly',stops:[],last:[],left:0,call:6,beat:0};this.plan();
  this.wasp={id:'wasp',kind:'wasp',x:PIZZA_TABLE.x,y:PIZZA_TABLE.y-20,z:16,a:0,t:Math.random()*9};
 }
 // Two of the nine, and never the same two as last time round.
 plan(){const k=this.kite,free=PERCHES.filter(p=>!k.last.includes(p.id)),one=any(free),two=any(free.filter(p=>p!==one&&Math.abs(p.i-one.i)>60));k.last=[one.id,two.id];k.stops=[one,two].sort((a,b)=>a.i-b.i);k.i0=null;}
 wasped(g){return !!g.story.two?.state.said.pizza;}
 list(g){const k=this.kite;return [...this.geese,this.cat,...(k.state==='perch'&&k.left>.4?[k]:[]),...(this.wasped(g)&&!g.story.two.quest?[this.wasp]:[])];}
 nearest(p,g){const reach=a=>a.kind==='wasp'?dist(LEFTOVERS,p)-6:dist(a,p)-(a.kind==='kite'?14:0);return this.list(g).filter(a=>reach(a)<72).sort((a,b)=>reach(a)-reach(b))[0]||null;}
 // On top of somebody's car, it is the bird you came for.
 landed(g){const k=this.kite;return k.state==='perch'&&k.left>.4&&!g.riding&&!g.interior&&!g.circuit.active&&dist(g.player,k)<72?k:null;}
 act(g,a){
  const p=g.player,[name,text,kind]=SAYS[a.kind],where={goose:'THE RIVERBANK',cat:'THE CHRISTMAS TREES',kite:a.at?.name,wasp:'SANTA POD'}[a.kind];
  p.a=Math.atan2(a.y-p.y,a.x-p.x);if(a.kind==='cat'||a.kind==='goose'){a.a=turn(p.a+PI);a.goal=null;a.wait=3.5;a.sit=1;a.peck=0;}
  if(a.kind==='kite'){a.a=turn(p.a+PI);a.left=Math.max(3.4,Math.min(a.left,6));a.call=20;}
  g.emit('a2Sound',{kind,level:.9});g.compendium.discover(a.kind,g);g.emit('extraDialog',{lines:[[name,where,text,{species:a.kind}]]});return true;
 }
 // ---- Every frame -------------------------------------------------------------
 update(dt,g,input){
  // Out of earshot until buzz() says otherwise: he does not follow anybody across the map.
  if(!(dt>0))return;this.wasp.level=0;if(g.circuit.active)return;this.t+=dt;this.fly(dt,g);if(g.interior)return;const at=g.actor;
  if(dist(at,GRAZING)<1500)this.graze(dt,g,input);if(dist(at,this.cat)<1500)this.prowl(dt,g);if(this.wasped(g)&&dist(at,LEFTOVERS)<1400)this.buzz(dt,g);
 }
 // Something with wheels, or somebody in a hurry.
 fright(a,g,shy){const m=g.actor,v=g.riding?Math.abs(m.speed||0):0;let from=g.riding?dist(m,a)<60+v*.42&&v>40?m:null:dist(m,a)<shy?m:null;if(!from)for(const c of g.traffic)if(Math.abs(c.speed||0)>40&&dist(c,a)<95){from=c;break;}return from;}
 go(a,to,speed,dt,g,r=9){
  const d=dist(a,to);if(d<4)return true;swing(a,Math.atan2(to.y-a.y,to.x-a.x),dt*(speed>90?9:3.6));const n=Math.min(d,speed*dt),x=a.x+Math.cos(a.a)*n,y=a.y+Math.sin(a.a)*n;
  if(g.worldBlocked(x,y,r)){a.goal=null;return true;}a.x=x;a.y=y;a.walk+=n;return false;
 }
 clear(a,to,g,r){const d=dist(a,to),n=Math.ceil(d/14);for(let i=1;i<=n;i++)if(g.worldBlocked(a.x+(to.x-a.x)*i/n,a.y+(to.y-a.y)*i/n,r))return false;return true;}
 graze(dt,g,input){
  for(const a of this.geese){
   a.flap=Math.max(0,a.flap-dt*.8);const scare=this.fright(a,g,input?.sprint?62:0);
   if(scare&&!(a.flee>0)){a.flee=.9;const away=Math.atan2(a.y-scare.y,a.x-scare.x);a.goal=null;for(const k of [0,.6,-.6,1.2,-1.2,2,-2]){const q={x:a.x+Math.cos(away+k)*110,y:a.y+Math.sin(away+k)*110};if(this.clear(a,q,g,12)){a.goal=q;break;}}a.flap=1;a.peck=0;if(g.riding||Math.random()<.5)g.emit('a2Sound',{kind:'gooseHonk',level:.55,rate:.92+Math.random()*.16});}
   if(a.flee>0){a.flee-=dt;if(a.goal&&this.go(a,a.goal,150,dt,g,11))a.goal=null;continue;}
   if(a.wait>0){a.wait-=dt;a.peck=a.nibble?clamp(Math.sin(this.t*2.1+(a.lead?0:2))*2.4):Math.max(0,a.peck-dt*3);continue;}
   if(!a.goal){const o=this.geese[0],c=a.lead?GRAZING:{x:o.x-Math.cos(o.a)*34,y:o.y-Math.sin(o.a)*34};for(let k=0;k<10&&!a.goal;k++){const q={x:c.x+rand(-1,1)*(a.lead?GRAZING.r:26),y:c.y+rand(-1,1)*(a.lead?GRAZING.r*.62:22)};if(dist(q,this.geese[a.lead?1:0])>26&&this.clear(a,q,g,12))a.goal=q;}if(!a.goal){a.wait=1;continue;}}
   a.peck=Math.max(0,a.peck-dt*3);if(this.go(a,a.goal,27,dt,g,11)){a.goal=null;a.nibble=Math.random()<.62;a.wait=rand(1.6,5.5);}
  }
 }
 prowl(dt,g){
  const a=this.cat,near=dist(g.actor,a),scare=this.fright(a,g,0);
  if(scare&&!(a.run>0)){a.run=1.3;a.sit=0;a.wait=0;const away=Math.atan2(a.y-scare.y,a.x-scare.x);a.goal=null;for(const k of [0,.6,-.6,1.2,-1.2,2,-2,PI]){const q={x:a.x+Math.cos(away+k)*170,y:a.y+Math.sin(away+k)*170};if(this.clear(a,q,g,8)){a.goal=q;break;}}}
  a.run=Math.max(0,a.run-dt);
  // Cats like to see who it is.
  if(!a.run&&!g.riding&&near<105&&!a.goal?.dash){a.goal=null;a.sit=Math.min(1,a.sit+dt*2.4);a.wait=Math.max(a.wait,1.2);swing(a,Math.atan2(g.actor.y-a.y,g.actor.x-a.x),dt*2.2);return;}
  if(a.wait>0){a.wait-=dt;a.sit=Math.min(1,a.sit+dt*2.4);return;}a.sit=Math.max(0,a.sit-dt*3);
  if(!a.goal){for(let k=0;k<14&&!a.goal;k++){const q={x:rand(TREES.x,TREES.x+TREES.w),y:rand(TREES.y,TREES.y+TREES.h)};if(dist(q,a)>70&&dist(q,a)<320&&dist(q,SHOP_DOOR)>150&&this.clear(a,q,g,9))a.goal=q;}if(!a.goal){a.wait=1.4;return;}}
  if(this.go(a,a.goal,a.run?210:44,dt,g,8)){a.goal=null;a.wait=a.run?0:rand(2.5,7.5);}
 }
 // Round what is left of the pizza, and round whoever comes to look at it.
 buzz(dt,g){const a=this.wasp,t=a.t+=dt,near=dist(g.actor,LEFTOVERS),r=15+Math.sin(t*.73)*7,x=LEFTOVERS.x+Math.cos(t*2.3)*r+Math.sin(t*5.1)*5,y=LEFTOVERS.y+Math.sin(t*2.9)*r*.7+Math.cos(t*4.3)*4;if(near>1e-3){a.a=Math.atan2(y-a.y,x-a.x);}a.x=x;a.y=y;a.z=15+Math.sin(t*3.7)*5;a.level=g.interior||g.story.two?.quest?0:clamp(1-near/210)*.5;}
 // ---- High above all that -------------------------------------------------------
 fly(dt,g){
  const k=this.kite,ahead=n=>ROUTE[(k.i+n)%ROUTE.length];k.beat+=dt;
  if(k.state==='perch'){
   k.left-=dt;const m=g.actor,close=dist(m,k.at),off=k.car&&(dist(k.car,k.at)>14||Math.abs(k.car.speed||0)>4||k.car.crushed);
   k.pose=k.at.pecks?clamp(Math.sin(k.beat*2.3)*3-1):0;if(!k.at.pecks||k.pose<.05)k.look=Math.sin(k.beat*.7)*.7;
   // Patient with somebody on their way over. Not with a car coming at it.
   if(k.left<2.5&&!g.riding&&!g.interior&&close<420&&(k.grace=(k.grace||0)+dt)<9)k.left=2.5;
   if(k.left<=0||off||g.riding&&close<85&&Math.abs(m.speed||0)>70){k.state='fly';k.car=null;k.flap=1.6;if(close<700)g.emit('a2Sound',{kind:'whoosh',level:.25,rate:1.5});}return;
  }
  let to,speed=KITE.speed,rate=1.15,want=KITE.high+Math.sin(k.beat*.31)*14;const stop=k.stops[0];
  while(dist(ahead(0),k)<150){k.i++;if(k.i>=ROUTE.length){k.i=0;k.turned=true;}if(k.i%8===0)break;}
  if(k.turned&&!k.stops.length){k.turned=false;this.plan();}
  if(stop&&k.state==='fly'&&k.i>=stop.i&&k.i-stop.i<40){k.state='land';k.car=null;k.at={...stop};if(stop.car){const c=[...g.access.cars,...g.traffic].filter(c=>Math.abs(c.speed||0)<2&&!c.crushed&&!c.cab&&dist(c,stop)<stop.car).sort((a,b)=>dist(a,stop)-dist(b,stop))[0];if(c&&c!==g.car){k.car=c;Object.assign(k.at,{x:c.x-Math.cos(c.a)*4,y:c.y-Math.sin(c.a)*4});}else{k.at=null;k.state='fly';}}k.stops.shift();}
  else if(stop&&k.i-stop.i>=40)k.stops.shift();
  if(k.state==='land'){
   to=k.at;const d=dist(k,to),u=clamp(d/520);speed=46+(KITE.speed-46)*Math.sqrt(u);rate=1.4+(1-u)*7;want=to.z+(KITE.high-to.z)*u*u*(3-2*u);if(d<160)k.flap=Math.max(k.flap,.3);
   if(d<5){Object.assign(k,{x:to.x,y:to.y,z:to.z,a:to.a,state:'perch',left:KITE.stay,bank:0,flap:0,grace:0,look:0});if(dist(g.actor,k)<900)g.emit('a2Sound',{kind:'kiteCall',level:.3});return;}
  }else to=ahead(0);
  const was=k.a;swing(k,Math.atan2(to.y-k.y,to.x-k.x),rate*dt);k.bank+=((turn(k.a-was)/dt||0)*.55-k.bank)*Math.min(1,dt*2.5);const n=Math.min(speed*dt,k.state==='land'?dist(k,to):1e9);k.x+=Math.cos(k.a)*n;k.y+=Math.sin(k.a)*n;
  k.z+=clamp(want-k.z,-90*dt,62*dt);if(k.z<want-12)k.flap=Math.max(k.flap,.4);
  k.flap=Math.max(0,k.flap-dt);if(k.flap<=0&&k.beat%9<dt)k.flap=1.1;
  if((k.call-=dt)<=0){k.call=rand(9,17);const d=dist(g.actor,k);if(d<1000&&!g.interior)g.emit('a2Sound',{kind:'kiteCall',level:.42*(1-d/1150),rate:.96+Math.random()*.08});}
 }
}
