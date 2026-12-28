import {BLIND} from './thomas-drift.mjs?v=122';
import {OPTIONAL_INTERIORS} from './optional-interiors.mjs?v=122';
import {environmentSpeakerVisible,environmentAmbientBusy,offerEnvironmentLine,clearEnvironmentLine} from './environment-eggs.mjs?v=122';
import {PARK_BENCHES,WORKS} from './outskirts-plan.mjs?v=122';
const sessions=new WeakMap(),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const bench=PARK_BENCHES.find(b=>b.id==='rec-west-fork');
export const KYLIAN_OWNER={x:bench.x,y:bench.y,a:0,color:'#79858c',walk:0};
export const KYLIAN_HOME={x:bench.x+38,y:bench.y+24,a:-.4};
export const KYLIAN_CENTER={x:WORKS.x+WORKS.w-130,y:WORKS.y+WORKS.h-145};
export const FOUNTAIN_LINES=['Apparently there’s a secret tunnel','Really? Where?','Under the Cross…','I don’t believe you'];
const getState=g=>{let s=sessions.get(g);if(!s){s={rooms:{},dog:{...KYLIAN_CENTER,a:0},owner:{...KYLIAN_OWNER},nextBark:0,nextRoom:0,lastRoom:null,lastLine:{},pending:null,fountain:null,petting:false};sessions.set(g,s);}return s;};
export function kylianPose(time){const phase=((time%12)+12)%12,u=phase<6?phase/6:(12-phase)/6,angle=u*u*(3-2*u)*Math.PI*2,turn=Math.PI/2*Math.tanh(Math.sin(phase*Math.PI/6)*12);return {x:KYLIAN_CENTER.x+Math.cos(angle)*24,y:KYLIAN_CENTER.y+Math.sin(angle)*24,a:angle+turn,walk:time*4};}
export function contentActors(g,id=g.interior){
 // On Lewis's shift the steelworks has its own crew.
 if(id==='nene-metalworks'&&g.story?.two?.quest?.crew?.length)return [];
 const room=OPTIONAL_INTERIORS[id];if(!room)return [];const s=getState(g);return s.rooms[id]||(s.rooms[id]=room.actors.map((p,i)=>({...p,id:id+'-'+i})).concat(id==='mot-shop'?[{...BLIND,id:'blind'}]:[]));}
export function optionalContentLabel(g){
 if(g.riding||g.circuit.active||g.arrested||g.destroyed||g.repair||g.story?.controlLocked||g.custody.active||g.globo.active||g.treasure.revealing)return '';
 const room=OPTIONAL_INTERIORS[g.interior];if(room)return dist(g.player,room.spots[0])<=56?'TALK':'';
 if(g.interior)return '';const s=getState(g),state=g.adventure.data.kylianState;
 if((state==='carried'||state==='missing'&&!g.adventure.data.oddJobsAccepted.includes('kylian'))&&dist(g.player,s.owner)<65)return 'TALK';
 if(state==='missing'&&dist(g.player,s.dog)<60)return 'PET';return '';
}
export function optionalContentAction(g){
 const label=optionalContentLabel(g);if(!label)return false;const room=OPTIONAL_INTERIORS[g.interior];
 if(room){clearEnvironmentLine(g);g.emit('extraDialog',{lines:room.dialogue.map(line=>[...line])});return true;}
 const s=getState(g);if(s.petting)return true;clearEnvironmentLine(g);s.petting=true;
 if(label==='TALK'&&!g.adventure.data.oddJobsAccepted.includes('kylian')){g.emit('extraDialog',{lines:[['Old man','','Please can you help me find my dog?',{after:'optional:kylian-accept'}]]});return true;}
 if(label==='TALK'&&g.adventure.data.kylianState!=='carried'){s.petting=false;return true;}
 const lines=label==='PET'?[['Charlie','','Hey buddy, are you lost?'],['Kylian','','Woof!',{species:'dog'}],['Charlie','','Let’s see if we can find your owner…',{after:'optional:kylian-pet'}]]:[['Old man','','Kylian!!'],['Kylian','','Woof! Woof Woof!',{species:'dog'}],['Old man','','Thank you young man, thank you so much!'],['Charlie','','No problem.',{after:'optional:kylian-home'}]];
 g.emit('extraDialog',{lines});return true;
}
export function finishOptionalDialogue(g,after){const s=getState(g);s.petting=false;const data=g.adventure.data;
 if(after==='kylian-accept'){g.adventure.acceptOddJob('kylian',g);if(data.kylianState==='carried')optionalContentAction(g);}
 if(after==='kylian-pet'&&data.kylianState==='missing'){data.kylianState='carried';g.emit('missionItem',{id:'kylian',name:'Kylian',story:false,typeLabel:'ADDED TO INVENTORY'});g.emit('pickup');g.emit('save');}
 if(after==='kylian-home'&&data.kylianState==='carried'){data.kylianState='home';g.adventure.completeOddJob('kylian',g);g.emit('save');}
}
export function stepOptionalContent(g){const s=getState(g);if(!s.petting&&g.adventure.data.kylianState==='missing')Object.assign(s.dog,kylianPose(g.time));}
export function optionalWorldActors(g){const s=getState(g),status=g.adventure.data.kylianState;return {owner:s.owner,dog:status==='missing'?s.dog:status==='home'?{...KYLIAN_HOME,walk:g.time*6,sitting:true}:null};}
export function paintOptionalAmbient(g){
 const s=getState(g),data=g.adventure.data,blocked=g.speech.blocked||g.circuit.active;
 const locals=g.living.locals,visiblePair=!g.interior&&locals.length>=2&&locals.every(p=>environmentSpeakerVisible(g,p))&&locals.some(p=>dist(g.actor,p)<220);
 if(s.fountain){const p=locals[s.fountain.index%2];if(blocked||!visiblePair||g.speech.voices(g).length){clearEnvironmentLine(g);s.fountain=null;return;}if(g.time>=s.fountain.until){data.fountainStep=s.fountain.index+1;g.emit('save');s.fountain=null;s.nextRoom=g.time+.45;}else return;}
 if(blocked||environmentAmbientBusy(g)||g.speech.voices(g).length||g.speech.queue.length||s.petting)return;
 if(!g.interior){
  if((data.fountainStep||0)<4&&visiblePair&&g.time>=s.nextRoom){const index=data.fountainStep||0,actor=locals[index%2],proxy={get x(){return actor.x},get y(){return actor.y}};if(offerEnvironmentLine(g,proxy,FOUNTAIN_LINES[index]))s.fountain={index,until:g.time+3};return;}
  const flags=data.environmentEggs||[];
  if(data.kylianState==='missing'&&!flags.includes('kylian-owner')&&dist(g.actor,s.owner)<115&&environmentSpeakerVisible(g,s.owner)){if(offerEnvironmentLine(g,s.owner,'Kylian, please come back')){data.environmentEggs=[...flags,'kylian-owner'];g.emit('save');}return;}
  if(data.kylianState==='missing'&&g.time>=s.nextBark&&dist(g.actor,s.dog)<115&&environmentSpeakerVisible(g,s.dog)){if(offerEnvironmentLine(g,s.dog,'Woof, woof!'))s.nextBark=g.time+20;}return;
 }
 const room=OPTIONAL_INTERIORS[g.interior];if(!room)return;
 if(s.lastRoom!==g.interior){s.lastRoom=g.interior;s.nextRoom=g.time+1;}
 if(g.time<s.nextRoom)return;const near=contentActors(g).slice(1).filter(p=>dist(g.player,p)<245&&environmentSpeakerVisible(g,p));if(!near.length)return;
 const choices=room.ambient.filter(t=>t!==s.lastLine[g.interior]),text=choices[Math.floor(Math.random()*choices.length)],actor=near[Math.floor(Math.random()*near.length)];if(offerEnvironmentLine(g,actor,text)){s.lastLine[g.interior]=text;s.nextRoom=g.time+15+Math.random()*8;}
}
