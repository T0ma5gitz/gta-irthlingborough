// Version 2.0 town life. Nothing here is solid, saved, counted, spoken or seen
// by missions, police, traffic or Pookie. The one thing it moves is the handful
// of named regulars, who used to stand frozen on their spots.
import {winter} from './season.mjs?v=112';
import {PLAZA} from './living-world.mjs?v=151';
import {PARK_BENCHES,OUTSKIRT_NPCS as TOWN_NPCS} from './outskirts-plan.mjs?v=142';
import {EAST_NPCS,strolling} from './east-places.mjs?v=148';
import {FARM_SHOPPERS} from './farm-shop-room.mjs?v=145';
import {STOP_VISITORS} from './stop-rooms.mjs?v=145';
import {PRISON_VISITORS,PONG,ping} from './prison-rooms.mjs?v=145';
import {POWER_VISITORS} from './power-rooms.mjs?v=137';
const OUTSKIRT_NPCS=[...TOWN_NPCS,...EAST_NPCS];
import {NATURE} from './borough-layout.mjs?v=148';
import {INTERIORS,interiorBlocked} from './interiors.mjs?v=151';
import {surfaceAt,onRoad} from './terrain.mjs?v=148';
import {evade} from './pedestrian-hop.mjs?v=151';
import {withinVehicle} from './walk-clearance.mjs?v=151';
import {HIGH_STREET_BEDS} from './living-world-art.mjs?v=151';
import {inArea} from './frame-space.mjs?v=90';
import {umbrella} from './rain-art.mjs?v=151';
import {contentActors} from './optional-content.mjs?v=151';

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const UP=-Math.PI/2,DOWN=Math.PI/2,LEFT=Math.PI,RIGHT=0;

// ---- Shop, church and restaurant visitors ---------------------------------
// Each route is [x, y, seconds to linger, facing while lingering].
export const VISITORS={
 'power-station':POWER_VISITORS,prison:PRISON_VISITORS,'truck-stop':STOP_VISITORS,'farm-shop':FARM_SHOPPERS,
 market:[
  {color:'#b98f9e',speed:44,route:[[72,185,5,RIGHT],[72,285,6,RIGHT],[72,362,1.2],[150,362,2.5,UP],[72,362,.2]]},
  {color:'#8f9cc2',speed:40,route:[[220,300,5,RIGHT],[220,190,6,LEFT],[220,124,.2],[262,124,4,UP],[220,124,.2]]},
  {color:'#9bb287',speed:47,route:[[506,157,6,UP],[392,157,.2],[350,205,5,LEFT],[350,300,5,LEFT],[392,157,.2]]}
 ],
 subshop:[
  {color:'#a7a0c4',speed:38,route:[[322,184,9,UP],[372,214,6,LEFT]]},
  {color:'#c7a27e',speed:38,route:[[132,184,11,UP],[136,232,5,LEFT]]}
 ],
 school:[
  {color:'#b7a3c9',speed:42,route:[[325,232,5,LEFT],[325,395,4,DOWN],[415,395,5,RIGHT],[415,232,4,UP]]}
 ],
 church:[
  {color:'#8fa9a5',speed:28,route:[[470,196,9,UP],[405,196,7,LEFT],[540,196,8,RIGHT]]}
 ],
 // Wildward's waiter carries a plate out to each table and comes back empty.
 wildward:[
  {color:'#efe6d6',speed:62,waiter:true,route:[[226,172,2.5,UP],[208,250,2.2,LEFT],[226,172,2.5,UP],[352,250,2.2,RIGHT],[226,172,2.5,UP],[208,390,2.2,LEFT],[226,172,2.5,UP],[352,390,2.2,RIGHT]]}
 ]
};
const clearLine=(room,a,b)=>{
 const n=Math.ceil(Math.hypot(b[0]-a.x,b[1]-a.y)/7);
 for(let i=1;i<=n;i++)if(interiorBlocked(room,a.x+(b[0]-a.x)*i/n,a.y+(b[1]-a.y)*i/n,11))return false;
 return true;
};
function enterRoom(room){
 return (VISITORS[room]||[]).map((plan,i)=>{
  const at=Math.floor(Math.random()*plan.route.length),[x,y,wait,a]=plan.route[at];
  return {plan,at,x,y,a:a??0,walk:0,wait:wait*Math.random(),stuck:0,color:plan.color,kit:plan.kit,seat:i};
 });
}
// He shuffles along his end of the table and is always there for the ball.
function rally(v){
 const b=ping(PONG.clock),s=v.plan.pong,y=b.y+s*8,was=v.y;v.x=v.plan.route[0][0];v.y=y;v.a=s<0?0:Math.PI;v.walk+=Math.abs(y-was)/7;
 (v.bat??={side:1,color:s<0?'#c8322a':'#2f6fb5'}).swing=Math.max(0,(b.k*s-.72)/.28);
}
function stepVisitor(room,v,dt,others){
 if(v.plan.pong){rally(v);return;}
 // Make way for Charlie, Pookie and each other rather than standing inside them.
 for(const o of others){
  const dx=v.x-o.x,dy=v.y-o.y,d=Math.hypot(dx,dy);
  if(o===v||d>=27)continue;
  const base=d>.1?Math.atan2(dy,dx):v.seat*2;
  for(const turn of [0,.8,-.8,1.6,-1.6]){
   const x=v.x+Math.cos(base+turn)*95*dt,y=v.y+Math.sin(base+turn)*95*dt;
   if(!interiorBlocked(room,x,y,11)){v.x=x;v.y=y;v.walk+=95*dt/9;return;}
  }
  return;
 }
 const [x,y,linger,face]=v.plan.route[v.at],d=Math.hypot(x-v.x,y-v.y);
 if(d<1.5){
  if(face!==undefined)v.a+=wrap(face-v.a)*Math.min(1,dt*7);
  v.wait-=dt;
  if(v.wait<=0){v.at=(v.at+1)%v.plan.route.length;v.wait=v.plan.route[v.at][2]*(.75+Math.random()*.6);}
  return;
 }
 const step=Math.min(d,v.plan.speed*dt),nx=v.x+(x-v.x)/d*step,ny=v.y+(y-v.y)/d*step;
 v.a+=wrap(Math.atan2(y-v.y,x-v.x)-v.a)*Math.min(1,dt*9);
 if(interiorBlocked(room,nx,ny,10)){
  // Pushed behind some furniture: carry on from any stop in plain sight.
  v.stuck+=dt;
  if(v.stuck>.5){v.stuck=0;const near=v.plan.route.findIndex(p=>clearLine(room,v,p));if(near>=0)v.at=near;}
  return;
 }
 v.stuck=0;v.x=nx;v.y=ny;v.walk+=step/9;
}

// ---- Benches ----------------------------------------------------------------
const faces=(b,x,y)=>Math.cos(b.a-Math.PI/2)*(x-b.x)+Math.sin(b.a-Math.PI/2)*(y-b.y)>=0?b.a-Math.PI/2:b.a+Math.PI/2;
// The plaza's other bench already has its own regular.
export const BENCHES=[
 {key:PLAZA.benches[1],a:faces(PLAZA.benches[1],PLAZA.fountain.x,PLAZA.fountain.y),people:['#c59a86','#8ea3bd']},
 ...PARK_BENCHES.filter(b=>b.id!=='rec-west-fork').map((b,i)=>({key:b,a:b.a-Math.PI/2,people:i?['#a3b183','#b795ae']:['#d0ab7d','#86a8a4']}))
];
const seat=(b,i)=>({x:b.key.x+Math.cos(b.key.a)*(i?17:-17),y:b.key.y+Math.sin(b.key.a)*(i?17:-17)});
const threats=g=>[...(g.riding?[g.actor]:[]),...g.cops,...g.traffic,...(g.missionVehicles||[])];
function danger(g,p){
 for(const v of threats(g)){
  const speed=Math.hypot((Math.cos(v.a)*(v.speed||0))+(v.vx||0),(Math.sin(v.a)*(v.speed||0))+(v.vy||0));
  const dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy);
  if(d<62&&speed>8)return v;
  if(speed<55||d>90+speed*.75)continue;
  const heading=v.a+((v.speed||0)<0?Math.PI:0);
  // Only a car whose path really passes the bench is worth getting up for.
  if(dx*Math.cos(heading)+dy*Math.sin(heading)>0&&Math.abs(dy*Math.cos(heading)-dx*Math.sin(heading))<95)return v;
 }
 return null;
}
function stepAside(g,p,v){
 const side=(p.y-v.y)*Math.cos(v.a)-(p.x-v.x)*Math.sin(v.a)>=0?1:-1,away=v.a+side*Math.PI/2;
 for(const r of [105,80,130])for(const t of [0,.6,-.6,1.2,-1.2]){
  const x=p.x+Math.cos(away+t)*r,y=p.y+Math.sin(away+t)*r;
  if(!g.worldBlocked(x,y,12))return {x,y};
 }
 return null;
}
function stepBench(g,b,s,dt,area){
 const shown=inArea(area,b.key,220);
 if(!shown){s.people=null;return;}
 const l=g.clock.light,gone=g.scenery.gone(b.key);
 // Who is sitting is settled off screen, so nobody appears or vanishes in view.
 if(!s.people){
  const quiet=l.dark>.55||l.rain>(winter?.5:.05)||gone;
  s.people=quiet?[]:b.people.map((color,i)=>({color,...seat(b,i),a:b.a,phase:0,walk:0,i})).filter(()=>Math.random()<.72);
 }
 for(const p of s.people){
  const v=danger(g,p);p.calm=v?0:(p.calm||0)+dt;
  if(v&&(!p.goal||Math.hypot(p.goal.x-p.x,p.goal.y-p.y)<4))p.goal=stepAside(g,p,v)||p.goal;
  if(!v&&p.goal&&p.calm>3&&!gone){p.goal=null;p.back=true;}
  const to=p.goal||(p.back?seat(b,p.i):null);
  if(!to)continue;
  const d=Math.hypot(to.x-p.x,to.y-p.y),step=Math.min(d,(p.goal?235:62)*dt);
  if(d<.5){if(p.back){p.back=false;p.a=b.a;p.walk=0;}continue;}
  p.x+=(to.x-p.x)/d*step;p.y+=(to.y-p.y)/d*step;p.a=Math.atan2(to.y-p.y,to.x-p.x);p.walk+=step/9;
  if(d-step<.5&&p.back){p.back=false;p.a=b.a;p.walk=0;}
 }
}

// ---- Regulars -----------------------------------------------------------------
// Mick, Terry, Sid and the farm gardener potter around the spot they've always
// had, never more than ROAM away, so their remarks still land where they belong.
export const ROAM=62;
const PARTNER={mick:'terry',terry:'mick'};
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const groundClear=(g,x,y)=>!g.isBlocked(x,y,12)&&(strolling(x,y)??!onRoad(x,y,14))&&!HIGH_STREET_BEDS.some(b=>Math.hypot(b.x-x,b.y-y)<28);
function pickSpot(p,s,others,clear){
 for(let i=0;i<14;i++){
  const a=Math.random()*Math.PI*2,d=ROAM*Math.sqrt(Math.random()),q={x:s.home.x+Math.cos(a)*d,y:s.home.y+Math.sin(a)*d},n=Math.ceil(gap(p,q)/8);
  if(gap(p,q)<20||others.some(o=>gap(o,q)<34))continue;
  let ok=true;
  for(let k=1;k<=n&&ok;k++)ok=clear(p.x+(q.x-p.x)*k/n,p.y+(q.y-p.y)*k/n);
  if(ok)return q;
 }
 return null;
}
function stepRegular(g,p,s,dt,all,clear){
 if(!g.interior&&evade(g,p,dt,()=>true)){s.goal=null;s.wait=1.5;return;}
 const gait='walk' in p?'walk':'phase',partner=all.find(o=>o.id&&o.id===PARTNER[p.id]),others=[...all.filter(o=>o!==p),...(g.riding?[]:[g.player])];
 if(s.goal&&!(p.barkTime>0)){
  const d=gap(p,s.goal),step=Math.min(d,s.speed*dt),dx=(s.goal.x-p.x)/(d||1),dy=(s.goal.y-p.y)/(d||1),x=p.x+dx*step,y=p.y+dy*step;
  const inWay=others.some(o=>Math.hypot(o.x-x,o.y-y)<25&&Math.hypot(o.x-x,o.y-y)<gap(o,p))||!g.interior&&[...g.vehicles,...g.bikes,...g.traffic,...g.cops].some(v=>v.visible!==false&&Math.abs(v.x-x)<110&&Math.abs(v.y-y)<110&&withinVehicle(v,x,y,12));
  if(d<1||inWay){s.goal=null;s.wait=d<1?2.5+Math.random()*4.5:.6;return;}
  p.a+=wrap(Math.atan2(dy,dx)-p.a)*Math.min(1,dt*8);p.x=x;p.y=y;p[gait]=(p[gait]||0)+step/8;
  return;
 }
 // Standing: turn to whoever they're chatting with, or have a look around.
 s.look+=dt;const rest=partner&&gap(partner,p)<150?Math.atan2(partner.y-p.y,partner.x-p.x)+Math.sin(s.look*.8)*.16:s.rest+Math.sin(s.look*.55)*.65;
 p.a+=wrap(rest-p.a)*Math.min(1,dt*4);p[gait]=(p[gait]||0)*Math.max(0,1-dt*8);
 if(p.barkTime>0)return;
 s.wait-=dt;
 if(s.wait<=0){s.goal=pickSpot(p,s,others,clear);s.wait=1;s.speed=24+Math.random()*10;if(s.goal)s.rest=Math.random()*Math.PI*2;}
}

const SHOPPERS={'cod-disorder':[1,2,3],'borough-bakery':[1,2],'ward-workshop':[1,2],'public-library':[3],'mot-shop':[1,2],'nene-metalworks':[1,2,3]};

export class TownLife{
 regulars=new Map();
 outskirts=OUTSKIRT_NPCS.map(p=>({...p}));
 // Whoever is on patrol in a mission takes the place of the usual staff.
 about(g){const id=g.story?.two?.quest?.id;if(g.story?.two?.finale?.deserted)return this.outskirts.filter(p=>!(['guard','stripes'].includes(p.kit)&&p.x>8800&&p.y>5900));const yard=!!g.story?.two?.yard;return id||yard?this.outskirts.filter(p=>p.shift!==id&&!(yard&&p.yard)):this.outskirts;}
 stepRegulars(g,dt){
  const all=[...g.adventure.npcs,...this.about(g)];
  for(const p of all){
   let s=this.regulars.get(p);
   if(!s)this.regulars.set(p,s={home:{x:p.x,y:p.y},goal:null,wait:Math.random()*3,speed:28,look:Math.random()*9,rest:p.a||0});
   if(gap(p,g.actor)<1500)stepRegular(g,p,s,dt,all,(x,y)=>groundClear(g,x,y));
  }
 }
 // Customers and workers on their feet in the smaller shops. Whoever serves or
 // talks to Charlie, and anyone in a chair, keeps their place.
 stepShoppers(g,dt){
  const room=INTERIORS[g.interior],all=contentActors(g);if(!room||!SHOPPERS[g.interior])return;
  const keep=[room.exit,room.entry,...room.spots],clear=(x,y)=>!interiorBlocked(g.interior,x,y,13)&&!keep.some(k=>Math.hypot(k.x-x,k.y-y)<46);
  for(const i of SHOPPERS[g.interior]){
   const p=all[i];if(!p)continue;let s=this.regulars.get(p);
   if(!s)this.regulars.set(p,s={home:{x:p.x,y:p.y},goal:null,wait:Math.random()*3,speed:28,look:Math.random()*9,rest:p.a||0});
   stepRegular(g,p,s,dt,all,clear);
  }
 }
 constructor(){this.game=null;this.room=null;this.visitors=[];this.benches=BENCHES.map(()=>({people:null}));}
 step(g,dt,area){
  if(g!==this.game){this.game=g;this.regulars.clear();this.outskirts=OUTSKIRT_NPCS.map(p=>({...p}));this.room=null;this.visitors=[];this.benches.forEach(s=>s.people=null);}
  const room=g.interior||null;
  // On the night of the riot the prison supplies its own crowd.
  const rowdy=room==='prison'&&!!g.story?.two?.finale?.riot;if(rowdy&&this.visitors.length||room!==this.room||this.rowdy&&!rowdy){this.room=room;this.rowdy=rowdy;this.visitors=room&&!rowdy?enterRoom(room):[];}
  // The landing belongs to somebody else while Grandma is on the phone.
  if(room==='prison'&&g.story?.two?.finale?.phase==='call')this.visitors=this.visitors.filter(v=>!v.plan.tier);
  if(room){
   const others=[g.player,...(g.pookie?.following?[g.pookie]:[]),...this.visitors];
   for(const v of this.visitors)stepVisitor(room,v,dt,others);
   this.stepShoppers(g,dt);
  }else if(!g.circuit.active){this.stepRegulars(g,dt);BENCHES.forEach((b,i)=>stepBench(g,b,this.benches[i],dt,area));}
 }
 drawBenches(c,g,area,person){
  this.benches.forEach(s=>{for(const p of s.people||[])if(inArea(area,p)){person(c,p,p.color,.88);if(g.clock.light.canopy)umbrella(c,p,1);}});
 }
 // Interior painters draw furniture, then people. Slip the visitors in just
 // before Charlie so he always stays on top.
 beforePlayer(person,g){
  let done=false;
  return (c,p,...rest)=>{
   if(!done&&p===g.player){done=true;for(const v of this.visitors){person(c,v,v.color,.95);if(v.plan.waiter)plate(c,v);}}
   person(c,p,...rest);
  };
 }
}
function plate(c,v){
 // Full on the way out, empty on the way back.
 const out=v.at%2===1;
 const x=v.x+Math.cos(v.a)*12,y=v.y+Math.sin(v.a)*12;
 c.save();c.fillStyle='#f6f1e6';c.strokeStyle='#8d8794';c.lineWidth=1;c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill();c.stroke();
 if(out){c.fillStyle='#dea46a';c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();c.fillStyle='#b95e68';c.beginPath();c.arc(x-1,y-1,1.4,0,Math.PI*2);c.fill();}
 c.restore();
}

// ---- Air over the lakes and fields -------------------------------------------
const hash=(i,j)=>((Math.imul(i,73856093)^Math.imul(j,19349663))>>>0);
// Mist gathers before sunrise, peaks around seven, burns off by mid-morning, and hangs after rain.
export function mistLevel(clock){
 const h=clock.display/60,l=clock.light;
 return Math.min(1,ease((h-4.7)/1.5)*(1-ease((h-7.6)/1.7))+(winter?.18:.4)*l.wet*(1-l.rain)*(1-l.dark));
}
let cloud;
function mistSprite(){
 if(cloud)return cloud;
 cloud=document.createElement('canvas');cloud.width=256;cloud.height=128;
 const c=cloud.getContext('2d');c.scale(1,.5);
 for(const [x,y,r,a] of [[128,128,128,.55],[80,142,78,.42],[178,116,76,.42]]){
  const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'rgba(236,243,246,'+a+')');f.addColorStop(.5,'rgba(236,243,246,'+a*.42+')');f.addColorStop(1,'rgba(236,243,246,0)');
  c.fillStyle=f;c.fillRect(0,0,256,256);
 }
 return cloud;
}
export function drawMist(c,g,area,time,still=false){
 const level=mistLevel(g.clock);if(level<.02||area.bottom<NATURE.top-200)return;
 const w=470,h=250,drift=still?0:time*7;
 c.save();
 for(let i=Math.floor((area.left-drift)/w)-1;i<=Math.ceil((area.right-drift)/w);i++)
 for(let j=Math.max(Math.floor(area.top/h)-1,Math.floor(NATURE.top/h));j<=Math.ceil(area.bottom/h);j++){
  const n=hash(i,j),x=i*w+drift+n%170,y=j*h+(n>>>9)%110;
  if(x<NATURE.west-420||x>NATURE.east+60)continue;
  const depth=ease((y-NATURE.top+190)/330);
  c.globalAlpha=level*depth*(.5+(n>>>5)%100/250);
  c.drawImage(mistSprite(),x-110,y-70,560+n%180,250);
 }
 c.restore();
}
let glow;
function glowSprite(){
 if(glow)return glow;
 glow=document.createElement('canvas');glow.width=glow.height=48;
 const c=glow.getContext('2d'),f=c.createRadialGradient(24,24,0,24,24,24);
 f.addColorStop(0,'rgba(250,255,190,1)');f.addColorStop(.13,'rgba(226,255,128,.85)');f.addColorStop(.4,'rgba(190,240,90,.2)');f.addColorStop(1,'rgba(170,230,80,0)');
 c.fillStyle=f;c.fillRect(0,0,48,48);return glow;
}
const meadow=new Map();
// Glow-worm green sparks over grass: plenty by the lakes, a few elsewhere.
function firefly(i,j){
 const key=i+','+j;let p=meadow.get(key);
 if(p===undefined){
  const n=hash(i+811,j-377),x=i*170+n%150,y=j*170+(n>>>8)%150;
  p=(y>NATURE.top-60||n%5===0)&&surfaceAt(x,y,16)==='grass'?{x,y,phase:n%628/100}:null;
  if(meadow.size>4000)meadow.clear();meadow.set(key,p);
 }
 return p;
}
export function drawFireflies(c,g,area,time,still=false){
 const l=g.clock.light,level=ease((l.dark-.62)/.3)*(1-l.rain);if(level<.02)return;
 c.save();c.globalCompositeOperation='lighter';
 for(let i=Math.floor(area.left/170);i<=area.right/170;i++)for(let j=Math.floor(area.top/170);j<=area.bottom/170;j++){
  const p=firefly(i,j);if(!p)continue;
  const pulse=still?.7:Math.max(0,Math.sin(time*1.15+p.phase*3))**2;if(pulse<.03)continue;
  const x=p.x+(still?0:Math.sin(time*.42+p.phase)*34),y=p.y+(still?0:Math.cos(time*.61+p.phase*2)*24);
  c.globalAlpha=level*pulse*.95;c.drawImage(glowSprite(),x-13,y-13,26,26);
 }
 c.restore();
}

// ---- Map ----------------------------------------------------------------------
// Charlie's own parked rides. Gertrude keeps her white dot; the impounded, hidden,
// borrowed and currently ridden vehicles are left out, and a cluster shares a dot.
export function parkedRides(g){
 const found=[],present=new Set([...g.vehicles,...g.bikes]);
 for(const id of g.garage.owned){
  const v=g[id];
  if(id==='rs3'||!v||!present.has(v)||v===g.actor||v.visible===false||v.temporary||g.impounded===id)continue;
  if(Math.hypot(v.x-g.rs3.x,v.y-g.rs3.y)<150||found.some(p=>Math.hypot(p.x-v.x,p.y-v.y)<150))continue;
  found.push(v);
 }
 return found;
}
