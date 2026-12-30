import {POLICE_ROOM} from './mission-rooms.mjs?v=149';
// Ambient speech is always attached to an actor, never a screen-side panel.
export const SPEECH={width:258,font:14,lineHeight:18,padding:10,gap:24};
export const AMBIENT_SECONDS=3;
export function sayAmbient(actor,text){actor.bark=text;actor.barkTime=AMBIENT_SECONDS;actor.barkDelay=0;actor.barkSerial=(actor.barkSerial||0)+1;}
export function ageAmbient(actor,dt,g){if(g.speech?.displayClock)return;if(actor.barkDelay>0)actor.barkDelay=Math.max(0,actor.barkDelay-dt);else{actor.barkTime=Math.max(0,(actor.barkTime||0)-dt);if(actor.barkTime<1e-8)actor.barkTime=0;}}
const roster=g=>[...new Set([...g.peds,...g.adventure.npcs,...g.living.townNPCs,...g.living.spectators,...g.hiroji.actors])];
export function ambientBlocked({playing=true,overlay='game',missionPassed=false,banner=false,unlock=false,cinematic=false,reveal=false,destroyed=false,celebration=false,countdown=false}={}){
 return !playing||overlay!=='game'||missionPassed||banner||unlock||cinematic||reveal||destroyed||celebration||countdown;
}
export function ambientActors(g){
 const extra=[...(g.story?.fifth&&g.story.sting.started?g.story.sting.visibleActors(g):[]),...(g.family?.others(g)||[])];
 if(g.interior==='hiroji')return [...g.hiroji.actors,...extra];
 if(g.interior==='police')return [...POLICE_ROOM.actors,...(g.story.fourth?g.story.brothers:[]),...extra];
 if(g.interior==='farm-office')return [...g.story.trail.actors.filter(p=>p.room==='farm-office'),...extra];
 if(g.interior==='home')return [...(g.story?.brothers||[]),...extra];
 if(g.interior)return extra;
 if(g.circuit.active)return [...g.living.spectators,...extra];
 return [...extra,...(g.story?.fourth?g.story.brothers:[]),...g.living.townNPCs,...g.peds,...g.adventure.npcs,...(g.story?.third?g.story.trail.actors.filter(p=>!p.room):[])];
}
function speakerActor(line,g){
 if(line.actor==='foot-officer')return g.footChase?.officer||null;
 if(line.actor?.startsWith?.('brother-'))return g.family?.others(g).find(p=>p.id===line.actor)||null;
 if(line.speaker==='Charlie'||line.speaker==='Grandma'&&g.family?.guise)return g.actor;
 if(line.actor){const car=[...g.cops,...(g.story?.cars||[]),...(g.story?.sting.vehicles||[])].find(c=>c.id===line.actor);if(car)return car;}
 if(line.actor&&g.story?.fifth&&g.story.sting.started){const actor=g.story.sting.visibleActors(g).find(p=>p.id===line.actor);if(actor)return actor;}
 if(line.speaker==='Stranger')return g.story.masked.find(p=>(p.id===line.actor||p.index===(line.actor??0))&&p.alpha>0)||null;
 if(line.speaker==='Pilot')return g.story?.fourth?g.story.audi.state.heli:null;
 if(line.speaker==='Lewis'||line.speaker==='Isaac')return g.story.fourth||g.interior==='home'?g.story.brothers.find(p=>p.name===line.speaker)||null:null;
 return ambientActors(g).find(p=>line.actor&&p.id===line.actor)||ambientActors(g).find(p=>p.name===line.speaker)||null;
}
// Lines were written for Charlie. Whoever is being played hears his own name,
// and is told about Charlie where the line would have mentioned him.
export function asPlayed(g,text){const me=g.family?.guise?null:g.family?.name;return !me||me==='Charlie'||!text?text:text.replace(new RegExp('\\b(Charlie|'+me+')\\b','g'),n=>n===me?'Charlie':me);}
export function linesAsPlayed(g,lines){const me=g.family?.guise?null:g.family?.name;return !me||me==='Charlie'?lines:lines.map(l=>l[3]?.exact?l:[l[0]==='Charlie'?me:l[0],l[1],asPlayed(g,l[2]),...l.slice(3)]);}
export class AmbientSpeech {
 constructor(){this.blocked=false;this.queue=[];this.active=null;this.sequence=0;this.displayClock=false;this.barks=new WeakMap();}
 hasTag(tag){return this.active?.tag===tag||this.queue.some(p=>p.tag===tag);}
 enqueue(line){if(!line?.text||!line?.speaker)return;if([this.active,...this.queue].some(p=>p&&p.speaker===line.speaker&&p.text===line.text&&p.actor===line.actor))return;this.queue.push({...line,id:++this.sequence});if(this.queue.length>12)this.queue.shift();}
 setBlocked(value,g){value=!!value;if(value&&!this.blocked){for(const p of [...g.peds,...g.adventure.npcs,...g.living.townNPCs,...g.living.spectators,...g.hiroji.actors]){p.barkTime=0;p.barkDelay=0;}if(this.active){this.queue.unshift(this.active);this.active=null;}}this.blocked=value;}
 step(dt,g){if(this.blocked)return;if(this.displayClock)for(const p of roster(g)){if(!(p.barkTime>0))continue;const prior=this.barks.get(p);if(!prior||prior.serial!==p.barkSerial||prior.text!==p.bark||prior.ended){this.barks.set(p,{serial:p.barkSerial,text:p.bark,ended:false});p.barkTime=AMBIENT_SECONDS;continue;}if(p.barkDelay>0){p.barkDelay=Math.max(0,p.barkDelay-dt);continue;}p.barkTime=Math.max(0,p.barkTime-dt);if(p.barkTime<1e-8){p.barkTime=0;prior.ended=true;}}
  if(this.active){if(!speakerActor(this.active,g)&&this.active.deferIfAbsent){this.queue.unshift(this.active);this.active=null;}else{this.active.remaining-=dt;if(this.active.remaining<=1e-8||!speakerActor(this.active,g))this.active=null;}}
  while(!this.active&&this.queue.length){const line=this.queue.shift();if(speakerActor(line,g))this.active={...line,remaining:line.remaining??AMBIENT_SECONDS};else if(line.deferIfAbsent){this.queue.unshift(line);break;}}
 }
 pursuit(g,camera,w,h){
  if(!g.wanted||g.arrested||g.interior||g.story.active){
   if(['pursuit','officer'].includes(this.active?.tag))this.active=null;
   this.patrol=null;return;
  }
  const patrol=this.patrol??={seen:new WeakSet(),next:Infinity};
  const visible=p=>!p.vacant&&!p.criminal&&p.visible!==false&&p.alpha!==0&&
   Math.abs(p.x-camera.x)*camera.zoom<w/2&&Math.abs(p.y-camera.y)*camera.zoom<h/2;
  if(this.active?.tag==='officer'&&(!g.footChase?.officer||!visible(g.footChase.officer)))this.active=null;
  if(this.active?.tag==='pursuit'&&(!g.cops.some(c=>c.id===this.active.actor&&!c.vacant)))this.active=null;
  if(this.blocked||g.incidentLocked||this.active||this.queue.length)return;
  let car=g.cops.find(p=>!patrol.seen.has(p)&&visible(p));
  if(!car&&g.time>=patrol.next){
   const cars=g.cops.filter(visible);car=cars[Math.floor(Math.random()*cars.length)];
  }
  if(!car||this.voices(g).length)return;
  const pool=['Pull over!','Stop the vehicle!','Give it up!','You’re nicked!','Oi! Stop!'].filter(t=>t!==patrol.last);
  const text=pool[Math.floor(Math.random()*pool.length)];
  this.active={actor:car.id,speaker:'Police',text,tag:'pursuit',natural:true,id:++this.sequence,remaining:AMBIENT_SECONDS};
  patrol.seen.add(car);patrol.last=text;patrol.next=g.time+10;
 }
 voices(g){if(this.blocked)return [];const voices=ambientActors(g).filter(p=>p.barkTime>0&&!(p.barkDelay>0)).map(p=>({actor:p,text:p.bark,id:p}));if(this.active){const actor=speakerActor(this.active,g);if(actor)voices.unshift({actor,text:this.active.text,id:this.active.id,player:actor===g.actor});}if(g.story?.fifth&&g.story.sting.started)voices.push(...g.story.sting.groupVoices(g));if(g.story?.two)voices.push(...g.story.two.voices(g));return g.family?.enabled?voices.map(v=>v.exact?v:({...v,text:asPlayed(g,v.text)})):voices;}
}
function linesFor(c,text){
 const result=[];let line='';for(const word of text.split(/\s+/)){const next=line?line+' '+word:word;if(line&&c.measureText(next).width>SPEECH.width-SPEECH.padding*2){result.push(line);line=word;}else line=next;}if(line)result.push(line);return result;
}
export function speechBubble(c,actor,text,camera,w,h,{shakeX=0,shakeY=0}={}){
 const lines=linesFor(c,text),width=Math.min(SPEECH.width,Math.max(...lines.map(s=>c.measureText(s).width),1)+SPEECH.padding*2),height=lines.length*SPEECH.lineHeight+SPEECH.padding*2;
 // Fixed head anchor: do not clamp, flip, avoid HUD rectangles or round positions.
 const x=(actor.x-camera.x)*camera.zoom+w/2+shakeX,y=(actor.y-camera.y)*camera.zoom+h/2+shakeY-SPEECH.gap;
 return {x,y,width,height,left:x-width/2,top:y-height,lines};
}
export function drawAmbientSpeech(c,g,camera,w,h,options={}){
 if(g.speech?.blocked)return;const voices=g.speech?g.speech.voices(g):ambientActors(g).filter(p=>p.barkTime>0&&!(p.barkDelay>0)).map(p=>({actor:p,text:p.bark}));
 c.save();c.font='700 '+SPEECH.font+'px "Courier New",monospace';c.textAlign='center';c.textBaseline='top';
 for(const voice of voices){const actor=voice.player&&options.playerActor?options.playerActor:voice.actor,b=speechBubble(c,actor,voice.text,camera,w,h,options);c.fillStyle='#2c2944ed';c.beginPath();c.roundRect(b.left,b.top,b.width,b.height,6);c.fill();c.beginPath();c.moveTo(b.x-5,b.y-1);c.lineTo(b.x,b.y+7);c.lineTo(b.x+5,b.y-1);c.fill();c.fillStyle='#fbd3df';for(const [i,line] of b.lines.entries())c.fillText(line,b.x,b.top+SPEECH.padding+i*SPEECH.lineHeight);}
 c.restore();
}
