import {crowdOffset} from './crowd-hop.mjs?v=142';
import {chipsLost,drawChipsFlight,chipsDialogue,chipsDialoguePending} from './chips-easter-egg.mjs?v=142';
import {REC_PITCH} from './borough-layout.mjs?v=142';
import {sayAmbient,drawAmbientSpeech,AMBIENT_SECONDS} from './speech.mjs?v=142';

// Decorative actors only: never added to NPC, collision or navigation lists.
const views=new WeakMap(),states=new WeakMap();
const spectators=()=>['#9b758d','#547f91','#ad9865','#749989'].map((color,i)=>({id:'pitch-spectator-'+i,x:REC_PITCH.x+REC_PITCH.w*.46+(i-1.5)*29,y:REC_PITCH.y-36,a:Math.PI/2,color,walk:0}));
const tent={x:1380,y:6530,a:-.8};
const lakesLoner={x:3400,y:6650,a:Math.PI*.65,color:'#8e91a7',walk:0};
const roomLines={wildward:['I like to roll my pizza','Extra chillies please','Mm, that’s good'],hiroji:['It’s not even that hot','Pass the milk','I’ll have the Madras'],school:['Hi Charlie!','Back for another lesson?','Where’s your homework?']};
function state(g){let s=states.get(g);if(!s){s={fans:spectators(),tent:{...tent},loner:{...lakesLoner},rooms:{},voice:null,until:0,nextRoomLine:0,lastLine:{},voiceScene:null};states.set(g,s);}return s;}
export function environmentSpeakerVisible(g,p){
 const v=views.get(g);if(!v||v.scene!==(g.interior||'world')||g.circuit.active)return false;
 const x=v.width/2+(p.x-v.camera.x)*v.camera.zoom,y=v.height/2+(p.y-v.camera.y)*v.camera.zoom;
 if(x<26||x>v.width-26||y<100||y>v.height-24)return false;
 if(x>v.width-230&&y<260||x<300&&y<210)return false;
 if(g.interior)return !v.room.walls.some(w=>p.x>w.x-8&&p.x<w.x+w.w+8&&p.y-9>w.y-8&&p.y-9<w.y+w.h+8);
 // Suppress heads covered by the actual opaque canopy circles or buildings.
 if(v.buildings.some(b=>p.x>b.x-12&&p.x<b.x+b.w+12&&p.y>b.y-12&&p.y<b.y+b.h+12))return false;
 if(v.trees.some(t=>[[-10,-8,.75],[11,-9,.68],[-1,-19,.63]].some(([dx,dy,k])=>Math.hypot(p.x-t.x-dx,p.y-t.y-dy)<t.r*k+12)))return false;
 return !v.bushes.some(b=>Math.hypot(p.x-b.x,p.y-b.y+6)<b.r+12);
}
export function environmentAmbientBusy(g){const s=states.get(g);return !!s?.voice&&g.time<s.until;}
const box=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
function line(c,points,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
export function drawEnvironmentEggs(c,g,person,camera,width,height,trees,bushes,buildings){
 views.set(g,{camera:{...camera},width,height,trees,bushes,buildings,scene:'world'});if(g.interior||g.circuit.active)return;
 const s=state(g),near=p=>Math.abs(p.x-camera.x)<width/2/camera.zoom+80&&Math.abs(p.y-camera.y)<height/2/camera.zoom+80;
 if(near(s.loner))person(c,s.loner,s.loner.color,1);
 for(const [i,p]of s.fans.entries())if(near(p)){
  // They follow the match. Only the drawing sways, so the chips stay put.
  const ball=g.living.balls[0],q={...p,x:p.x+Math.sin((g.time||0)*.6+i*2)*2.6,a:p.a+Math.max(-.75,Math.min(.75,Math.atan2(ball.y-p.y,ball.x-p.x)-p.a))};
  person(c,q,p.color,1);const o=crowdOffset(q);c.save();c.translate(q.x+o.x,q.y+o.y-o.lift);
  if(i===0){box(c,-8,-9,16,4,'#c9b699');box(c,-5,-13,10,5,'#b9a386');}
  if(i===2&&!chipsLost(g)){line(c,[[-8,0],[8,0]],'#ddc29f',3);box(c,-10,4,21,14,'#fcf3dc');box(c,-9,1,20,5,'#dddacb');box(c,-9,2,19,2,'#fffbed');for(let j=0;j<7;j++){c.save();c.translate(-7+j*2.6,8+(j%2)*3);c.rotate((j%3-1)*.2);box(c,0,-3,2,8,'#dab15c');box(c,0,-3,1,7,'#f3d083');c.restore();}line(c,[[-10,6],[-10,18],[11,18],[11,6]],'#c8c7bb',1);}
  if(i===3){box(c,-7,-9,14,3,'#564c5e');box(c,-5,-12,10,4,'#c6b7a0');}c.restore();
 }
 drawChipsFlight(c,g);
 if(near(tent)){
  const {x,y}=tent;c.save();c.translate(x,y);
  c.fillStyle='#71816a';c.beginPath();c.moveTo(-28,18);c.lineTo(-23,-17);c.quadraticCurveTo(0,-29,25,-17);c.lineTo(28,18);c.closePath();c.fill();
  c.save();c.clip();for(const [xx,yy,w,h,col]of [[-24,-12,18,13,'#56654e'],[-6,-20,19,13,'#8e8d69'],[10,-6,21,14,'#4c6153'],[-17,6,20,14,'#8b8060'],[-4,-2,14,12,'#657457'],[15,13,16,9,'#929174']]){box(c,xx,yy,w,h,col);}c.restore();
  line(c,[[-27,17],[-22,-17],[0,-23],[24,-17],[28,17]],'#b0b098',1.5);
  c.fillStyle='#344f48';c.beginPath();c.moveTo(-16,-14);c.lineTo(17,-14);c.lineTo(0,-3);c.closePath();c.fill();line(c,[[-16,-14],[0,-3],[17,-14]],'#9da58b',1);
  // Rod stand on land; only the fishing line reaches into the existing lake.
  line(c,[[18,14],[27,6],[33,15]],'#777565',2);line(c,[[20,24],[27,6],[47,-48]],'#4b514a',2.5);line(c,[[47,-48],[90,-65]],'#dbd5bf',.8);box(c,22,12,5,4,'#b6ab8d');c.restore();
 }
}
export function paintEnvironmentAmbient(c,g,camera,width,height,save){
 if(g.speech.blocked||g.circuit.active)return;
 const s=state(g),other=g.speech.voices(g).length>0;
 if(s.voice&&(g.time>=s.until||s.voiceScene!==(g.interior||'world')))s.voice=null;
 if(chipsDialoguePending(g)&&s.voice===s.fans[2]&&s.voice.bark==='Mind my chips!')s.voice=null;
 chipsDialogue(g,s.fans[2],offerEnvironmentLine);
 if(!g.interior&&!s.voice&&!other&&!g.speech.queue.length&&!chipsDialoguePending(g)){
  const flags=g.adventure.data.environmentEggs||[];
  for(const [id,p,text]of [['chips',s.fans[2],'Mind my chips!'],['fishing',s.tent,'Any day now…'],['lakes-loner',s.loner,'I wish I could say the same']]){
   if(flags.includes(id)||Math.hypot(g.actor.x-p.x,g.actor.y-p.y)>115||!environmentSpeakerVisible(g,p))continue;
   sayAmbient(p,text);s.voice=p;s.voiceScene='world';s.until=g.time+AMBIENT_SECONDS;g.adventure.data.environmentEggs=[...flags,id];save();break;
  }
 }
 if(g.interior&&roomLines[g.interior]&&!s.voice&&!other&&!g.speech.queue.length&&g.time>=s.nextRoomLine){
  const id=g.interior,actors=id==='hiroji'?g.hiroji.diners:s.rooms[id]||[],nearby=actors.filter(p=>Math.hypot(g.player.x-p.x,g.player.y-p.y)<225&&environmentSpeakerVisible(g,p));
  if(nearby.length){const choices=roomLines[id].filter(text=>text!==s.lastLine[id]),text=choices[Math.floor(Math.random()*choices.length)],p=nearby[Math.floor(Math.random()*nearby.length)];sayAmbient(p,text);s.voice=p;s.voiceScene=id;s.until=g.time+AMBIENT_SECONDS;s.lastLine[id]=text;s.nextRoomLine=g.time+15+Math.random()*9;}
 }
 if(s.voice&&!other&&environmentSpeakerVisible(g,s.voice))drawAmbientSpeech(c,{speech:{blocked:false,voices:()=>[{actor:s.voice,text:s.voice.bark}]}},camera,width,height);
}

// Normal-game-only wrapper: new school pupils draw below Charlie, never collide.
export function environmentInteriorActors(person,g,camera,width,height,room){
 const s=state(g),id=g.interior;views.set(g,{scene:id,camera:{...camera},width,height,room});
 if(id==='school'&&!s.rooms.school)s.rooms.school=[[150,325,'#9d86a8'],[590,335,'#7a99a0'],[370,285,'#b39973']].map(([x,y,color],i)=>({id:'school-pupil-'+i,x,y,color,a:i===1?Math.PI:Math.PI/2,walk:0}));
 if(id==='wildward'&&!s.rooms.wildward)s.rooms.wildward=room.furniture.filter(f=>f.kind==='bistro').flatMap((f,i)=>(i<2?[-1,1]:[-1]).map(side=>({x:f.x+f.w/2,y:side<0?f.y+9:f.y+f.h-9,a:side<0?Math.PI/2:-Math.PI/2})));
 let drawn=false;return (...args)=>{if(!drawn){drawn=true;if(id==='school')for(const p of s.rooms.school)person(args[0],p,p.color,.9);}return person(...args);};
}

// Additional optional content shares the existing three-second ambient slot.
export function offerEnvironmentLine(g,actor,text){
 if(g.speech.blocked||environmentAmbientBusy(g)||g.speech.voices(g).length||g.speech.queue.length||!environmentSpeakerVisible(g,actor))return false;
 const s=state(g);sayAmbient(actor,text);s.voice=actor;s.voiceScene=g.interior||'world';s.until=g.time+AMBIENT_SECONDS;return true;
}
export function clearEnvironmentLine(g){const s=state(g);s.voice=null;s.until=0;}
