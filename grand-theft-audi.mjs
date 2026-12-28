import {footRoute,clearFootSegment} from './foot-route.mjs?v=96';
import {HOME,GRANDMA_DOOR,POLICE_DOOR,POLICE_YARD,CAR_SPAWNS} from './borough-layout.mjs?v=118';
import {INTERIORS,interiorBlocked} from './interiors.mjs?v=118';
import {ARMCHAIR_POSE,HOME_STANDING_POSE,RISE_SECONDS,CONTROLLER_DROP_AT,risePose,controllerDropPose,FLOOR_CONTROLLER} from './home-scene.mjs?v=112';
import {walkingPath} from './following-trail.mjs?v=118';
import {VEHICLE_IDS} from './vehicles.mjs?v=118';
import {HELICOPTER_FLIGHT,prepareFlight,stepFlight} from './helicopter-flight.mjs?v=71';
import {bodyShape} from './impact-physics.mjs?v=118';
export const AUDI_ID='phase2-grand-theft-audi';
export const AUDI_CONFIG={respect:15,departureSeconds:5,pursuitSeconds:30,walkSpeed:166};
export const HOME_LAPTOP={x:412,y:332,look:{x:414,y:284},room:'home'};
export const POLICE_LAPTOP={x:123,y:94,look:{x:124,y:145},room:'police'};
export const TABLE_BROTHERS=[{name:'Lewis',color:'#d9b56f',x:370,y:281,a:Math.PI/2},{name:'Isaac',color:'#9ac6a2',x:458,y:281,a:Math.PI/2}];
export const INTERROGATION_CHARLIE={x:112,y:151,a:-Math.PI/2,walk:0};
export const INTERROGATION_OFFICER={name:'Officer',id:'interrogator',x:115,y:49,a:Math.PI/2};
export const EXAMINATION_CHARLIE={x:132,y:170,a:-Math.PI/2,walk:0};
export const EXAMINATION_OFFICER={...INTERROGATION_OFFICER,x:80,y:160,a:-Math.PI/2};
export const POLICE_BROTHERS=[{x:180,y:142,a:-Math.PI/2},{x:198,y:108,a:Math.PI}];
const role='GRAND THEFT AUDI';
export const AUDI_DIALOGUE={
 home:[['Charlie',role,'Found this at the farm. Reckon you can get into it, Isaac?']],
 hack:[['Isaac',role,'Easy. I’ve bypassed the encryption, escalated my privileges, decrypted the database and accessed their entire network.'],['Charlie',role,'…You’ve done what?'],['Isaac',role,'Look! They’ve been stealing cars for weeks. Here’s their list of targets!']],
 plate:[['Lewis',role,'Hang on! Isn’t that Dad’s number plate?']],
 target:[['Charlie',role,'Oh my God. That’s Gertrude!'],['Isaac',role,'And she’s next on the list!']],
 locked:[['Charlie','','It’s locked.']],
 interrogation:[['Officer',role,'We’ve received an anonymous tip-off. Apparently you’re behind the vehicle thefts around Irthlingborough.'],['Charlie',role,'Me?! I’m thirteen!'],['Officer',role,'We’ve got evidence of you entering the farm where stolen cars were being kept.'],['Charlie',role,'Because I was trying to find out who was stealing them!']],
 evidence:[['Isaac',role,'We’ve got everything! Their stolen cars, collection records and the next target!'],['Officer',role,'And how exactly did you access all this?'],['Isaac',role,'I reverse-engineered their authentication protocol, intercepted the encrypted handshake, spoofed the security certificates and deployed a recursive brute-force algorithm through a virtualised quantum decryption environment. Then, obviously, I injected a kernel-level exploit and rerouted their security system through a proxy server in Albania.'],['Officer',role,'…How old are you?']],
 sting:[['Isaac',role,'I can change their collection instructions. They’ll think Gertrude’s waiting at the industrial estate.'],['Charlie',role,'So they’ll come looking for her?'],['Officer',role,'And we’ll be waiting for them.'],['Lewis',role,'We’re actually going to catch them!']],
 comedyA:[['Charlie',role,'Hang on… YOU took Dad’s car?!'],['Lewis',role,'You do it all the time!']],
 comedyB:[['Charlie',role,'Is that my bike?'],['Lewis',role,'Did you think we walked here?']]
};
const phases=['available','home-dialog','home-drop','home-walk','hack-dialog','laptop','plate-dialog','target-dialog','grandma','locked-dialog','departure','pursuit','heli-approach','heli-command','heli-brake','heli-protest','heli-pause','arrest-fade','interrogation-dialog','brothers-arrive','evidence-dialog','age','examine','sting-dialog','release','exit-walk','comedy-dialog','comedy-isaac','comedy-lewis','failed','complete'];
const policePhases=['pursuit','heli-approach','heli-command','heli-brake','heli-protest','heli-pause'];
const lockedPhases=['home-drop','home-walk','laptop','heli-brake','heli-protest','heli-pause','arrest-fade','brothers-arrive','age','examine','exit-walk','failed'];
const copy=v=>JSON.parse(JSON.stringify(v)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const finite=(v,fallback=0)=>Number.isFinite(v)?v:fallback;
const homeGamers=()=>[{name:'Lewis',color:'#d9b56f',...ARMCHAIR_POSE,seated:true,controller:true,room:'home'},{name:'Isaac',color:'#9ac6a2',x:158,y:355,a:Math.PI,walk:0,lying:true,room:'home'}];
function approach(p,to,dt){const d=distance(p,to),step=Math.min(d,AUDI_CONFIG.walkSpeed*dt);if(d>.01){p.a=Math.atan2(to.y-p.y,to.x-p.x);p.x+=(to.x-p.x)*step/d;p.y+=(to.y-p.y)*step/d;p.walk=(p.walk||0)+step/16;}return d<=step+.01;}
function follow(p,dt){if(!p.path?.length)return true;while(p.path.length&&distance(p,p.path[0])<1)p.path.shift();if(p.path.length&&approach(p,p.path[0],dt))p.path.shift();return !p.path.length;}
export function exitFootBlocked(g,x,y,r=12,avoidCharlie=false){
 if(g.worldBlocked(x,y,r)||avoidCharlie&&Math.hypot(x-(g.interior?POLICE_DOOR.x:g.player.x),y-(g.interior?POLICE_DOOR.y+30:g.player.y))<r+18)return true;
 return [...g.vehicles,...g.bikes,...g.traffic,...g.cops].some(b=>{const {length,width}=bodyShape(b),dx=x-b.x,dy=y-b.y;return Math.abs(dx*Math.cos(b.a)+dy*Math.sin(b.a))<length/2+r&&Math.abs(-dx*Math.sin(b.a)+dy*Math.cos(b.a))<width/2+r;});
}
export class GrandTheftAudi {
 constructor(raw){const valid=raw?.id===AUDI_ID&&phases.includes(raw.phase),s=valid?copy(raw):{};
  this.state={id:AUDI_ID,version:2,exitObjectivePending:!!s.exitObjectivePending,phase:valid?s.phase:'available',elapsed:Math.max(0,finite(s.elapsed)),laptopLocation:['inventory','home','carried','police'].includes(s.laptopLocation)?s.laptopLocation:'inventory',brothersLocation:['home','police-interior','police-outside'].includes(s.brothersLocation)?s.brothersLocation:'home',brothers:Array.isArray(s.brothers)&&s.brothers.length===2&&s.brothers.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))?s.brothers:null,charliePath:Array.isArray(s.charliePath)?s.charliePath:[],officer:s.officer&&Number.isFinite(s.officer.x)&&Number.isFinite(s.officer.y)?s.officer:null,controllerDropped:!!s.controllerDropped,plate:typeof s.plate==='string'?s.plate:'W90TJB',laptopStage:['desktop','waiting','remark','records'].includes(s.laptopStage)?s.laptopStage:'desktop',laptopWait:clamp(finite(s.laptopWait),0,1),grandmaNoticed:!!s.grandmaNoticed,pursuitElapsed:Math.max(0,finite(s.pursuitElapsed)),heli:s.heli&&Number.isFinite(s.heli.x)&&Number.isFinite(s.heli.y)?s.heli:null,pendingSpeech:typeof s.pendingSpeech?.tag==='string'&&s.pendingSpeech.tag.startsWith('m4:')?s.pendingSpeech:null,speechSerial:Math.max(0,finite(s.speechSerial)),gertrudeImpounded:!!s.gertrudeImpounded,arrestPrepared:!!s.arrestPrepared,arrestCounted:!!s.arrestCounted||!!s.arrestPrepared,arrestRide:s.arrestRide||null,arrestCops:s.arrestCops||null,stationEntered:!!s.stationEntered,exitPrepared:!!s.exitPrepared,exitPlan:s.exitPlan||null,checkpoint:s.checkpoint||null,reason:typeof s.reason==='string'?s.reason:''};
  if(this.state.heli&&this.state.heli.arrivalSpoken===undefined)this.state.heli.arrivalSpoken=!['pursuit','heli-approach'].includes(this.state.phase);
  this.dialogueQueued=false;this.inspectOpen=false;this.game=null;
 }
 get phase(){return this.state.phase;}
 get exitInteractionLocked(){return this.state.exitObjectivePending||['exit-walk','comedy-dialog','comedy-isaac','comedy-lewis'].includes(this.phase);}
 get active(){return !['available','complete'].includes(this.phase);}
 get locked(){return this.phase.endsWith('-dialog')||lockedPhases.includes(this.phase);}
 get policeActive(){return policePhases.includes(this.phase);}
 get blocksInteriors(){return this.policeActive;}
 get ambientAllowed(){return ['heli-protest','brothers-arrive','age'].includes(this.phase);}
 get officer(){return this.state.officer||INTERROGATION_OFFICER;}
 get examinationStanding(){return ['examine','sting-dialog'].includes(this.phase);}
 get atInterrogation(){return ['interrogation-dialog','brothers-arrive','evidence-dialog','age','examine','sting-dialog'].includes(this.phase);}
 get laptop(){return this.state.laptopLocation==='home'?HOME_LAPTOP:this.state.laptopLocation==='police'?POLICE_LAPTOP:null;}
 get needsLaptop(){return this.phase==='laptop'||this.phase==='plate-dialog'||this.inspectOpen;}
 get brothersGaming(){return this.state.brothersLocation==='home'&&['available','home-dialog'].includes(this.phase);}
 get floorController(){if(!this.state.controllerDropped)return null;return this.phase==='home-drop'?controllerDropPose(this.state.elapsed):FLOOR_CONTROLLER;}
 get fade(){return this.phase==='arrest-fade'?clamp(this.state.elapsed<.75?this.state.elapsed/.65:1-(this.state.elapsed-.75)/.75,0,1):0;}
 visibleBrothers(g){const room=this.state.brothersLocation==='home'?'home':this.state.brothersLocation==='police-interior'?'police':null;if(g.interior!==room||g.circuit.active)return [];return (this.state.brothers||homeGamers()).map(p=>({...p,room}));}
 hideClio(g){return ['grandma','locked-dialog','departure',...policePhases].includes(this.phase)&&distance(g.clio,CAR_SPAWNS.clio)<160&&!(g.inCar&&g.activeVehicle==='clio');}
 sync(g){this.game=g;g.free=!this.active;g.done=!this.active;g.stage=this.phase==='available'?24:this.phase==='complete'?39:25+Math.floor(phases.indexOf(this.phase)/3);}
 attach(g){this.game=g;this.sync(g);if(this.state.laptopLocation!=='inventory')g.story.trail.state.laptop=false;
  if(this.state.pendingSpeech)this.restoreSpeech(g);
  if(this.policeActive){g.interior=null;g.insideShop=false;g.wanted=Math.max(this.phase.startsWith('heli-')?3:2,g.wanted);g.arrested=false;g.escape=0;g.ensureCops();
   // An interrupted older save can contain the pre-transition arrest latch.
   // Re-arm the transition without counting that same arrest twice.
   this.state.arrestCounted ||= !!this.state.arrestPrepared;this.state.arrestPrepared=false;this.state.stationEntered=false;
   if(this.phase.startsWith('heli-')){
    this.state.heli??={name:'Pilot',id:'police-helicopter',x:g.actor.x+240,y:g.actor.y-240,a:0,arrivalSpoken:true};
    prepareFlight(this.state.heli,g.actor,this.phase!=='heli-approach');
    const expected=this.phase==='heli-command'?['Pilot','Give up, it’s over!','police-helicopter']:this.phase==='heli-protest'?['Charlie','I didn’t do anything!']:null;
    if(expected){const pending=this.state.pendingSpeech;if(!pending||pending.speaker!==expected[0]||pending.text!==expected[1]){this.clearSpeech(g);this.speak(...expected.slice(0,2),g,expected[2]);}else{pending.remaining=clamp(finite(pending.remaining,3),0,3);this.clearSpeech(g);this.state.pendingSpeech=pending;this.restoreSpeech(g);}}
    g.resetDrivingInputs(true);g.clearGhost();
   }
  }
  if(this.phase==='arrest-fade'&&!this.state.stationEntered){if(this.state.arrestCops)g.cops=copy(this.state.arrestCops);if(this.state.arrestRide)Object.assign(g,this.state.arrestRide);}
  if(this.atInterrogation){g.interior='police';g.inCar=false;g.onBike=false;if(!this.examinationStanding)Object.assign(g.player,INTERROGATION_CHARLIE);}
  if(this.examinationStanding&&!this.state.officer){this.state.officer={...EXAMINATION_OFFICER};if(this.phase==='sting-dialog')Object.assign(g.player,EXAMINATION_CHARLIE);else this.state.charliePath=walkingPath(g.player,EXAMINATION_CHARLIE,(x,y,r)=>interiorBlocked('police',x,y,r),14);}
  if(this.state.heli)prepareFlight(this.state.heli,g.actor,this.phase!=='heli-approach');
 }
 transition(phase,g){this.state.phase=phase;this.state.elapsed=0;this.dialogueQueued=false;this.sync(g);g.emit('save');}
 beat(key,g){if(this.dialogueQueued)return;this.dialogueQueued=true;const lines=copy(AUDI_DIALOGUE[key]);lines.at(-1).push({after:'story:m4-'+key});g.emit('extraDialog',{lines});}
 resume(g){this.restoreSpeech(g);const key={'home-dialog':'home','hack-dialog':'hack','plate-dialog':'plate','target-dialog':'target','locked-dialog':'locked','interrogation-dialog':'interrogation','evidence-dialog':'evidence','sting-dialog':'sting','comedy-dialog':this.state.gertrudeImpounded?'comedyB':'comedyA'}[this.phase];if(key)this.beat(key,g);if(this.phase==='failed')g.emit('missionFailed',{reason:this.state.reason});}
 speak(speaker,text,g,actor){const line={speaker,text,...(actor?{actor}:{}),tag:'m4:'+ ++this.state.speechSerial,remaining:3,deferIfAbsent:true};this.state.pendingSpeech=line;g.speech.enqueue(line);g.emit('ambient',line);g.emit('save');}
 restoreSpeech(g){const line=this.state.pendingSpeech;if(line&&!g.speech.hasTag(line.tag))g.speech.enqueue(line);}
 speechFinished(g){const line=this.state.pendingSpeech;if(!line)return true;if(g.speech.hasTag(line.tag)||g.speech.blocked)return false;this.state.pendingSpeech=null;g.emit('save');return true;}
 clearSpeech(g){g.speech.queue=g.speech.queue.filter(l=>!l.tag?.startsWith('m4:'));if(g.speech.active?.tag?.startsWith('m4:'))g.speech.active=null;this.state.pendingSpeech=null;}
 objective(g){const meta={mission:4,missionTitle:'Grand Theft Audi',story:true,kind:'interact',step:this.policeActive?4:this.phase==='release'?6:['grandma','locked-dialog','departure'].includes(this.phase)?3:2,totalSteps:7,progress:.25};
  if(this.phase==='available')return {...meta,step:1,available:true,title:'Bring the laptop home.',hint:'Speak to Lewis and Isaac when you’re ready.',...(g.interior==='home'?{x:210,y:267,room:'home'}:{...HOME,room:'home'})};
  if(['grandma','locked-dialog','departure'].includes(this.phase))return {...meta,title:'Speak to Grandma.',hint:'Go to Grandma’s house.',...GRANDMA_DOOR};
  if(this.policeActive)return {...meta,kind:'escape',title:'Lose the cops!',hint:'Keep moving!',x:g.actor.x,y:g.actor.y};
  if(this.phase==='release')return {...meta,title:'Leave the police station.',hint:'Head out through the front door.',...INTERIORS.police.exit,room:'police'};
  if(this.phase==='complete')return {...meta,mission:5,missionTitle:'NEXT STORY MISSION',step:1,available:true,title:'Gertrude is ready.',hint:'The next story mission will be available at Gertrude.',x:g.rs3.x,y:g.rs3.y};
  return null;
 }
 actionLabel(g){if(this.locked||g.riding)return '';if(this.phase==='available'&&g.interior==='home'&&g.story.trail.state.laptop&&this.visibleBrothers(g).some(p=>distance(p,g.player)<85))return 'SHOW LAPTOP';
  if(this.phase==='grandma'&&!g.interior&&distance(g.player,GRANDMA_DOOR)<76)return 'KNOCK ON DOOR';
  if(this.laptop?.room===g.interior&&distance(g.player,this.laptop.look)<57)return 'LOOK AT LAPTOP';return '';
 }
 act(g){const label=this.actionLabel(g);if(label==='SHOW LAPTOP'){this.state.brothers=homeGamers();this.state.plate=g.adventure.data.equipped.plate||'W90TJB';g.wanted=0;g.cops=[];g.resetDrivingInputs(true);this.transition('home-dialog',g);this.beat('home',g);return true;}
  if(label==='KNOCK ON DOOR'){this.transition('locked-dialog',g);this.beat('locked',g);return true;}
  if(label==='LOOK AT LAPTOP'){this.inspectOpen=true;g.emit('laptopOpen');return true;}return false;
 }
 startWalkingHome(g){for(let i=0;i<2;i++){const p=this.state.brothers[i];delete p.seated;delete p.lying;delete p.controller;p.path=walkingPath(p,TABLE_BROTHERS[i],(x,y,r)=>interiorBlocked('home',x,y,r),14);}
  this.state.charliePath=walkingPath(g.player,{x:414,y:281},(x,y,r)=>interiorBlocked('home',x,y,r),14);this.transition('home-walk',g);
 }
 dialogueDone(key,g){
  if(key==='home'&&this.phase==='home-dialog'){this.transition('home-drop',g);return;}
  if(key==='hack'&&this.phase==='hack-dialog'){this.state.laptopStage='desktop';this.transition('laptop',g);g.emit('laptopOpen');return;}
  if(key==='plate'&&this.phase==='plate-dialog'){this.state.laptopStage='records';this.transition('laptop',g);g.emit('laptopOpen');return;}
  if(key==='target'&&this.phase==='target-dialog'){this.transition('grandma',g);this.speak('Charlie','We need to warn Grandma!',g);return;}
  if(key==='locked'&&this.phase==='locked-dialog'){this.transition('departure',g);this.speak('Charlie','Must’ve popped out. I’ll try her later.',g);return;}
  if(key==='interrogation'&&this.phase==='interrogation-dialog'){this.state.laptopLocation='carried';this.state.brothersLocation='police-interior';this.state.brothers=[{name:'Lewis',color:'#d9b56f',x:329,y:467,a:-Math.PI/2},{name:'Isaac',color:'#9ac6a2',x:369,y:489,a:-Math.PI/2}];for(const [i,p] of this.state.brothers.entries())p.path=walkingPath(p,POLICE_BROTHERS[i],(x,y,r)=>interiorBlocked('police',x,y,r),14);this.transition('brothers-arrive',g);this.speak('Lewis','Charlie! We’ve got the laptop!',g);return;}
  if(key==='evidence'&&this.phase==='evidence-dialog'){this.transition('age',g);this.speak('Isaac','Seven.',g);return;}
  if(key==='sting'&&this.phase==='sting-dialog'){this.prepareExit(g);this.transition('release',g);g.resetDrivingInputs(true);return;}
  if((key==='comedyA'||key==='comedyB')&&this.phase==='comedy-dialog'){if(this.state.gertrudeImpounded)this.complete(g);else{this.transition('comedy-isaac',g);this.speak('Isaac','He nearly hit a lamppost.',g);}return;}
 }
 maximiseLaptop(g){if(this.phase!=='laptop'||this.state.laptopStage!=='desktop')return false;this.state.laptopStage='waiting';this.state.laptopWait=0;g.emit('save');return true;}
 laptopStep(dt,g){if(this.inspectOpen||this.phase!=='laptop'||this.state.laptopStage!=='waiting')return;this.state.laptopWait=Math.min(1,this.state.laptopWait+Math.max(0,dt));if(this.state.laptopWait>=1-1e-8){this.state.laptopStage='remark';this.transition('plate-dialog',g);this.beat('plate',g);}}
 closeLaptop(g){if(this.inspectOpen){this.inspectOpen=false;return true;}if(this.phase!=='laptop'||this.state.laptopStage!=='records')return false;this.transition('target-dialog',g);this.beat('target',g);return true;}
 beginPursuit(g){this.clearSpeech(g);this.state.checkpoint={player:{x:g.player.x,y:g.player.y,a:g.player.a},inCar:g.inCar,onBike:g.onBike,activeVehicle:g.activeVehicle,activeBike:g.activeBike,impounded:g.impounded,vehicles:Object.fromEntries([...VEHICLE_IDS,'bicycle','motocross'].map(id=>[id,{x:g[id].x,y:g[id].y,a:g[id].a,hp:g[id].hp??100}]))};this.state.pursuitElapsed=0;this.state.arrestPrepared=false;this.state.arrestCounted=false;this.transition('pursuit',g);g.addHeat(2);this.speak('Charlie','Huh, what did I do??',g);g.emit('save');}
 spawnHelicopter(g){g.wanted=3;g.ensureCops();const p=g.actor;this.state.heli=prepareFlight({name:'Pilot',id:'police-helicopter',x:p.x+2200,y:p.y-1400,a:Math.PI,approach:1,arrivalSpoken:false},p);this.transition('heli-approach',g);}
 moveHelicopter(dt,g){return this.state.heli?stepFlight(this.state.heli,g.actor,dt,{orbiting:this.phase!=='heli-approach'}):false;}
 setViewport(camera,width,height){this.viewport={...camera,width,height};}
 helicopterVisible(g){const h=this.state.heli,v=this.viewport;if(!h||!v)return false;const x=(h.x-v.x)*v.zoom+v.width/2,y=(h.y-v.y)*v.zoom+v.height/2,r=100*v.zoom;return x+r>=0&&x-r<=v.width&&y+r>=0&&y-r<=v.height;}
 arrest(g){if(!this.policeActive||this.state.arrestPrepared||['heli-command','heli-brake','heli-protest'].includes(this.phase))return false;this.clearSpeech(g);this.state.arrestPrepared=true;if(!this.state.arrestCounted)g.arrests++;this.state.arrestCounted=true;this.state.arrestRide={inCar:g.inCar,onBike:g.onBike,activeVehicle:g.activeVehicle,activeBike:g.activeBike};this.state.arrestCops=copy(g.cops);this.state.gertrudeImpounded=g.inCar&&g.activeVehicle==='rs3'||g.impounded==='rs3';g.actor.speed=0;g.arrested=false;g.escape=0;g.bust=0;g.resetDrivingInputs(true);g.clearGhost();this.transition('arrest-fade',g);return true;}
 enterInterrogation(g){g.impoundArrestVehicle({preserveExisting:true});this.state.gertrudeImpounded=g.impounded==='rs3';g.wanted=0;g.cops=[];g.bust=0;g.seen=false;g.arrestedOnBike=false;this.state.heli=null;this.state.arrestCops=null;this.state.stationEntered=true;this.state.officer=null;this.state.charliePath=[];g.interior='police';g.insideShop=false;g.inCar=false;g.onBike=false;g.shopReturn=POLICE_DOOR;Object.assign(g.player,INTERROGATION_CHARLIE);g.syncPookie();g.emit('scene');g.emit('save');}
 prepareExit(g){if(this.state.exitPrepared&&this.state.exitPlan?.rescue)return;this.state.exitPrepared=true;
  // Existing single vehicle objects are moved, never cloned. Search the clear
  // forecourt using the real full vehicle footprint and occupied bodies.
  const positions=[{x:5700,y:2518},{x:5800,y:2540},{x:5595,y:2550},{x:5700,y:2630},{x:5820,y:2650}];
  const clear=(p,body)=>{const l=body.type==='rs3'?45:32,w=body.type==='rs3'?22:14;for(const dx of [-l,0,l])for(const dy of [-w,0,w]){const x=p.x+Math.cos(p.a)*dx-Math.sin(p.a)*dy,y=p.y+Math.sin(p.a)*dx+Math.cos(p.a)*dy;if(g.worldBlocked(x,y,5))return false;}return [...g.vehicles,...g.bikes].every(b=>b===body||b.type===g.impounded||distance(p,b)>105);};
  const a=this.state.gertrudeImpounded?Math.PI/2:2.35;const gertrude=positions.map(p=>({...p,a})).find(p=>clear(p,g.rs3))||{x:5640,y:2680,a};Object.assign(g.rs3,gertrude,{speed:0,hp:Math.max(50,g.rs3.hp)});if(g.impounded==='rs3')g.impounded=null;
  let bicycle=null;if(this.state.gertrudeImpounded){bicycle={x:gertrude.x+123,y:gertrude.y+35,a:-.78};if(!clear(bicycle,g.bicycle))bicycle={x:gertrude.x-125,y:gertrude.y+70,a:-.78};Object.assign(g.bicycle,bicycle,{speed:0});}
  const rescue=bicycle||gertrude,brothers=[];
  for(const [i,name] of ['Lewis','Isaac'].entries()){
   let pose=null;for(const radius of [85,110,140]){for(const a of [-Math.PI/2,-Math.PI*.75,-Math.PI*.25,0,Math.PI,Math.PI/2]){const p={x:rescue.x+Math.cos(a)*radius,y:rescue.y+Math.sin(a)*radius};if(!exitFootBlocked(g,p.x,p.y,14,true)&&brothers.every(b=>distance(b,p)>39)){pose={...p,a:Math.atan2(rescue.y-p.y,rescue.x-p.x)};break;}}if(pose)break;}
   brothers.push({name,color:i?'#9ac6a2':'#d9b56f',...(pose||{x:POLICE_DOOR.x+(i?70:-70),y:POLICE_DOOR.y+30,a:Math.PI/2})});
  }
  this.state.exitPlan={gertrude:copy(gertrude),bicycle,rescue:copy(rescue),skid:bicycle?{...bicycle,single:true,rear:22}:{...gertrude,single:false,rear:24},brothers};g.impacts.clear(g.rs3);g.impacts.clear(g.bicycle);g.emit('save');
 }
 onEnterInterior(id,g){}
 onLeaveInterior(id,g){if(id==='police'&&this.phase==='release'){
  this.prepareExit(g);this.state.brothersLocation='police-outside';this.state.exitPlan.cameraStart={x:g.player.x,y:g.player.y};
  this.state.brothers=this.state.exitPlan.brothers.map((goal,i)=>({...goal,x:POLICE_DOOR.x-18+i*36,y:POLICE_DOOR.y-20-i*35,a:Math.PI/2,walk:0,delay:i*.45,clipY:POLICE_DOOR.y-19,path:[],exitArrived:false,exitRepath:0}));

  g.resetDrivingInputs(true);this.transition('exit-walk',g);
 }}
 exitBlocked(g,p,index,x,y,r=12){return exitFootBlocked(g,x,y,r,true)||this.state.brothers.some((other,j)=>j!==index&&distance({x,y},other)<r+17);}
 walkExitBrother(p,index,dt,g){
  if(p.delay>0){p.delay=Math.max(0,p.delay-dt);return false;}
  const goal=this.state.exitPlan.brothers[index],blocked=(x,y,r)=>this.exitBlocked(g,p,index,x,y,r);
  // The short, deliberately clipped emergence begins behind the facade. Once
  // visible, plan from here rather than insisting on a blocked door waypoint.
  if(p.clipY!==undefined&&p.y<POLICE_DOOR.y-18){p.y=Math.min(POLICE_DOOR.y-18,p.y+AUDI_CONFIG.walkSpeed*dt);p.walk+=AUDI_CONFIG.walkSpeed*dt/16;return false;}
  delete p.clipY;
  if(distance(p,goal)<.8){p.exitArrived=true;p.path=[];return true;}
  p.exitArrived=false;p.exitRepath=Math.max(0,(p.exitRepath||0)-dt);
  if(!p.path?.length||!clearFootSegment(p,p.path[0],blocked)){
   if(p.exitRepath>0)return false;
   const path=footRoute(p,goal,blocked);p.exitRepath=.25;
   if(!path){p.path=[];return false;}p.path=path;
  }
  while(p.path.length&&distance(p,p.path[0])<.5)p.path.shift();if(!p.path.length)return false;
  const target=p.path[0],d=distance(p,target),heading=Math.atan2(target.y-p.y,target.x-p.x),diff=Math.atan2(Math.sin(heading-p.a),Math.cos(heading-p.a));
  p.a+=clamp(diff,-4*dt,4*dt);const speed=AUDI_CONFIG.walkSpeed*(Math.abs(diff)>.8?.65:1),amount=Math.min(d,speed*dt),next={x:p.x+(target.x-p.x)*amount/d,y:p.y+(target.y-p.y)*amount/d};
  if(!clearFootSegment(p,next,blocked)){p.path=[];p.exitRepath=0;return false;}
  Object.assign(p,next);p.walk+=amount/16;if(amount>=d-.01)p.path.shift();return distance(p,goal)<.8;
 }
 fail(g,reason='Return to the checkpoint to continue the pursuit.'){if(!this.policeActive)return false;this.clearSpeech(g);this.state.reason=reason;this.state.heli=null;g.wanted=0;g.cops=[];g.bust=0;g.escape=0;g.actor.speed=0;g.resetDrivingInputs(true);this.transition('failed',g);g.emit('missionFailed',{reason});return true;}
 retry(g){if(this.phase!=='failed'||!this.state.checkpoint)return false;const c=this.state.checkpoint;for(const [id,p] of Object.entries(c.vehicles))if(g[id])Object.assign(g[id],p,{speed:0});Object.assign(g.player,c.player);Object.assign(g,{inCar:c.inCar,onBike:c.onBike,activeVehicle:c.activeVehicle,activeBike:c.activeBike,impounded:c.impounded,interior:null,insideShop:false,arrested:false,destroyed:null,repair:null});g.resetDrivingInputs(true);g.clearGhost();g.wanted=0;g.cops=[];g.bust=0;g.escape=0;this.state.pursuitElapsed=0;this.state.arrestPrepared=false;this.state.arrestCounted=false;this.state.stationEntered=false;this.state.heli=null;this.transition('pursuit',g);g.addHeat(2);g.syncPookie();g.emit('scene');g.emit('save');return true;}
 complete(g){if(this.phase==='complete')return false;this.clearSpeech(g);this.state.exitObjectivePending=true;const d=g.adventure.data;d.missionAwards??={};const earned=d.missionAwards[AUDI_ID]?0:AUDI_CONFIG.respect;if(earned){d.respect=(d.respect||0)+earned;d.missionAwards[AUDI_ID]=earned;}this.transition('complete',g);g.wanted=0;g.cops=[];g.bust=0;g.escape=0;g.emit('missionPassed',{title:'Grand Theft Audi',respect:earned,totalRespect:d.respect||0});g.emit('save');return true;}
 step(dt,g){const s=this.state;s.elapsed+=dt;
  if(this.phase==='home-drop'){const p=s.brothers[0];Object.assign(p,risePose(s.elapsed));p.seated=false;p.controller=s.elapsed<CONTROLLER_DROP_AT;if(!s.controllerDropped&&s.elapsed>=CONTROLLER_DROP_AT){s.controllerDropped=true;g.emit('controllerDrop');g.emit('save');}if(s.elapsed>=RISE_SECONDS){Object.assign(p,HOME_STANDING_POSE);this.startWalkingHome(g);}}
  else if(this.phase==='home-walk'){g.player.path=s.charliePath;const arrived=[follow(g.player,dt),...s.brothers.map(p=>follow(p,dt))].every(Boolean);if(arrived){delete g.player.path;Object.assign(g.player,{a:Math.PI/2});for(const [i,p] of s.brothers.entries())Object.assign(p,TABLE_BROTHERS[i],{room:'home'});s.laptopLocation='home';g.story.trail.state.laptop=false;this.transition('hack-dialog',g);this.beat('hack',g);}}
  else if(this.phase==='grandma'&&!s.grandmaNoticed&&!g.interior&&distance(g.actor,GRANDMA_DOOR)<300){s.grandmaNoticed=true;this.speak('Charlie','That’s odd. Where’s her car?',g);}
  else if(this.phase==='departure'&&s.elapsed>=AUDI_CONFIG.departureSeconds-1e-8)this.beginPursuit(g);
  else if(this.phase==='pursuit'){s.pursuitElapsed+=dt;if(s.pursuitElapsed>=AUDI_CONFIG.pursuitSeconds-1e-8)this.spawnHelicopter(g);}
  else if(['heli-approach','heli-command','heli-brake','heli-protest','heli-pause'].includes(this.phase)){s.heli??=prepareFlight({name:'Pilot',id:'police-helicopter',x:g.actor.x+240,y:g.actor.y-240,a:0,arrivalSpoken:true},g.actor,this.phase!=='heli-approach');const circled=this.moveHelicopter(dt,g);if(!s.heli.arrivalSpoken&&this.helicopterVisible(g)){s.heli.arrivalSpoken=true;this.speak('Pilot','There he is!',g,'police-helicopter');}if(this.phase==='heli-approach'&&circled&&(!s.heli.arrivalSpoken||this.speechFinished(g))){this.transition('heli-command',g);this.speak('Pilot','Give up, it’s over!',g,'police-helicopter');}
   else if(this.phase==='heli-command'&&this.speechFinished(g)){g.resetDrivingInputs(true);this.transition('heli-brake',g);}
   else if(this.phase==='heli-brake'){if(g.inCar)g.drive(dt,{down:true,reverseAllowed:false});else if(g.onBike)g.rideBike(dt,{down:true,reverseAllowed:false});if(this.phase!=='heli-brake')return;if(!g.riding||Math.abs(g.actor.speed)<.5){g.actor.speed=0;g.resetDrivingInputs(true);this.transition('heli-protest',g);this.speak('Charlie','I didn’t do anything!',g);}}
   else if(this.phase==='heli-protest'&&this.speechFinished(g))this.transition('heli-pause',g);
   else if(this.phase==='heli-pause'&&s.elapsed>=HELICOPTER_FLIGHT.transitionPause)this.arrest(g);
  }
  else if(this.phase==='arrest-fade'){if(!s.stationEntered){this.moveHelicopter(dt,g);for(const c of g.cops){c.speed=Math.max(0,c.speed-260*dt);g.move(c,Math.cos(c.a)*c.speed*dt,Math.sin(c.a)*c.speed*dt,22);}}if(s.elapsed>=.75&&!s.stationEntered)this.enterInterrogation(g);if(s.elapsed>=1.5){this.transition('interrogation-dialog',g);this.beat('interrogation',g);}}
  else if(this.phase==='brothers-arrive'){const arrived=s.brothers.map(p=>follow(p,dt)).every(Boolean);if(arrived&&this.speechFinished(g)){s.laptopLocation='police';this.transition('evidence-dialog',g);this.beat('evidence',g);}}
  else if(this.phase==='age'&&this.speechFinished(g)){s.officer={...INTERROGATION_OFFICER,path:walkingPath(INTERROGATION_OFFICER,EXAMINATION_OFFICER,(x,y,r)=>interiorBlocked('police',x,y,r),14)};s.charliePath=walkingPath(g.player,EXAMINATION_CHARLIE,(x,y,r)=>interiorBlocked('police',x,y,r),14);this.transition('examine',g);}
  else if(this.phase==='examine'){g.player.path=s.charliePath;const arrived=[follow(g.player,dt),follow(s.officer,dt)].every(Boolean);if(arrived&&s.elapsed>=1.4){delete g.player.path;Object.assign(g.player,EXAMINATION_CHARLIE);Object.assign(s.officer,EXAMINATION_OFFICER);this.transition('sting-dialog',g);this.beat('sting',g);}}
  else if(this.phase==='exit-walk'){
   const arrived=s.brothers.map((p,i)=>this.walkExitBrother(p,i,dt,g)).every(Boolean);

   if(arrived&&s.elapsed>=1.5){this.transition('comedy-dialog',g);this.beat(s.gertrudeImpounded?'comedyB':'comedyA',g);}
  }
  else if(this.phase==='comedy-isaac'&&this.speechFinished(g)){this.transition('comedy-lewis',g);this.speak('Lewis','Shut up, Isaac!',g);}
  else if(this.phase==='comedy-lewis'&&this.speechFinished(g))this.complete(g);
 }
 snapshot(){const s=copy(this.state),speech=this.game?.speech;if(this.phase==='arrest-fade'&&!s.stationEntered)s.arrestCops=copy(this.game?.cops||s.arrestCops||[]);if(s.pendingSpeech){const current=speech?.active?.tag===s.pendingSpeech.tag?speech.active:speech?.queue.find(l=>l.tag===s.pendingSpeech.tag);if(current)s.pendingSpeech.remaining=current.remaining??3;else if(!speech?.blocked)s.pendingSpeech=null;}return s;}
}
