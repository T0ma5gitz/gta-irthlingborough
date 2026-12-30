import {restorePanels} from './vehicle-lights.mjs?v=95';
import {repairState} from './repair.mjs?v=151';
import {StingFinaleRecovery} from './sting-finale-recovery.mjs?v=151';
import {driveStingBoss,pushStingObstruction} from './sting-driving.mjs?v=151';
import {WORKS} from './outskirts-plan.mjs?v=142';
import {sweepClear} from './npc-driving.mjs?v=151';
import {drivePursuer} from './pursuit-driving.mjs?v=151';
import {beginPursuitFrame} from './pursuit-navigation.mjs?v=151';
import {trackExitPlan} from './track-exit.mjs?v=151';
import {ENDGAME_DIALOGUE,GRANDMA_RADIO,afterTalk} from './endgame-dialogue.mjs?v=133';
import {stingHomeExitPlan} from './sting-home-exit.mjs?v=151';
import {footRoute} from './foot-route.mjs?v=96';
import {stepScriptedCar,scriptedBodyClear} from './scripted-driving.mjs?v=151';
import {vehicleExitPose} from './vehicle-exit.mjs?v=151';
import {messageState} from './phone-message.mjs?v=107';
import {HOME,POLICE_DOOR,REPAIR} from './borough-layout.mjs?v=148';
import {INTERIORS,interiorBlocked} from './interiors.mjs?v=151';
import {roads,roadPoint,route} from './terrain.mjs?v=148';
import {walkingPath} from './following-trail.mjs?v=153';
import {ARMCHAIR_POSE,HOME_STANDING_POSE} from './home-scene.mjs?v=145';
import {LEWIS_BY_TV} from './armchair.mjs?v=153';
import {bodyShape,bodyContact} from './impact-physics.mjs?v=151';
import {STING_PARK,STING_STOP,STING_HOME_PARK,STING_POLICE_HIDE,STING_POLICE_FINAL,STING_REVEAL_PARK,STING_BOYS_FINAL,STING_LAUNCH,STING_OFFICER_HIDE,stingTreeBlocked} from './sting-plan.mjs?v=71';
import {visibleVehicle} from './vehicle-visibility.mjs?v=71';

export const DAD_HISTORY=[
 {sender:'Dad',text:'Yea, they should’ve pitted Hamilton during the safety car 🏎️'},
 {sender:'Charlie',text:'I know! At least Oscar got P3…'},
 {sender:'Dad',text:'Heroji tonight?'},
 {sender:'Charlie',text:'Sure, thanks. 😋'},
 {sender:'Charlie',text:'do you want a game?'},
 {sender:'Dad',text:'👍🏻'}
];
export const STING_ID='phase2-the-sting';
export const STING_CONFIG={respect:25,returnSeconds:40,gertrudeFloor:35,bossHealth:100,creditsSeconds:44};
const role='THE STING',copy=v=>JSON.parse(JSON.stringify(v)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const STING_DIALOGUE={
 start:[['Officer',role,'Right, Charlie. We’ve arranged everything. You know where to go?'],['Charlie',role,'The industrial estate. Park Gertrude where they’ll see her.'],['Officer',role,'Exactly. We’ll follow you. No lights, no sirens.'],['Lewis',role,'This is going to be sick!']],
 unmask:[['Officer',role,'Let’s see who’s behind all this.']],
 reveal1:[['Grandma',role,'Oh, for goodness’ sake.'],['Lewis',role,'YOU’RE the one stealing all the cars?!'],['Grandma',role,'And I’d have got away with it if it wasn’t for you boys!'],['Charlie',role,'But… WHY?!']],
 reveal2:[['Grandma',role,'Well, since I retired from being a teaching assistant, I’ve had nothing to do! I needed a hobby!'],['Isaac',role,'What about chess?'],['Grandma',role,'Chess is boring. Drifting to Aldi in a Skyline though is awesome.']],
 urgent:[['Charlie',role,'We gotta go! Right freaking now!']],
 final:[['Dad',role,'Did I miss anything?'],['Charlie',role,'Ummmm'],['Lewis',role,'I… er… got a victory royale'],['Isaac',role,'Grandma’s in prison']]
};
const PHASES=['available','start-dialog','boarding','convoy','trap-walk','officers-hide','stay-down','entrance-pan','arrival','criminal-exit','beauty','approach','ambush','panic','trap-shout','retreat','blockade','blocked-in','return-car','takedown','final-skid','surround','order','criminals-out','unmask-dialog','unmask-walk','unmask','reaction','reveal1-dialog','reveal2-dialog','escort','grandma-line','isaac-line','depart','phone-alert','message','urgent-dialog','hurry','escape-boarding','escape-position','timer-intro','launch-tutorial','launch-ready','timed-repair','timed-home','park-home','run-home','final-walk','final-seat','final-ready','dad-door','dad-hi','greetings','final-dialog','dad-what','final-line','story-passed','fade','credits','complete','failed'];
const PLAYABLE=['available','convoy','takedown','timed-repair','timed-home','park-home','run-home','complete','message'];
const TIMED=['timed-repair','timed-home','park-home','run-home'];
const NAMES=['Lewis','Isaac'];
const WALK_SPEED=180;
export const HOME_FLOOR_BOYS=[{name:'Lewis',color:'#d9b56f',x:115,y:242,a:Math.PI,lying:true,room:'home'},{name:'Isaac',color:'#9ac6a2',x:143,y:407,a:Math.PI,lying:true,room:'home'}];
export const STING_DAD={id:'dad',name:'Dad',color:'#687da8',x:561,y:404,a:-Math.PI/2,room:'home',seated:true,piano:true};
export const CELL_GRANDMA={id:'grandma-prison',name:'Grandma',color:'#b79ac0',x:603,y:126,a:Math.PI/2,room:'police'};
const police=(x,y,a,i)=>({id:'sting-police-'+i,name:'Police',type:'police',police:true,friendly:true,x,y,a,hp:100,speed:0,visible:true,emergency:false,path:[],pathIndex:0});
const criminalCar=()=>({id:'sting-saloon',name:'Black saloon',type:'police',criminal:true,color:'#11141d',x:7080,y:3455,a:Math.PI/2,hp:100,speed:0,visible:false,path:[],pathIndex:0});
function approach(p,to,speed,dt){const d=distance(p,to),n=Math.min(d,speed*dt);if(d>.01){const target=Math.atan2(to.y-p.y,to.x-p.x);p.a=(p.a||0)+clamp(angle(target,p.a||0),-5*dt,5*dt);p.x+=(to.x-p.x)*n/d;p.y+=(to.y-p.y)*n/d;p.walk=(p.walk||0)+n/16;}return d<=n+.1;}
function footStep(p,dt,speed=WALK_SPEED){if(p.path?.length)p.walkGoal={x:p.path.at(-1).x,y:p.path.at(-1).y};while(p.path?.length&&distance(p,p.path[0])<1)p.path.shift();if(!p.path?.length)return !p.walkGoal||distance(p,p.walkGoal)<1;if(approach(p,p.path[0],speed,dt))p.path.shift();return !p.path.length&&(!p.walkGoal||distance(p,p.walkGoal)<1);}
function setPath(p,path){p.path=path.map(q=>({x:q.x,y:q.y,...(Number.isFinite(q.a)?{a:q.a}:{})}));p.pathIndex=0;p.pathPrepared=false;delete p.scriptPath;p.scriptArrived=false;p.scriptIndex=0;p.scriptStuck=0;p.scriptRetry=0;delete p.releaseGoal;delete p.navWaiting;delete p.navHolding;delete p.navDirect;}
function road(id,reverse=false){const parts=roads.filter(r=>r.id===id||r.id.startsWith(id+':')),points=parts.flatMap((r,i)=>i?r.points.slice(1):r.points);return reverse?[...points].reverse():points;}
// Both lobes follow the existing painted roads. They share the cut-through,
// turning in opposite directions, so the player can learn and intercept them.
export function stingEight(){const west=road('works-west-bend',true),cut=road('works-cut-through',true),east=road('works-east-run'),top=road('works-west-bend');let junction=0;for(let i=0;i<west.length;i++)if(distance(west[i],{x:6800,y:3900})<distance(west[junction],{x:6800,y:3900}))junction=i;let topEnd=0;for(let i=0;i<top.length;i++)if(distance(top[i],{x:6800,y:3900})<distance(top[topEnd],{x:6800,y:3900}))topEnd=i;const loop=[...west.slice(0,junction+1),...cut.slice(1),...east.slice(1),...top.slice(1,topEnd+1),...cut.slice(1)].map(p=>({x:p.x,y:p.y}));
 // Keep both lobes; round only their sharp northern transition and remove the
 // duplicated closing point, which otherwise has no outgoing direction.
 const join=junction;let from=join,to=join,d=0;while(from>0&&d<220){d+=distance(loop[from],loop[--from]);}d=0;while(to<loop.length-1&&d<220){d+=distance(loop[to],loop[++to]);}
 const a=loop[from],b=loop[join],z=loop[to],curve=[];for(let i=1;i<16;i++){const t=i/16,u=1-t;curve.push({x:u*u*a.x+2*u*t*b.x+t*t*z.x,y:u*u*a.y+2*u*t*b.y+t*t*z.y});}loop.splice(from+1,to-from-1,...curve);
 if(distance(loop[0],loop.at(-1))<.1)loop.pop();return loop;}
export function parkedForSting(car,guide=STING_HOME_PARK){return distance(car,guide)<27&&Math.abs(angle(car.a,guide.a))<.27&&Math.abs(car.speed)<1;}

export class TheSting {
 constructor(raw){const valid=raw?.id===STING_ID&&PHASES.includes(raw.phase),s=valid?copy(raw):{};
  this.state={id:STING_ID,version:6,radioStage:s.radioStage||'unheard',radioRemaining:s.radioRemaining??3,phase:valid?s.phase:'available',elapsed:Math.max(0,s.elapsed||0),started:!!s.started,cars:s.cars||[],boss:s.boss||criminalCar(),brothers:s.brothers||[],actors:s.actors||[],charliePath:s.charliePath||[],seated:!!s.seated,driverSeated:!!s.driverSeated,homeSeated:!!s.homeSeated,emergency:!!s.emergency,unmasked:!!s.unmasked,grandmaArrested:!!s.grandmaArrested||s.phase==='complete',guide:s.guide||null,remaining:clamp((s.remaining??STING_CONFIG.returnSeconds)+((s.version||1)<2&&TIMED.includes(s.phase)?10:0),0,STING_CONFIG.returnSeconds),repaired:!!s.repaired,parked:!!s.parked,cosmetic:clamp(s.cosmetic||0,0,100),hits:s.hits||0,ramCooldown:Math.max(0,s.ramCooldown||0),chat:s.chat||[],chatDelay:s.chatDelay||0,pendingSpeech:s.pendingSpeech||null,speechSerial:s.speechSerial||0,group:s.group||null,message:s.message||null,checkpoint:s.checkpoint||null,reason:s.reason||'',camera:s.camera||null,panicOrigins:s.panicOrigins||null,staging:!!s.staging,convoyHistory:s.convoyHistory||[],convoyClock:s.convoyClock||0,skidArrived:!!s.skidArrived,repairProgress:s.repairProgress||null,pianoPosition:Number.isFinite(s.pianoPosition)?Math.max(0,s.pianoPosition):0,postStoryPlaced:!!s.postStoryPlaced,parkingWarning:!!s.parkingWarning,gertrudeRoute:s.gertrudeRoute||null,wreckGone:!!s.wreckGone||!!s.repaired,convoyDeparted:!!s.convoyDeparted,convoyOrigin:s.convoyOrigin||null,watch:null,hideArrived:s.hideArrived||[false,false],arrivalRecoveryChecked:!!s.arrivalRecoveryChecked,arrivalRecoveryPending:Array.isArray(s.arrivalRecoveryPending)?s.arrivalRecoveryPending.filter(i=>i===0||i===1):[],exitRunStarted:!!s.exitRunStarted,arrivalRemark:!!s.arrivalRemark};
  this.dialogueQueued=false;this.game=null;this.externalTimer=false;this.migratePatch21=valid&&(s.version||1)<5;this.migratePatch19=valid&&(s.version||1)<4;this.migrateStaging=valid&&(s.version||1)<2;this.migratePatch18=valid&&(s.version||1)<3;
 }
 get phase(){return this.state.phase;}
 get started(){return this.state.started;}
 get complete(){return this.phase==='complete';}
 get active(){return !['available','complete'].includes(this.phase);}
 get locked(){return !PLAYABLE.includes(this.phase);}
 get ambientAllowed(){return this.started&&!['hurry','timer-intro','launch-tutorial','launch-ready','failed','credits','fade','story-passed'].includes(this.phase);}
 get preparingLaunch(){return this.phase==='launch-ready';}
 get timerPresenting(){return ['timer-intro','launch-tutorial','launch-ready'].includes(this.phase);}
 get terrainExempt(){return this.started&&(this.timerPresenting||this.phase==='escape-position'||this.timed);}
 get timed(){return TIMED.includes(this.phase);}
 get alerting(){return this.phase==='phone-alert';}
 get homeSeated(){return this.state.homeSeated;}
 get cars(){return this.state.cars;}
 get boss(){return this.state.boss;}
 get vehicles(){return [...this.cars,this.boss].filter(visibleVehicle);}
 get fade(){return this.phase==='fade'?clamp(this.state.elapsed/2.5,0,1):this.phase==='credits'?clamp((STING_CONFIG.creditsSeconds-this.state.elapsed)/1.2,0,1):0;}
 get familyAtHome(){return this.complete||this.phase.startsWith('final-')||['dad-door','dad-hi','greetings','dad-what','story-passed','fade','credits'].includes(this.phase);}
 get blocksInteriors(){return this.active&&!(this.phase==='run-home');}
 sync(g){this.game=g;if(!this.started)return;g.free=this.complete;g.done=this.complete;g.stage=this.complete?59:40+Math.min(18,Math.floor(PHASES.indexOf(this.phase)/3));}
 attach(g){this.game=g;this.sync(g);if(!this.started)return;if(this.migratePatch19){for(const c of [...this.cars,this.boss,g.rs3]){delete c.scriptPath;c.scriptRetry=0;c.scriptStuck=0;c.scriptArrived=false;}if(this.phase==='failed'&&this.state.reason.startsWith('The convoy couldn’t')&&this.state.checkpoint)this.retry(g);this.migratePatch19=false;}if(this.migratePatch18){
 if(['trap-walk','officers-hide','stay-down'].includes(this.phase)){this.clearSpeech(g);this.cars.forEach((c,i)=>setPath(c,[STING_POLICE_HIDE[i]]));this.state.hideArrived=[false,false];this.state.actors.forEach(p=>p.visible=false);this.state.phase='trap-walk';this.state.elapsed=0;}
 if(this.phase==='surround'&&this.state.staging)this.state.gertrudeRoute=null;
 else if(['surround','order','criminals-out','unmask-dialog','unmask-walk','unmask','reaction','reveal1-dialog','reveal2-dialog'].includes(this.phase)){Object.assign(g.rs3,STING_REVEAL_PARK,{speed:0});Object.assign(g.player,STING_BOYS_FINAL[0],{path:[]});this.state.brothers.forEach((p,i)=>Object.assign(p,STING_BOYS_FINAL[i+1],{path:[],room:null,passenger:false}));}
 if(this.phase==='run-home'&&!g.inCar&&!this.state.seated){const poses=stingHomeExitPlan(g);if(poses)this.state.brothers.forEach((p,i)=>Object.assign(p,poses[i+1],{room:null,passenger:false}));}
 this.migratePatch18=false;
 }if(this.migrateStaging){if(this.phase==='trap-walk'){this.cars.forEach((c,i)=>setPath(c,[STING_POLICE_HIDE[i]]));this.state.hideArrived=[false,false];}if(['start-dialog','boarding'].includes(this.phase))this.cars.forEach((c,i)=>Object.assign(c,{x:i?6125:6010,y:2525,a:Math.PI/4,speed:0}));this.migrateStaging=false;}if(this.migratePatch21){
 if(this.phase==='surround'&&this.state.staging){this.state.gertrudeRoute=null;setPath(g.rs3,[STING_REVEAL_PARK]);}
 else if(['surround','order','criminals-out','unmask-dialog','unmask-walk','unmask','reaction','reveal1-dialog','reveal2-dialog'].includes(this.phase)){
  Object.assign(g.rs3,STING_REVEAL_PARK,{speed:0});Object.assign(g.player,STING_BOYS_FINAL[0],{path:[]});this.state.brothers.forEach((p,i)=>Object.assign(p,STING_BOYS_FINAL[i+1],{path:[],room:null,passenger:false}));
 }
 this.migratePatch21=false;
 }if(this.active){g.wanted=0;g.cops=[];g.arrested=false;g.bust=0;g.escape=0;}if(this.state.driverSeated&&!g.interior){g.inCar=true;g.onBike=false;g.activeVehicle='rs3';}if(this.phase==='timed-repair'&&this.state.repairProgress?.id==='rs3')g.repair=repairState(g,this.state.repairProgress);if(this.state.homeSeated)Object.assign(g.player,ARMCHAIR_POSE);if(this.state.wreckGone)this.boss.visible=false;if(this.state.gertrudeRoute&&((this.phase==='surround'&&this.state.staging)||this.phase==='escape-position'))Object.assign(g.rs3,copy(this.state.gertrudeRoute));else if(this.phase==='surround'&&this.state.staging)setPath(g.rs3,[STING_REVEAL_PARK]);this.restoreSpeech(g);this.reconcileStaging(g);}
 transition(phase,g){this.state.phase=phase;this.state.elapsed=0;this.state.watch=null;this.finaleRecovery=null;this.dialogueQueued=false;this.sync(g);g.emit('save');}
 beat(key,g){if(this.dialogueQueued)return;this.dialogueQueued=true;const lines=copy(STING_DIALOGUE[key]);if(['reveal1','reveal2'].includes(key))for(const line of lines)line[3]={pageOffset:key==='reveal2'?STING_DIALOGUE.reveal1.length:0,pageTotal:STING_DIALOGUE.reveal1.length+STING_DIALOGUE.reveal2.length};lines.at(-1)[3]={...lines.at(-1)[3],after:'story:m5-'+key};g.emit('extraDialog',{lines});}
 resume(g){this.restoreSpeech(g);const key={'start-dialog':'start','unmask-dialog':'unmask','reveal1-dialog':'reveal1','reveal2-dialog':'reveal2','urgent-dialog':'urgent','final-dialog':'final'}[this.phase];if(key)this.beat(key,g);if(this.phase==='message')this.emitPhone(g);if(this.phase==='hurry')this.prompt(g,'hurry');if(this.phase==='launch-tutorial')this.prompt(g,'launch');if(this.phase==='credits'){if(!this.state.postStoryPlaced)this.settleHome(g);g.emit('stingCredits',{elapsed:this.state.elapsed});}if(this.state.parkingWarning&&this.timed)this.prompt(g,'parking');if(this.phase==='story-passed')g.emit('storyComplete',{respect:STING_CONFIG.respect,totalRespect:g.adventure.data.respect||0});if(this.phase==='failed')g.emit('missionFailed',{reason:this.state.reason});}
 speak(speaker,text,g,actor){const line={speaker,text,...(actor?{actor}:{}),tag:'m5:'+ ++this.state.speechSerial,remaining:3,deferIfAbsent:true};this.state.pendingSpeech=line;g.speech.enqueue(line);g.emit('ambient',line);g.emit('save');}
 restoreSpeech(g){const l=this.state.pendingSpeech;if(l&&!g.speech.hasTag(l.tag))g.speech.enqueue(l);}
 speechFinished(g){const l=this.state.pendingSpeech;if(!l)return true;if(g.speech.hasTag(l.tag)||g.speech.blocked)return false;this.state.pendingSpeech=null;return true;}
 queue(lines,delay=0){this.state.chat.push(...lines);this.state.chatDelay=Math.max(this.state.chatDelay,delay);}
 chatStep(dt,g){const s=this.state;if(!this.speechFinished(g))return;s.chatDelay=Math.max(0,s.chatDelay-dt);if(s.chat.length&&!s.chatDelay){const [speaker,text,actor]=s.chat.shift();this.speak(speaker,text,g,actor);s.chatDelay=.45;}}
 get chatting(){return !!this.state.pendingSpeech||this.state.chat.length>0||this.state.chatDelay>0;}
 clearSpeech(g){g.speech.queue=g.speech.queue.filter(l=>!l.tag?.startsWith('m5:'));if(g.speech.active?.tag?.startsWith('m5:'))g.speech.active=null;this.state.pendingSpeech=null;this.state.chat=[];this.state.chatDelay=0;this.state.group=null;}
 // The two explicitly shared reaction beats use the SAME three-second display
 // clock as normal ambient speech, but have distinct, physically spaced actors.
 group(lines,g){this.state.group=lines.map(([speaker,text])=>({speaker,text,remaining:3}));g.emit('save');}
 groupVoices(g){if(!this.state.group||g.speech.blocked)return [];return this.state.group.filter(l=>l.remaining>0).map(l=>({actor:l.speaker==='Charlie'?g.player:this.brothers(g).find(p=>p.name===l.speaker),text:l.text,id:'m5group:'+l.speaker,player:l.speaker==='Charlie'})).filter(l=>l.actor);}
 ageGroup(dt,g){if(g.speech.blocked||!this.state.group)return;for(const l of this.state.group)l.remaining=Math.max(0,l.remaining-dt);if(this.state.group.every(l=>l.remaining<1e-8))this.state.group=null;}
 brothers(g){if(this.complete&&g.family?.enabled)return [];if(!this.started)return g.story.audi.visibleBrothers(g);if(g.circuit.active)return [];if(this.state.seated){if(g.interior)return [];return this.state.brothers.map((p,i)=>{const c=g.rs3,a=c.a,x=i===0?8:-21,y=11;Object.assign(p,{x:c.x+Math.cos(a)*x-Math.sin(a)*y,y:c.y+Math.sin(a)*x+Math.cos(a)*y,a,passenger:true,room:null});return p;});}const here=this.state.brothers.filter(p=>(p.room||null)===(g.interior||null));return this.complete?here.map(p=>p.name==='Lewis'&&p.seated?{...p,...LEWIS_BY_TV}:p):here;}
 visibleActors(g){if(g.circuit.active)return [];const actors=this.state.actors.filter(p=>p.visible!==false&&(p.room||null)===(g.interior||null));if(this.complete){if(g.interior==='home')return g.story.two?.finale?.asleepAtHome?[]:[STING_DAD];if(g.interior==='police')return g.story.two?[]:[CELL_GRANDMA];if(g.interior==='grandma')return [GRANDMA_RADIO];}return actors;}
 objective(g){const meta={mission:5,missionTitle:'The Sting',story:true,kind:'interact',totalSteps:9,step:1,progress:.1};if(this.phase==='available')return {...meta,available:true,title:'The Sting',hint:'Meet the boys at Gertrude outside Borough Police.',x:g.rs3.x,y:g.rs3.y};
  if(this.phase==='convoy')return {...meta,step:2,title:distance(g.rs3,STING_PARK)<500?'Park Gertrude in the marked position.':'Lead the police to Nene Works.',hint:'Park Gertrude somewhere visible. Bring her to a complete stop.',...STING_PARK};
  if(this.phase==='takedown')return {...meta,step:4,kind:'escape',title:'Disable the criminals’ vehicle!',hint:'Ram the black saloon with Gertrude. The police have the exit covered.',x:this.boss.x,y:this.boss.y};
  if(this.phase==='timed-repair')return {...meta,step:7,title:'Repair Gertrude at Ward Autos.',hint:'Stop in the repair bay and use Repair. The clock keeps running.',...REPAIR};
  if(['timed-home','park-home'].includes(this.phase))return {...meta,step:8,title:distance(g.rs3,STING_HOME_PARK)<330?'Park Gertrude on the driveway.':'Get home before Dad!',hint:'Keep her pristine. Park neatly with the front facing north.',...STING_HOME_PARK};
  if(this.phase==='run-home')return {...meta,step:9,title:'Get inside the house!',hint:'Leave Gertrude and use the front door. Hurry!',...HOME,room:'home'};return null;
 }
 actionLabel(g){if(this.phase==='available'&&!g.story.audi.exitInteractionLocked&&!g.interior&&!g.circuit.active&&distance(g.actor,g.rs3)<115)return 'START THE STING';if(this.complete){if(g.adventure.canAct(g))return '';if(g.interior==='home'&&!g.riding){if(distance(g.player,STING_DAD)<65)return 'TALK TO DAD';const boy=this.brothers(g).filter(p=>distance(p,g.player)<60).sort((a,b)=>distance(a,g.player)-distance(b,g.player))[0];if(boy)return 'TALK TO '+boy.name.toUpperCase();}if(g.interior==='grandma'&&this.state.radioStage==='ready'&&distance(g.player,GRANDMA_RADIO)<65)return 'USE TWO-WAY RADIO';if(g.interior==='police'&&!g.story.two&&distance(g.player,{x:575,y:247})<64)return 'TALK TO GRANDMA';}return '';}
 act(g){const label=this.actionLabel(g);if(label==='START THE STING'){this.begin(g);return true;}if(this.complete){const name={'TALK TO DAD':'Dad','TALK TO LEWIS':'Lewis','TALK TO ISAAC':'Isaac','TALK TO GRANDMA':'Grandma'}[label];if(name){g.emit('extraDialog',{lines:name==='Dad'&&g.story.two?.done?afterTalk('dad',g.family.active==='lewis'&&g.story.two.state.jobs.larry.done?'cleared':g.family.active):copy(ENDGAME_DIALOGUE[name])});return true;}if(label==='USE TWO-WAY RADIO'){this.state.radioStage='done';this.speak('Charlie','Give up, you lost. OVER!',g);return true;}}return false;}
 begin(g){this.state.started=true;this.state.brothers=copy(g.story.audi.state.brothers||[]).map((p,i)=>({...p,name:NAMES[i],color:i?'#9ac6a2':'#d9b56f',room:null}));if(this.state.brothers.length!==2)this.state.brothers=NAMES.map((name,i)=>({name,color:i?'#9ac6a2':'#d9b56f',x:g.rs3.x-70+i*60,y:g.rs3.y+75,room:null}));this.state.actors=[{id:'sting-officer',name:'Officer',kind:'officer',x:g.rs3.x-85,y:g.rs3.y-50,a:0,room:null}];this.state.cars=[police(6010,2525,Math.PI/4,0),police(6125,2525,Math.PI/4,1)];g.wanted=0;g.cops=[];g.rs3.hp=Math.max(STING_CONFIG.gertrudeFloor,g.rs3.hp);g.resetDrivingInputs(true);g.actor.speed=0;this.state.convoyOrigin={x:g.rs3.x,y:g.rs3.y};this.state.convoyDeparted=false;this.state.guide='industrial';this.transition('start-dialog',g);this.beat('start',g);}
 footBlocked(g,x,y,r=12){if(g.worldBlocked(x,y,r))return true;return [...g.vehicles,...g.bikes,...this.vehicles].some(b=>{const shape=bodyShape(b),dx=x-b.x,dy=y-b.y;return Math.abs(dx*Math.cos(b.a)+dy*Math.sin(b.a))<shape.length/2+r&&Math.abs(-dx*Math.sin(b.a)+dy*Math.cos(b.a))<shape.width/2+r;});}
 doorPose(c,i=0,side=1){const x=i?-22:10,y=42*side;return {x:c.x+Math.cos(c.a)*x-Math.sin(c.a)*y,y:c.y+Math.sin(c.a)*x+Math.cos(c.a)*y};}
 walkTo(p,to,g,room=null){p.walkGoal={x:to.x,y:to.y};p.walkRoom=room;const blocked=(x,y,r)=>room?interiorBlocked(room,x,y,r):this.footBlocked(g,x,y,r);let path=this.timed?walkingPath(p,to,blocked,12):footRoute(p,to,blocked,12);if(!path&&blocked(p.x,p.y,12)){let escape=null;for(const r of [10,18,28,40,60]){for(let i=0;i<16;i++){const a=i*Math.PI/8,q={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};if(!blocked(q.x,q.y,12)&&(!escape||distance(q,to)<distance(escape,to)))escape=q;}if(escape)break;}if(escape){const rest=footRoute(escape,to,blocked,12);if(rest)path=[escape,...rest];}}p.path=path||[];p.room=room;delete p.lying;delete p.seated;delete p.controller;delete p.passenger;}
 board(g){this.state.seated=false;for(const [i,p] of this.state.brothers.entries())this.walkTo(p,this.doorPose(g.rs3,i),g);this.state.boardElapsed=0;this.transition('boarding',g);}
 dialogueDone(key,g){if(key==='start'&&this.phase==='start-dialog')this.board(g);else if(key==='unmask'&&this.phase==='unmask-dialog'){const p=this.state.actors.find(p=>p.id==='sting-officer'),leader=this.criminals[0];this.walkTo(p,{x:leader.x-28,y:leader.y-8},g);this.transition('unmask-walk',g);}else if(key==='reveal1'&&this.phase==='reveal1-dialog'){this.transition('reveal2-dialog',g);this.beat('reveal2',g);}else if(key==='reveal2'&&this.phase==='reveal2-dialog')this.startEscort(g);else if(key==='urgent'&&this.phase==='urgent-dialog'){this.transition('hurry',g);this.prompt(g,'hurry');}else if(key==='final'&&this.phase==='final-dialog'){this.transition('dad-what',g);this.speak('Dad','What?!',g,'dad');}}
 drivePath(c,dt,g,{speed=220,loop=false,drift=false}={}){const others=[...g.vehicles,...g.bikes,...g.traffic,...this.vehicles].filter(b=>b!==c&&b.visible!==false&&!(this.phase==='final-skid'&&b===g.rs3));const before={x:c.x,y:c.y,a:c.a};const yielding=this.locked&&g.traffic.some(t=>t.stingYield&&(distance(t,c)<180||c.path?.at(-1)&&distance(t,c.path.at(-1))<125));const done=stepScriptedCar(g,c,dt,{speed:yielding?0:speed,others,loop,drift,approachOccupied:this.phase==='trap-walk'||this.phase==='arrival'});if(this.phase==='final-skid'&&c===this.boss&&bodyContact(c,g.rs3)){Object.assign(c,before);c.speed=0;/* A rejected pose must also discard the controller's advanced route/arrival state. */setPath(c,c.path.slice(Math.min(c.pathIndex||0,c.path.length-1)));return false;}if(drift&&Math.abs(angle(c.a,before.a))>.004&&Math.abs(c.speed)>75){g.skids.push({x1:before.x,y1:before.y,a1:before.a,x2:c.x,y2:c.y,a2:c.a,halfTrack:17});if(Math.floor(this.state.elapsed*8)!==Math.floor((this.state.elapsed-dt)*8))g.emit('skid');}return done;}

 readyToStage(g){return !g.interior&&!g.circuit.active&&distance(g.rs3,STING_PARK)<38&&Math.abs(g.rs3.speed)<1&&(g.inCar&&g.activeVehicle==='rs3'||!g.riding&&distance(g.player,g.rs3)<150);}
 hideReady(c,i,g){return distance(c,STING_POLICE_HIDE[i])<8&&Math.abs(angle(c.a,STING_POLICE_HIDE[i].a))<.1&&scriptedBodyClear(g,c,c,[...g.vehicles,...g.bikes,...g.traffic,...this.vehicles].filter(o=>o!==c&&o.visible!==false));}
 stagingPath(c,i){const to=STING_POLICE_HIDE[i];if(c.y<3650||c.x>6950&&c.y<3930){const prefix=c.y<3230?[roadPoint(c),...route(roadPoint(c),{x:6750,y:3230})].filter(p=>p.y<3440):[];return [...prefix,...(c.y<3460||c.y<3570&&Math.abs(c.x-7080)>40?[{x:7080,y:3460}]:[]),...(c.y<3680?[{x:7080,y:3680}]:[]),...(c.y<3820?[{x:7130,y:3820}]:[]),{x:6800,y:3900},...(i?[{x:6100,y:4370}]:[]),to].map(p=>({x:p.x,y:p.y,...(p===to?{a:to.a}:{})}));}return distance(c,to)>700?[roadPoint(c),...route(roadPoint(c),roadPoint(to)),to].map(p=>({x:p.x,y:p.y,...(p===to?{a:to.a}:{})})):[to];}

 reconcileStaging(g){
  // Old saves can contain a following target behind an already parked leader,
  // or a latched arrival flag for a car which never physically arrived.
  if(this.phase==='convoy'&&this.readyToStage(g)&&!this.chatting){this.startTrap(g);return;}
  if(!['trap-walk','officers-hide'].includes(this.phase))return;
  if(!g.riding&&!this.state.seated)this.recoverArrival(g);
  const ready=this.cars.map((c,i)=>this.hideReady(c,i,g));
  if(this.phase==='officers-hide'&&ready.every(Boolean))return;
  this.state.hideArrived=ready;this.cars.forEach((c,i)=>{if(!ready[i])setPath(c,this.stagingPath(c,i));});
  if(this.phase==='officers-hide'){this.state.actors.forEach(p=>p.visible=false);this.transition('trap-walk',g);}
 }
 convoy(dt,g){
  const s=this.state,origin=s.convoyOrigin||g.rs3,departed=distance(g.rs3,origin),passed=g.rs3.y>2560&&g.rs3.x>Math.min(...this.cars.map(c=>c.x))-160;
  if(!s.convoyDeparted){if(departed<100||!passed&&departed<600){this.cars.forEach(c=>c.speed=0);return;}s.convoyDeparted=true;}
  s.convoyClock=(s.convoyClock||0)+dt;const history=s.convoyHistory||(s.convoyHistory=[]);
  if(!history.length||distance(history.at(-1),g.rs3)>24)history.push({x:g.rs3.x,y:g.rs3.y});while(history.length>180)history.shift();
  this.convoyTargets??=new WeakMap();
  for(const [i,c]of this.cars.entries()){
   const spacing=145+i*135;let left=spacing,goal={x:g.rs3.x,y:g.rs3.y};
   for(let j=history.length-1;j>0;j--){const length=distance(history[j],history[j-1]);if(left>length){left-=length;goal=history[j-1];}else{const f=left/(length||1);goal={x:history[j].x+(history[j-1].x-history[j].x)*f,y:history[j].y+(history[j-1].y-history[j].y)*f};break;}}
   let target=this.convoyTargets.get(c);if(!target){target={};this.convoyTargets.set(c,target);}Object.assign(target,goal,{a:g.rs3.a,speed:0});
  }
  beginPursuitFrame(g,this.cars,c=>this.convoyTargets.get(c),dt);
  for(const [i,c]of this.cars.entries()){
   const target=this.convoyTargets.get(c),spacing=145+i*135,d=distance(c,g.rs3),remaining=distance(c,target),catchup=clamp(Math.abs(g.rs3.speed)+(d>spacing+300?220:65),100,440),stop=d<spacing*.65||Math.abs(g.rs3.speed)<3&&remaining<40;
   drivePursuer(g,c,target,dt,{cruise:stop?0:Math.min(catchup,Math.abs(g.rs3.speed)<3?Math.sqrt(Math.max(0,remaining-8)*500):Infinity),accelerationRate:290});g.impacts.stepFree(c,dt,(body,x,y)=>g.move(body,x,y,22));
  }
 }

 recoverArrival(g){
  const s=this.state,inside=c=>c.x>=WORKS.x&&c.x<=WORKS.x+WORKS.w&&c.y>=WORKS.y&&c.y<=WORKS.y+WORKS.h;
  if(!s.arrivalRecoveryChecked){s.arrivalRecoveryChecked=true;s.arrivalRecoveryPending=this.cars.flatMap((c,i)=>inside(c)?[]:[i]);}
  const missing=s.arrivalRecoveryPending;if(!missing.length)return true;
  const others=[...g.vehicles,...g.bikes,...g.traffic,...this.vehicles].filter(c=>c.visible!==false&&!missing.some(i=>this.cars[i]===c)),pool=[];
  for(const y of [110,250,350])for(const x of [0,100,-100,180,-180])pool.push({x:WORKS.gate.x+x,y:WORKS.gate.y+y,a:Math.PI/2});
  const reserve=(k,placed)=>{if(k===missing.length)return placed;const i=missing[k],c=this.cars[i],obstacles=[...others,...placed.map(p=>p.body)];
   const preferred={x:WORKS.gate.x+(i?50:0),y:WORKS.gate.y+(i?250:110),a:Math.PI/2};
   for(const pose of [preferred,...pool]){const body={...c,...pose},police=obstacles.filter(o=>this.cars.some(c=>c.id===o.id));
    if(!scriptedBodyClear(g,c,pose,obstacles)||police.some(o=>bodyContact(body,o,Math.max(bodyShape(c).width,bodyShape(o).width))))continue;
    if(!sweepClear(g,c,pose,{x:pose.x,y:pose.y+80,a:pose.a},obstacles,16))continue;
    const result=reserve(k+1,[...placed,{i,pose,body}]);if(result)return result;
   }return null;
  };
  const placements=reserve(0,[]);if(!placements)return false;
  for(const {i,pose}of placements){const c=this.cars[i];Object.assign(c,pose,{speed:0,stuck:0,repath:0,last:{x:pose.x,y:pose.y}});g.impacts.clear(c);setPath(c,this.stagingPath(c,i));s.hideArrived[i]=false;}
  s.arrivalRecoveryPending=[];g.emit('save');return true;
 }
 roadblockPath(i){return [i?{x:6060,y:4125}:{x:6140,y:4360},{x:6460+i*130,y:4130-i*80},{x:6940+i*120,y:3920},{x:i?7150:7030,y:3640,a:i?Math.PI:0}];}
 // Parking/exit preserves Gertrude's actual health and existing cosmetics.
 startTrap(g){this.state.guide=null;g.rs3.speed=0;g.resetDrivingInputs(true);this.state.seated=false;g.inCar=false;g.onBike=false;Object.assign(g.player,{x:g.rs3.x+4,y:g.rs3.y+44,a:Math.PI/2,walk:0});const starts=[{x:g.rs3.x+32,y:g.rs3.y+48},{x:g.rs3.x-30,y:g.rs3.y+48}];const goals=[{x:6062,y:4942},{x:6250,y:4960}];this.state.brothers.forEach((p,i)=>{Object.assign(p,starts[i]);this.walkTo(p,goals[i],g);});this.recoverArrival(g);this.state.charliePath=walkingPath(g.player,{x:6155,y:4972},(x,y,r)=>g.worldBlocked(x,y,r),12);for(const [i,c] of this.cars.entries()){setPath(c,this.stagingPath(c,i));}this.state.actors=[{id:'sting-officer',name:'Officer',kind:'officer',x:6220,y:4180,a:Math.PI/2,room:null,visible:false},{id:'sting-officer-2',name:'Officer',kind:'officer',x:6340,y:4220,a:Math.PI/2,room:null,visible:false}];this.state.hideArrived=[false,false];this.transition('trap-walk',g);}
 // Arrival only: five seconds includes the unchanged 1.5-second entrance pan.
 // Track monotonic waypoint progress, so moving cars and final turns can finish.
 recoverGangArrival(g){
  if(this.phase!=='arrival')return;
  const c=this.boss,path=c.path||[],index=Math.min(c.pathIndex||0,Math.max(0,path.length-1)),goal=path[index],remaining=goal?distance(c,goal):Infinity;
  let w=this.gangArrivalWatch;if(!w||w.path!==path)w=this.gangArrivalWatch={path,index,best:remaining,progressAt:this.state.elapsed};
  if(index>w.index||index===w.index&&remaining<w.best-8){w.index=index;w.best=remaining;w.progressAt=this.state.elapsed;}
  if(this.state.elapsed<3.5||this.state.elapsed-w.progressAt<2||this.state.elapsed<(w.retryAt||0))return;
  w.retryAt=this.state.elapsed+.5;
  const others=[...g.vehicles,...g.bikes,...g.traffic,...this.vehicles].filter(o=>o!==c&&o.visible!==false);
  const goals=path.length?path:[{x:6130,y:4610,a:0}],entry=goals.findIndex(p=>p.y>WORKS.gate.y+60),start=Math.max(index,Math.max(0,entry));
  for(let i=start;i<goals.length;i++){
   const to=goals[i],from=i?goals[i-1]:c,a=Number.isFinite(to.a)?to.a:Math.atan2(to.y-from.y,to.x-from.x);
   if(!scriptedBodyClear(g,c,{...to,a},others))continue;
   for(const back of [120,90,60]){const pose={x:to.x-Math.cos(a)*back,y:to.y-Math.sin(a)*back,a};
    if(pose.x<WORKS.x||pose.x>WORKS.x+WORKS.w||pose.y<WORKS.y+45||pose.y>WORKS.y+WORKS.h)continue;
    if(!scriptedBodyClear(g,c,pose,others)||!sweepClear(g,c,pose,{...to,a},others,12))continue;
    Object.assign(c,pose,{visible:true,alpha:1,disabled:false,speed:0});g.impacts.clear(c);setPath(c,goals.slice(i));
    this.gangArrivalWatch={path:c.path,index:0,best:distance(c,c.path[0]),progressAt:this.state.elapsed};g.emit('save');return;
   }
  }
 }
 beginArrival(g){this.state.arrivalRemark=false;this.gangArrivalWatch=null;const c=this.boss;c.visible=true;c.alpha=1;c.disabled=false;c.hp=100;g.impacts.clear(c);Object.assign(c,{x:6630,y:2400,a:Math.PI/2,speed:100});setPath(c,[{x:6630,y:2640},{x:6720,y:2730},{x:6750,y:2850},{x:6740,y:3050},{x:6750,y:3230},{x:6840,y:3360},{x:6970,y:3480},{x:7070,y:3590},{x:7120,y:3750},{x:7130,y:3840},{x:7115,y:3910},{x:7050,y:3935},{x:6950,y:3920},{x:6800,y:3900},{x:6550,y:3900},{x:6300,y:3915},{x:6100,y:3960},{x:5940,y:4075},{x:5810,y:4220},{x:5740,y:4360},{x:5745,y:4460},{x:5770,y:4550},{x:5830,y:4598},{x:5900,y:4610},{x:6130,y:4610,a:0}]);this.transition('arrival',g);}

 makeCriminals(g){const c=this.boss;this.state.actors.push(...[0,1,2].map(i=>({id:'sting-criminal-'+i,index:i,kind:'masked',leader:i===0,name:'Stranger',color:'#131722',trim:'#11151b',x:c.x+(i-1)*36,y:c.y+35+i*15,a:Math.PI/2,walk:0,alpha:1,room:null})));}
 exitAnimation(seconds){const t=clamp(this.state.elapsed/seconds,0,1),f=t*t*(3-2*t);for(const p of this.criminals){if(!p.exitStart||!p.exitGoal)continue;p.x=p.exitStart.x+(p.exitGoal.x-p.exitStart.x)*f;p.y=p.exitStart.y+(p.exitGoal.y-p.exitStart.y)*f;p.alpha=clamp(t*4,0,1);p.walk=t*5;}}
 get criminals(){return this.state.actors.filter(p=>p.id?.startsWith('sting-criminal-'));}
 beginTakedown(g){g.inCar=true;g.onBike=false;g.activeVehicle='rs3';Object.assign(g.player,{x:g.rs3.x,y:g.rs3.y,a:g.rs3.a});this.state.seated=true;this.boss.hp=100;this.state.cosmetic=Math.max(this.state.cosmetic,10);this.state.checkpoint={kind:'takedown',rs3:{...g.rs3,speed:0},cars:copy(this.cars),boss:{...copy(this.boss),speed:0},actors:copy(this.state.actors)};setPath(this.boss,[...route(roadPoint(this.boss),roadPoint(STING_STOP)),STING_STOP,...stingEight()]);this.boss.loopStart=this.boss.path.length-stingEight().length;this.state.hits=0;this.transition('takedown',g);this.speak('Charlie','C’mon, let’s help!',g);g.emit('scene',{preserveCamera:true});}
 onContact(a,b,hit,g){if(this.phase!=='takedown'||!hit||hit.closing<28||!((a===g.rs3&&b===this.boss)||(b===g.rs3&&a===this.boss))||this.state.ramCooldown>0)return false;this.state.ramCooldown=.8;this.boss.hp=Math.max(0,this.boss.hp-clamp(hit.closing*.075,12,29));this.state.cosmetic=clamp(this.state.cosmetic+14,0,100);this.state.hits++;const lines=[['Lewis','Are you crazy?'],['Charlie','Sorry, Dad!'],['Isaac','That’ll buff out!']];if(this.state.hits<=3)this.queue([lines[this.state.hits-1]]);g.emit('save');if(this.boss.hp<=0)this.finalSkid(g);return true;}
 // Retain the established 35 HP floor, above healthScale's <=25 penalty.
 // The final impact may have selected final-skid before crash damage arrives.
 protectDamage(body,damage,g){if(body!==g.rs3||!this.active)return damage;if(this.state.repaired&&this.timed&&damage>0){this.fail(g,'Gertrude got damaged! Keep her pristine after the repair.');return damage;}if(['takedown','final-skid','convoy'].includes(this.phase)){this.state.cosmetic=clamp(this.state.cosmetic+damage,0,100);return Math.min(damage,Math.max(0,body.hp-STING_CONFIG.gertrudeFloor));}return damage;}
 // These wrappers are used only between boss defeat and the return launch.
 driveFinaleCar(c,goal,dt,g,options){this.drivePath(c,dt,g,options);this.finaleRecovery??=new StingFinaleRecovery();return this.finaleRecovery.vehicle(g,this,c,goal,dt,options.speed,setPath);}
 walkFinale(p,dt,g,speed=WALK_SPEED){if(footStep(p,dt,speed))return true;this.finaleRecovery??=new StingFinaleRecovery();return this.finaleRecovery.person(g,this,p,dt,speed,(...args)=>this.walkTo(...args));}
 finalSkid(g){if(this.phase!=='takedown')return false;this.boss.hp=0;this.boss.disabled=true;const approach={x:STING_STOP.x-Math.cos(STING_STOP.a)*180,y:STING_STOP.y-Math.sin(STING_STOP.a)*180};setPath(this.boss,[approach,STING_STOP]);this.state.skidArrived=false;g.resetDrivingInputs(true);this.transition('final-skid',g);}
 stageReveal(g){this.state.staging=false;this.state.seated=false;g.rs3.speed=0;g.inCar=false;g.onBike=false;Object.assign(g.player,{x:g.rs3.x-45,y:g.rs3.y-40,a:-Math.PI/2,walk:0});this.walkTo(g.player,STING_BOYS_FINAL[0],g);this.state.brothers.forEach((p,i)=>{Object.assign(p,{x:g.rs3.x+(i?40:-75),y:g.rs3.y+(i?55:20),a:-Math.PI/2,room:null,passenger:false});this.walkTo(p,STING_BOYS_FINAL[i+1],g);});for(const [i,c]of this.cars.entries())if(!c.scriptArrived||distance(c,STING_POLICE_FINAL[i])>48)setPath(c,[STING_POLICE_FINAL[i]]);this.state.actors=this.state.actors.filter(p=>p.kind==='officer');this.state.actors.forEach(p=>p.visible=false);this.transition('surround',g);}

 startEscort(g){for(const [i,p] of this.criminals.entries())this.walkTo(p,this.doorPose(this.cars[i===2?1:0],i%2),g);for(const [i,p] of this.state.actors.filter(p=>p.kind==='officer').entries())this.walkTo(p,{x:this.cars[i].x,y:this.cars[i].y+60},g);this.transition('escort',g);this.speak('Grandma','Oh bejebus',g,'sting-criminal-0');}
 alert(g){this.clearSpeech(g);this.transition('phone-alert',g);g.emit('phoneAlert',{speaker:'Dad',ring:true});}
 openMessage(g){if(!this.alerting)return false;this.cars.forEach(c=>{c.visible=false;c.speed=0;});this.transition('message',g);this.emitPhone(g);return true;}
 emitPhone(g){this.state.message??=messageState(null,'YES, EVERYTHING IS FINE!');g.emit('phoneMessage',{id:'sting-dad',speaker:'Dad',text:'Hi son, I’m almost home. Everything ok?',reply:'YES, EVERYTHING IS FINE!',history:DAD_HISTORY});}
 finishMessage(g){if(this.phase!=='message'||this.state.message?.stage!=='sent')return false;this.transition('urgent-dialog',g);this.beat('urgent',g);return true;}
 prompt(g,kind){if(kind==='parking')this.state.parkingWarning=true;g.emit('stingPrompt',kind==='hurry'?{kind,title:'HURRY HOME!',text:'Get Gertrude fixed along the way!',vehicle:{id:'rs3',hp:35}}:kind==='launch'?{kind,title:'LAUNCH CONTROL',text:'At a standstill, hold GAS + BRAKE together (↑ + ↓ on keyboard). Keep both held for 2 seconds. When the gauge reaches 1.5 bar and flashes green, keep holding GAS and release BRAKE. The 40-second clock starts only when Gertrude launches.',vehicle:{id:'rs3',hp:35}}:{kind,title:'Make sure Gertrude is parked properly!',text:'Park neatly on the driveway with the front facing north.',vehicle:{id:'rs3',hp:100}});}
 dismissPrompt(kind,g){if(kind==='hurry'&&this.phase==='hurry')return this.beginTimed(g)!==false;if(kind==='launch'&&this.phase==='launch-tutorial'){g.resetDrivingInputs(true);this.transition('launch-ready',g);return true;}if(kind==='parking'&&this.timed){this.state.parkingWarning=false;g.emit('save');return true;}return false;}
 clearHomeDriveway(g){
  const bodies=[...g.vehicles,...g.bikes,...g.traffic,...g.cops,...this.vehicles],obstructs=b=>{const shape=bodyShape(b),rx=Math.abs(Math.cos(b.a))*shape.length/2+Math.abs(Math.sin(b.a))*shape.width/2,ry=Math.abs(Math.sin(b.a))*shape.length/2+Math.abs(Math.cos(b.a))*shape.width/2;return b.x+rx>3074&&b.x-rx<3246&&b.y+ry>4910&&b.y-ry<5200;};
  const moves=trackExitPlan(g,g.rs3,STING_HOME_PARK,bodies,null,obstructs);if(!moves)return false;
  for(const {body,pose}of moves){const cruise=body.speed;Object.assign(body,pose);g.impacts.clear(body);if(g.traffic.includes(body)){body.trackExitCruise=cruise||75;body.trackExitParked=true;body.roadSpeed=0;}}
  return true;
 }
 beginTimed(g){if(!this.clearHomeDriveway(g))return false;this.clearSpeech(g);const s=this.state;s.remaining=STING_CONFIG.returnSeconds;s.parkingWarning=false;s.repaired=false;s.parked=false;s.guide=null;s.cosmetic=Math.max(70,s.cosmetic);g.rs3.hp=STING_CONFIG.gertrudeFloor;g.rs3.speed=0;g.impacts.clear(g.rs3);g.onBike=false;g.activeVehicle='rs3';g.resetDrivingInputs(true);g.hitCooldown=0;g.clearGhost();
  if(distance(g.rs3,STING_LAUNCH)<2){g.inCar=true;s.seated=true;this.presentTimer(g);return;}
  s.seated=false;g.inCar=false;this.walkTo(g.player,this.doorPose(g.rs3,0,-1),g);s.brothers.forEach((p,i)=>this.walkTo(p,this.doorPose(g.rs3,i),g));this.transition('escape-boarding',g);
 }
 presentTimer(g){g.rs3.speed=0;g.inCar=true;this.state.seated=true;Object.assign(g.player,{x:g.rs3.x,y:g.rs3.y,a:g.rs3.a});g.resetDrivingInputs(true);g.clearGhost();this.state.checkpoint={kind:'timed',rs3:copy(g.rs3),brothers:copy(this.state.brothers)};this.transition('timer-intro',g);}
 prepareLaunch(dt,input,g){if(!this.preparingLaunch)return;const held={up:!!input.up,down:!!input.down,brake:!!input.brake,reverseAllowed:false};
  // The established assist owns the chord, two-second ready clock and boost.
  // Ordinary throttle is held at rest until that assist actually launches.
  if(g.assist.staging||held.up&&held.down&&!held.brake)g.drive(dt,held);
  else {g.assist.step(dt,{...held,type:'rs3',speed:0,topSpeed:g.topSpeed});g.rs3.speed=0;}
  if(g.assist.launch==='boost'&&g.rs3.speed>0){this.transition('timed-repair',g);g.emit('stingReturnStarted');this.queue([['Lewis','Hold on tight!'],['Isaac','Quick, go to Ward Autos!']]);}
 }

 tickReturn(dt,g){if(!this.timed||this.state.parkingWarning)return;this.state.remaining=Math.max(0,this.state.remaining-Math.max(0,dt));if(this.state.remaining<=1e-8)this.fail(g,'Dad got home first! Try the return checkpoint.');}
 onRepair(g){if(this.phase!=='timed-repair'||g.activeVehicle!=='rs3')return;g.collisionFX.clear(g.rs3);g.rs3.hp=100;g.hitCooldown=0;g.clearGhost();this.state.cosmetic=0;this.state.repaired=true;this.state.wreckGone=true;this.boss.visible=false;this.state.guide='home';this.transition('timed-home',g);this.queue([['Isaac','GO GO GO!'],['Lewis','Careful!!']]);}
 beforeExit(g){if(!this.timed||g.activeVehicle!=='rs3')return true;if(this.phase==='run-home'){if(!parkedForSting(g.rs3)){this.state.parked=false;this.transition('timed-home',g);this.prompt(g,'parking');return false;}return true;}if(this.state.repaired&&distance(g.rs3,STING_HOME_PARK)<140&&!parkedForSting(g.rs3)){g.rs3.speed=0;g.resetDrivingInputs(true);this.prompt(g,'parking');return false;}if(this.state.repaired&&parkedForSting(g.rs3)){this.state.parked=true;this.transition('run-home',g);return true;}return true;}
 planHomeExit(g){return stingHomeExitPlan(g)||false;}
 onVehicleExit(g,plan=null){if(!this.started||!this.state.seated||this.phase!=='run-home')return;plan=plan||stingHomeExitPlan(g);if(!plan)return;this.state.seated=false;for(const [i,p] of this.state.brothers.entries())Object.assign(p,plan[i+1],{a:g.player.a,room:null,passenger:false});}
 onVehicleEnter(id,g){if(!this.started||this.complete)return;if(id==='rs3'&&this.phase==='run-home')this.state.parked=false;if(id==='rs3'&&['convoy','takedown',...TIMED].includes(this.phase))this.state.seated=true;}
 onEnterInterior(id,g){if(this.complete&&id==='grandma'&&['unheard','transmitting'].includes(this.state.radioStage)){this.state.radioStage='transmitting';this.speak('Radio','Boss, you there? Over.',g,GRANDMA_RADIO.id);this.state.pendingSpeech.remaining=this.state.radioRemaining;const line=g.speech.queue.find(l=>l.tag===this.state.pendingSpeech.tag);if(line)line.remaining=this.state.radioRemaining;}if(this.phase==='run-home'&&id==='home'&&this.state.repaired&&this.state.parked){this.state.remaining=Math.max(.001,this.state.remaining);this.clearSpeech(g);this.state.guide=null;this.state.seated=false;this.state.actors=[];const start=INTERIORS.home.entry;this.state.brothers.forEach((p,i)=>Object.assign(p,{x:start.x+25+i*30,y:start.y+24,room:'home',passenger:false}));this.state.charliePath=walkingPath(g.player,HOME_STANDING_POSE,(x,y,r)=>interiorBlocked('home',x,y,r),11);this.state.brothers.forEach((p,i)=>this.walkTo(p,HOME_FLOOR_BOYS[i],g,'home'));this.transition('final-walk',g);}}
 onLeaveInterior(id,g){if(id==='grandma'&&this.complete&&this.state.radioStage==='transmitting'){const line=this.state.pendingSpeech,live=g.speech.active?.tag===line?.tag?g.speech.active:g.speech.queue.find(l=>l.tag===line?.tag);if(live)this.state.radioRemaining=live.remaining??3;this.clearSpeech(g);}}
 fail(g,reason='Try again from the checkpoint.'){if(!this.active||this.phase==='failed'||!this.state.checkpoint)return false;this.clearSpeech(g);this.state.reason=reason;this.state.guide=null;this.state.parkingWarning=false;g.actor.speed=0;g.rs3.speed=0;g.repair=null;g.wanted=0;g.cops=[];g.resetDrivingInputs(true);this.transition('failed',g);g.emit('missionFailed',{reason});return true;}
 retry(g){const cp=this.state.checkpoint;if(this.phase!=='failed'||!cp)return false;this.clearSpeech(g);Object.assign(g,{interior:null,insideShop:false,inCar:true,onBike:false,activeVehicle:'rs3',arrested:false,destroyed:null,repair:null,wanted:0,cops:[],bust:0,escape:0});g.collisionFX.clear(g.rs3);Object.assign(g.rs3,cp.rs3,{speed:0});restorePanels(g.rs3,cp.rs3);Object.assign(g.player,{x:g.rs3.x,y:g.rs3.y,a:g.rs3.a,walk:0});g.impacts.clear(g.rs3);g.clearGhost();g.resetDrivingInputs(true);this.state.parkingWarning=false;this.state.seated=true;if(cp.kind==='convoy'){this.state.arrivalRecoveryChecked=false;this.state.arrivalRecoveryPending=[];this.state.brothers=copy(cp.brothers);this.state.cars=copy(cp.cars);this.state.actors=copy(cp.actors);this.state.convoyHistory=[];this.state.guide='industrial';this.transition('convoy',g);}else if(cp.kind==='timed'){this.state.brothers=copy(cp.brothers);this.beginTimed(g);}else{this.state.cars=copy(cp.cars);this.state.boss=copy(cp.boss);this.state.boss.hp=100;this.state.boss.disabled=false;this.state.actors=copy(cp.actors);this.state.hits=0;this.state.ramCooldown=0;this.state.cosmetic=10;setPath(this.boss,[...route(roadPoint(this.boss),roadPoint(STING_STOP)),STING_STOP,...stingEight()]);this.boss.loopStart=this.boss.path.length-stingEight().length;this.transition('takedown',g);}g.syncPookie();g.emit('scene');g.emit('save');return true;}
 completeStory(g){if(['story-passed','fade','credits','complete'].includes(this.phase))return false;const d=g.adventure.data;d.missionAwards??={};const earned=d.missionAwards[STING_ID]?0:STING_CONFIG.respect;if(earned){d.respect=(d.respect||0)+earned;d.missionAwards[STING_ID]=earned;}this.clearSpeech(g);this.transition('story-passed',g);g.emit('storyComplete',{title:'The Sting',respect:earned,totalRespect:d.respect||0});}
 settleHome(g){if(this.state.postStoryPlaced)return;this.state.grandmaArrested=true;this.state.homeSeated=false;this.boss.visible=false;this.state.cars.forEach(c=>c.visible=false);this.state.actors=[];this.state.brothers=[{name:'Lewis',color:'#d9b56f',...ARMCHAIR_POSE,seated:true,controller:true,room:'home'},{name:'Isaac',color:'#9ac6a2',x:158,y:355,a:Math.PI,lying:true,room:'home'}];this.state.seated=false;g.collisionFX.clear(g.rs3);Object.assign(g.rs3,STING_HOME_PARK,{hp:100,speed:0});this.state.cosmetic=0;g.inCar=false;g.onBike=false;g.interior='home';g.insideShop=false;Object.assign(g.player,{x:199,y:265,a:Math.PI/2,walk:0});g.story.audi.state.brothersLocation='home';g.story.audi.state.brothers=copy(this.state.brothers);g.story.state.brothersGaming=true;g.story.audi.state.controllerDropped=false;g.syncPookie();this.state.actors=[{...STING_DAD}];this.state.postStoryPlaced=true;}
 finishCredits(g){if(this.phase!=='credits')return false;this.settleHome(g);this.state.actors=[];this.transition('complete',g);g.emit('save');return true;}
 cameraTarget(g,w,h){const base=clamp(Math.min(w/980,h/690),.55,1.15),p=this.phase,s=this.state;if(['start-dialog','boarding','convoy','takedown','timer-intro','launch-tutorial','launch-ready',...TIMED,'message','phone-alert','urgent-dialog','hurry','available','failed','complete'].includes(p))return null;let target={x:STING_STOP.x,y:STING_STOP.y+80},span=740;if(['trap-walk','officers-hide','stay-down','return-car'].includes(p)){target={x:6200,y:['officers-hide','stay-down'].includes(p)?4500:4780};span=850;}else if(['entrance-pan','arrival'].includes(p)){const t=clamp(s.elapsed/1.5,0,1),f=t*t*(3-2*t);target=p==='entrance-pan'?{x:6200+(7080-6200)*f,y:4780+(3800-4780)*f}:this.boss.y<3550?{x:7080,y:3800}:{x:this.boss.x,y:this.boss.y+90};span=p==='arrival'?1000:880;}else if(['criminal-exit','beauty','approach','ambush','panic','trap-shout','retreat'].includes(p)){target={x:STING_PARK.x,y:STING_PARK.y-20};span=770;}else if(p==='blocked-in'){target={x:this.boss.x,y:this.boss.y+120};span=720;}else if(p==='blockade'){target={x:7100,y:3720};span=840;}else if(p==='escape-position'){target={x:g.rs3.x,y:g.rs3.y-45};span=640;}else if(p==='final-skid'){target={x:this.boss.x,y:this.boss.y};span=780;}else if(this.familyAtHome){const view={x:300,y:265,zoom:Math.min(1.2,(w-24)/650,(h-85)/500),lead:0};if(p==='credits'){const f=1-this.fade,ease=f*f*(3-2*f),z=clamp(Math.min((w-36)/650,(h-120)/500),.75,1.4),x=clamp(g.player.x,Math.min(325,w/2/z),Math.max(325,650-w/2/z)),y=clamp(g.player.y,Math.min(250,h/2/z),Math.max(250,500-h/2/z));return {...view,x:view.x+(x-view.x)*ease,y:view.y+(y-view.y)*ease,zoom:view.zoom+(z-view.zoom)*ease};}return view;}return {x:target.x,y:target.y,zoom:Math.min(base,w/span,h/(span*1.25)),lead:0};}
 blocked(x,y,r){return stingTreeBlocked(x,y,r);}
 setViewport(camera,width,height){this.viewport={...camera,width,height};}
 outsideViewport(c,g){const v=this.viewport||{...(this.cameraTarget(g,393,852)||this.departureView||{x:g.actor.x,y:g.actor.y,zoom:.5}),width:393,height:852};if(this.phase==='depart')this.departureView={...v};const shape=bodyShape(c),xs=[],ys=[];for(const u of [-shape.length/2,shape.length/2])for(const side of [-shape.width/2,shape.width/2]){xs.push((c.x+Math.cos(c.a)*u-Math.sin(c.a)*side-v.x)*v.zoom+v.width/2);ys.push((c.y+Math.sin(c.a)*u+Math.cos(c.a)*side-v.y)*v.zoom+v.height/2);}return Math.max(...xs)<-38||Math.min(...xs)>v.width+38||Math.max(...ys)<-38||Math.min(...ys)>v.height+38;}
 yieldTraffic(dt,g){
  if(!this.active||!this.locked||['start-dialog','boarding','timer-intro','launch-tutorial','launch-ready'].includes(this.phase))return;
  const cars=[g.rs3,...this.vehicles],goals=cars.flatMap(c=>c.path?.slice(-1)||[]);
  for(const t of g.traffic){
   if(!t.stingYield&&cars.some(c=>distance(c,t)<155)||!t.stingYield&&goals.some(p=>distance(p,t)<145)){
    const others=[...g.vehicles,...g.bikes,...g.traffic,...this.vehicles].filter(b=>b!==t);let goal=null;
    for(const r of [125,175,230,300]){for(const turn of [Math.PI/2,-Math.PI/2,Math.PI/4,-Math.PI/4,3*Math.PI/4,-3*Math.PI/4]){const a=(t.a||0)+turn,q={x:t.x+Math.cos(a)*r,y:t.y+Math.sin(a)*r,a};if(goals.some(p=>distance(p,q)<125)||cars.some(c=>distance(c,q)<130)||g.surfaceAt(q.x,q.y)==='road'||!scriptedBodyClear(g,t,q,others))continue;goal=q;break;}if(goal)break;}
    if(goal){t.stingYield=true;t.trackExitCruise=t.speed;t.speed=0;setPath(t,[goal]);}
   }
   if(t.stingYield){const others=[...g.vehicles,...g.bikes,...g.traffic,...this.vehicles].filter(b=>b!==t);if(stepScriptedCar(g,t,dt,{speed:170,others})){delete t.stingYield;t.trackExitParked=true;t.roadSpeed=0;}}
  }
 }
 watchProgress(dt,g){
  if(!['trap-walk','officers-hide','arrival','retreat','blockade','blocked-in','return-car','surround','depart','escape-boarding','escape-position','escort','unmask-walk'].includes(this.phase))return;
  const people=[g.player,...this.state.brothers,...this.state.actors],points=[...people,...this.vehicles].map(p=>({x:p.x,y:p.y})),prior=this.state.watch,moving=!prior||points.length!==prior.points.length||points.some((p,i)=>distance(p,prior.points[i])>.1);
  this.state.watch={points,still:moving?0:(prior.still||0)+dt};
  // A script or AI obstruction is never a player failure. Replan from actual
  // positions; do not jump vehicles, skip the scene or accept a failed path.
  if(this.state.watch.still>1.2){for(const c of this.vehicles)if(!c.scriptArrived){delete c.scriptPath;c.scriptRetry=0;}for(const p of people)if(p.walkGoal&&distance(p,p.walkGoal)>1)this.walkTo(p,p.walkGoal,g,p.walkRoom);this.state.watch.still=0;}
 }
 step(dt,g){this.sync(g);if(!this.started)return;if(this.complete){if(this.state.radioStage==='transmitting'&&g.interior==='grandma'&&this.speechFinished(g)){this.state.radioStage='ready';g.emit('save');}else if(this.state.radioStage==='done')this.speechFinished(g);return;}const s=this.state;s.elapsed+=dt;s.ramCooldown=Math.max(0,s.ramCooldown-dt);if(this.timed&&!this.externalTimer)this.tickReturn(dt,g);if(this.phase==='failed')return;this.yieldTraffic(dt,g);this.watchProgress(dt,g);if(!g.speech.displayClock)this.ageGroup(dt,g);this.chatStep(dt,g);
  if(this.phase==='boarding'){const done=s.brothers.map(p=>footStep(p,dt)).every(Boolean);if(done){s.seated=true;g.inCar=true;g.onBike=false;g.activeVehicle='rs3';s.checkpoint={kind:'convoy',rs3:copy(g.rs3),cars:copy(this.cars),actors:copy(s.actors),brothers:copy(s.brothers)};this.transition('convoy',g);this.queue([['Lewis','Can’t believe we’re actually doing this.'],['Isaac','I wonder if we can play with the sirens'],['Charlie','Probably not Isaac']],1);}}
  else if(this.phase==='convoy'){if(this.readyToStage(g)&&!this.chatting)this.startTrap(g);else this.convoy(dt,g);}
  else if(this.phase==='trap-walk'){if(s.arrivalRecoveryPending.length){this.arrivalRetry=Math.max(0,(this.arrivalRetry||0)-dt);if(!this.arrivalRetry){this.recoverArrival(g);this.arrivalRetry=.3;}}g.player.path=s.charliePath;const walked=[footStep(g.player,dt),...s.brothers.map(p=>footStep(p,dt))].every(Boolean);for(const [i,c]of this.cars.entries()){if(s.arrivalRecoveryPending.includes(i)){c.speed=0;continue;}if(!this.hideReady(c,i,g)){if(c.scriptArrived)setPath(c,this.stagingPath(c,i));this.drivePath(c,dt,g,{speed:390});}s.hideArrived[i]=this.hideReady(c,i,g);if(s.hideArrived[i]){c.speed=0;g.impacts.clear(c);}}if(walked&&s.hideArrived.every(Boolean)){delete g.player.path;s.actors.forEach((p,i)=>{p.visible=true;Object.assign(p,this.doorPose(this.cars[i],0,-1));this.walkTo(p,STING_OFFICER_HIDE[i],g);});this.transition('officers-hide',g);}}
  else if(this.phase==='officers-hide'){if(s.actors.map(p=>footStep(p,dt,120)).every(Boolean)){this.transition('stay-down',g);this.speak('Officer','Everyone stay down. Here they come.',g,'sting-officer');}}
  else if(this.phase==='stay-down'&&!this.chatting)this.transition('entrance-pan',g);
  else if(this.phase==='entrance-pan'&&s.elapsed>=1.5)this.beginArrival(g);
  else if(this.phase==='arrival'){const arrived=this.drivePath(this.boss,dt,g,{speed:210});if(!arrived)this.recoverGangArrival(g);if(!s.arrivalRemark&&this.boss.y>=3570){s.arrivalRemark=true;this.queue([['Criminal','Ok, we should be close …',this.boss.id]]);g.emit('save');}if(arrived){this.makeCriminals(g);this.criminals.forEach(p=>{p.exitGoal={x:p.x,y:p.y};p.exitStart={x:this.boss.x+(p.index-1)*20,y:this.boss.y+8};Object.assign(p,p.exitStart,{alpha:0});});this.transition('criminal-exit',g);}}
  else if(this.phase==='criminal-exit'){this.exitAnimation(1.2);if(s.elapsed>=1.2){this.transition('beauty',g);this.speak('Stranger','There she is. What a beauty.',g,'sting-criminal-0');}}
  else if(this.phase==='beauty'&&!this.chatting){this.criminals.forEach((p,i)=>this.walkTo(p,{x:STING_PARK.x-40+i*42,y:STING_PARK.y-72-i*17},g));this.transition('approach',g);}
  else if(this.phase==='approach'){if(this.criminals.map(p=>footStep(p,dt,70)).every(Boolean)&&s.elapsed>=2){s.emergency=true;this.cars.forEach(c=>c.emergency=true);this.transition('ambush',g);this.speak('Officer','POLICE! NOBODY MOVE!',g,'sting-officer');}}
  else if(this.phase==='ambush'&&!this.chatting){s.panicOrigins=this.criminals.map(p=>({x:p.x,y:p.y}));this.transition('panic',g);}
  else if(this.phase==='panic'){this.criminals.forEach((p,i)=>{const o=s.panicOrigins[i];p.x=o.x+Math.sin(s.elapsed*10+i*2)*15;p.y=o.y+Math.sin(s.elapsed*13+i)*12;p.a+=dt*(i%2?-7:8);p.walk+=dt*13;});if(s.elapsed>=2){this.transition('trap-shout',g);this.speak('Stranger','IT’S A TRAP!',g,'sting-criminal-0');}}
  else if(this.phase==='trap-shout'&&!this.chatting){this.criminals.forEach((p,i)=>this.walkTo(p,{x:this.boss.x+(i-1)*20,y:this.boss.y+35},g));this.cars.forEach((c,i)=>setPath(c,this.roadblockPath(i)));this.transition('retreat',g);}
  else if(this.phase==='retreat'){const criminalsDone=this.criminals.map(p=>footStep(p,dt,235)).every(Boolean);this.cars.forEach(c=>this.drivePath(c,dt,g,{speed:520}));if(criminalsDone){this.criminals.forEach(p=>p.visible=false);s.exitRunStarted=false;setPath(this.boss,[{x:6930,y:4490},{x:7130,y:4140,a:-Math.PI/2}]);this.transition('blockade',g);}}
  else if(this.phase==='blockade'){const carsReady=this.cars.map(c=>this.drivePath(c,dt,g,{speed:520})).every(Boolean);if(carsReady&&!s.exitRunStarted){s.exitRunStarted=true;setPath(this.boss,[...(this.boss.y>4000?[{x:7130,y:3970}]:[]),{x:7130,y:3780,a:-Math.PI/2}]);}if(this.drivePath(this.boss,dt,g,{speed:430})&&carsReady&&s.exitRunStarted){this.cars.forEach(c=>{c.speed=0;});this.transition('blocked-in',g);this.speak('Criminal','They’ve got us blocked in boss!',g,this.boss.id);}}
  else if(this.phase==='blocked-in'&&!this.chatting){setPath(this.boss,[{x:7100,y:3930},...route({x:7130,y:3970},STING_STOP),STING_STOP]);this.walkTo(g.player,this.doorPose(g.rs3,0,-1),g);s.brothers.forEach((p,i)=>this.walkTo(p,this.doorPose(g.rs3,i),g));this.transition('return-car',g);}
  else if(this.phase==='return-car'){this.drivePath(this.boss,dt,g,{speed:210});const done=[footStep(g.player,dt,225),...s.brothers.map(p=>footStep(p,dt,225))].every(Boolean);if(done)this.beginTakedown(g);}
  else if(this.phase==='takedown'){this.bossLoop??=stingEight();driveStingBoss(g,this.boss,dt,this.bossLoop,285+Math.sin(s.elapsed*1.3)*35);g.vehicleImpact(this.boss,'police');this.cars.forEach(c=>c.speed=0);}
  else if(this.phase==='final-skid'){
   pushStingObstruction(g,this.boss,dt);
   const arrived=this.driveFinaleCar(this.boss,STING_STOP,dt,g,{speed:Math.max(95,240-s.elapsed*6),drift:true});
   g.rs3.speed+=clamp(-g.rs3.speed,-380*dt,380*dt);if(Math.abs(g.rs3.speed)>0)g.move(g.rs3,Math.cos(g.rs3.a)*g.rs3.speed*dt,Math.sin(g.rs3.a)*g.rs3.speed*dt,23);
   if(arrived)s.skidArrived=true;
   if(arrived&&Math.abs(g.rs3.speed)<1&&!this.chatting){
    setPath(g.rs3,[STING_REVEAL_PARK]);this.cars.forEach((c,i)=>setPath(c,[STING_POLICE_FINAL[i]]));
    s.staging=true;this.transition('surround',g);
   }
  }
  else if(this.phase==='surround'){
   const carsDone=this.cars.map((c,i)=>this.driveFinaleCar(c,STING_POLICE_FINAL[i],dt,g,{speed:430})).every(Boolean);
   if(s.staging){if(this.driveFinaleCar(g.rs3,STING_REVEAL_PARK,dt,g,{speed:320,drift:true}))this.stageReveal(g);return;}
   const walked=[g.player,...s.brothers].map(p=>this.walkFinale(p,dt,g)).every(Boolean);
   if(carsDone&&walked){s.actors.forEach((p,i)=>{p.visible=true;Object.assign(p,this.doorPose(this.cars[i],0));this.walkTo(p,{x:STING_STOP.x+(i?105:-65),y:STING_STOP.y-20+i*5},g);});this.transition('order',g);this.speak('Officer','Get out of the car!',g,'sting-officer');}
  }
  else if(this.phase==='order'){s.actors.forEach(p=>footStep(p,dt));if(!this.chatting){this.makeCriminals(g);this.criminals.forEach((p,i)=>{p.exitGoal={x:STING_STOP.x+(i===0?0:i===1?-64:64),y:STING_STOP.y+(i===0?63:32)};p.exitStart={x:this.boss.x+(i-1)*20,y:this.boss.y+8};Object.assign(p,p.exitStart,{a:Math.PI/2,visible:true,alpha:0});});this.transition('criminals-out',g);}}
  else if(this.phase==='criminals-out'){this.exitAnimation(1.1);if(s.elapsed>=1.1){this.transition('unmask-dialog',g);this.beat('unmask',g);}}
  else if(this.phase==='unmask-walk'){if(this.walkFinale(s.actors.find(p=>p.id==='sting-officer'),dt,g))this.transition('unmask',g);}
  else if(this.phase==='unmask'&&s.elapsed>=1.25){s.unmasked=true;s.grandmaArrested=true;s.actors.find(p=>p.id==='sting-officer').holdingMask=true;const leader=this.criminals[0];leader.kind='grandma';leader.name='Grandma';this.transition('reaction',g);this.group([['Charlie','GRANDMA?!'],['Lewis','GRANDMA?!'],['Isaac','GRANDMA?!']],g);g.emit('grandmaReveal');}
  else if(this.phase==='reaction'&&!s.group&&s.elapsed>=3){this.transition('reveal1-dialog',g);this.beat('reveal1',g);}
  else if(this.phase==='escort'){const done=s.actors.map(p=>this.walkFinale(p,dt,g,125)).every(Boolean);if(done&&!this.chatting){this.transition('isaac-line',g);this.speak('Isaac','I guess we’re not going Grandma’s on Sunday.',g);}}
  else if(this.phase==='isaac-line'&&!this.chatting){s.actors.forEach(p=>p.visible=false);this.cars.forEach(c=>setPath(c,[{x:7130,y:3820},{x:7080,y:3570},{x:6750,y:3230},{x:6750,y:2800},{x:6630,y:2640},{x:6570,y:2500,a:-Math.PI/2}]));this.walkTo(g.player,this.doorPose(g.rs3,0,-1),g);s.brothers.forEach((p,i)=>this.walkTo(p,{x:this.doorPose(g.rs3,i).x+22+i*13,y:this.doorPose(g.rs3,i).y+30},g));this.transition('depart',g);}
  else if(this.phase==='depart'){[g.player,...s.brothers].forEach(p=>this.walkFinale(p,dt,g));this.cars.forEach(c=>this.driveFinaleCar(c,c.path.at(-1),dt,g,{speed:430}));if(!this.chatting&&this.cars.every(c=>this.outsideViewport(c,g)))this.alert(g);}
  else if(this.phase==='escape-boarding'){if([g.player,...s.brothers].map(p=>this.walkFinale(p,dt,g)).every(Boolean)){s.seated=true;g.inCar=true;setPath(g.rs3,[{x:7080,y:4700},{x:7100,y:4490},STING_LAUNCH]);this.transition('escape-position',g);}}
  else if(this.phase==='escape-position'){if(this.driveFinaleCar(g.rs3,STING_LAUNCH,dt,g,{speed:390}))this.presentTimer(g);}
  else if(this.phase==='timer-intro'&&s.elapsed>=2.6){this.transition('launch-tutorial',g);this.prompt(g,'launch');}
  else if(this.timed){if(!g.inCar&&s.seated)this.onVehicleExit(g);if(!s.seated){s.brothers.forEach((p,i)=>{const side=i?1:-1,target={x:g.player.x-Math.cos(g.player.a)*45-Math.sin(g.player.a)*side*25,y:g.player.y-Math.sin(g.player.a)*45+Math.cos(g.player.a)*side*25};if(!this.footBlocked(g,target.x,target.y,12)&&distance(p,target)>5){const before={x:p.x,y:p.y,a:p.a,walk:p.walk};this.walkTo(p,target,g);footStep(p,dt,205);if(distance(p,g.player)<26||s.brothers.some(o=>o!==p&&distance(p,o)<26))Object.assign(p,before);}});}if(this.phase==='timed-repair'&&g.rs3.hp===100&&!g.repair)this.onRepair(g);if(this.phase==='run-home'&&(!parkedForSting(g.rs3)||g.inCar&&Math.abs(g.rs3.speed)>1)){s.parked=false;this.transition('timed-home',g);}if(['timed-home','park-home'].includes(this.phase)&&parkedForSting(g.rs3)){s.parked=true;this.transition('run-home',g);}}
  else if(this.phase==='final-walk'){g.player.path=s.charliePath;const done=[footStep(g.player,dt,220),...s.brothers.map(p=>footStep(p,dt,220))].every(Boolean);if(done){delete g.player.path;s.brothers=s.brothers.map((p,i)=>({...p,...HOME_FLOOR_BOYS[i],path:[]}));this.transition('final-seat',g);}}
  else if(this.phase==='final-seat'){const f=clamp(s.elapsed/1.15,0,1),ease=f*f*(3-2*f);Object.assign(g.player,{x:HOME_STANDING_POSE.x+(ARMCHAIR_POSE.x-HOME_STANDING_POSE.x)*ease,y:HOME_STANDING_POSE.y+Math.sin(f*Math.PI)*18,a:Math.PI});if(s.elapsed>=.4&&g.story.audi.state.controllerDropped){g.story.audi.state.controllerDropped=false;g.emit('pickup');}if(f>=1){Object.assign(g.player,ARMCHAIR_POSE);s.homeSeated=true;this.transition('final-ready',g);}}
  else if(this.phase==='final-ready'&&s.elapsed>=1){s.actors=[{id:'dad',name:'Dad',color:'#687da8',x:340,y:450,a:-Math.PI/2,room:'home',path:[]}];this.transition('dad-door',g);}
  else if(this.phase==='dad-door'&&s.elapsed>=1){this.walkTo(s.actors[0],{x:195,y:225},g,'home');this.transition('dad-hi',g);this.speak('Dad','Hi boys!',g,'dad');}
  else if(this.phase==='dad-hi'){footStep(s.actors[0],dt,88);if(!this.chatting){this.transition('greetings',g);this.group([['Charlie','Hi Dad'],['Isaac','Hiya'],['Lewis','Sup father']],g);}}
  else if(this.phase==='greetings'){const arrived=footStep(s.actors[0],dt,88);if(arrived&&!s.group){this.transition('final-dialog',g);this.beat('final',g);}}
  else if(this.phase==='dad-what'&&!this.chatting&&s.elapsed>=3){this.transition('final-line',g);this.speak('Charlie','So Dad, how was Germany?',g);}
  else if(this.phase==='final-line'&&s.elapsed>=5&&!this.chatting)this.completeStory(g);
  else if(this.phase==='story-passed'&&s.elapsed>=6)this.transition('fade',g);
  else if(this.phase==='fade'&&s.elapsed>=2.5){this.settleHome(g);this.state.pianoPosition=0;this.transition('credits',g);g.emit('scene');g.emit('stingCredits',{elapsed:0});}
  else if(this.phase==='credits'&&s.elapsed>=STING_CONFIG.creditsSeconds)this.finishCredits(g);
 }
 snapshot(){const s=copy(this.state);s.gertrudeRoute=this.game&&((this.phase==='surround'&&s.staging)||this.phase==='escape-position')?Object.fromEntries(['path','pathIndex','pathPrepared','scriptPath','scriptIndex','scriptVersion','scriptArrived','scriptStuck'].filter(k=>this.game.rs3[k]!==undefined).map(k=>[k,copy(this.game.rs3[k])])):null;const seat=this.game?.story?.two?.quest?.stash||this.game;s.driverSeated=!!(seat?.inCar&&seat.activeVehicle==='rs3');s.repairProgress=this.game?.repair&&this.timed?copy(this.game.repair):null;const speech=this.game?.speech;if(s.pendingSpeech){const live=speech?.active?.tag===s.pendingSpeech.tag?speech.active:speech?.queue.find(l=>l.tag===s.pendingSpeech.tag);if(live)s.pendingSpeech.remaining=live.remaining??3;else if(!speech?.blocked)s.pendingSpeech=null;}return s;}
}
