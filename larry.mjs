// "You Alright, Larry?" Lewis goes in for a truck and some fireworks, and
// accidentally gets a job. The act's story owns this and hands it every
// question while it is running; when it is over it is thrown away.
import {INTERIORS} from './interiors.mjs?v=119';
import {tow,makeTrailer} from './towing.mjs?v=111';
import {startIncident} from './incident.mjs?v=119';
import {evade} from './pedestrian-hop.mjs?v=119';
import {LARRY_LINES,LARRY_SAYS,GOSSIP,PRAISE} from './larry-script.mjs?v=120';
import {LARRY,GATE,OUTSIDE,INSIDE,RUN_UP,BLOCKADE,GATE_GAP,inWorks,FOUNDRY,HOOK,WATCH,YARD_COVER,ROOM,ROOM_WATCH,ROOM_COVER,ROOM_VIEW,DOORWAY,LOOKING_ON,FOREMAN,DRIVER,YARD,FORK_AT,BESIDE,TRUCK_STOP,TRUCK_OUT,FOOT,DROP,SLOTS,CRATES,CLUTTER,WEST_WAY,ICE,CRANE,hookAt,STROLL,PULL_IN,LEWIS_AT,CONES,SET_OFF,SHUTTER,boxesTouch,boxNear,spots,FORK,forkShapes} from './larry-plan.mjs?v=121';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const PHASES=['approach','failed','muse','sneak','caught','wear','dressed','larry','yard','reveal','crate','next','tea','keys','easy','cab','haul','park','cone','passed','tick'];
const FREE=new Set(['approach','sneak','dressed','yard','crate','cab','haul']);
// Loading part-way through a scene starts that scene again from its beginning.
const AGAIN={failed:'approach',caught:'sneak',wear:'sneak',try:'yard',weird:'yard',next:'crate',keys:'tea',easy:'tea',cone:'park',passed:'tick'};
const YARD_UP=new Set(['yard','reveal','crate','next','tea','keys','easy','cab']);
const FORKED=new Set(['reveal','crate','next']),AFTER=new Set(['crate','next','tea','keys','easy','cab','haul']);
// He has the keys: whatever was in the way has been moved.
const OPEN=new Set(['cab','haul','park','cone','passed','tick']);
const GATE_SOLID=[...BLOCKADE,GATE_GAP],RAM=45;
const worker=(id,p,extra={})=>({id,name:'',role:'worker',kit:'hivis',color:'#eb8b39',trim:'#34483f',walk:0,x:p.x,y:p.y,a:p.a||0,...extra});
// A smooth road through the points, walked by distance.
function trackOf(points){
 const out=[];for(let i=0;i<points.length-1;i++){const p=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(points.length-1,i+2)]];
  for(let k=0;k<16;k++){const t=k/16,f=j=>.5*(2*p[1][j]+(p[2][j]-p[0][j])*t+(2*p[0][j]-5*p[1][j]+4*p[2][j]-p[3][j])*t*t+(3*p[1][j]-p[0][j]-3*p[2][j]+p[3][j])*t*t*t);out.push([f(0),f(1)]);}}
 out.push(points.at(-1));const at=[0];for(let i=1;i<out.length;i++)at.push(at[i-1]+Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return {length:at.at(-1),pose(d){d=clamp(d,0,at.at(-1)-.01);let i=1;while(at[i]<d)i++;const t=(d-at[i-1])/(at[i]-at[i-1]),[a,b]=[out[i-1],out[i]];return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(b[1]-a[1],b[0]-a[0])};}};
}
const OUT=trackOf(TRUCK_OUT);
export class Larry{
 constructor(raw=null){
  const phase=PHASES.includes(raw?.phase)?raw.phase:'muse';
  this.state={phase:AGAIN[phase]||phase,elapsed:0,loaded:clamp(Math.floor(raw?.loaded)||0,0,3),said:{...(raw?.said||{})}};
  if(this.state.phase==='crate'&&this.state.loaded>2)this.state.phase='tea';
  // Until he is out of the gate, he starts again from where the lorry stands.
  if(this.state.phase==='haul'&&!this.state.said.out)this.state.phase='cab';
  this.crew=[];this.chat=[];this.aboard=false;this.back=null;
  this.actors=[];this.vehicles=[];this.fork=null;this.rig=null;this.shutter=0;this.line=null;this.marks={};this.clock=0;this.carrying=false;this.rockets=[];this.stock=0;this.flying=null;this.arranged=0;this.queued=false;this.lift=0;this.crashes=null;
 }
 // Hanging about outside is still only free roam.
 get loose(){return this.phase==='approach';}
 get unsaved(){return this.loose||['failed','caught'].includes(this.phase)&&this.back==='approach';}
 get open(){return OPEN.has(this.phase);}
 snapshot(){const s=this.state;return {id:'larry',phase:s.phase==='failed'?this.back:s.phase,loaded:s.loaded,said:{...s.said}};}
 get phase(){return this.state.phase;}
 get mission(){return this.phase==='tick'||this.loose?0:2;}
 get identity(){return this.phase+(this.phase==='crate'?this.state.loaded+(this.carrying?'+':''):'');}
 get locked(){return !FREE.has(this.phase);}
 get cinematic(){return this.locked;}
 get scene(){return this.phase==='tick'?'tick':null;}
 get dressed(){return !['approach','failed','muse','sneak','caught'].includes(this.phase)&&!(this.phase==='wear'&&this.state.elapsed<.5);}
 // He is not getting out of either of these until the job is done.
 get seatLocked(){return FORKED.has(this.phase)||this.phase==='haul';}
 get solo(){return FORKED.has(this.phase);}
 get yardUp(){return YARD_UP.has(this.phase)||this.phase==='haul'&&!this.state.said.out;}
 // The third crate's obstacle course is packed away once it has done its job.
 get clutter(){return this.state.loaded>2&&(this.phase!=='next'||this.state.elapsed>.45)?CLUTTER.filter(b=>!WEST_WAY.includes(b)):CLUTTER;}
 get coning(){return ['park','cone','passed'].includes(this.phase);}
 get fade(){
  const e=this.state.elapsed,p=this.phase;
  if(p==='caught')return e<2.4?clamp((e-1.6)/.5):1-clamp((e-2.6)/.6);
  if(p==='larry')return this.marks.off?clamp((e-this.marks.off)/.5):0;
  if(p==='yard')return 1-clamp((e-.15)/.7);
  if(p==='tea')return this.fresh?1-clamp(e/.5):0;
  if(p==='reveal')return this.marks.still!=null?ease((e-this.marks.still-2.1)/.45):0;
  if(p==='next')return e<.45?clamp((e-.12)/.3):1-clamp((e-.55)/.35);
  if(p==='crate')return this.fresh?1-clamp(e/.5):0;
  if(p==='haul')return this.fresh?1-clamp((e-.1)/.8):0;
  if(p==='park')return e<3.4?clamp(e/.7):1-clamp((e-3.4)/.8);
  if(p==='passed')return clamp((e-6)/.5);
  return p==='tick'?1:0;
 }
 // ---- From one moment to the next --------------------------------------------
 enter(phase,g){this.state.phase=phase;this.state.elapsed=0;this.queued=false;this.marks={};this.line=null;this.chat=[];this.begin(g);g.resetDrivingInputs?.(true);g.emit('save');g.emit('lockInput');}
 // The same, without his hands ever leaving the controls.
 slip(phase,g){this.state.phase=phase;this.state.elapsed=0;this.queued=false;this.marks={};this.fresh=false;g.emit('save');}
 attach(g){this.begin(g,true);}
 begin(g,loading=false){
  const p=this.phase;g.living.offShift=true;this.fresh=false;if(p==='approach'){if(!this.actors.length)this.shift();return;}if(p==='failed')return;
  g.wanted=0;g.cops=[];
  if(this.dressed)g.player.kit='larry';else delete g.player.kit;
  if(['muse','sneak','caught','wear'].includes(p)){if(!this.actors.length||loading)this.shift();if(loading&&p==='sneak'){if(g.interior===ROOM){this.clockOn();Object.assign(g.player,DOORWAY,{walk:0});}else this.stand(g,{...INSIDE,a:PI/2});}this.grace=1.2;}
  else if(['dressed','larry'].includes(p)){this.actors=[];if(p==='dressed'&&loading&&g.interior===ROOM)this.clockOn();if(p==='dressed'&&loading&&g.interior!==ROOM){this.state.phase='larry';return this.begin(g,loading);}}
  if(p==='larry'){if(loading)this.stand(g,{x:FOUNDRY.x,y:FOUNDRY.y+6,a:PI/2});this.actors=[worker('larry-foreman',{x:6262,y:3846,a:PI},{kit:'boss',foreman:true})];}
  if(this.yardUp)this.makeYard(g,loading);
  if(p==='dressed'&&!loading)this.me(LARRY_SAYS.wear,2.4,.15);
  if(p==='yard')this.stand(g,{...YARD,a:-.2});
  if(p==='reveal'){Object.assign(this.fork,FORK_AT,{speed:0,vx:0,vy:0,steer:0});Object.assign(g.player,FORK_AT);this.shutter=0;this.marks.out=0;this.rig=this.makeRig(OUT.pose(-1));if(loading)this.sit(g,this.fork);}
  if(p==='crate'||p==='next')this.setCrate(g,p==='crate');
  if(p==='tea'){this.state.loaded=3;this.aboard=false;this.rig.trailer.load=3;Object.assign(this.fork,{...DROP,x:DROP.x+30,a:PI,speed:0,vx:0,vy:0,steer:0,load:false,raise:0});if(g.car===this.fork)Object.assign(g.player,{x:this.fork.x,y:this.fork.y,a:PI});this.clearWay(g);}
  if(p==='cab'){this.clearWay(g);this.rig.trailer.ramp=loading?0:1;for(const w of this.actors)w.visible=w.driver&&!loading||false;if(loading)this.stand(g,{x:7262,y:5482,a:PI});}
  if(p==='haul')this.setOff(g);
  if(p==='park'&&loading)this.stand(g,{...LEWIS_AT,a:PI});
  if(p==='cone')this.talk(g,'cone','');
  if(p==='passed')g.story.two.pass(LARRY,g);
  if(p==='tick'){this.clear(g);if(this.gone){g.traffic.push(...this.gone);this.gone=null;}this.stand(g,{...LEWIS_AT,a:PI});}
 }
 stand(g,pose){g.inCar=false;g.onBike=false;g.interior=null;g.insideShop=false;g.access.sequence=null;Object.assign(g.player,{walk:0},pose);g.family.heelys.stop();}
 talk(g,key,role){if(this.queued)return;this.queued=true;const lines=LARRY_LINES[key].map(([who,text])=>[who,role,text,{exact:true,...(who==='Lewis'&&this.dressed?{kit:'larry'}:{})}]);lines.at(-1)[3].after='story:a2-larry-'+key;g.emit('extraDialog',{lines});}
 dialogueDone(key,g){
  if(!key.startsWith('larry-'))return false;key=key.slice(6);const p=this.phase;
  if(key==='larry'&&p==='larry')this.marks.off=this.state.elapsed;
  if(key==='tea'&&p==='tea')this.enter('keys',g);
  if(key==='easy'&&p==='easy')this.enter('cab',g);
  if(key==='cone'&&p==='cone')this.enter('passed',g);
  return true;
 }
 sceneDone(kind,g){if(kind==='tick')g.story.two.questDone(g);}
 say(p,text,seconds=2.9){this.line={actor:p,text,left:seconds};}
 // One after another, however many people have something to say. No actor: Lewis.
 tell(actor,text,seconds=2.7,wait=.3){this.chat.push({actor,text,seconds,wait});}
 me(text,seconds=2.6,wait=.3){this.tell(null,text,seconds,wait);}
 mate(n){return this.actors.find(a=>a.id==='larry-mate-'+n);}
 once(key){if(this.state.said[key])return false;this.state.said[key]=true;return true;}
 at(key,when,fn){if(!this.marks[key]&&this.state.elapsed>=when){this.marks[key]=true;fn();}}
 walk(p,to,speed,dt,face){const d=dist(p,to);if(d<2){if(face!==undefined)p.a+=turn(face-p.a)*Math.min(1,dt*8);return true;}const n=Math.min(d,speed*dt);p.a=Math.atan2(to.y-p.y,to.x-p.x);p.x+=Math.cos(p.a)*n;p.y+=Math.sin(p.a)*n;p.walk=(p.walk||0)+n/16;return false;}

 // ---- What is lying about -------------------------------------------------------
 shift(){this.actors=WATCH.map((beat,i)=>worker('larry-watch-'+i,{x:beat[0][0],y:beat[0][1],a:Math.atan2(beat[1][1]-beat[0][1],beat[1][0]-beat[0][0])},{beat:beat.map(([x,y])=>({x,y})),to:1,look:0,covers:YARD_COVER}));
  // Not all setting off on the same foot.
  this.stagger(this.actors);}
 stagger(list){list.forEach((w,i)=>{const f=[.35,.6,.15,.8,.55,.3,.7][i],[a,b]=w.beat;w.x=a.x+(b.x-a.x)*f;w.y=a.y+(b.y-a.y)*f;});}
 // The crew inside: the same idea, in a room full of machinery.
 clockOn(){this.crew=ROOM_WATCH.map((beat,i)=>worker('larry-crew-'+i,{x:beat[0][0],y:beat[0][1],a:Math.atan2(beat[1][1]-beat[0][1],beat[1][0]-beat[0][0])},{beat:beat.map(([x,y])=>({x,y})),to:1,look:0,covers:ROOM_COVER,range:ROOM_VIEW}));this.stagger(this.crew);}
 watchers(g){return g.interior?g.interior===ROOM?this.crew:[]:this.actors;}
 // Nobody's parked car is left between the lorry and the road.
 clearWay(g){
  let n=0;const way=v=>v.x>6640&&v.x<7270&&v.y>3180&&v.y<4080;
  for(const v of [...g.vehicles,...g.bikes])if(!v.temporary&&way(v)){Object.assign(v,{x:7330+n%5*62,y:3400-Math.floor(n/5)*110,a:-PI/2,speed:0});g.impacts.clear(v);n++;}
  for(const v of [...g.access.cars])if(way(v)&&!v.mission&&!v.cab)g.access.remove(v);
 }
 car(model,pose,color,name){return {x:pose.x,y:pose.y,a:pose.a,key:'street-'+model,type:'traffic',model,color,name,temporary:true,mission:true,speed:0,hp:100};}
 add(g,v){if(!g.access.cars.includes(v))g.access.cars.push(v);if(v.trailer&&!g.access.cars.includes(v.trailer))g.access.cars.push(v.trailer);return v;}
 makeRig(pose){const cab=this.car('lorry',pose,'#2f6f8f','Transporter'),bed=makeTrailer(cab,{color:'#5d6a72'});Object.assign(bed,{flat:true,mission:true,load:0,ramp:0});return cab;}
 // Behind a fade: the yard, the people in it, and nobody else's car.
 makeYard(g,loading){
  if(this.fork&&!loading)return;if(this.fork)this.clear(g);
  const spot=v=>v.x>6640&&v.x<7900&&v.y>4600&&v.y<5560;let n=0;
  for(const v of [g.rs3,g.clio,g.panda,g.skyline,g.kart,g.bicycle,g.motocross])if(v&&spot(v)&&!(v===g.skyline&&!g.treasure.unlocked)){Object.assign(v,{x:7150+n%4*90,y:3410-Math.floor(n/4)*90,a:-PI/2,speed:0});n++;}
  for(const v of [...g.access.cars])if(spot(v)&&!v.mission&&!v.cab)g.access.remove(v);
  g.access.onFootLoan=false;
  const c=g.clock,h=c.display/60;if(c.mode==='dynamic'&&(h<8.5||h>14.5)){c.minutes=600;c.update(0,false);}
  this.actors=[worker('larry-foreman',FOREMAN,{kit:'boss',foreman:true}),...LOOKING_ON.map((p,i)=>worker('larry-mate-'+i,p,{face:p.a,home:p})),worker('larry-stroller',{x:STROLL.x1,y:STROLL.y},{stroller:true}),worker('larry-driver',DRIVER,{kit:'cap',color:'#5b7f9c',driver:true,visible:AFTER.has(this.phase)})];
  if(this.phase==='yard')Object.assign(this.actors[0],{x:YARD.x-42,y:YARD.y+16,a:0});else if(this.learning)Object.assign(this.actors[0],BESIDE);
  this.fork=this.add(g,this.car('forklift',FORK_AT,'#efb52f','Forklift'));
  if(AFTER.has(this.phase)){this.shutter=1;this.park(g);}
 }
 park(g){this.rig=this.makeRig(TRUCK_STOP);Object.assign(this.rig.trailer,{load:this.state.loaded,ramp:1});this.add(g,this.rig);}
 sit(g,v){const own=g.car;g.access.sequence=null;if(!own?.temporary)g.access.lastOwned=g.activeVehicle;g.interior=null;g.onBike=false;g[v.key]=v;g.access.onFootLoan=false;g.seatVehicle(v);}
 drop(g,v){
  if(!v)return;for(const q of [v,v.trailer])if(q){const i=g.access.cars.indexOf(q);if(i>=0)g.access.cars.splice(i,1);g.impacts.clear(q);g.collisionFX.clear(q);}
  if(g[v.key]===v){delete g[v.key];if(g.activeVehicle===v.key){g.activeVehicle=g.access.lastOwned;g.inCar=false;}}g.access.onFootLoan=false;
 }
 clear(g){this.drop(g,this.fork);this.drop(g,this.rig);this.fork=this.rig=null;this.actors=[];this.rockets=[];}
 end(g){this.clear(g);g.living.offShift=false;delete g.player.kit;}
 setCrate(g,now){
  this.carrying=false;this.fresh=now;if(!now)return;this.aboard=false;this.fork.raise=0;
  this.driven=this.steered=0;const {fork}=CRATES[Math.min(2,this.state.loaded)];Object.assign(this.fork,fork,{speed:0,hp:100,steer:0,vx:0,vy:0,load:false,panels:undefined});this.rig.trailer.load=this.state.loaded;
  if(!g.inCar||g.car!==this.fork)this.sit(g,this.fork);Object.assign(g.player,{x:fork.x,y:fork.y,a:fork.a});this.lift=0;this.safe=.6;this.clock=this.state.loaded===2?1.1:0;
 }
 get crate(){return CRATES[Math.min(2,this.state.loaded)].crate;}

 // ---- The forklift ----------------------------------------------------------------
 bed(){return this.rig?[{x:this.rig.x,y:this.rig.y,w:90,h:46,a:this.rig.a},{x:this.rig.trailer.x,y:this.rig.trailer.y,w:186,h:50,a:this.rig.trailer.a}]:[];}
 // Something hard, somebody, or a wall: whatever the forklift is touching.
 touching(g,p,loaded){
  const shapes=forkShapes(p,loaded),all=[...this.clutter,...(this.rig&&g.access.cars.includes(this.rig)?this.bed():[])];
  for(const b of all)for(const s of shapes)if(boxesTouch(s,b))return b;
  if(loaded){for(const w of this.actors)if(w.visible!==false&&!w.minding)for(const s of shapes)if(boxNear(s,w.x,w.y,7))return w;
   if(this.state.loaded===2){const h=hookAt(this.clock);for(const s of shapes)if(boxNear(s,h.x,h.y,CRANE.r-3))return {...h,hook:true};}}
  for(const s of shapes){const c=Math.cos(s.a),n=Math.sin(s.a);for(const [u,v] of [[1,1],[1,0],[1,-1],[0,1],[0,-1],[-1,1],[-1,0],[-1,-1]])if(g.isBlocked(s.x+c*u*s.w/2-n*v*s.h/2,s.y+n*u*s.w/2+c*v*s.h/2,1))return {wall:true};}
  return null;
 }
 drive(dt,input,g){
  if(!FORKED.has(this.phase)||!g.inCar||g.car!==this.fork)return false;
  if(this.aboard)return this.along(dt,input,g);
  const f=this.fork,loaded=this.carrying,top=loaded?112:138;
  const want=clamp((input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),-1,1);
  f.steer=(f.steer||0)+clamp(want-(f.steer||0),-3.6*dt,3.6*dt);
  if(input.down||input.brake)f.speed=f.speed>4?Math.max(0,f.speed-300*dt):input.down&&!input.brake?Math.max(-72,f.speed-120*dt):Math.min(0,f.speed+300*dt);
  else if(input.up)f.speed=Math.min(top,f.speed+(f.speed<0?300:105)*dt);
  else f.speed-=Math.sign(f.speed)*Math.min(Math.abs(f.speed),130*dt);
  if(f.speed>top)f.speed-=Math.min(f.speed-top,160*dt);
  // Push right and the back end goes right, so the forks go left.
  const ice=((f.x-ICE.x)/ICE.rx)**2+((f.y-ICE.y)/ICE.ry)**2<1,was={x:f.x,y:f.y,a:f.a};
  const a=f.a-f.steer*f.speed/FORK.radius*dt*(ice?.72:1),front={x:f.x+Math.cos(f.a)*FORK.axle,y:f.y+Math.sin(f.a)*FORK.axle};
  const k=1-Math.exp(-(ice?1.5:22)*dt);f.vx=(f.vx||0)+(Math.cos(a)*f.speed-(f.vx||0))*k;f.vy=(f.vy||0)+(Math.sin(a)*f.speed-(f.vy||0))*k;
  f.x=front.x+f.vx*dt-Math.cos(a)*FORK.axle;f.y=front.y+f.vy*dt-Math.sin(a)*FORK.axle;f.a=turn(a);f.ice=ice;
  const hit=this.touching(g,f,loaded),moved=dist(f,was);
  if(hit){
   // It cannot get any more stuck than it already was.
   const before=this.touching(g,was,loaded);
   if(!before||loaded){Object.assign(f,was,{vx:0,vy:0});}
   if(loaded&&this.safe<=0){this.boom(g,hit);return true;}
   if(Math.abs(f.speed)>22){g.emit('a2Sound',{kind:'clank'});}f.speed=before?f.speed*.5:-Math.sign(f.speed)*Math.min(20,Math.abs(f.speed)*.25);
  }
  this.safe=Math.max(0,(this.safe||0)-dt);
  if(f.speed<-6){this.beep=(this.beep||0)-dt;if(this.beep<=0){this.beep=.62;g.emit('a2Sound',{kind:'reversing'});}}else this.beep=.12;
  Object.assign(g.player,{x:f.x,y:f.y,a:f.a});g.distance+=moved;this.driven=(this.driven||0)+moved;this.steered=Math.abs(want)>.3&&Math.abs(f.speed)>14?(this.steered||0)+dt:0;
  if(this.phase==='crate')this.lifting(dt,g);
  return true;
 }
 lifting(dt,g){
  const f=this.fork,tip={x:f.x+Math.cos(f.a)*FORK.reach,y:f.y+Math.sin(f.a)*FORK.reach};
  if(!this.carrying){
   if(dist(tip,this.crate)<25){this.carrying=true;f.load=true;this.lift=1;this.safe=.35;f.speed=Math.min(f.speed,50);g.emit('a2Sound',{kind:'hoist'});}
   return;
  }
  this.gossip(f);
  if(tip.x<FOOT.x+12&&tip.x>FOOT.x-60&&Math.abs(tip.y-FOOT.y)<24&&Math.abs(turn(f.a-PI))<.75)this.climb(g);
 }
 // Up the ramp. From here the sides of the deck keep him straight.
 climb(g){
  this.aboard=true;const f=this.fork,c=g.access.cars,i=c.indexOf(f);if(i>=0)c.push(...c.splice(i,1));f.vx=f.vy=0;f.speed=Math.min(f.speed,70);g.emit('a2Sound',{kind:'clank'});
 }
 // Along the flatbed to wherever there is room, and set it down.
 along(dt,input,g){
  const f=this.fork,to=SLOTS[this.state.loaded]+FORK.reach,was=f.x,top=74;
  const want=clamp((input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),-1,1);f.steer=(f.steer||0)+clamp(want-(f.steer||0),-3.6*dt,3.6*dt);
  if(input.down||input.brake)f.speed=f.speed>4?Math.max(0,f.speed-300*dt):input.down&&!input.brake?Math.max(-60,f.speed-120*dt):0;
  else if(input.up)f.speed=Math.min(top,f.speed+(f.speed<0?300:105)*dt);
  else f.speed-=Math.sign(f.speed)*Math.min(Math.abs(f.speed),130*dt);
  if(f.speed>top)f.speed-=160*dt;
  f.x-=f.speed*dt;const roll=Math.min(1,Math.abs(f.speed)*dt*.05);f.y+=(TRUCK_STOP.y+f.steer*3-f.y)*roll;f.a=PI+turn(f.a-PI)*(1-roll)-f.steer*f.speed*dt*.0012;
  f.raise=clamp((FOOT.x+40-f.x)/70);const moved=Math.abs(f.x-was);Object.assign(g.player,{x:f.x,y:f.y,a:f.a});g.distance+=moved;
  if(f.speed<-6){this.beep=(this.beep||0)-dt;if(this.beep<=0){this.beep=.62;g.emit('a2Sound',{kind:'reversing'});}}else this.beep=.12;
  // Thought better of it, and backed off again.
  if(f.x>FOOT.x+70){this.aboard=false;f.raise=0;this.safe=.4;f.vx=Math.cos(f.a)*f.speed;f.vy=Math.sin(f.a)*f.speed;return true;}
  if(f.x<=to){f.x=to;this.land(g);}
  return true;
 }
 // What the others make of Larry, as he goes by.
 gossip(f){
  const n=this.state.loaded,{route,trailer}=GOSSIP[n],say=list=>list.forEach(([who,text],i)=>this.tell(this.mate(who),text,2.5,i?.25:0));
  if(n===2&&f.x>6948&&f.y>5284&&f.x<7060&&this.once('easy'))this.me(LARRY_SAYS.easy,2.2,0);
  const by=this.mate(route[0][0]);if(by&&dist(f,by)<(n===2?190:215)&&(n!==2||f.x>7040)&&this.once('route'+n))say(route);
  if(dist(f,this.mate(4))<215&&this.once('trailer'+n))say(trailer);
 }
 land(g){
  this.state.loaded++;this.carrying=false;this.fork.load=false;this.fork.speed=0;this.rig.trailer.load=this.state.loaded;g.emit('a2Sound',{kind:'landed'});g.emit('a2Sound',{kind:'found'});
  this.enter('next',g);const n=this.state.loaded;if(n<3)this.tell(this.actors.find(a=>a.foreman),PRAISE[n-1],2.2,.9);
 }
 boom(g,hit){
  this.line=null;this.chat=[];this.struck=hit;const f=this.fork;if(hit?.role){hit.walk=0;hit.lift=0;}
  g.destroyed={id:f.key,age:0,pose:{x:f.x+Math.cos(f.a)*30,y:f.y+Math.sin(f.a)*30,a:f.a}};f.hp=0;f.load=false;g.emit('vehicleExplosion');g.emit('a2Sound',{kind:'fireworks'});startIncident(g,'wasted');
 }
 // The wasted screen has had its moment: back to whatever he was doing.
 again(g){
  g.destroyed=null;g.repair=null;g.arrested=false;g.interior=null;g.wanted=0;g.cops=[];
  if(this.phase==='haul'){this.drop(g,this.rig);this.rig=null;this.state.elapsed=0;this.setOff(g);this.fresh=true;}
  else if(!FORKED.has(this.phase)){g.emit('scene');g.clearGhost();return;}
  else{this.state.phase='crate';this.state.elapsed=9;this.setCrate(g,true);this.fresh=false;}
  g.resetDrivingInputs(true);g.clearGhost();g.emit('scene');g.emit('save');
 }

 // ---- The transporter -------------------------------------------------------------
 setOff(g){
  const out=!!this.state.said.out;this.state.loaded=3;this.drop(g,this.rig);if(out){this.drop(g,this.fork);this.fork=null;this.actors=[];}
  this.rig=this.makeRig(out?SET_OFF:TRUCK_STOP);this.fresh=true;Object.assign(this.rig.trailer,{load:3,ramp:0});this.add(g,this.rig);this.sit(g,this.rig);this.crashes=g.crashes;
 }
 // Every knock sets something off.
 knocks(dt,g){
  this.jolt=Math.max(0,(this.jolt||0)-dt);const hit=g.crashes>this.crashes;this.crashes=g.crashes;
  if(hit&&!this.jolt&&!g.destroyed){this.jolt=1.6;const b=this.rig.trailer;for(let i=0;i<2;i++)this.rockets.push({x:b.x-Math.cos(b.a)*(20+i*34),y:b.y-Math.sin(b.a)*(20+i*34),a:-PI/2+(i?.5:-.4)+(g.rng()-.5)*.5,age:-i*.24,hue:[350,45,190,285][Math.floor(g.rng()*4)]});g.emit('a2Sound',{kind:'whizz'});}
 }

 // ---- Objectives and buttons --------------------------------------------------------
 objective(g){
  const v={story:true,act:0,mission:2,missionTitle:LARRY,totalSteps:4,kind:'interact'},n=this.state.loaded,p=this.phase;
  if(p==='approach'){if(g.interior)return null;return {story:true,act:2,mission:0,missionTitle:'Grand Theft Grandma',available:true,kind:'interact',title:'Get into Nene Works.',hint:g.riding?'The gate’s blocked. Park up outside and go in on foot.':'Slip between the vans. Don’t let the workers see you.',x:INSIDE.x,y:INSIDE.y};}
  if(p==='muse')return {...v,step:1,progress:.03,title:'Sneak into the steelworks.',hint:'Stay out of the workers’ sight.',x:FOUNDRY.x,y:FOUNDRY.y};
  if(p==='sneak'){const at=g.interior==='nene-metalworks'?{x:HOOK.stand.x,y:HOOK.stand.y,room:'nene-metalworks'}:g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:{x:FOUNDRY.x,y:FOUNDRY.y};
   return {...v,step:1,progress:.05,title:g.interior==='nene-metalworks'?'Find something to wear.':'Sneak into the steelworks.',hint:g.interior?'They’re keeping an eye out in here too.':'Stay out of the workers’ sight. Use the stacks to hide.',...at};}
  if(p==='dressed')return {...v,step:1,progress:.2,title:'Go back outside.',hint:'Walk like you’re on the clock.',...INTERIORS['nene-metalworks'].exit,room:'nene-metalworks'};
  if(p==='yard')return {...v,step:2,progress:.25,kind:'car',title:'Get in the forklift.',hint:'How hard can it be?',x:this.fork.x,y:this.fork.y};
  if(p==='crate'||p==='next'){const at=this.aboard?{x:SLOTS[Math.min(2,n)]-8,y:TRUCK_STOP.y}:this.carrying?DROP:this.crate;return {...v,step:3,progress:.35+n*.13,title:'Load the fireworks. Don’t bump anything.',hint:'Crate '+Math.min(3,n+1)+' of 3. '+(this.aboard?'Along to the far end.':this.carrying?'Up the ramp, forks first.':this.learning?'It steers from the back: the wrong way round.':'Steers the wrong way round, remember.'),x:at.x,y:at.y};}
  if(p==='cab')return {...v,step:4,progress:.75,kind:'car',title:'Get in the transporter.',hint:'Before anybody asks.',x:this.rig.x,y:this.rig.y};
  if(p==='haul'&&!this.state.said.out)return {...v,step:4,progress:.78,kind:'drive',title:'Drive out of the front gate.',hint:'Nice and steady. The back end takes its time.',x:7030,y:3560};
  if(p==='haul')return {...v,step:4,progress:.82,kind:'drive',title:'Park the transporter on the bridge.',hint:'Half-way across. It’s long, it’s slow and it’s full of fireworks.',x:PULL_IN.x,y:PULL_IN.y};
  return null;
 }
 near(g,v,r=84){return !g.riding&&!g.interior&&dist(g.player,v)<r;}
 actionLabel(g){
  if(this.locked||g.access.sequence)return '';
  if(this.phase==='sneak'&&g.interior==='nene-metalworks'&&dist(g.player,HOOK.stand)<52)return 'WEAR';
  if(this.phase==='yard'&&this.near(g,this.fork))return 'GET IN THE FORKLIFT';
  if(this.phase==='cab'&&this.near(g,this.rig,104))return 'GET IN THE TRANSPORTER';
  return '';
 }
 act(g){
  const label=this.actionLabel(g);if(!label)return false;
  if(label==='WEAR'){this.enter('wear',g);return true;}
  const v=label.endsWith('FORKLIFT')?this.fork:this.rig;if(!g.access.begin(v,true))this.sit(g,v);return true;
 }
 onEnterInterior(id,g){if(id===ROOM&&this.phase==='sneak'){this.clockOn();this.grace=1.2;}}
 onLeaveInterior(id,g){if(id==='nene-metalworks'&&this.phase==='dressed'){this.crew=[];this.enter('larry',g);}else if(id===ROOM){this.crew=[];this.grace=1.2;}}
 doorShut(id){return this.phase!=='muse'&&id!=='nene-metalworks'&&!['sneak'].includes(this.phase);}
 blocked(x,y,r){
  if(this.yardUp&&x>6700&&y>4600&&x<7520&&y<5560)for(const b of this.clutter)if(boxNear(b,x,y,r))return true;
  return false;
 }

 // ---- What the camera looks at ---------------------------------------------------------
 cameraTarget(g,w,h){
  const e=this.state.elapsed,p=this.phase,tall=w<h;
  // Him, then right across the yard to the door he wants, then back to him.
  if(p==='muse'){const k=ease((e-5.1)/1.7)-ease((e-9)/1.5);return {x:INSIDE.x+(FOUNDRY.x-INSIDE.x)*k,y:INSIDE.y+(tall?40:6)+(FOUNDRY.y-20-INSIDE.y)*k,zoom:clamp(Math.min(w/600,h/420),.6,1.15),lead:0};}
  if(p==='larry'){const f=this.actors[0]||g.player;return {x:(g.player.x+f.x)/2,y:g.player.y+(tall?40:22),zoom:clamp(Math.min(w/420,h/330),.8,1.6),lead:0};}
  if(p==='reveal'){const k=ease((e-1.6)/5),r=this.rig||SHUTTER;return {x:7760+(TRUCK_STOP.x+150-7760)*k,y:5170+(5390-5170)*k+(tall?30:0),zoom:clamp(Math.min(w/620,h/460),.55,1.1),lead:0};}
  if(FORKED.has(p)&&this.fork){
   const f=this.fork,small=h<520,zoom=clamp(Math.min(w/(tall?560:900),h/500),.62,1.1);
   return {x:f.x+Math.cos(f.a)*80,y:f.y+Math.sin(f.a)*(small?46:80)+(tall?46:12),zoom,lead:0};
  }
  if(['tea','keys','easy'].includes(p))return {x:7470,y:5420+(tall?40:10),zoom:clamp(Math.min(w/640,h/430),.58,1.2),lead:0};
  if(this.coning){return {x:LEWIS_AT.x-46,y:LEWIS_AT.y+(tall?70:30),zoom:clamp(Math.min(w/540,h/400),.62,1.3),lead:0};}
  return null;
 }
 // Up at the top wall, with space over his head for what he has to say.
 roomView(g,w,h){
  if(g.interior!==ROOM||this.phase!=='wear'&&(this.phase!=='dressed'||this.state.elapsed>3.2))return null;
  return {x:w<h?g.player.x:500,y:Math.min(g.player.y+24,240),zoom:clamp(Math.min((w-36)/1000,(h-120)/720),.75,1.4)};
 }
 voices(g){return this.line?[{actor:this.line.actor||g.actor,...(this.line.actor?{}:{player:true}),text:this.line.text,id:'larry-'+this.line.text}]:[];}

 // ---- Every frame -----------------------------------------------------------------------
 idle(dt){this.clock+=dt;}
 step(dt,g){
  if(this.coning)for(const c of g.traffic)if(c.x>7300&&c.x<9900&&c.y<1500)c.pause=Math.max(c.pause||0,.3);
  const s=this.state,p=s.phase,sound=kind=>g.emit('a2Sound',{kind});s.elapsed+=dt;this.clock+=dt;const e=s.elapsed;if(this.locked)g.time+=dt;
  if(this.line&&(this.line.left-=dt)<=0)this.line=null;
  if(!this.line&&this.chat.length&&(this.chat[0].wait-=dt)<=0){const q=this.chat.shift();this.say(q.actor,q.text,q.seconds);}
  if(this.grace>0)this.grace-=dt;
  if(this.fork)this.fork.empty=!(g.inCar&&g.car===this.fork);
  for(const r of this.rockets)r.age+=dt;this.rockets=this.rockets.filter(r=>r.age<1.9);
  if(p==='approach')this.approach(dt,g);
  else if(p==='failed'){if(e>1)this.at('told',0,()=>g.emit('missionFailed',{reason:'The gate’s blocked. Park up outside and slip past on foot.'}));}
  else if(p==='muse'){
   for(const w of this.actors)this.patrol(w,dt);const q=g.player;q.a+=turn((e<5.1?PI/2:PI*.95)-q.a)*Math.min(1,dt*5);
   this.at('one',.45,()=>this.say(null,LARRY_SAYS.muse[0],2.5));this.at('two',3.15,()=>this.say(null,LARRY_SAYS.muse[1],2.1));if(e>10.6)this.enter('sneak',g);
  }
  else if(p==='sneak')this.sneak(dt,g,sound);
  else if(p==='caught')this.caught(dt,g,sound);
  else if(p==='dressed'){for(const w of this.crew)this.patrol(w,dt);}
  else if(p==='wear'){
   for(const w of this.crew)this.patrol(w,dt);
   this.at('zip',.25,()=>sound('zip'));this.at('on',.5,()=>{g.player.kit='larry';sound('found');});
   g.player.a=-PI/2+(e>.35&&e<.95?(e-.35)/.6*PI*2:0);g.player.lift=e>.5&&e<.9?Math.sin((e-.5)/.4*PI)*9:0;if(e>1.35){g.player.lift=0;this.enter('dressed',g);}
  }
  else if(p==='larry')this.mistaken(dt,g,sound);
  else if(p==='yard'){this.yardLife(dt,g,true);if(g.inCar&&g.car===this.fork){this.enter('reveal',g);}}
  else if(p==='reveal')this.reveal(dt,g,sound);
  else if(p==='crate'){this.mind(dt,g);this.yardLife(dt,g);}
  else if(p==='next'){this.yardLife(dt,g);if(e>.5){const said=this.chat;this.enter(this.state.loaded>=3?'tea':'crate',g);this.chat=said;this.fresh=true;}}
  else if(p==='tea')this.tea(dt,g,sound);
  else if(p==='keys')this.keys(dt,g,sound);
  else if(p==='easy'){if(e>.5)this.talk(g,'easy','');}
  else if(p==='cab'){const d=this.actors.find(a=>a.driver);if(d&&d.visible){d.off??=[{x:7108,y:5492},{x:7108,y:5300},{x:7112,y:4650}];if(!d.off.length)d.visible=false;else if(this.walk(d,d.off[0],78,dt))d.off.shift();}if(g.inCar&&g.car===this.rig){this.slip('haul',g);this.crashes=g.crashes;}}
  else if(p==='haul'){
   this.knocks(dt,g);const c=this.rig;c.trailer.ramp=Math.max(0,(c.trailer.ramp||0)-dt/1.1);
   if(!s.said.out&&c.trailer.y<3500){s.said.out=true;this.drop(g,this.fork);this.fork=null;this.actors=[];g.emit('save');}
   if(g.inCar&&g.car===c&&e>1&&dist(c,PULL_IN)<96&&Math.abs(c.speed)<22)this.enter('park',g);}
  else if(p==='park')this.parking(dt,g,sound);
  else if(p==='passed'){if(e>6.6)this.enter('tick',g);}
 }
 // Up and down his beat, with a look round at each end.
 patrol(w,dt){
  if(w.look>0){w.look-=dt;w.a+=Math.cos((1.7-w.look)*3.6)*dt*1.15;if(w.look<=0)w.to=1-w.to;return;}
  const q=w.beat[w.to],to=Math.atan2(q.y-w.y,q.x-w.x),off=turn(to-w.a);
  if(Math.abs(off)>.06){w.a+=clamp(off,-2.3*dt,2.3*dt);if(Math.abs(off)>.5)return;}
  if(this.walk(w,q,50,dt))w.look=1.7;
 }
 // Outside, before anything has started. He can come and go as he likes.
 approach(dt,g){
  for(const w of this.actors)this.patrol(w,dt);
  if(g.interior||!larryNear(g,1450)){g.story.two.dropQuest(g);return;}
  if(g.wanted||g.arrested){this.seen=0;return;}
  if(this.ram(dt,g))return;this.look(dt,g);
  const p=g.player;if(this.phase==='approach'&&!g.riding&&!g.access.sequence&&inWorks(p)&&p.y>3624)this.enter('muse',g);
 }
 // Driven at the vans: that is the end of that go.
 ram(dt,g){
  const c=g.actor,w=this.was;if(!g.riding||g.access.sequence||g.destroyed||g.incidentLocked){this.was=null;return false;}
  this.was={x:c.x,y:c.y,c};if(!w||w.c!==c||!dt)return false;const vx=(c.x-w.x)/dt,vy=(c.y-w.y)/dt,v=Math.hypot(vx,vy);if(v<RAM||v>1200)return false;
  const hit=GATE_SOLID.find(b=>boxNear(b,c.x+vx*.035,c.y+vy*.035,g.onBike?14:26));if(!hit)return false;
  this.back=this.phase;this.ride=c;g.crash(clamp((c.hp??100)-15,0,8),{closing:v});c.speed=0;const by=this.actors.reduce((a,b)=>dist(a,GATE)<dist(b,GATE)?a:b);
  this.enter('failed',g);by.look=2;by.a=Math.atan2(c.y-by.y,c.x-by.x);this.say(by,LARRY_SAYS.van,1.6);return true;
 }
 retry(g){
  if(this.phase!=='failed')return false;const c=this.ride||g.actor;Object.assign(c,RUN_UP,{speed:0,hp:100,vx:0,vy:0,panels:undefined});g.impacts.clear(c);g.clearGhost();Object.assign(g.player,{x:c.x,y:c.y,a:c.a});
  this.ride=this.was=null;this.enter(this.back||'approach',g);this.back=null;g.emit('scene');return true;
 }
 sneak(dt,g,sound){
  for(const w of this.watchers(g))this.patrol(w,dt);
  // Changed his mind and gone somewhere else entirely.
  if(!g.interior&&dist(g.actor,GATE)>1900){g.story.two.dropQuest(g);return;}
  if(!g.interior&&this.ram(dt,g))return;this.look(dt,g);
 }
 // Is anybody looking at him?
 look(dt,g){
  const p=g.actor,list=this.watchers(g);if(!list.length||this.grace>0){this.seen=0;for(const w of list)w.sees=false;return;}
  const by=g.interior?list.find(w=>spots(w,p)):!inWorks(p)?null:g.riding?list.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b):list.find(w=>spots(w,p));
  this.seen=by&&!(g.access.sequence)?(this.seen||0)+dt:Math.max(0,(this.seen||0)-dt*2);for(const w of list)w.sees=w===by;
  if(by&&this.seen>(g.riding?.35:.17)){this.by=by;this.back=this.phase;if(g.riding){const c=g.actor;c.speed=0;this.ride=c;}this.enter('caught',g);}
 }
 caught(dt,g,sound){
  const w=this.by||this.actors[0],e=this.state.elapsed,room=g.interior===ROOM;this.at('sting',0,()=>{sound('caught');this.say(w,LARRY_SAYS.oi,2.3);});
  if(e<2.1){w.a+=turn(Math.atan2(g.player.y-w.y,g.player.x-w.x)-w.a)*Math.min(1,dt*9);if(e>.4&&dist(w,g.player)>40)this.walk(w,g.player,120,dt);w.lift=e<.3?Math.sin(e/.3*PI)*8:0;}
  this.at('back',2.2,()=>{
   // Whatever he drove in on goes back outside with him.
   if(g.riding&&this.ride)Object.assign(this.ride,{x:7330,y:3400,a:-PI/2,speed:0});this.ride=null;if(room){Object.assign(g.player,DOORWAY,{walk:0});g.family.heelys.stop();this.clockOn();}else{this.stand(g,{...(this.back==='approach'?OUTSIDE:INSIDE),a:PI/2});this.shift();}g.emit('scene');this.line=null;this.by=null;this.seen=0;});
  if(e>2.7){this.enter(this.back||'sneak',g);this.back=null;this.grace=1.2;}
 }
 mistaken(dt,g,sound){
  const e=this.state.elapsed,f=this.actors[0],q=g.player,to={x:q.x+42,y:q.y+3};
  if(this.marks.off!=null){if(e-this.marks.off>.6)this.enter('yard',g);return;}
  if(e<.5)g.player.a=PI/2;this.at('alert',.35,()=>{sound('alert');f.alert=true;this.say(f,'LARRY!',2);});if(e>.6)g.player.a+=turn(0-g.player.a)*Math.min(1,dt*10);
  if(e>.95){f.alert=e<1.5;if(this.walk(f,to,182,dt,PI)&&e>2)this.talk(g,'larry','NENE WORKS');}
 }
 // The wanderer, the hook, and people getting out of the way when he is on foot.
 yardLife(dt,g,foot=false){
  const blocked=this.carrying;
  for(const w of this.actors){
   if(w.visible===false)continue;if(foot&&evade(g,w,dt,(x,y)=>!g.isBlocked(x,y,8)))continue;
   if(w.stroller){w.dir??=1;w.x+=w.dir*STROLL.speed*dt;w.walk+=STROLL.speed*dt/16;w.a=w.dir>0?0:PI;if(w.x>STROLL.x2)w.dir=-1;if(w.x<STROLL.x1)w.dir=1;}
   else if(g.riding){const want=Math.atan2(g.actor.y-w.y,g.actor.x-w.x);w.a+=turn(want-w.a)*Math.min(1,dt*2.4);}
  }
  if(this.phase==='yard'){const f=this.actors[0];if(!f.hop)this.walk(f,{x:YARD.x-46,y:YARD.y+60},60,dt,-.9);}
  else if(blocked!==undefined){const f=this.actors[0];if(!f.minding&&dist(f,FOREMAN)>3&&!this.carrying)Object.assign(f,{x:FOREMAN.x,y:FOREMAN.y});}
 }
 // The boss keeps an eye on Larry until he has got the hang of it, then goes
 // back to his spot. Nobody walks into the forks: he steps out of the way.
 mind(dt,g){
  const f=this.actors[0],k=this.fork;if(this.learning)f.minding=true;if(!f.minding)return;
  if(this.driven>16&&this.steered>.28&&this.once('weird'))LARRY_SAYS.weird.forEach(([who,text],i)=>this.tell(who==='me'?null:f,text,2.3,i?.25:0));
  if(f.hop||evade(g,f,dt,(x,y)=>!g.isBlocked(x,y,8)))return;
  const chat=this.line||this.chat.length;
  if(this.learning){if(dist(f,BESIDE)>3)this.walk(f,BESIDE,60,dt);return;}
  if(chat){const by=[[-84,0],[-70,-70],[-70,70],[70,70],[92,0],[0,-92],[50,-84]].map(([x,y])=>({x:k.x+x,y:k.y+y})).find(q=>!g.isBlocked(q.x,q.y,12));if(by&&dist(f,k)>116)this.walk(f,by,150,dt);else f.a+=turn(Math.atan2(k.y-f.y,k.x-f.x)-f.a)*Math.min(1,dt*6);}
  else if(this.walk(f,FOREMAN,105,dt))f.minding=false;
 }
 get learning(){return this.phase==='crate'&&!this.state.loaded&&!this.state.said.weird||this.phase==='reveal';}
 reveal(dt,g,sound){
  const e=this.state.elapsed,m=this.marks,r=this.rig,bed=r.trailer;
  this.at('up',.7,()=>sound('shutterUp'));this.shutter=ease((e-.7)/2.3);
  if(e>2.5&&m.out<OUT.length){
   const left=OUT.length-m.out,pace=Math.min(150,34+(e-2.5)*90,16+left*.9);m.out=Math.min(OUT.length,m.out+pace*dt);const q=OUT.pose(m.out);Object.assign(r,q,{speed:pace});tow(g,r,true);this.at('rev',2.5,()=>sound('diesel'));
  }
  if(m.out>=OUT.length){m.still??=e;r.speed=0;Object.assign(r,TRUCK_STOP);
   this.at('air',m.still+.1,()=>sound('airBrake'));this.at('ramp',m.still+.5,()=>sound('rampDown'));bed.ramp=ease((e-m.still-.5)/1.2);
   const d=this.actors.find(a=>a.driver);if(e>m.still+.7){if(!m.outside){m.outside=true;Object.assign(d,{visible:true,x:r.x-6,y:r.y+34,a:PI/2});}this.walk(d,DRIVER,60,dt,-.7);}
   if(e>m.still+2.6){Object.assign(bed,{ramp:1});this.straighten();this.add(g,r);this.enter('crate',g);this.fresh=true;Object.assign(this.actors[0],BESIDE);}
  }
 }
 straighten(){const r=this.rig,b=r.trailer,fresh=this.makeRig(TRUCK_STOP).trailer;for(const k of ['x','y','a','hx','hy'])b[k]=fresh[k];}
 // The horn goes, and that is that.
 tea(dt,g,sound){
  const e=this.state.elapsed,d=this.actors.find(a=>a.driver),f=this.actors.find(a=>a.foreman);
  this.at('horn',.7,()=>sound('teaHorn'));this.at('shout',1.5,()=>this.say(f,'TEA BREAK!',2.6));
  this.at('down',1.6,()=>{const k=this.fork;this.stand(g,{x:k.x+8,y:k.y+34,a:PI/2});g.activeVehicle=g.access.lastOwned;delete g[k.key];g.emit('door',{kind:'vehicle',entering:false});});
  if(e>2.3)for(const [i,w] of this.actors.entries()){if(w.driver||w.visible===false)continue;const over=w.x<7170?{x:7112,y:4650}:{x:7560,y:4660};w.way??=w.foreman?[{x:7640,y:5470},{x:7600,y:5300},over]:w.stroller?[{x:7440,y:5250},{x:7560,y:5200},over]:[over];if(!w.way.length){w.visible=false;continue;}if(this.walk(w,w.way[0],84+i*5,dt))w.way.shift();}
  const at={x:g.player.x-44,y:g.player.y+4};d.way??=[{x:7300,y:5486},at];
  if(e>2.6){if(d.way.length>1){if(this.walk(d,d.way[0],96,dt))d.way.shift();}else if(this.walk(d,at,96,dt,0)&&e>4.4)this.talk(g,'tea','NENE WORKS');if(e>3)g.player.a+=turn(Math.atan2(d.y-g.player.y,d.x-g.player.x)-g.player.a)*Math.min(1,dt*7);}
 }
 keys(dt,g,sound){
  const e=this.state.elapsed,d=this.actors.find(a=>a.driver);for(const w of this.actors)if(!w.driver&&w.way?.length&&this.walk(w,w.way[0],90,dt))w.way.shift();
  this.at('throw',.15,()=>sound('keys'));const f=clamp((e-.15)/.7);this.flying=f<1?{x:d.x+(g.player.x-d.x)*f,y:d.y+(g.player.y-d.y)*f,z:Math.sin(f*PI)*34,a:f*9}:null;
  this.at('catch',.85,()=>{sound('caughtKeys');});if(e>.9)this.walk(d,{x:7300,y:5488},84,dt);if(e>1.9)this.enter('easy',g);
 }
 // Whoever was on the bridge has got across it by the time the lights come up.
 holdBack(g){const on=c=>c.x>7980&&c.x<9130&&c.y<1080;this.gone=g.traffic.filter(on);g.traffic=g.traffic.filter(c=>!on(c));}
 // Backing up, somewhere behind the black. Then two cones.
 parking(dt,g,sound){
  const e=this.state.elapsed,p=g.player;
  for(const t of [.8,1.45,2.1])this.at('beep'+t,t,()=>sound('reversing'));this.at('crunch',2.6,()=>sound('landed'));
  this.at('set',.75,()=>{this.clear(g);this.arranged=0;this.holdBack(g);this.stand(g,{...LEWIS_AT,a:PI});g.emit('scene');});
  if(e<4)return;const i=this.arranged;
  if(i<2){const q=CONES[i];if(this.walk(p,{x:q.x+16,y:q.y},128,dt,PI)){this.wait=(this.wait||0)+dt;if(this.wait>.16){this.wait=0;this.arranged++;sound('cone');}}return;}
  if(this.walk(p,{x:CONES[1].x+44,y:CONES[1].y-10},110,dt,PI)){this.pause=(this.pause||0)+dt;if(this.pause>.5)this.enter('cone',g);}
 }
}
export const larryNear=(g,r)=>g.family.active==='lewis'&&!g.interior&&!g.circuit.active&&!g.custody.active&&!g.adventure.busy&&dist(g.actor,GATE)<r;
export const larryReady=g=>!g.family.arriving&&!g.wanted&&!g.arrested&&!g.incident&&larryNear(g,1150);
export {INSIDE as LARRY_GATE,LARRY};

