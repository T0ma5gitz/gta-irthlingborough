// "Any Old Iron": Charlie tidies up after somebody. Act 2's second odd job, and
// then a very large toy.
import {Errand} from './errand.mjs?v=134';
import {bodyShape} from './impact-physics.mjs?v=142';
import {hand,stroll} from './larry-site.mjs?v=142';
import {footRoute} from './foot-route.mjs?v=96';
import {jobWaiting} from './odd-jobs-two.mjs?v=141';
import {Yard,wreck} from './crane-yard.mjs?v=142';
import {CRANE,PIT,REST,REST_OF,BOSS,TALK,CAB,MATTRESS,OUTLET,SPOTS,PITCH,HOME_SPOT,KENNEL,DRIVE,BIG_CUBE,HANG,HIGH,JAMMED,TOUCH,inYard} from './crane-plan.mjs?v=141';
import {CRANE_JOB,BRUSH,BOXES,SAYS,PLAY} from './crane-script.mjs?v=135';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const COATS={charlie:'#e8772e',lewis:'#3f6fb5',isaac:'#4d8a57'},SEAT={x:9212,y:4940};
// The size of what they say, on the screen.
const bubble=text=>{const w=text.length*8.45+20;return {half:Math.min(258,w)/2,high:(w>258?56:38)+24};};
const paint=()=>['#b8433c','#3f6c9c','#c7913a','#5a8f63','#8a7f9a','#d9d4c6','#6b747b'][Math.floor(Math.random()*7)];
// Anybody with their hands on the levers: getting in, picking up, putting down.
class Operator extends Errand{
 oddJob=true;who='charlie';
 constructor(){super();Object.assign(this,{chat:[],line:null,marks:{},clock:0,queued:false,input:{},cool:0,shook:0,since:0,pads:null});}
 get mission(){return 0;}
 get identity(){return this.phase;}
 get scene(){return null;}
 get solo(){return true;}
 snapshot(){return {id:this.id,phase:this.phase,said:{...this.state.said}};}
 sceneDone(){}
 retry(){return false;}
 blocked(){return false;}
 drive(){return false;}
 roomView(){return null;}
 onEnterInterior(){}
 onLeaveInterior(){}
 doorShut(id,g){if(g&&!g.interior&&!(this.hush>0)){this.hush=2.5;g.emit('toast',{text:'Not now. There’s a crane to drive.'});}return true;}
 // The stick belongs to the arm for as long as he is up there.
 crane(dt,input){this.input=input;return true;}
 actor(who){const y=this.yard;return {me:null,boss:y.boss,man:this.tenant,boots:y.hands[1],ices:y.ices}[who]??null;}
 lines(list,gap=.25,first=.2){list.forEach(([who,text,secs=2.2],i)=>this.tell(this.actor(who),text,secs,i?gap:first));}
 get talking(){return !!this.line||this.chat.length>0;}
 // Up in the cab it is his head in the window that talks, whichever way the cab has turned.
 mouth(actor,g){if(actor)return actor;if(!this.cab)return g.player;const a=this.yard.rig.a,c=Math.cos(a),n=Math.sin(a);return this.head=Object.assign(this.head||{a:0},{x:CRANE.x+c*14+n*11,y:CRANE.y-CRANE.rise+n*14-c*11});}
 // One of them at a time, straight above whoever it is. Nobody shouts from out of shot.
 voices(g){
  if(this.line){const l=this.line;return [{actor:this.mouth(l.actor,g),...(l.actor||this.cab?{}:{player:true}),text:l.text,id:this.id+'-'+l.text,exact:true}];}
  return (this.yard?.voices(g)||[]).filter(q=>this.inShot(q.actor,q.text));
 }
 // Something that cannot wait for whatever else was being said.
 heckle(actor,text,secs=1.6){this.say(actor,text,secs);if(this.chat[0])this.chat[0].wait=Math.max(this.chat[0].wait,.3);}
 // Nobody starts talking until they can be seen.
 speak(dt){const n=this.chat[0];if(!this.line&&n&&n.wait<=dt&&!this.inShot(n.actor,n.text)&&(n.late=(n.late||0)+dt)<1.9)return;super.speak(dt);}
 inShot(actor,text){const v=this.game?.beast?.view;if(!v||!this.base)return true;const a=this.mouth(actor,this.game),z=this.base.w/(v.right-v.left),b=bubble(text),x=b.half/z-6;return a.x>v.left+x&&a.x<v.right-x&&a.y>v.top+(b.high+4)/z&&a.y<v.bottom-6;}
 // ---- What the camera looks at, and whoever is talking ------------------------------------
 cameraTarget(g,w,h){const t=this.shot(g,w,h);if(!t){this.base=null;return null;}this.game=g;this.base={...t,w,h};return this.lean(g,t,w,h);}
 lean(g,t,w,h){
  const n=this.line||(this.chat[0]?.wait<.4?this.chat[0]:null);if(!n)return t;
  const a=this.mouth(n.actor,g),b=bubble(n.text),tall=w<h,busy=!this.locked,bar=busy?0:h*(tall?.075:.09),p=this.yard.rig.load;let z=t.zoom;
  // Too far apart for one picture: stand back a little.
  if(busy)z=Math.min(z,Math.max(z*.76,Math.min((w-44-b.half)/(Math.abs(a.x-p.x)||1),(h-(a.y<p.y?50+b.high+(tall?134:12):tall?250:130))/(Math.abs(a.y-p.y)||1))));
  let x=(a.x-t.x)*z+w/2,y=(a.y-t.y)*z+h/2;const x0=x,y0=y;
  x=clamp(x,b.half+22,w-b.half-22);y=clamp(y,b.high+bar+(busy&&tall?134:8),h-bar-24);
  // Not underneath the objective, or the map.
  if(busy)for(const [l,r,low]of [[0,tall?238:292,tall?244:184],[tall?w-144:w-212,w,tall?160:146]]){if(x+b.half<=l||x-b.half>=r||y-b.high>=low)continue;const down=low+b.high+4-y,side=l?l-b.half-4-x:r+b.half+4-x;if(Math.abs(side)<down&&x+side>b.half&&x+side<w-b.half)x+=side;else y+=down;}
  let cx=t.x-(x-x0)/z,cy=t.y-(y-y0)/z;
  // He still has to be able to see what he is doing.
  if(busy){cx=clamp(cx,p.x-(w/2-26)/z,p.x+(w/2-26)/z);cy=clamp(cy,p.y-(h/2-34)/z,p.y+(h/2-(tall?230:92))/z);}
  return {...t,x:cx,y:cy,zoom:z};
 }
 // The owner keeps up with the magnet: near enough to be seen, clear enough not to
 // be underneath it. The mission may have somewhere particular in mind.
 tag(dt,g){
  const y=this.yard,b=y.boss,t=this.base;if(!t||b.held||b.flee)return;if(b.busy){
   // Once he has hold of the plug, nothing moves him.
   if(b.there&&!(this.phase==='when'&&dist(b,BOSS.pull)<6)){b.busy=false;b.away=false;}return;}
  const z=t.zoom,r=y.rig,p=r.load,aim=r.held?this.aim?.()||PIT:null,under=(s,q,up)=>Math.abs(s.x-q.x)<64&&s.y<q.y+40&&s.y>q.y-up,rx=(t.w/2-(t.w<t.h?64:150))/z,ry=(t.h/2-(t.w<t.h?170:70))/z;
  const jib=s=>{const bx=r.x-CRANE.x,by=r.y-148-CRANE.y+34,f=clamp(((s.x-CRANE.x)*bx+(s.y-CRANE.y+34)*by)/(bx*bx+by*by));return Math.hypot(CRANE.x+bx*f-s.x,CRANE.y-34+by*f-s.y+12)<38;};
  const bad=s=>(jib(s)?90:0)+(under(s,p,r.high+(r.heavy?110:44))?400:0)+(aim&&under(s,aim,r.high+30)?300:0)+Math.max(0,Math.abs(s.x-t.x)-rx)*3+Math.max(0,Math.abs(s.y-t.y)-ry)*3,want=this.post;
  if(want&&(dist(b,want)<4||bad(want)<120||this.phase==='when')){this.stray=0;if(dist(b,want)>=4){b.home=want;y.send(g,b,want,150);}return;}
  if(bad(b)<60){this.stray=0;return;}if((this.stray=(this.stray||0)+dt)<.35)return;this.stray=0;
  const spot=SPOTS.filter(s=>!g.worldBlocked(s.x,s.y,10)&&!y.folk.some(o=>o!==b&&dist(o,s)<34)).sort((a,c)=>bad(a)*2+dist(a,b)-bad(c)*2-dist(c,b))[0];
  if(spot&&bad(spot)+20<bad(b)){b.home=spot;y.send(g,b,spot,158);}
 }
 // ---- Up into the cab, and down again ----------------------------------------------
 // A save made up in the cab puts him down beside it.
 get footing(){return this.cab?{x:CAB.x,y:CAB.y,lift:0}:null;}
 mount(g){this.cab=true;g.family.hidden=true;g.family.heelys?.stop();this.yard.driver=COATS[g.family.active]||COATS.charlie;Object.assign(g.player,SEAT,{a:0,lift:0,walk:0});}
 dismount(g){this.cab=false;g.family.hidden=false;this.yard.driver=null;Object.assign(g.player,CAB,{a:0,lift:0});}
 // Along the path, then up the steps. True once the door has shut behind him.
 climb(dt,g,speed=128){
  const q=g.player,m=this.marks;m.way??=footRoute(q,CAB,(x,y,r)=>g.worldBlocked(x,y,r),10,12,2600)||[{...CAB}];if(m.way.length){if(stroll(q,m.way[0],speed,dt))m.way.shift();g.playerMoving=true;return false;}
  m.up=(m.up||0)+dt;const f=clamp(m.up/.42);q.x=CAB.x+(SEAT.x-CAB.x)*f;q.y=CAB.y+(SEAT.y-CAB.y)*f;q.a=Math.atan2(SEAT.y-CAB.y,SEAT.x-CAB.x);q.lift=Math.sin(f*PI)*18;if(f<1)return false;if(!this.cab){this.mount(g);g.emit('a2Sound',{kind:'doorShut'});}return true;
 }
 descend(dt,g){const q=g.player,m=this.marks;if(this.cab){this.dismount(g);Object.assign(q,SEAT);g.emit('a2Sound',{kind:'doorShut',level:.8});}m.off=(m.off||0)+dt;const f=clamp(m.off/.42);if(f<1||!m.landed){q.x=SEAT.x+(CAB.x-SEAT.x)*f;q.y=SEAT.y+(CAB.y-SEAT.y)*f;q.a=.7;q.lift=Math.sin(f*PI)*18;if(f>=1){m.landed=true;q.lift=0;}return false;}return true;}
 // ---- The magnet ---------------------------------------------------------------------
 // Everything it could pick up: what is lying about, and anything on wheels.
 reachable(g){return [...this.yard.items,...g.vehicles.filter(v=>!v.mission&&!v.hoisted&&inYard(v,-20)).map(v=>{const s=bodyShape(v);return {vehicle:v,state:'ground',x:v.x,y:v.y,a:v.a,L:s.length,W:s.width,street:v.type==='traffic',color:v.color||'#8b979f',model:v.model};})];}
 grab(g,i){
  const y=this.yard,r=y.rig,p=r.load;if(i.vehicle){if(i.vehicle.cab||i.vehicle.trailer||['lorry','sleigh'].includes(i.vehicle.model)){this.heckle(y.boss,PLAY.heavy);y.sound(g,p,'clank',{rate:.8});return false;}i.vehicle.hoisted={x:i.vehicle.x,y:i.vehicle.y,a:i.vehicle.a};i.vehicle.speed=0;g.impacts.clear(i.vehicle);if(!y.items.includes(i))y.items.push(i);}
  i.state='held';i.off={x:i.x-p.x,y:i.y-p.y};i.base=i.a;r.held=i;r.on=1;y.sound(g,p,'clunkOn');y.quake(g,2.5);y.spark(p,16,8);y.puff({x:i.x,y:i.y},6);return true;
 }
 carry(dt,g){
  const y=this.yard,r=y.rig,i=r.held;if(!i)return;const p=r.load,k=Math.exp(-dt*5);i.off.x*=k;i.off.y*=k;i.x=p.x+i.off.x;i.y=p.y+i.off.y;i.z=r.lift-TOUCH;i.a=i.base+clamp((r.ox*Math.sin(i.base)-r.oy*Math.cos(i.base))*.0032,-.3,.3);
 }
 // Down it goes, wherever it is. True if it actually left the magnet.
 let_go(g){
  const y=this.yard,r=y.rig,i=r.held,p=r.load;
  if(y.inPit(p)&&y.pit){y.sound(g,p,'clank',{rate:.8});this.heckle(y.boss,PLAY.wait);return false;}
  if(y.inPit(p)){if(!this.mayCrush(i,g))return this.keep(g,i,p);r.held=null;this.crushed(g,i);return true;}
  if(y.overCrusher(p,20)){y.sound(g,p,'bigClang',{level:.7,rate:1.3});y.quake(g,5);y.spark(p,8,14);this.heckle(y.boss,SAYS.rim[this.miss=((this.miss??-1)+1)%SAYS.rim.length]);return false;}
  if(!y.room(g,i,i.x,i.y)){y.sound(g,p,'clank',{rate:.8});this.heckle(y.boss,SAYS.nothere[this.no=((this.no??-1)+1)%SAYS.nothere.length]);return false;}
  this.setDown(g,i);return true;
 }
 keep(g,i,p){this.yard.sound(g,p,'clank',{rate:.7});this.refuse(g,i);return false;}
 setDown(g,i){
  const y=this.yard,r=y.rig,rough=clamp((r.swinging-8)/40);r.held=null;Object.assign(i,{state:'ground',z:0,squash:.28});y.sound(g,i,'clunkOff');y.sound(g,i,'thud',{level:.5+rough*.6,rate:1.1-rough*.25});y.quake(g,2+rough*7);y.puff(i,7+Math.round(rough*8));
  if(i.vehicle){Object.assign(i.vehicle,{x:i.x,y:i.y,a:i.a,speed:0,vx:0,vy:0});delete i.vehicle.hoisted;y.items.splice(y.items.indexOf(i),1);}this.landed(g,i,rough);
 }
 landed(){}
 touch(g){
  const y=this.yard,r=y.rig,p=r.load;if(r.held){this.let_go(g);return;}const i=y.under(p,this.reachable(g));if(i&&this.wants(i,g)){this.grab(g,i);return;}
  if(i){y.sound(g,p,'clank',{rate:1.1});this.not(g,i);return;}
  const h=this.digs&&y.heap(p);if(h&&y.items.filter(o=>o.hulk).length>=10){y.sound(g,p,'clank',{rate:.9});this.heckle(y.boss,PLAY.full);return;}
  if(h){const n=wreck({id:'heap-'+Math.floor(this.clock*60),model:['hatchback','saloon','coupe','van','suv'][Math.floor(Math.random()*5)],color:paint(),x:p.x,y:p.y,a:Math.random()*PI},{hulk:true});y.items.push(n);y.sound(g,p,'metalCrash',{level:.5,rate:1.2});y.fling(p,9,120);this.grab(g,n);return;}
  y.sound(g,p,y.overCrusher(p)?'clank':'thud',{level:.5,rate:1.3});y.puff(p,5);
 }
 // One frame of driving it.
 operate(dt,g){const y=this.yard,r=y.rig,ev=r.step(dt,this.locked?{}:this.input);this.input={};this.cool-=dt;if(ev==='touch')this.touch(g);this.carry(dt,g);for(const i of y.items)if(i.squash>0)i.squash-=dt;if(r.busy&&!this.was)y.sound(g,r,'winch',{level:.7});this.was=r.busy;return ev;}
 focus(g,w,h,to,k=.36){
  const r=this.yard.rig,tall=w<h,small=h<520,p=r.load;let dx=0,dy=0;const zoom=clamp(Math.min(w/(tall?470:880),h/(small?450:570)),.62,1.2);if(to){dx=(to.x-p.x)*k;dy=(to.y-p.y)*k;const mx=w/zoom*.24,my=h/zoom*.16;dx=clamp(dx,-mx,mx);dy=clamp(dy,-my,my);}
  return {x:p.x+dx,y:p.y-(small?52:38)+dy+(tall?-10:0),zoom,lead:0};
 }
}
// ---- The job ------------------------------------------------------------------------------
const PHASES=['start','show','gold','muscle','caravan','steps','boxvan','jam','boots','dog','own','when','crash','icecream','song','collect','bye'];
const LIFTS=new Set(['gold','muscle','caravan','boxvan','icecream']),STUCK=new Set(['boots','dog','own','when']),FREE=new Set([...LIFTS,...STUCK]);
const AGAIN={show:'gold',steps:'boxvan',jam:'boxvan',boots:'boxvan',dog:'boxvan',own:'boxvan',when:'boxvan',crash:'boxvan',song:'icecream',bye:'collect'};
const STAGE={start:0,show:0,gold:0,muscle:1,caravan:2,steps:2,boxvan:3,icecream:4,song:4,collect:5,bye:5},STEP={gold:1,muscle:2,caravan:3,boxvan:4,boots:5,dog:6,own:7,when:8,icecream:9};
export class CraneJob extends Operator{
 id='cranejob';
 constructor(raw=null){super();const phase=PHASES.includes(raw?.phase)?raw.phase:'start';this.state={phase:raw?AGAIN[phase]||phase:phase,elapsed:0,said:{...(raw?.said||{})}};if(raw)this.reload=true;}
 get post(){return BOSS[this.phase]||(this.phase==='when'?BOSS.pull:null);}
 get unsaved(){return this.phase==='start';}
 get locked(){return !FREE.has(this.phase);}
 get cinematic(){return !FREE.has(this.phase);}
 get fade(){return this.fresh?1-clamp(this.state.elapsed/.5):0;}
 // Whoever is in the caravan, wherever the caravan has got to.
 get tenant(){const v=this.yard.item('caravan');return this.yard.man||(v?{x:v.x,y:v.y-v.z-8,a:0}:this.yard.boss);}

 // ---- From one moment to the next -------------------------------------------------------
 begin(g,loading=false){
  const p=this.phase,two=g.story.two;this.fresh=loading;this.yard=two.yard??=new Yard();const y=this.yard,r=y.rig;g.wanted=0;g.cops=[];this.since=0;this.shook=0;
  if(loading){y.stage(STAGE[p]??0);y.leaving=false;y.pile=y.bootsUp=y.dog=null;y.dogUp=false;y.plug=0;y.shout=null;y.bits=[];y.dust=[];r.held=null;r.heavy=r.stuck=false;r.high=HIGH;y.jam=0;y.power=1;y.stuck=null;g.interior=null;
   if(p==='start')this.stand(g,{...TALK});else if(['collect','bye'].includes(p)){this.stand(g,{...CAB,a:0});y.singing={...OUTLET,k:1,level:1};y.boss.x=9476;y.boss.y=4966;this.marks.out=true;}
   else{g.inCar=false;g.onBike=false;y.boss.home=BOSS.work;Object.assign(y.boss,BOSS.work);this.mount(g);r.put(p==='gold'?REST:{x:9330,y:4950});}}
  y.boss.held=['start','collect','bye'].includes(p);
  if(p==='start')y.shout=null;
  const say={gold:SAYS.gold,muscle:SAYS.muscle,caravan:SAYS.caravan,boxvan:SAYS.boxvan,icecream:SAYS.last}[p];if(say&&!this.quietly)this.lines(say,.3,loading?.9:.25);this.quietly=false;
 }
 talk(g,key){if(this.queued)return;this.queued=true;const lines=BOXES[key].map(([who,text])=>[who,'NENE METALS',text,{exact:true}]);lines.at(-1)[3].after='story:a2-crane-'+key;g.emit('extraDialog',{lines});}
 dialogueDone(key,g){if(!key.startsWith('crane-'))return false;key=key.slice(6);if(key==='start'&&this.phase==='start')this.enter('show',g);if(key==='collect'&&this.phase==='collect')this.enter('bye',g);return true;}
 again(g){const p=AGAIN[this.phase]||this.phase;this.unload(g);g.destroyed=null;g.repair=null;g.arrested=false;g.interior=null;this.state.phase=p;this.state.elapsed=0;this.marks={};this.chat=[];this.line=null;this.queued=false;this.begin(g,true);g.resetDrivingInputs(true);g.emit('scene');g.emit('save');}
 // Nobody's car is left hanging in mid-air.
 unload(g){const y=this.yard;if(!y)return;for(const i of [...y.items,...(y.stuck||[]).map(s=>s.i)])if(i?.vehicle){delete i.vehicle.hoisted;}y.items=y.items.filter(i=>!i.vehicle);y.stuck=null;y.rig.held=null;y.rig.heavy=y.rig.stuck=false;y.rig.high=HIGH;y.jam=0;y.power=1;if(!y.leaving)y.singing=null;y.pile=y.bootsUp=y.dog=null;y.dogUp=false;}
 end(g){this.unload(g);if(this.cab)this.dismount(g);g.family.hidden=false;for(const p of this.yard?.folk||[])if(p!==this.yard.ices)p.held=p.busy=false;}
 finish(g){
  const two=g.story.two,y=this.yard;two.state.jobs.crane={found:true,done:true};this.end(g);y.n=6;y.boss.home=BOSS.after;for(const p of [y.boss,...y.hands]){p.away=true;p.rest=.6;}two.quest=null;g.resetDrivingInputs?.(true);
  g.emit('oddJobComplete',{title:CRANE_JOB,respect:0,totalRespect:0,tally:'The magnet crane is yours whenever you like.'});g.emit('save');
 }

 // ---- Where to, and what to press --------------------------------------------------------
 // What he is after, then where he is taking it.
 aim(){
  const y=this.yard,p=this.phase,r=y.rig;if(LIFTS.has(p))return r.held?p==='caravan'?PITCH:PIT:y.item(p);
  return {boots:MATTRESS,dog:KENNEL.over,own:DRIVE,when:PIT}[p]||null;
 }
 objective(g){
  const p=this.phase,r=this.yard?.rig,v={story:true,act:2,mission:0,oddJob:true,missionTitle:CRANE_JOB,totalSteps:9,step:STEP[p]||1,progress:(STEP[p]||1)/10,kind:'interact'},at=this.aim();if(!FREE.has(p)||!at)return null;const o={...v,x:at.x,y:at.y,bare:true},held=!!r.held;
  if(p==='caravan')return held?{...o,title:'Put him down. Gently.',hint:'The empty pitch by the digger.'}:{...o,title:'Pick up the caravan.',hint:'Nice and easy.'};
  if(LIFTS.has(p)){const n={gold:'the gold hatchback',muscle:'The Podfather’s car',boxvan:'the removal van',icecream:'the ice cream van'}[p];return held?{...o,title:'Drop '+n+' in the crusher.',hint:p==='gold'?'Let it stop swinging first.':'Mind the edges.'}:{...o,title:'Pick up '+n+'.',hint:p==='gold'?'Get the magnet’s shadow over it, then grab.':p==='icecream'?'The last one.':'Same again.'};}
  if(p==='boots')return {...o,title:'Shake him off over the mattresses.',hint:'The magnet is stuck on. Get right above them first.'};
  if(p==='dog')return {...o,title:'Put the dog back by his kennel.',hint:'Don’t wake him.'};
  if(p==='own')return {...o,title:this.ride?.boss?'Shake the owner’s car loose.':'Shake your car loose over the drive.',hint:'In one piece, ideally.'};
  return {...o,title:'Hold it all over the crusher.',hint:this.over(PIT,48)?'Say when.':'He’s ready with the plug.'};
 }
 over(at,r){const g=this.yard.rig;return Math.min(dist(g.load,at),dist(g,at))<r;}
 actionLabel(g){
  const p=this.phase,r=this.yard?.rig;if(!FREE.has(p)||!r||r.busy||this.marks.loose!=null||this.marks.done!=null)return '';
  if(LIFTS.has(p))return r.held?'DROP IT':'PICK IT UP';if(p==='when')return this.over(PIT,48)&&this.marks.ready?'SAY WHEN':'';return 'SHAKE IT';
 }
 act(g){
  const l=this.actionLabel(g),y=this.yard,r=y.rig;if(!l)return !!this.cab;if(l==='DROP IT'||l==='PICK IT UP'){r.drop();return true;}
  if(l==='SAY WHEN'){this.enter('crash',g);return true;}
  if(this.cool>0)return true;this.cool=.42;r.shake();y.sound(g,r,'chainRattle',{rate:.9+Math.random()*.25});y.sound(g,r,'clank',{level:.5,rate:.7});y.quake(g,3);y.spark({x:r.load.x,y:r.load.y},r.lift-60,8);
  const p=this.phase,at=this.aim(),far=!this.over(at,p==='own'?64:46);
  if(far){if(p==='boots')this.heckle(y.hands[1],y.overCrusher(r.load,30)?SAYS.notCrusher:SAYS.dangle[this.no=((this.no??-1)+1)%SAYS.dangle.length],1.7);else this.heckle(y.boss,SAYS.nothere[0],1.4);return true;}
  const list=p==='boots'?SAYS.shakes:p==='dog'?SAYS.napShakes:SAYS.ownShakes,who=p==='boots'?y.hands[1]:p==='dog'?y.boss:this.ride?.boss?y.boss:null;this.chat=[];this.say(who,list[this.shook],1.3);const s=y.stuck.find(s=>s.id===p);if(s)s.slack=++this.shook;else this.shook++;if(this.shook>=3)this.marks.loose=this.state.elapsed+.12;return true;
 }
 // ---- What the magnet may and may not have ------------------------------------------------
 wants(i,g){return i.vehicle?true:i.id===this.phase;}
 not(g,i){const y=this.yard;this.heckle(y.boss,SAYS.wrong[this.no=((this.no??-1)+1)%SAYS.wrong.length]);}
 mayCrush(i){return i.id===this.phase&&this.phase!=='caravan';}
 refuse(g,i){const y=this.yard;if(i.id==='caravan'){this.chat=[];this.say(this.tenant,SAYS.occupied[this.occ=((this.occ??-1)+1)%2],1.6);}else this.heckle(y.boss,PLAY.family);}
 grab(g,i){
  if(!super.grab(g,i))return false;const p=this.phase;if(i.id!==p)return true;const say={gold:SAYS.goldUp,muscle:SAYS.muscleUp,caravan:SAYS.caravanUp,icecream:SAYS.lastUp}[p];
  if(p==='icecream')this.yard.singing={x:i.x,y:i.y,k:0};if(say&&this.once(p+'Up')){this.chat=[];this.line=null;this.lines(say,.25,.35);}return true;
 }
 crushed(g,i){
  const y=this.yard,p=this.phase;this.chat=[];this.line=null;if(p==='icecream'){y.crush(g,i,{secs:4.8,cube:false});this.enter('song',g);return;}
  y.crush(g,i,{then:()=>{}});this.marks.done=this.state.elapsed;this.lines(p==='gold'?SAYS.goldOver:SAYS.muscleOver,.25,2.1);
 }
 landed(g,i,rough){if(i.id!=='caravan')return;if(dist(i,PITCH)<52){this.settle={x:i.x,y:i.y,a:i.a,t:0};i.home=true;this.rough=rough;this.enter('steps',g);}else if(!this.talking)this.lines([['boss','Bit further. Next to the digger.',2.2]]);}

 // ---- What the camera looks at ---------------------------------------------------------------
 shot(g,w,h){
  const p=this.phase,e=this.state.elapsed,tall=w<h,y=this.yard;if(!y)return null;const near=(a,b,zw=430,zh=330,dy=0)=>({x:a,y:b+dy,zoom:clamp(Math.min(w/zw,h/zh),.66,1.6),lead:0});
  if(p==='start')return near((g.player.x+y.boss.x)/2,4838,400,330,tall?30:12);
  if(p==='show'){const k=this.marks.walk;if(k==null)return near(tall?9400:9350,4846,tall?430:560,340,tall?20:0);const q=g.player;if(this.marks.in==null)return near(q.x-30,q.y,470,350,tall?20:4);return this.focus(g,w,h,y.item('gold'),.5);}
  if(p==='steps')return near(9128,4930,tall?330:430,330,tall?24:10);
  if(p==='jam')return {x:9366,y:tall?4930:4906,zoom:clamp(Math.min(w/(tall?520:900),h/(h<520?470:600)),.6,1.15),lead:0};
  if(p==='crash')return near(PIT.x+(e>4.6?40:0),5040,tall?400:560,h<520?390:430,tall?10:-6);
  if(p==='song')return near(e>6?9560:9524,5056,tall?330:430,330,tall?16:4);
  if(p==='collect')return near(9548,5024,tall?330:460,340,tall?20:6);
  if(p==='bye'){const a=y.ices;return this.marks.left!=null?near(9570,4952,tall?380:500,350,tall?20:6):near(9556,5010,tall?360:500,350,tall?20:6);}
  const to=this.focus(g,w,h,this.marks.done!=null?PIT:this.aim());if(p==='when'&&!tall&&h<520)to.x-=64;return to;
 }

 // ---- Every frame -------------------------------------------------------------------------------
 step(dt,g){
  const s=this.state,p=s.phase;s.elapsed+=dt;this.clock+=dt;this.hush=(this.hush||0)-dt;if(this.locked){g.time+=dt;g.collisionFX.step(dt);}this.speak(dt);
  if(this.cab&&!g.incidentLocked)Object.assign(g.player,SEAT);const y=this.yard;
  if(LIFTS.has(p))this.lifting(dt,g);else if(STUCK.has(p))this.stuckOn(dt,g);else this['on_'+p](dt,g);
  if(!this.locked)this.tag(dt,g);
  if(this.cab&&this.locked&&p!=='jam'&&p!=='crash'&&p!=='show')this.operate(dt,g);
  if(y.singing&&y.item('icecream')&&this.phase==='icecream'){const i=y.item('icecream');Object.assign(y.singing,{x:i.x,y:i.y-i.z});}
 }
 on_start(dt,g){
  const q=g.player,b=this.yard.boss,m=this.marks;if(g.riding)return;const near=dist(q,b)<96&&q.x>b.x+14;m.set??=near;if(!m.set){m.way??=footRoute(q,TALK,(x,y,r)=>g.worldBlocked(x,y,r),10,12,900)||[TALK];if(m.way.length){if(stroll(q,m.way[0],125,dt))m.way.shift();}else m.set=true;}
  else q.a+=turn(Math.atan2(b.y-q.y,b.x-q.x)-q.a)*Math.min(1,dt*9);
  if((m.set&&this.state.elapsed>.45||this.state.elapsed>4)&&!this.queued)this.talk(g,'start');
 }
 on_show(dt,g){
  const m=this.marks,e=this.state.elapsed,y=this.yard,b=y.boss;y.rig.step(dt,{});
  this.at('off',.1,()=>{b.held=false;y.send(g,b,BOSS.ask,96);});this.at('ask',.5,()=>this.lines(SAYS.show,.3,.1));if(m.walk==null){g.player.a+=turn(PI-g.player.a)*Math.min(1,dt*3);if(m.ask&&!this.talking&&e>1.4){m.walk=e;y.send(g,b,BOSS.work,112);this.lines(SAYS.walk,.25,.3);}return;}
  if(e<m.walk+.5)return;if(m.in==null){if(this.climb(dt,g,118)){m.in=e;y.sound(g,CRANE,'engineCatch',{level:.7});}return;}
  if(e>m.in+.7&&!this.talking){b.busy=false;b.home=BOSS.work;this.slip('gold',g);this.begin(g);}
 }
 lifting(dt,g){
  const y=this.yard,r=y.rig,p=this.phase,m=this.marks,e=this.state.elapsed;this.operate(dt,g);if(this.phase!==p)return;const i=r.held;
  // How he is getting on.
  this.since-=dt;if(i&&this.since<=0&&!r.busy){
   if(i.id==='caravan'){if(r.swinging>30){this.since=2.5;this.chat=[];this.say(this.tenant,SAYS.plates[this.dish=((this.dish??-1)+1)%SAYS.plates.length],1.9);y.sound(g,i,'plates',{rate:.9+Math.random()*.25});}else if(y.overCrusher(r.load,14)&&this.once('grind')){this.say(this.tenant,SAYS.occupied[2],2.2);this.since=2.4;}else if(!this.talking&&this.once('tea')){this.lines(SAYS.tea);this.since=3;}}
   else if(r.swinging>58&&!this.talking){this.since=4;this.heckle(y.boss,SAYS.steady[this.st=((this.st??-1)+1)%SAYS.steady.length],1.5);}
  }
  if(p==='boxvan'&&i?.id==='boxvan'&&!r.busy&&e>.5){this.enter('jam',g);return;}
  // The next one, once this one is a cube.
  if(m.done!=null&&e>m.done+2.6&&!y.pit&&!this.talking){this.slip({gold:'muscle',muscle:'caravan'}[p],g);y.n=STAGE[this.phase];this.begin(g);}
 }
 on_steps(dt,g){
  const e=this.state.elapsed,y=this.yard,v=y.item('caravan'),m=this.marks,q=this.settle;
  if(q){q.t+=dt;const k=ease(q.t/.5);v.x=q.x+(PITCH.x-q.x)*k;v.y=q.y+(PITCH.y-q.y)*k;v.a=q.a+turn(PITCH.a-q.a)*k;}else Object.assign(v,PITCH);
  this.at('rattle',.15,()=>y.sound(g,v,'plates',{level:this.rough>.4?1:.4,rate:1.1}));v.rock=e<1.7?Math.sin(e*21)*(1.7-e)*.018:0;
  this.at('out',1.25,()=>{y.man=y.camper();y.man.held=true;Object.assign(y.man,{x:PITCH.x+20,y:PITCH.y+8,opacity:0});y.sound(g,v,'doorShut',{level:.7,rate:1.2});});
  const c=y.man;if(!c)return;const t=e-1.3,f=clamp(t/.4),home=c.home;if(t<.4){c.x=PITCH.x+20+(home.x-PITCH.x-20)*f;c.y=PITCH.y+8+(home.y-PITCH.y-8)*f;c.lift=Math.sin(f*PI)*9;c.opacity=clamp(f*3);c.a=PI/2;}
  else{c.opacity=1;c.lift=0;const dizzy=clamp(1-(t-.4)/2.6);c.x=home.x+Math.sin(t*5)*7*dizzy;c.a=PI/2+Math.sin(t*4.1)*.9*dizzy-(1-dizzy)*1.35;c.walk=(c.walk||0)+dt*6*dizzy;}
  this.at('ask',2.9,()=>this.lines(SAYS.steps,.35,.1));if(m.ask&&e>4&&!this.talking){m.over??=e;if(e>m.over+.35){c.held=false;c.a=-.05;this.slip('boxvan',g);y.n=3;this.begin(g);}}
 }

 // ---- The red one -------------------------------------------------------------------------------
 // Whatever he came in. If he walked, the owner can lose his instead.
 findRide(g){
  const y=this.yard,c=g.car,v=g.vehicles.filter(v=>!v.mission&&!v.cab&&!v.trailer&&!v.hoisted&&!['lorry','sleigh'].includes(v.model)&&dist(v,CRANE)<1150).sort((a,b)=>(a!==c)-(b!==c)||dist(a,CRANE)-dist(b,CRANE))[0];
  if(!v)return y.item('boss-car');const s=bodyShape(v);return {id:'own',vehicle:v,state:'ground',x:v.x,y:v.y,z:0,a:v.a,L:s.length,W:s.width};
 }
 on_jam(dt,g){
  const e=this.state.elapsed,y=this.yard,r=y.rig,m=this.marks,sound=(k,o)=>y.sound(g,r,k,o);r.high=JAMMED;r.heavy=true;r.goal=dist(r,{x:9352,y:4968})>5&&e<3?{x:9352,y:4968}:null;r.step(dt,{});
  if(!y.stuck){y.stuck=[];const b=r.held;r.held=null;b.state='stuck';y.stuck.push({id:'boxvan',i:b,u:HANG.boxvan[0],v:HANG.boxvan[1],a:HANG.boxvan[2],a0:b.a,t:9,d:1,from:{x:b.x,y:b.y}});}
  y.jam=clamp(e/1.2);
  const fly=(key,at,make)=>this.at('f-'+key,at,()=>{const s=make();if(!s)return;s.t=0;s.id??=key;y.stuck.push(s);});
  this.at('zap',.15,()=>{sound('magnetJam');y.spark(r.load,r.lift,20);y.quake(g,6);});this.at('red',.7,()=>this.lines(SAYS.red,.2,0));this.at('back',.35,()=>{y.boss.home=BOSS.jam;y.send(g,y.boss,BOSS.jam,170,PI+.3);});
  y.junk.forEach((j,n)=>fly('junk'+n,1.9+n*.26,()=>{j.gone=true;return {junk:j,u:j.u,v:j.v,a:j.i*1.3,a0:j.a,from:{x:j.x,y:j.y},d:.62+n%3*.08,small:true};}));
  ['purple','pickup','van','saloon'].forEach((id,n)=>fly(id,3.1+n*.72,()=>{const i=y.item(id);if(!i)return null;i.state='stuck';y.puff(i,10);return {i,u:HANG[id][0],v:HANG[id][1],a:HANG[id][2],a0:i.a,from:{x:i.x,y:i.y},d:.85};}));
  this.at('boots',4.7,()=>{const p=y.hands[1];p.held=true;p.path=null;p.flee=null;this.say(p,SAYS.boots,1.6);sound('spotted',{level:.6});});
  fly('boots',5,()=>{const p=y.hands[1];return {p,u:HANG.boots[0],v:HANG.boots[1],a:0,a0:p.a,from:{x:p.x,y:p.y},d:.9};});
  this.at('nodog',6.3,()=>this.say(y.boss,SAYS.dog,1.5));fly('dog',6.5,()=>{y.dogUp=true;return {dog:true,u:HANG.dog[0],v:HANG.dog[1],a:HANG.dog[2],a0:0,from:{x:KENNEL.x,y:KENNEL.y},d:1.15};});
  this.at('mine',7.9,()=>{const i=this.ride=this.findRide(g);this.rideAt={x:i.x,y:i.y};this.say(i.boss?y.boss:null,i.boss?SAYS.his:SAYS.mine,2);});
  fly('own',8.1,()=>{const i=this.ride;i.state='stuck';if(i.vehicle){i.vehicle.hoisted={x:i.vehicle.x,y:i.vehicle.y,a:i.vehicle.a};i.vehicle.speed=0;g.impacts.clear(i.vehicle);}y.sound(g,r,'skidLong',{level:.8,rate:1.1});const far=dist(i,r),out=i.x>9690;return {i,u:HANG.own[0],v:HANG.own[1],a:HANG.own[2],a0:i.a,from:{x:i.x,y:i.y},via:out?{x:9690,y:4832}:null,d:clamp(far/520,.9,1.9)};});
  this.hanging(dt,g);
  if(m['f-own']&&y.stuck.every(s=>s.t>=s.d)){m.all??=e;this.at('panic',m.all+.35,()=>this.lines(SAYS.panic,.2,0));if(m.panic&&!this.talking&&e>m.all+1.2){r.goal=null;this.slip('boots',g);this.lines(SAYS.down,.2,.1);}}
 }
 // Where everything on the magnet has got to, on its way up or already there.
 hanging(dt,g){
  const y=this.yard,r=y.rig,p=r.load;for(const s of y.stuck||[]){
   const was=s.t;s.t+=dt;const end={x:p.x+s.u*(1+(s.slack||0)*.04),y:p.y-r.lift+s.v+(s.slack||0)*4},f=clamp(s.t/s.d),k=f<1?f*f*(1.6-.6*f):1;
   if(f<1){const a=s.from,b=s.via;if(b&&k<.5){const q=k*2;s.x=a.x+(b.x-a.x)*q;s.y=a.y+(b.y-a.y)*q;}else{const c=b||a,q=b?(k-.5)*2:k;s.x=c.x+(end.x-c.x)*q;s.y=c.y+(end.y-c.y)*q-Math.sin(q*PI)*18;}s.ang=s.a0+turn(s.a-s.a0)*k;if(!s.small&&f<.5&&Math.random()<dt*22)y.puff({x:s.x,y:s.y+8},2);}
   else{s.x=end.x;s.y=end.y;s.ang=s.a+r.ox*.0035*(s.v/40)+(s.slack?Math.sin(this.clock*9+s.u)*.03*s.slack:0);
    if(was<s.d){const big=!s.small&&!s.dog&&!s.p;y.sound(g,r,big?'bigClang':'clank',{level:big?.75:.5,rate:big?.9+Math.random()*.4:1+Math.random()*.7});y.quake(g,big?8:2.5);r.ux-=(s.u>0?1:-1)*(big?46:12);y.spark({x:end.x,y:end.y+r.lift},r.lift,big?10:4);}}
   if(s.p)Object.assign(s.p,{x:s.x,y:s.y+34,a:PI/2});}
 }
 stuckOn(dt,g){
  const y=this.yard,r=y.rig,p=this.phase,m=this.marks,e=this.state.elapsed;this.operate(dt,g);this.hanging(dt,g);
  if(p==='boots'&&!this.talking&&(this.since-=dt)<=0&&m.loose==null){this.since=3.6;const over=y.overCrusher(r.load,20);this.heckle(y.hands[1],over?SAYS.notCrusher:SAYS.dangle[this.dn=((this.dn??-1)+1)%SAYS.dangle.length],2);}
  if(p==='when'){if(this.over(PIT,48)&&!m.ready&&(dist(y.boss,BOSS.pull)<30||e>14)){m.ready=true;this.chat=[];this.line=null;this.lines(SAYS.ready,.2,.1);}else if(!this.over(PIT,48)&&m.ready){m.ready=false;this.line=null;}return;}
  if(m.loose!=null&&e>=m.loose&&!m.fall){const s=y.stuck.find(s=>s.id===p);y.stuck=y.stuck.filter(o=>o!==s);m.fall={s,t:0,from:{x:s.x,y:s.y,a:s.ang}};y.sound(g,r,'clunkOff');r.uy-=30;if(p==='boots'){y.boots=false;y.bootsUp={u:s.u,v:s.v};}}
  if(m.fall){m.fall.t+=dt;if(this['fall_'+p](dt,g,m.fall)){const n={boots:'dog',dog:'own',own:'when'}[p];this.shook=0;this.slip(n,g);this.lines({dog:SAYS.nap,own:this.ride?.boss?SAYS.hisOwn:SAYS.own,when:SAYS.when}[n],.2,.15);}}
 }
 // Out of his boots, and onto somebody's old mattress. Twice.
 fall_boots(dt,g,f){
  const y=this.yard,p=y.hands[1],t=f.t,M=MATTRESS,hops=[[.5,0],[1,34],[1.36,14]];p.falling=true;p.socks=true;let z=0;
  if(t<.5){const k=t/.5;p.x=f.from.x+(M.x-f.from.x)*k;p.y=M.y;z=(M.y-f.from.y-30)*(1-k*k);p.spin=PI+k*PI*1.5;}else if(t<1.36){const n=t<1?1:2,a=hops[n-1][0],b=hops[n][0],k=(t-a)/(b-a);p.x=M.x+Math.sin(t*9)*2;p.y=M.y;z=Math.sin(k*PI)*hops[n][1];p.spin=k*PI*(n===1?2:0);}
  else{const k=clamp((t-1.36)/.5);p.falling=false;p.x=M.x+Math.sin(t*7)*2.4*clamp(2.6-t);p.y=M.y+8*k;z=Math.sin(k*PI)*7;p.a=PI/2+Math.sin(t*7)*.3*clamp(2.6-t);p.spin=0;}
  p.lift=z;for(const [i,h] of [.5,1].entries())this.marks['bo'+i]||t<h||(this.marks['bo'+i]=true,y.sound(g,M,'boing',{level:1-i*.35,rate:1+i*.25}),y.puff(M,8-i*3,'#e9e4d6'),y.quake(g,3));
  if(t>1.9&&!this.marks.said){this.marks.said=true;p.lift=0;this.chat=[];this.line=null;this.lines(SAYS.landed.map(q=>['boots',q,1.9]),.2,0);}
  if(t>4){p.held=false;p.away=true;p.rest=.5;return true;}return false;
 }
 // He comes down on the bonnet, like a leaf.
 fall_dog(dt,g,f){
  const y=this.yard,k=clamp(f.t/1.9),q=ease(k);if(!this.marks.down)y.dog={x:f.from.x+(KENNEL.x-f.from.x)*q+Math.sin(f.t*4.4)*16*(1-k),y:f.from.y+(KENNEL.y-f.from.y)*q,a:Math.sin(f.t*4.4+1)*.24*(1-k),z:clamp((KENNEL.y-f.from.y)*(1-q),0,140)};
  if(k>=1&&!this.marks.down){this.marks.down=true;y.dog=null;y.dogUp=false;y.sound(g,KENNEL,'tin',{level:.6,rate:.8});y.puff(KENNEL,5);this.chat=[];this.line=null;this.lines(SAYS.napDone,.2,.5);}
  return f.t>4.4&&!this.talking;
 }
 fall_own(dt,g,f){
  const y=this.yard,i=this.ride,k=clamp(f.t/.42),m=this.marks;if(!m.at){m.at={x:clamp(y.rig.load.x,DRIVE.x-40,DRIVE.x+18),y:DRIVE.y};}if(!m.down){const h=(m.at.y-f.from.y)*(1-k*k);Object.assign(i,{x:f.from.x+(m.at.x-f.from.x)*k,y:m.at.y,z:h,a:f.from.a+turn(DRIVE.a-f.from.a)*ease(k),state:'falling'});}
  if(k>=1&&!m.down){m.down=f.t;y.sound(g,i,'bigLand',{level:.55,rate:1.5});y.sound(g,i,'boing',{level:.4,rate:.7});y.quake(g,9);y.puff(i,12);Object.assign(i,{x:m.at.x,y:m.at.y,a:DRIVE.a,z:0,state:'ground',squash:.4});
   if(i.vehicle){Object.assign(i.vehicle,{x:i.x,y:i.y,a:i.a,speed:0,vx:0,vy:0});delete i.vehicle.hoisted;y.items=y.items.filter(o=>o!==i);}this.chat=[];this.line=null;this.lines(i.boss?SAYS.hisDone:SAYS.ownDone,.2,.6);}
  return f.t>2.2&&!this.talking;
 }
 // Everything else, all at once.
 on_crash(dt,g){
  const e=this.state.elapsed,y=this.yard,r=y.rig,m=this.marks,b=y.boss;b.held=e<4;r.step(dt,{});r.goal=dist(r,PIT)>3&&e<.9?{...PIT}:null;
  this.at('when',.05,()=>this.say(null,SAYS.now,1.2));if(e<.9)this.hanging(dt,g);b.a+=turn((e<2.4?-.6:.6)-b.a)*Math.min(1,dt*9);b.lift=e>.55&&e<.8?Math.sin((e-.55)/.25*PI)*8:0;
  this.at('pull',.68,()=>{y.plug=1;y.power=0;y.jam=0;y.sound(g,b,'clank',{rate:1.7});y.sound(g,b,'powerDown',{level:.9,rate:1.35});y.spark({x:9420,y:4980},8,12);});
  if(e>=.95&&!m.fell){m.fell=true;m.pile=y.stuck.filter(s=>s.i||s.junk).map((s,n)=>({...s,from:{x:s.x,y:s.y,a:s.ang},wait:n*.016,to:{x:PIT.x+clamp(s.u*.72,-58,58),y:PIT.y+(s.v-40)*.32-(s.small?6:0)}}));y.stuck=null;if(y.bootsUp)m.pile.push({pair:true,small:true,from:{x:r.load.x+y.bootsUp.u,y:r.load.y-r.lift+y.bootsUp.v,a:0},wait:.5,to:{x:PIT.x+4,y:PIT.y-16},a:0});y.bootsUp=null;y.pile=m.pile;}
  if(m.pile)for(const s of m.pile){const k=clamp((e-.95-s.wait)/.36);s.x=s.from.x+(s.to.x-s.from.x)*k;s.y=s.from.y+(s.to.y-s.from.y)*k*k;s.ang=s.from.a+(s.u||0)*.004*k;}
  this.at('bang',1.3,()=>{y.sound(g,PIT,'bigLand',{level:1.1,rate:.95});y.sound(g,PIT,'metalCrash',{level:1.1,rate:.8});y.quake(g,24);y.fling(PIT,46,300);y.puff(PIT,18,'#6f6a63',2.1);});this.at('bang2',1.5,()=>{y.sound(g,PIT,'metalCrash',{level:.8,rate:1.2});y.quake(g,12);y.spark(PIT,12,30);});this.at('bang3',1.82,()=>y.sound(g,PIT,'tin',{level:.7,rate:1.2}));
  this.at('say',2.5,()=>this.lines(SAYS.after,.2,0));this.at('plug',3.6,()=>{y.plug=0;y.power=1;y.sound(g,b,'clank',{rate:1.4});y.sound(g,b,'clunkOn',{level:.5});r.heavy=false;r.high=HIGH;});
  this.at('press',4.1,()=>{for(const id of REST_OF)y.items=y.items.filter(i=>i.id!==id);y.junk=[];y.crush(g,{list:m.pile,color:'#8a7f9a',x:PIT.x,y:PIT.y,a:0,L:120,W:50},{secs:2.6,cube:false,then:()=>{y.pile=null;y.cubes.push({color:'#8a7f9a',big:true,from:{x:PIT.x+64,y:PIT.y},x:PIT.x+64,y:PIT.y,z:0,to:{...BIG_CUBE},t:0});y.sound(g,PIT,'whoosh',{level:.6,rate:.9});}});});
  if(m.press&&e>5&&y.pit)y.pileK=ease(y.pit.k);if(m.press&&!y.pit&&e>8.6){y.pileK=0;b.busy=false;this.slip('icecream',g);y.n=4;this.begin(g);}
 }
 // ---- The last one ---------------------------------------------------------------------------------
 on_song(dt,g){
  const e=this.state.elapsed,y=this.yard,m=this.marks;y.rig.step(dt,{});
  if(y.pit&&m.quiet==null){const k=y.pit.k;if(y.singing)Object.assign(y.singing,{x:PIT.x,y:PIT.y-20,k:clamp(k*1.15)});if(k>=.985){m.quiet=e;y.singing=null;}}
  if(!y.pit&&m.quiet==null)m.quiet=e;if(m.quiet==null)return;const t=e-m.quiet;
  this.at('fin',m.quiet+1.15,()=>{this.say(y.boss,SAYS.finally,1.4);y.rig.goal={...REST};});
  this.at('roll',m.quiet+2.75,()=>{y.sound(g,OUTLET,'castor',{level:.8,rate:1.6});y.song={x:PIT.x+80,y:OUTLET.y,z:0};});if(y.song){const f=ease((t-2.75)/1.35);y.song.x=PIT.x+70+(OUTLET.x-PIT.x-70)*f;if(f>=1)this.at('stop',0,()=>y.sound(g,OUTLET,'clank',{level:.5,rate:1.3}));}
  this.at('again',m.quiet+4.9,()=>{y.singing={x:OUTLET.x,y:OUTLET.y,k:1};y.tune.i=0;y.tune.left=0;});
  this.at('still',m.quiet+6.7,()=>this.say(y.boss,SAYS.still,2.3));this.at('him',m.quiet+7.2,()=>this.arrive(g));if(t>9.4){y.n=5;this.enter('collect',g);}
 }
 arrive(g){const y=this.yard;if(y.ices)return;y.ices=hand('yard-ices',{x:9990,y:4832,a:PI},{kit:'ices',color:'#f3f1ea',trim:'#2f3b46'});y.send(g,y.ices,{x:9530,y:5010,a:0},150);}
 on_collect(dt,g){
  const e=this.state.elapsed,y=this.yard,m=this.marks,q=g.player;y.rig.step(dt,{});this.arrive(g);if(!m.boss){m.boss=true;y.boss.held=false;y.send(g,y.boss,{x:9476,y:4966,a:.6},112);}
  if(!m.down){if(m.out||this.descend(dt,g)){m.down=true;m.way=footRoute(q,{x:9588,y:5010},(x,y2,r)=>g.worldBlocked(x,y2,r),10,12,2000)||[{x:9588,y:5010}];}return;}
  if(m.way.length){if(stroll(q,m.way[0],150,dt))m.way.shift();return;}q.a+=turn(PI-q.a)*Math.min(1,dt*8);
  if(y.ices.there&&y.boss.there){m.set??=e;if(e>m.set+.55)this.talk(g,'collect');}
 }
 on_bye(dt,g){
  const e=this.state.elapsed,y=this.yard,m=this.marks,q=g.player,o=m.o??=y.ices;if(!o||!m.step&&!y.barrow){this.finish(g);return;}
  const path=(p,to)=>footRoute(p,to,(x,y2,r)=>g.worldBlocked(x,y2,r)&&!(x>9606&&y2>4990&&y2<5080),9,10,900)||[to];
  if(!m.step){m.step=1;m.way=path(q,{x:9628,y:5046});}
  // Round to the rollers with the barrow, and back with her on it.
  if(m.step===1){if(m.way.length){if(stroll(q,m.way[0],140,dt))m.way.shift();}else{q.a+=turn(PI/2-q.a)*Math.min(1,dt*10);m.hold=(m.hold||0)+dt;y.barrow.by=q;if(m.hold>.6&&!m.lift){m.lift=e;y.song.carried=true;y.sound(g,OUTLET,'clank',{level:.7});}if(m.lift!=null){const f=clamp((e-m.lift)/.4),b=y.barrow;y.song.x=OUTLET.x+(b.x-OUTLET.x)*f;y.song.y=OUTLET.y+(b.y-OUTLET.y)*f;y.song.z=Math.sin(f*PI)*16+4*f;if(f>=1){m.step=2;m.way=[{x:9626,y:5020},{x:9568,y:5012}];y.song.on=true;}}}}
  else if(m.step===2){if(m.way.length){if(stroll(q,m.way[0],104,dt))m.way.shift();}else{q.a+=turn(PI-q.a)*Math.min(1,dt*9);m.wait=(m.wait||0)+dt;if(!m.said&&m.wait>.35){m.said=true;this.say(o,SAYS.works,2.4);}if(m.wait>2.9){m.step=3;y.barrow.by=o;m.left=e;y.send(g,o,{x:9508,y:4960},84);o.busy=true;}}}
  else{
   // Off he goes. So does the tune.
   if(o.there&&!m.go){m.go=true;y.send(g,o,{x:9990,y:4832,a:0},92);y.leaving=true;this.lines(SAYS.bye,.3,0);}
   const t=e-m.left;q.a+=turn(Math.atan2(o.y-q.y,o.x-q.x)-q.a)*Math.min(1,dt*4);if(m.go&&!this.talking&&!m.yours&&t>4){m.yours=true;this.lines(SAYS.yours,.3,.35);}
   if(m.yours&&!this.talking&&t>7){this.finish(g);return;}
  }
  if(y.singing)Object.assign(y.singing,{k:1,level:clamp(1.15-dist(o,{x:9560,y:5010})/620)*(m.step===3?.9:1)});
 }
}
// ---- And whenever he likes, after that ---------------------------------------------------------------
export class CranePlay extends Operator{
 id='craneplay';digs=true;unsaved=true;
 constructor(){super();this.state={phase:'up',elapsed:0,said:{}};this.count=0;this.who=null;}
 get locked(){return this.phase!=='play';}
 get cinematic(){return false;}
 get fade(){return 0;}
 get tenant(){return this.yard.man;}
 begin(g){this.yard=g.story.two.yard??=new Yard(6);const y=this.yard;y.boss.home=BOSS.after;if(this.phase==='play')this.lines([['boss',PLAY.hello[Math.floor(Math.random()*PLAY.hello.length)],2]],.2,.2);}
 again(g){this.leave(g);g.emit('scene');}
 dialogueDone(){return false;}
 end(g){const y=this.yard,i=y?.rig.held;if(i?.vehicle){delete i.vehicle.hoisted;y.items=y.items.filter(o=>o!==i);}if(y)y.rig.held=null;if(this.cab)this.dismount(g);g.family.hidden=false;}
 leave(g){this.end(g);g.story.two.quest=null;g.resetDrivingInputs?.(true);g.emit('save');}
 objective(g){
  if(this.phase!=='play')return null;const n=g.story.two.state.jobs.crane.crushed||0,held=this.yard.rig.held,v={story:true,act:2,mission:0,oddJob:true,missionTitle:CRANE_JOB,totalSteps:0,step:1,progress:0,kind:'interact',bare:true,title:held?'Drop it in the crusher.':'Crush whatever you like.'};
  return held?{...v,hint:'Or put it down somewhere sensible.',x:PIT.x,y:PIT.y}:{...v,hint:(n?'Crushed so far: '+n+'. ':'')+'Swing back to the ring to climb down.',x:HOME_SPOT.x,y:HOME_SPOT.y,hideWaypoint:true};
 }
 get atHome(){return dist(this.yard.rig.load,HOME_SPOT)<30&&!this.yard.rig.held;}
 actionLabel(){const r=this.yard?.rig;if(this.phase!=='play'||!r||r.busy)return '';return r.held?'DROP IT':this.atHome?'CLIMB DOWN':'PICK IT UP';}
 act(g){const l=this.actionLabel(g);if(!l)return !!this.cab;if(l==='CLIMB DOWN'){this.slip('down',g);return true;}this.yard.rig.drop();return true;}
 wants(i){return !(i.id==='caravan'||i.boss);}
 not(g,i){const y=this.yard;if(i.id==='caravan')this.heckle(y.man,PLAY.man);else this.heckle(y.boss,PLAY.family);}
 mayCrush(i){return !i.vehicle||i.street;}
 refuse(){this.heckle(this.yard.boss,PLAY.family);}
 crushed(g,i){
  const y=this.yard,j=g.story.two.state.jobs.crane;if(i.vehicle){g.access.remove(i.vehicle);delete i.vehicle;}i.street=false;y.crush(g,i,{});j.crushed=(j.crushed||0)+1;this.count++;const n=j.crushed,text=PLAY.tally[n]||(n%2?PLAY.more[(n>>1)%PLAY.more.length]:null);if(text){this.chat=[];this.line=null;this.lines([['boss',text,2.2]],.2,1.9);}g.emit('save');
 }
 shot(g,w,h){if(this.phase!=='play')return null;const r=this.yard.rig;return this.focus(g,w,h,r.held?PIT:null);}
 step(dt,g){
  const s=this.state;s.elapsed+=dt;this.clock+=dt;this.hush=(this.hush||0)-dt;if(this.locked){g.time+=dt;g.collisionFX.step(dt);}this.speak(dt);if(this.cab)Object.assign(g.player,SEAT);
  if(this.phase==='up'){this.yard.rig.step(dt,{});if(this.climb(dt,g,150)){this.slip('play',g);this.begin(g);}}
  else if(this.phase==='down'){this.yard.rig.step(dt,{});if(this.descend(dt,g))this.leave(g);}
  else{this.operate(dt,g);this.tag(dt,g);}
 }
}
// ---- Standing in the yard, wondering where to put it all ----------------------------------------------
export class Scrapman{
 here(g){return !g.interior&&!g.riding&&!!g.story.two.yard&&jobWaiting(g.story.two,'crane');}
 near(g){return this.here(g)&&dist(g.player,g.story.two.yard.boss)<74;}
 talk(g){
  if(g.family.active!=='charlie'){g.emit('extraDialog',{lines:[['Owner','NENE METALS',BRUSH,{exact:true}]]});return true;}
  const two=g.story.two;two.quest=new CraneJob();two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return true;
 }
 // Nobody minds who has a go, once it has been earned.
 canUse(g){const two=g.story.two;return !g.interior&&!g.riding&&!two.duty&&two.phase==='free'&&!!two.yard&&!!two.state.jobs.crane.done&&!g.family.arriving&&!g.wanted&&dist(g.player,CAB)<46;}
 use(g){const two=g.story.two;if(two.quest)two.dropQuest(g);two.quest=new CranePlay();two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return true;}
}

