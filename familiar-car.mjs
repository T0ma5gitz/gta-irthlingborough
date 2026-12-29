import {HOME,GRANDMA_DOOR,POLICE_DOOR,REPAIR} from './borough-layout.mjs?v=135';
import {INTERIORS,roomSpot} from './interiors.mjs?v=135';
import {messageState} from './phone-message.mjs?v=107';
export const FAMILIAR_CAR_ID='phase2-a-familiar-car';
export const FAMILIAR_CONFIG={respect:5};
export const BROTHERS_POINT={x:210,y:267};
export const WARD_MISSION_POINT={x:REPAIR.x+180,y:REPAIR.y+140};
// Park the same empty flatbed lengthways in the east half of the repair bay,
// leaving the west service lane and the original repair interaction usable.
export const REPAIR_TRANSPORTER={x:REPAIR.x+59,y:REPAIR.y,w:54,h:154,angle:Math.PI/2,scale:.7,loaded:false};
export const LEWIS_MESSAGE='Charlie! Noah’s just seen a transporter getting worked on at Ward Autos! Reckons it could be the one you saw!';
export const FAMILIAR_DIALOGUE={
 home:[['Isaac','A FAMILIAR CAR','Charlie! You got our ball back!'],['Charlie','A FAMILIAR CAR','Yeah, and I nearly got killed! Those blokes chased after me! I did see a cool yellow Porsche on a transporter though.'],['Lewis','A FAMILIAR CAR','Hang on! Noah was saying at Huxlow that his dad’s yellow Porsche got nicked!'],['Charlie','A FAMILIAR CAR','Seriously? Right. I’m going to tell Grandma.']],
 grandma:[['Charlie','A FAMILIAR CAR','Grandma, I think I’ve found a stolen car! Some really dodgy blokes chased me!'],['Grandma','A FAMILIAR CAR','Sweet Jesus! Are you alright? Did you see their faces?'],['Charlie','A FAMILIAR CAR','No, they had masks on… But I definitely saw the car!'],['Grandma','A FAMILIAR CAR','Well, you’d better tell the police, Charlie. And stay out of trouble! I’ll see you Sunday for lunch.']],
 police:[['Charlie','A FAMILIAR CAR','I found a stolen Porsche down at the industrial site. Some angry guys chased me away!'],['Officer','A FAMILIAR CAR','Alright, son. We’ll take a report. Did you get any photographs or a registration number?'],['Charlie','A FAMILIAR CAR','Erm… no. But I know what I saw!'],['Officer','A FAMILIAR CAR','We’ll look into it, but we can’t raid the place without more evidence.']]
};
const PHASES=['available','home-dialog','grandma','grandma-dialog','leave-grandma','police','police-dialog','leave-police','phone-wait','phone-alert','message','complete'];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export class FamiliarCar {
 constructor(raw){const valid=raw?.id===FAMILIAR_CAR_ID&&PHASES.includes(raw.phase);this.state={id:FAMILIAR_CAR_ID,version:4,phase:valid?raw.phase:'available',elapsed:valid&&Number.isFinite(raw.elapsed)?Math.max(0,raw.elapsed):0,transporterGone:valid&&(raw.transporterGone===true||['police-dialog','leave-police','phone-wait','phone-alert','message','complete'].includes(raw.phase)),exitSpeech:valid&&raw.phase==='phone-wait'?(raw.exitSpeech===null?null:{speaker:'Charlie',text:'Well, that was a waste of time…',tag:'police-exit',remaining:Math.max(0,Math.min(3,raw.exitSpeech?.remaining??3)),deferIfAbsent:true}):null,message:messageState(valid?raw.message||(raw.phase==='message'?{received:true}:null):null)};this.dialogueQueued=false;this.exitAttached=false;}
 get phase(){return this.state.phase;}
 get active(){return !['available','complete'].includes(this.phase);}
 get alerting(){return this.phase==='phone-alert';}
 get waiting(){return this.phase==='phone-wait';}
 get locked(){return this.dialogue||this.waiting||this.alerting;}
 get dialogue(){return this.phase.endsWith('-dialog');}
 get returnedBall(){return this.phase!=='available';}
 get stepNumber(){return this.phase==='available'||this.phase==='home-dialog'?1:['grandma','grandma-dialog'].includes(this.phase)?2:['leave-grandma','police','police-dialog'].includes(this.phase)?3:this.phase==='leave-police'?4:5;}
 sync(g){g.free=!this.active;g.done=!this.active;g.stage=this.phase==='available'?7:this.phase==='complete'?13:7+this.stepNumber;}
 transition(phase,g){this.state.phase=phase;this.state.elapsed=0;this.dialogueQueued=false;this.sync(g);g.emit('save');}
 beat(key,g){if(this.dialogueQueued)return;this.dialogueQueued=true;const lines=FAMILIAR_DIALOGUE[key].map(l=>[...l]);lines.at(-1).push({after:'story:m2-'+key});g.emit('extraDialog',{lines});}
 resume(g){this.game=g;if(this.waiting)this.exitAttached=true;if(this.waiting&&this.state.exitSpeech?.remaining>0&&!g.speech.hasTag('police-exit'))g.speech.enqueue(this.state.exitSpeech);if(this.dialogue)this.beat(this.phase.slice(0,-7),g);if(this.alerting)g.emit('phoneAlert',{ring:false});if(this.phase==='message')g.emit('phoneMessage',{id:FAMILIAR_CAR_ID,sender:'Lewis',text:LEWIS_MESSAGE,ring:false});}
 objective(g){const meta={mission:2,missionTitle:'A Familiar Car',story:true,kind:'interact',step:this.stepNumber,totalSteps:5,progress:(this.stepNumber-1)/5};
  if(this.phase==='available')return {...meta,available:true,title:'Return the football.',hint:'Return home when you’re ready and speak to Lewis and Isaac.',...(g.interior==='home'?{...BROTHERS_POINT,room:'home'}:{...HOME,room:'home'})};
  if(['grandma','grandma-dialog'].includes(this.phase))return {...meta,title:'Visit Grandma.',hint:'Go inside Grandma’s house and tell her what happened.',...(g.interior==='grandma'?{...roomSpot('grandma','grandma'),room:'grandma'}:{...GRANDMA_DOOR,room:'grandma'})};
  if(['leave-grandma','police','police-dialog'].includes(this.phase))return {...meta,title:'Report the incident to the police.',hint:'Enter Borough Police through the front door and speak to the clerk at the main desk.',...(g.interior==='police'?{...roomSpot('police','police'),room:'police'}:g.interior==='grandma'?{...INTERIORS.grandma.exit,room:'grandma'}:{...POLICE_DOOR,room:'police'})};
  if(this.phase==='leave-police')return {...meta,title:'Leave the police station.',hint:'Head back out through the front door.',...(g.interior==='police'?{...INTERIORS.police.exit,room:'police'}:POLICE_DOOR)};
  if(this.phase==='complete')return g.story?.trail.objective(g)||null;
  return null;
 }
 actionLabel(g){if(g.riding||this.locked)return '';if(this.phase==='available'&&g.interior==='home'&&(distance(g.player,BROTHERS_POINT)<85||g.story.brothers.some(p=>distance(p,g.player)<75)))return 'RETURN FOOTBALL';if(this.phase==='grandma'&&g.interior==='grandma'&&distance(g.player,roomSpot('grandma','grandma'))<56)return 'TALK TO GRANDMA';if(this.phase==='police'&&g.interior==='police'&&distance(g.player,roomSpot('police','police'))<56)return 'REPORT STOLEN CAR';if(this.phase==='complete')return g.story?.trail.actionLabel(g)||'';return '';}
 act(g){const label=this.actionLabel(g);if(!label)return false;
  if(label==='RETURN FOOTBALL'){g.story.state.ball=false;this.transition('home-dialog',g);this.beat('home',g);}
  else if(label==='TALK TO GRANDMA'){this.transition('grandma-dialog',g);this.beat('grandma',g);}
  else if(label==='REPORT STOLEN CAR'){this.transition('police-dialog',g);this.beat('police',g);}
  else return g.story?.trail.act(g)||false;return true;
 }
 dialogueDone(key,g){if(key==='home'&&this.phase==='home-dialog')this.transition('grandma',g);if(key==='grandma'&&this.phase==='grandma-dialog')this.transition('leave-grandma',g);if(key==='police'&&this.phase==='police-dialog')this.transition('leave-police',g);}
 onEnterInterior(id,g){if(id==='police'&&!this.state.transporterGone){this.state.transporterGone=true;g.emit('save');}}
 onLeaveInterior(id,g){if(id==='grandma'&&this.phase==='leave-grandma'){this.transition('police',g);g.emit('ambient',{speaker:'Charlie',text:'Next stop: Borough Police.'});}
  if(id==='police'&&this.phase==='leave-police'){this.state.message=messageState();g.resetDrivingInputs(true);this.game=g;this.exitAttached=true;this.state.exitSpeech={speaker:'Charlie',text:'Well, that was a waste of time…',tag:'police-exit',remaining:3,deferIfAbsent:true};g.speech.enqueue(this.state.exitSpeech);this.transition('phone-wait',g);g.emit('ambient',this.state.exitSpeech);g.emit('save');}
 }
 openMessage(g){if(!this.alerting)return false;g.speech.queue=g.speech.queue.filter(l=>l.tag!=='police-exit');if(g.speech.active?.tag==='police-exit')g.speech.active=null;g.events=g.events.filter(e=>e.tag!=='police-exit');this.transition('message',g);g.emit('phoneMessage',{id:FAMILIAR_CAR_ID,sender:'Lewis',text:LEWIS_MESSAGE,ring:false});return true;}
 finishMessage(g){if(this.phase!=='message'||this.state.message.stage!=='sent')return false;const d=g.adventure.data;d.missionAwards??={};const earned=d.missionAwards[FAMILIAR_CAR_ID]?0:FAMILIAR_CONFIG.respect;if(earned){d.respect=(d.respect||0)+earned;d.missionAwards[FAMILIAR_CAR_ID]=earned;}this.transition('complete',g);g.emit('ambient',{speaker:'Charlie',text:'Ward Autos? That’s worth a look.'});g.emit('missionPassed',{title:'A Familiar Car',respect:earned,totalRespect:d.respect||0});g.emit('save');return true;}
 step(dt,g){this.game=g;this.state.elapsed+=dt;if(this.waiting&&!g.speech.blocked&&!g.speech.hasTag('police-exit')){this.state.exitSpeech=null;this.transition('phone-alert',g);g.emit('phoneAlert',{ring:true});}}
 snapshot(){const speech=this.game?.speech,line=speech?.active?.tag==='police-exit'?speech.active:speech?.queue.find(l=>l.tag==='police-exit');return {...this.state,exitSpeech:this.state.exitSpeech?{...this.state.exitSpeech,remaining:line?.remaining??(this.exitAttached?0:this.state.exitSpeech.remaining)}:null,message:{...this.state.message}};}
}
