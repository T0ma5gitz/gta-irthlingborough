// "Do Not Pull." Isaac goes to find out how to turn a town off, and gets
// further in than anybody should. The act's story owns this and hands it every
// question while it is running; when it is over it is thrown away.
import {INTERIORS} from './interiors.mjs?v=125';
import {startIncident} from './incident.mjs?v=125';
import {Errand} from './errand.mjs?v=122';
import {ISAAC_LINES,ISAAC_SAYS,OVERHEARD_BELOW,LOOKS_AT} from './isaac-script.mjs?v=123';
import {DO_NOT_PULL,AT_GATE,OUTSIDE_GAP,INSIDE_GAP,VENT_STAND,inCompound,nearPower,NEARLY,FENCE_LINE,YARD_WATCH,YARD_BLOCKS,DOOR,DOOR_SIDE,LEVER_STAND,LANDED,STEVE_AT,DAVE_IN,WALK_OFF,VAN_IN,VAN_OUT,HOP_OUT,WAITING} from './isaac-plan.mjs?v=122';
import {POWER_GAP,POWER} from './power-plan.mjs?v=122';
import {HOT_VENTS,WEAK_VENTS,VENT_CHECKS,VENT_END,VENT_FAN,TALK_AT,ventHeat,TOO_HOT} from './power-rooms.mjs?v=122';
import {spots} from './larry-plan.mjs?v=125';
const LINE=DO_NOT_PULL,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const PHASES=['approach','gate','fence','squeeze','peek','sneak','caught','vents','overheard','fan','creak','landed','control','nudge','out','keypad','steve','dave','face','sorry','leave','home','ask','told','passed','tick'];
const FREE=new Set(['approach','fence','sneak','vents','fan','control','out']);
// Loading part-way through a scene starts that scene again from its beginning.
const AGAIN={gate:'fence',squeeze:'fence',peek:'sneak',caught:'fence',overheard:'vents',fan:'vents',creak:'landed',nudge:'control',keypad:'out',dave:'steve',face:'steve',sorry:'steve',leave:'home',ask:'home',told:'home',passed:'tick'};
const YARD=new Set(['approach','gate','fence','squeeze','peek','sneak','caught']);
const VENTS=new Set(['vents','overheard','fan','creak']),HALL=new Set(['landed','control','nudge','out','keypad','steve','dave','face','sorry','leave']);
const FOUND=new Set(['steve','dave','face','sorry','leave']),HOME=new Set(['home','ask','told','passed']);
const VENT_ROOM='power-vents',HALL_ROOM='power-station';
const nearLine=(p,path)=>{let best=1/0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1));best=Math.min(best,Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t));}return best;};
// Points walked by distance, for the camera and the van.
function trackOf(points,smooth=false){
 const out=smooth?[]:points.slice();if(smooth){for(let i=0;i<points.length-1;i++){const p=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(points.length-1,i+2)]];for(let k=0;k<12;k++){const t=k/12,f=j=>.5*(2*p[1][j]+(p[2][j]-p[0][j])*t+(2*p[0][j]-5*p[1][j]+4*p[2][j]-p[3][j])*t*t+(3*p[1][j]-p[0][j]-3*p[2][j]+p[3][j])*t*t*t);out.push([f(0),f(1)]);}}out.push(points.at(-1));}
 const at=[0];for(let i=1;i<out.length;i++)at.push(at[i-1]+Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return {length:at.at(-1),pose(d){d=clamp(d,0,at.at(-1)-.01);let i=1;while(at[i]<=d&&i<at.length-1)i++;const t=(d-at[i-1])/(at[i]-at[i-1]||1),[a,b]=[out[i-1],out[i]];return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(b[1]-a[1],b[0]-a[0])};}};
}
const ALONG=trackOf(FENCE_LINE),IN=trackOf(VAN_IN,true),AWAY=trackOf(VAN_OUT,true);
const worker=(id,p,extra={})=>({id,name:'',role:'worker',kit:'hivis',color:'#f08a24',trim:'#34483f',walk:0,x:p.x,y:p.y,a:p.a||0,...extra});
export class Isaac extends Errand{
 id='isaac';who='isaac';
 constructor(raw=null){
  super();const phase=PHASES.includes(raw?.phase)?raw.phase:'fence';
  this.state={phase:AGAIN[phase]||phase,elapsed:0,check:clamp(Math.floor(raw?.check)||0,0,VENT_CHECKS.length-1),times:Math.max(0,Math.floor(raw?.times)||0),said:{...(raw?.said||{})}};
  this.actors=[];this.crew=[];this.rockets=[];this.chat=[];this.line=null;this.marks={};this.clock=0;this.queued=false;this.seen=0;this.grace=0;this.strain=WEAK_VENTS.map(()=>0);this.hurt=null;this.dark=0;this.van=null;this.gone=null;this.looked=null;this.pulled=0;
 }
 // Hanging about outside is still only free roam.
 get loose(){return this.phase==='approach';}
 get unsaved(){return this.loose;}
 get open(){return false;}
 snapshot(){const s=this.state;return {id:'isaac',phase:s.phase,check:s.check,times:s.times,said:{...s.said}};}
 get mission(){return this.phase==='tick'||this.loose?0:3;}
 get identity(){return this.phase==='sneak'||this.phase==='peek'?'sneak':this.phase;}
 get locked(){return !FREE.has(this.phase);}
 get cinematic(){return this.locked;}
 get scene(){return {tick:'tick',keypad:'keypad',face:'face'}[this.phase]||null;}
 get seatLocked(){return false;}
 get solo(){return false;}
 get ventBroken(){return HALL.has(this.phase)||HOME.has(this.phase)||this.phase==='tick';}
 get doorOpen(){return FOUND.has(this.phase)?ease((this.phase==='steve'?this.state.elapsed-.1:1)/.32):0;}
 get doorHeld(){return HALL.has(this.phase)?1-this.doorOpen:0;}
 get fade(){
  const e=this.state.elapsed,p=this.phase;
  if(p==='caught')return clamp((e-1.7)/.45);
  if(p==='fence')return this.fresh?1-clamp((e-.1)/.5):0;
  if(p==='creak')return clamp((e-1.72)/.1);
  if(p==='landed')return 1-clamp((e-.12)/.3);
  if(p==='vents')return this.fresh?1-clamp(e/.5):0;
  if(p==='leave')return ease((e-1.7)/.9);
  if(p==='home')return 1-clamp((e-.25)/.8);
  if(p==='passed')return clamp((e-6)/.5);
  return p==='tick'?1:0;
 }
 // ---- From one moment to the next ----------------------------------------------
 begin(g,loading=false){
  const p=this.phase;g.living.offShift=true;this.fresh=false;
  if(YARD.has(p)&&!this.actors.length)this.shift();if(p==='approach')return;
  g.wanted=0;g.cops=[];
  if(loading&&p==='fence'&&(g.interior||dist(g.player,POWER_GAP)<70||inCompound(g.player)))this.stand(g,{...OUTSIDE_GAP,a:-PI/2});
  if(p==='sneak'){if(loading)this.stand(g,{...INSIDE_GAP,a:-PI/2});this.grace=1.2;}
  if(VENTS.has(p)){this.actors=[];if(loading||g.interior!==VENT_ROOM)this.inVent(g);}
  if(HALL.has(p)){
   this.actors=[];const at=p==='landed'?{...LANDED,a:PI/2}:p==='out'&&loading?{...DOOR_SIDE,a:PI}:FOUND.has(p)?{...DOOR_SIDE,a:PI}:{...LANDED,a:PI/2};
   if(g.interior!==HALL_ROOM||p==='landed'||loading)this.indoors(g,HALL_ROOM,at);
   if(FOUND.has(p))this.pair(p);
  }
  if(p==='steve')Object.assign(g.player,DOOR_SIDE,{walk:0});
  if(p==='landed')this.shake(g,'ventCrash');
  if(p==='sorry')this.talk(g,'sorry','');
  if(HOME.has(p))this.atHome(g);
  if(p==='ask')this.talk(g,'ask','');
  if(p==='told')this.talk(g,'told','');
  if(p==='passed')g.story.two.pass(DO_NOT_PULL,g);
  if(p==='tick'){this.clear(g);this.stand(g,{...HOP_OUT[1],a:PI/2});}
 }
 indoors(g,room,pose){g.inCar=false;g.onBike=false;g.access.sequence=null;g.interior=room;g.insideShop=false;g.shopReturn=INTERIORS[room].door;Object.assign(g.player,{walk:0},pose);g.emit('scene');}
 inVent(g){const c=VENT_CHECKS[this.state.check],next=VENT_CHECKS[this.state.check+1]||VENT_END;this.indoors(g,VENT_ROOM,{x:c.x,y:c.y,a:Math.atan2(next.y-c.y,next.x-c.x)});this.strain.fill(0);this.hurt=null;this.fresh=true;}
 shake(g,kind){g.emit('a2Sound',{kind});}
 talk(g,key,role){if(this.queued)return;this.queued=true;const lines=ISAAC_LINES[key].map(([who,text,kit])=>[who,role,text,{exact:true,...(kit?{kit}:{})}]);lines.at(-1)[3].after='story:a2-isaac-'+key;g.emit('extraDialog',{lines});}
 dialogueDone(key,g){
  if(!key.startsWith('isaac-'))return false;key=key.slice(6);const p=this.phase;
  if(key==='steve'&&p==='steve')this.enter('dave',g);
  if(key==='dave'&&p==='dave')this.enter('face',g);
  if(key==='sorry'&&p==='sorry')this.enter('leave',g);
  if(key==='ask'&&p==='ask')this.marks.beat=this.state.elapsed;
  if(key==='told'&&p==='told')this.enter('passed',g);
  return true;
 }
 sceneDone(kind,g){
  if(kind==='tick')g.story.two.questDone(g);
  if(kind==='keypad'&&this.phase==='keypad'){const ok=this.cracked;this.cracked=false;this.enter(ok?'steve':'out',g);}
  if(kind==='face'&&this.phase==='face')this.enter('sorry',g);
 }

 // ---- Who is about ----------------------------------------------------------------
 shift(){this.actors=YARD_WATCH.map((beat,i)=>worker('isaac-watch-'+i,{x:beat[0][0],y:beat[0][1],a:Math.atan2(beat[1][1]-beat[0][1],beat[1][0]-beat[0][0])},{beat:beat.map(([x,y])=>({x,y})),to:1,look:0,covers:YARD_BLOCKS}));this.stagger(this.actors);}
 pair(p){
  this.steve=worker('steve',{...STEVE_AT,a:0},{kit:'bluehat',color:'#f08a24'});this.dave=worker('dave',{...(p==='steve'||p==='dave'?DAVE_IN[0]:DAVE_IN.at(-1)),a:-PI/2});
  this.dave.visible=p!=='steve';this.crew=[this.steve,this.dave];
 }
 end(g){this.clear(g);g.living.offShift=false;}
 clear(g){this.actors=[];this.crew=[];this.van=null;g.family.hidden=false;if(this.gone){g.traffic.push(...this.gone);this.gone=null;}}

 // ---- Objectives and buttons --------------------------------------------------------
 objective(g){
  const p=this.phase,v={story:true,act:0,mission:3,missionTitle:LINE,totalSteps:4,kind:'interact'};
  if(p==='approach'){if(g.interior)return null;return {story:true,act:2,mission:0,missionTitle:'Grand Theft Grandma',available:true,kind:'interact',title:'Get into the power station.',hint:g.riding?'Park up by the main gate.':'Try the main gate.',...AT_GATE};}
  if(p==='fence')return {...v,step:1,progress:.05,title:'Find a way in.',hint:'Follow the fence.',x:POWER_GAP.x,y:POWER_GAP.y+22};
  if(p==='sneak')return {...v,step:1,progress:.12,title:'Find a way into the building.',hint:'That vent looks loose. Don’t let the workers see you.',...VENT_STAND};
  if(p==='vents'||p==='fan')return {...v,step:2,progress:.25+.06*this.state.check,title:'Find the control room.',hint:'Glowing vents burn. Wobbly ones don’t last.',...VENT_END,room:VENT_ROOM,...(p==='fan'||!this.state.said.talk?{hideWaypoint:true}:{})};
  if(p==='control')return {...v,step:3,progress:.6,title:'Work out how to turn the power off.',hint:'There must be a switch somewhere.',...LEVER_STAND,room:HALL_ROOM};
  if(p==='out')return {...v,step:4,progress:.75,title:'Get out.',hint:'The door’s locked. There’s a keypad.',...DOOR_SIDE,room:HALL_ROOM};
  return null;
 }
 actionLabel(g){
  if(this.locked||g.access.sequence||g.riding)return '';const p=this.phase,q=g.player;
  if((p==='approach'||p==='fence')&&!g.interior&&!g.wanted&&dist(q,OUTSIDE_GAP)<34)return 'SQUEEZE';
  if(p==='sneak'&&!g.interior&&dist(q,VENT_STAND)<44)return 'CRAWL IN';
  if(p==='vents'&&g.interior===VENT_ROOM&&this.state.said.talk&&dist(q,VENT_END)<54)return 'LOOK';
  if(p==='control'||p==='out'){
   if(dist(q,DOOR_SIDE)<46)return p==='out'?'USE THE KEYPAD':'TRY THE DOOR';
   if(p==='control'&&dist(q,{x:1206,y:130})<82&&q.y<190)return 'NUDGE';
   if(this.thing(q))return 'LOOK';
  }
  return '';
 }
 thing(q){return LOOKS_AT.map(o=>({o,d:dist(q,o)})).filter(({d})=>d<58).sort((a,b)=>a.d-b.d)[0]?.o||null;}
 act(g){
  const label=this.actionLabel(g);if(!label)return false;
  if(label==='SQUEEZE')this.enter('squeeze',g);
  else if(label==='CRAWL IN'){this.shake(g,'ventOpen');this.state.check=0;g.enterInterior(VENT_ROOM);}
  else if(label==='NUDGE')this.enter('nudge',g);
  else if(label==='USE THE KEYPAD')this.enter('keypad',g);
  else if(label==='TRY THE DOOR'){this.shake(g,'rattle');this.say(null,ISAAC_SAYS.door,2.8);}
  else if(this.phase==='vents'){this.slip('fan',g);this.say(null,ISAAC_SAYS.fan,2.6);}
  else{const o=this.thing(g.player);this.looked=o.id;this.say(null,o.text,2.6);g.player.a=o.y>200&&o.id!=='servers'?-PI/2:o.id==='servers'?0:-PI/2;}
  return true;
 }
 onEnterInterior(id,g){if(id===VENT_ROOM&&this.phase==='sneak'){this.enter('vents',g);this.fresh=true;}}
 // Back out the way he came.
 onLeaveInterior(id,g){if(id===VENT_ROOM&&VENTS.has(this.phase)){this.enter('sneak',g);Object.assign(g.player,VENT_STAND,{a:PI/2});this.grace=1.6;}}
 doorShut(id){return !(id===VENT_ROOM&&this.phase==='sneak');}
 // Nobody strolls through the gap while there is a button for it.
 blocked(x,y,r){return ['approach','fence','sneak'].includes(this.phase)&&Math.abs(x-POWER_GAP.x)<30&&Math.abs(y-POWER_GAP.y)<r+4;}
 walls(x,y,r){return HALL.has(this.phase)&&this.doorOpen<.9&&Math.abs(x-DOOR.x)<DOOR.w/2+r&&Math.abs(y-DOOR.y)<DOOR.h/2+r;}
 drive(){return false;}
 retry(){return false;}
 // The wasted screen has had its moment: back to the last place he was safe.
 again(g){
  // Anything that goes wrong outside is just the ordinary sort of wrong.
  if(!VENTS.has(this.phase)){const id=g.destroyed?.id??null;g.story.two.dropQuest(g);return g.respawnVehicle(id);}
  g.destroyed=null;g.repair=null;g.arrested=false;g.wanted=0;g.cops=[];
  this.state.phase='vents';this.state.elapsed=0;this.inVent(g);
  g.resetDrivingInputs(true);g.clearGhost();g.emit('scene');g.emit('save');
 }

 // ---- What the camera looks at --------------------------------------------------------
 cameraTarget(g,w,h){
  const e=this.state.elapsed,p=this.phase,tall=w<h,q=g.player;
  if(p==='gate'){
   // Him, then along the fence and round the corner, then back to him.
   const k=ease((e-2.9)/2.6)-ease((e-6.6)/1.5),at=ALONG.pose(ALONG.length*k),off=1-clamp(k*3);
   return {x:at.x+(q.x-at.x)*off,y:at.y+(q.y-at.y)*off+(tall?40:10),zoom:clamp(Math.min(w/600,h/420),.6,1.15),lead:0};
  }
  if(p==='squeeze')return {x:POWER_GAP.x,y:POWER_GAP.y+(tall?40:8),zoom:clamp(Math.min(w/380,h/300),.9,1.7),lead:0};
  if(p==='peek'){const k=ease((e-.5)/1.7)-ease((e-3.2)/1.4);return {x:q.x+(VENT_STAND.x-q.x)*k,y:q.y+(VENT_STAND.y-10-q.y)*k+(tall?40:6),zoom:clamp(Math.min(w/600,h/420),.6,1.15),lead:0};}
  if(HOME.has(p))return {x:3112,y:5128+(tall?46:14),zoom:clamp(Math.min(w/600,h/400),.62,1.3),lead:0};
  return null;
 }
 roomView(g,w,h){
  const p=this.phase,tall=w<h;
  if(p==='overheard')return {x:TALK_AT.x+(tall?0:20),y:TALK_AT.y+(h<520?-4:18),zoom:clamp(Math.min(w/430,h/330),.9,1.6)};
  if(p==='creak')return {x:VENT_END.x,y:VENT_END.y+10,zoom:clamp(Math.min(w/430,h/340),.9,1.6)};
  if(p==='landed')return {x:CRASH_AT.x-10,y:CRASH_AT.y-14,zoom:clamp(Math.min(w/480,h/330),.85,1.5)};
  if(p==='nudge')return {x:1120,y:h<520?152:176,zoom:clamp(Math.min(w/400,h/320),.95,1.7)};
  if(p==='control'||p==='out'||p==='keypad'){const zoom=clamp(Math.min((w-24)/640,(h-60)/330),.85,1.4),half=w/2/zoom;return {x:half*2>660?934:clamp(g.player.x,604+half,1264-half),y:184+(h<520?0:20),zoom};}
  if(FOUND.has(p))return {x:618,y:h<520?258:246,zoom:clamp(Math.min(w/420,h/330),.9,1.6)};
  return null;
 }

 // ---- Every frame -----------------------------------------------------------------------
 step(dt,g){
  const s=this.state,p=s.phase,sound=kind=>g.emit('a2Sound',{kind});s.elapsed+=dt;this.clock+=dt;const e=s.elapsed,q=g.player;if(this.locked)g.time+=dt;
  this.speak(dt);if(this.grace>0)this.grace-=dt;
  if(p==='approach')this.approach(dt,g);
  else if(p==='gate'){
   for(const w of this.actors)this.patrol(w,dt);
   if(e<.9)this.walk(q,{x:10149,y:AT_GATE.y+20},110,dt,PI);else q.a+=turn((e<2.6?PI:PI*.6)-q.a)*Math.min(1,dt*7);if(e>.95&&e<1.5)q.x=10149-Math.max(0,Math.sin((e-.95)*17))*4;this.at('rattle',.9,()=>sound('rattle'));this.at('say',1.7,()=>this.say(null,ISAAC_SAYS.gate,1.9));
   if(e>8.2)this.enter('fence',g);
  }
  else if(p==='fence')this.fence(dt,g);
  else if(p==='squeeze'){
   for(const w of this.actors)this.patrol(w,dt);this.at('mesh',.15,()=>sound('mesh'));this.at('mesh2',.75,()=>sound('mesh'));
   // In a bit, stuck a bit, then all at once.
   const k=e<.25?0:e<.7?ease((e-.25)/.45)*.42:e<1.05?.42+Math.sin((e-.7)*36)*.015:.42+ease((e-1.05)/.35)*.58;
   Object.assign(q,{x:OUTSIDE_GAP.x+(e>.7&&e<1.05?Math.sin(e*40)*1.5:0),y:OUTSIDE_GAP.y+(INSIDE_GAP.y-OUTSIDE_GAP.y)*k,a:-PI/2+Math.sin(e*21)*.16*(e>.25&&e<1.3?1:0),walk:e*9});
   if(e>1.5)this.enter(this.once('peek')?'peek':'sneak',g);
  }
  else if(p==='peek'){for(const w of this.actors)this.patrol(w,dt);if(e>4.7)this.enter('sneak',g);}
  else if(p==='sneak'){
   for(const w of this.actors)this.patrol(w,dt);if(!g.interior&&!nearPower(g.player)){g.story.two.dropQuest(g);return;}
   this.look(dt,g);
  }
  else if(p==='caught')this.caught(dt,g,sound);
  else if(p==='vents')this.crawl(dt,g,sound);
  else if(p==='overheard'){
   q.a+=turn(Math.atan2(TALK_AT.y-q.y,TALK_AT.x-q.x)-q.a)*Math.min(1,dt*4);
   for(const [when,who,text,long] of OVERHEARD_BELOW)this.at('t'+when,when,()=>this.say({x:TALK_AT.x+(who?13:-13),y:TALK_AT.y-2},text,long));
   if(e>11.8){s.said.talk=true;s.check=VENT_CHECKS.length-1;this.slip('vents',g);g.emit('lockInput');}
  }
  // He has had a look. The vent makes its mind up once he turns back.
  else if(p==='fan'){this.crawl(dt,g,sound,true);const away=dist(q,VENT_END);if(e>1.3&&(away>66||e>16)&&q.x>VENT_END.x-46){this.enter('creak',g);}else if(q.x<=VENT_END.x-46)this.enter('creak',g);}
  else if(p==='creak'){
   this.at('c1',0,()=>sound('creak'));this.at('c2',.75,()=>sound('creak'));this.at('c3',1.35,()=>sound('buckle'));q.lift=0;q.a+=Math.sin(e*31)*dt*(e>1?3:.6);
   if(e>1.85)this.enter('landed',g);
  }
  else if(p==='landed'){
   if(e>1.7&&e<2.1)q.lift=Math.sin((e-1.7)/.4*PI)*10;else q.lift=0;if(e>1.7)q.a+=turn(PI*.5+(e<2.9?Math.sin((e-1.7)*7)*1.1:0)-q.a)*Math.min(1,dt*10);
   this.at('dust',.9,()=>sound('dustOff'));this.at('say',2.7,()=>this.say(null,ISAAC_SAYS.landed,2.9));if(e>4.6){this.slip('control',g);g.emit('lockInput');}
  }
  else if(p==='nudge')this.nudge(dt,g,sound);
  else if(p==='steve'){
   this.at('door',.1,()=>sound('doorSlide'));this.at('alert',.5,()=>{sound('alert');this.steve.alert=true;});if(e>1.5)this.steve.alert=false;q.lift=e>.5&&e<.8?Math.sin((e-.5)/.3*PI)*9:0;q.a+=turn(PI-q.a)*Math.min(1,dt*10);
   if(e>1.25){q.lift=0;this.talk(g,'steve','NENE POWER');}
  }
  else if(p==='dave'){
   const d=this.dave;d.visible=true;d.way??=DAVE_IN.slice(1);if(d.way.length){if(this.walk(d,d.way[0],150,dt))d.way.shift();}else{d.a+=turn(-.5-d.a)*Math.min(1,dt*8);this.steve.a+=turn(PI*.72-this.steve.a)*Math.min(1,dt*7);this.talk(g,'dave','NENE POWER');}
  }
  else if(p==='sorry'){this.steve.a=0;this.dave.a=-.35;}
  else if(p==='leave'){
   const go=(who,path,v)=>{who.way??=path.map(o=>({...o}));if(who.way.length&&this.walk(who,who.way[0],v,dt))who.way.shift();};
   go(this.dave,WALK_OFF,92);if(e>.35)go(this.steve,[{x:548,y:236},...WALK_OFF],96);this.trot??={way:[{x:600,y:229},{x:556,y:232},...WALK_OFF]};if(e>.25&&this.trot.way.length&&this.walk(q,this.trot.way[0],98,dt))this.trot.way.shift();
   if(e>2.8){this.trot=null;this.enter('home',g);}
  }
  else if(HOME.has(p))this.dropOff(dt,g,sound);
 }
 // Outside, before anything has started. He can come and go as he likes.
 approach(dt,g){
  for(const w of this.actors)this.patrol(w,dt);
  if(g.interior||!nearPower(g.actor)){g.story.two.dropQuest(g);return;}
  if(g.wanted||g.arrested||g.riding||g.access.sequence||g.family.arriving)return;
  if(inCompound(g.player)){this.enter('sneak',g);return;}
  if(dist(g.player,AT_GATE)<44)this.enter('gate',g);else this.mutter(g);
 }
 mutter(g){
  const q=g.player;if(g.riding||this.line)return;
  for(const [i,n] of NEARLY.entries())if(dist(q,n)<62&&this.once('near'+i)){this.say(null,n.text,1.9);return;}
  if(dist(q,OUTSIDE_GAP)<118&&this.once('gap'))this.say(null,ISAAC_SAYS.gap,3.2);
 }
 fence(dt,g){
  for(const w of this.actors)this.patrol(w,dt);
  if(!nearPower(g.actor)&&!g.interior){g.story.two.dropQuest(g);return;}
  if(!g.interior)this.mutter(g);
 }
 // Is anybody looking at him?
 look(dt,g){
  const q=g.player;if(g.interior||this.grace>0){this.seen=0;for(const w of this.actors)w.sees=false;return;}
  const by=this.actors.find(w=>spots(w,q));this.seen=by?this.seen+dt:Math.max(0,this.seen-dt*2);for(const w of this.actors)w.sees=w===by;
  if(by&&this.seen>.17){this.by=by;this.enter('caught',g);}
 }
 caught(dt,g,sound){
  const w=this.by||this.actors[0],e=this.state.elapsed;this.at('sting',0,()=>{sound('caught');this.say(w,ISAAC_SAYS.oi[Math.min(2,this.state.times)],2.1);this.state.times++;});
  if(e<2.1){w.a+=turn(Math.atan2(g.player.y-w.y,g.player.x-w.x)-w.a)*Math.min(1,dt*9);if(e>.4&&dist(w,g.player)>40)this.walk(w,g.player,120,dt);w.lift=e<.3?Math.sin(e/.3*PI)*8:0;}
  if(e>2.25){this.line=null;this.by=null;this.seen=0;w.lift=0;this.stand(g,{...OUTSIDE_GAP,a:-PI/2});this.shift();this.enter('fence',g);this.fresh=true;g.emit('scene');}
 }

 // ---- In the vents --------------------------------------------------------------------------
 heat(i){return ventHeat(this.clock,i);}
 crawl(dt,g,sound,safe=false){
  if(g.interior!==VENT_ROOM||this.hurt)return;const q=g.player,s=this.state;
  // Tin under his hands.
  if(q.walk-(this.tin??q.walk)>2.6){sound('tin');this.tin=q.walk;}else if(this.tin===undefined||q.walk<this.tin)this.tin=q.walk;
  for(let i=VENT_CHECKS.length-1;i>s.check;i--)if(dist(q,VENT_CHECKS[i])<40&&(i<4||s.said.talk)){s.check=i;g.emit('save');break;}
  if(safe)return;
  HOT_VENTS.forEach((v,i)=>{if(this.hurt)return;const k=this.heat(i),d=nearLine(q,v);if(d<17&&k>TOO_HOT)this.waste(g,'burn');});if(this.hurt)return;
  WEAK_VENTS.forEach((v,i)=>{if(this.hurt)return;const was=this.strain[i],on=dist(q,v)<v.r;this.strain[i]=on?was+dt:Math.max(0,was-dt*.6);if(on){if(was<.35&&this.strain[i]>=.35||was<1.2&&this.strain[i]>=1.2)sound('creak');if(this.strain[i]>1.95){this.waste(g,'fall');this.hurt.vent=i;}}});if(this.hurt)return;
  if(!s.said.talk&&dist(q,TALK_AT)<34){this.enter('overheard',g);}
 }
 waste(g,kind){
  const q=g.player;this.line=null;this.chat=[];this.hurt={kind,x:q.x,y:q.y};g.destroyed={id:null,age:0,pose:{x:q.x,y:q.y,a:q.a}};g.emit('a2Sound',{kind:kind==='burn'?'sizzle':'fallIn'});startIncident(g,'wasted');
 }

 // ---- Do not pull -----------------------------------------------------------------------------
 nudge(dt,g,sound){
  const e=this.state.elapsed,q=g.player;
  if(e<.45){this.walk(q,{x:1160,y:118},140,dt);q.a+=turn(-.55-q.a)*Math.min(1,dt*12);}
  this.at('bump',.6,()=>sound('clank'));if(e>.45)q.a=-.55;if(e>.5&&e<.75){q.x=1160+Math.sin((e-.5)/.25*PI)*13;q.y=118-Math.sin((e-.5)/.25*PI)*7;}
  // Tips, rocks, thinks about it, and swings straight back.
  this.pulled=e<.62?0:e<1?ease((e-.62)/.38)*.5:e<1.9?.5+Math.sin((e-1)*9)*.13:e<2.5?.5+ease((e-1.9)/.6)*.42:e<2.66?.92*(1-ease((e-2.5)/.16)):Math.max(0,Math.sin((e-2.66)*24)*.09*Math.exp(-(e-2.66)*6));
  this.at('rock',1.05,()=>sound('creak'));this.at('dip',2.05,()=>sound('powerDip'));this.at('back',2.6,()=>sound('gateClunk'));
  const n=Math.sin(e*71)*.5+Math.sin(e*127)*.5;this.dark=e<2.05||e>3.7?0:e<2.6?clamp((e-2.05)/.35)*.72+n*.12:e<3.3?(n>.05?.68:.12):n>.45?.3:0;
  g.east.lever=this.pulled;if(e>2.7)q.a+=turn(-PI*.5+Math.sin(e*5)*.9-q.a)*Math.min(1,dt*6);
  this.at('whoa',3.75,()=>this.say(null,ISAAC_SAYS.nudged,2.6));
  if(e>6.1){this.dark=0;g.east.lever=0;this.enter('out',g);}
 }

 // ---- Home -----------------------------------------------------------------------------------------
 atHome(g){
  this.crew=[];this.actors=[];const r=g.family.records;
  for(const id of ['charlie','lewis'])Object.assign(r[id],WAITING[id],{interior:null,routine:false,away:0,ride:null,walk:0,lift:0,opacity:1,passenger:false,rolling:false,washing:false,sweeping:false,lying:false,controller:false});
  if(!this.gone){const near=c=>dist(c,WAITING.charlie)<1150;this.gone=g.traffic.filter(near);g.traffic=g.traffic.filter(c=>!near(c));}
  if(this.phase!=='home'){this.van=null;g.family.hidden=false;if(dist(g.player,HOP_OUT[1])>6||g.interior)this.stand(g,{...HOP_OUT[1],a:-PI*.3});return;}
  // Nothing is parked where the van wants to be.
  let n=0;const way=v=>v.x>2380&&v.x<3420&&v.y>5096&&v.y<5290;for(const v of [...g.vehicles,...g.bikes])if(!v.temporary&&way(v)){Object.assign(v,{x:3205,y:5020-n++*70,a:PI/2,speed:0});g.impacts.clear(v);}
  for(const v of [...g.access.cars])if(way(v)&&!v.mission&&!v.cab)g.access.remove(v);
  this.van={...IN.pose(0),flash:true};this.stand(g,{x:this.van.x,y:this.van.y,a:0});g.family.hidden=true;g.syncPookie();g.emit('scene');
 }
 dropOff(dt,g,sound){
  const p=this.phase,e=this.state.elapsed,q=g.player,r=g.family.records;
  if(p==='home'){
   const v=this.van,stop=3.9,T=e/stop;
   if(e<stop){const u=T<.62?T*1.19:1-(1-T)**2*1.82;Object.assign(v,IN.pose(IN.length*clamp(Math.min(u,1))));Object.assign(q,{x:v.x,y:v.y});}
   this.at('brake',3.3,()=>sound('vanStop'));
   this.at('hop',4.3,()=>{g.family.hidden=false;Object.assign(q,HOP_OUT[0],{a:-PI/2,walk:0});g.emit('door',{kind:'vehicle',entering:false});});
   if(e>4.3&&e<9.4){const there=this.walk(q,HOP_OUT[1],62,dt);if(e<4.6)q.lift=Math.sin((e-4.3)/.3*PI)*8;else q.lift=0;if(there)q.a+=turn(PI/2+.1-q.a)*Math.min(1,dt*6);}
   this.at('see',5.3,()=>this.say(v,ISAAC_BYE[0],2));this.at('bye',7.6,()=>this.say(null,ISAAC_BYE[1],2.3));
   this.at('beep',10,()=>{sound('vanBeep');v.blink=1;});
   const out=e-10.9;if(out>0){const d=Math.min(AWAY.length,95*out*out);Object.assign(v,AWAY.pose(d));v.off=d>=AWAY.length-1;}
   for(const id of ['charlie','lewis']){const b=r[id],to=e>13.1?q:v,want=Math.atan2(to.y-b.y,to.x-b.x);b.a+=turn(want-b.a)*Math.min(1,dt*(id==='lewis'?5:6.5));}
   if(e>10.9&&e<13.6)q.a+=turn(Math.atan2(v.y-q.y,v.x-q.x)-q.a)*Math.min(1,dt*5);else if(e>13.6)q.a+=turn(-.45-q.a)*Math.min(1,dt*7);
   if(e>14.5)this.enter('ask',g);
   return;
  }
  for(const id of ['charlie','lewis']){const b=r[id];b.a+=turn(Math.atan2(q.y-b.y,q.x-b.x)-b.a)*Math.min(1,dt*6);}q.lift=0;
  if(p==='ask'){if(this.marks.beat!=null&&e-this.marks.beat>1.7)this.enter('told',g);}
  if(p==='passed'&&e>6.6)this.enter('tick',g);
 }
}
const ISAAC_BYE=['See ya, buddy!','Bye, Dave! Bye, Steve!'],CRASH_AT={x:1090,y:236};
// Isaac, on his own two feet or in something with wheels, near the place.
export const isaacReady=g=>g.family.active==='isaac'&&!g.interior&&!g.wanted&&!g.arrested&&!g.circuit.active&&nearPower(g.actor,560);
