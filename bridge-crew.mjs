// Afterwards: one lane, a lot of planks, and three people who have stopped
// worrying about it.
import {box,dot,line,oval,words,signBoard,about} from './east-kit.mjs?v=135';
import {BRIDGE_STATE,PLANKS,ISH,bridgePoint,BRIDGE} from './bridge-state.mjs?v=135';
import {crowdPose} from './crowd-hop.mjs?v=135';
const at=(along,across,a,more)=>({...bridgePoint(along,across),a:BRIDGE.angle+a,color:'#e9702c',kit:'hivis',role:'worker',trackside:true,walk:0,lift:0,...more});
export const CREW=[
 at(-104,-112,Math.PI/2,{id:'ish-west',board:true,lines:['Slowly! SLOWLY!','One at a time. Ish.','You’re all right… you’re all right…']}),
 at(214,42,-Math.PI/2,{id:'ish-middle',hammer:true,lines:['Don’t look down.','It’s only temporary.','That one’s meant to wobble.']}),
 at(BRIDGE.length+186,-104,Math.PI/2,{id:'ish-east',board:true,lines:['It’s only temporary.','Slowly! SLOWLY!','Was it always this bendy?']})
];
const CONES=[...[318,728].flatMap(u=>[22,40,58].map(v=>[u,v])),[280,18],[240,18],[768,18],[810,18]].map(([u,v])=>bridgePoint(u,v));
const state={said:null,left:0,wait:0,turn:[0,0,0]};
export const crewVoices=()=>state.said&&state.left>0?[{actor:state.said.p,text:state.said.text,id:'crew-'+state.said.text,exact:true}]:[];
export function stepCrew(dt,g){
 if(BRIDGE_STATE.phase!=='patched')return;state.left-=dt;state.wait-=dt;if(g.interior){state.left=0;return;}const me=g.actor;
 for(const [i,p] of CREW.entries()){p.walk+=p.hammer?0:dt*.6;const d=Math.hypot(me.x-p.x,me.y-p.y);
  if(d<330)p.a+=Math.atan2(Math.sin(Math.atan2(me.y-p.y,me.x-p.x)-p.a),Math.cos(Math.atan2(me.y-p.y,me.x-p.x)-p.a))*Math.min(1,dt*4);
  if(d<(p.hammer?210:290)&&state.wait<=0&&!g.speech?.blocked&&!g.speech?.voices?.(g).length){const n=state.turn[i]++%p.lines.length;Object.assign(state,{said:{p,text:p.lines[n]},left:2.6,wait:4.6});}}
}
export function drawBridgeCrew(c,g,person){
 if(BRIDGE_STATE.phase!=='patched'||g.interior||g.actor.x<7000)return;const t=g.time;
 for(const k of CONES){oval(c,k.x+2,k.y+3,7,4,'#00000033');box(c,k.x-6,k.y-4,12,9,'#c9501f',1.5);dot(c,k.x,k.y,4.4,'#f07a35');dot(c,k.x,k.y,2.8,'#fff');dot(c,k.x,k.y,1.3,'#f07a35');}
 for(const p of CREW){person(c,p,p.color,1.08);const o=crowdPose(g,p);
  if(p.board){const near=Math.hypot(g.actor.x-p.x,g.actor.y-p.y)<330,x=p.x+o.x+Math.cos(p.a+1.1)*14,y=p.y+o.y-o.lift+Math.sin(p.a+1.1)*14+(near?Math.sin(t*7)*2:0);line(c,x,y+4,x,y-22,'#c9ced1',2.6);dot(c,x,y-30,11.5,'#fff');dot(c,x,y-30,10,near?'#2f9a57':'#d23b32');words(c,near?'GO':'STOP',x,y-29.5,near?8.5:6.6,'#fff',18);}
  else if(!c.still){const k=Math.max(0,Math.sin(t*5)),x=p.x+o.x+Math.cos(p.a)*(13+k*3),y=p.y+o.y-o.lift+Math.sin(p.a)*(13+k*3)-k*8;line(c,x,y,x+7,y-8,'#8b5a2f',2.6);box(c,x+3,y-13,9,5,'#59656e',1);}}
}
export function drawIshSigns(c,a){if(BRIDGE_STATE.phase!=='patched')return;for(const p of ISH)if(about(p,a,130,110,130,60))signBoard(c,p.x-100,p.y-(p.flip?86:0),200,'BRIDGE OPEN. ISH.','ONE LANE · ONE CAR · FINGERS CROSSED',{face:'#e0a92f',ink:'#20242b',trim:'#20242b',h:60,size:20});}
