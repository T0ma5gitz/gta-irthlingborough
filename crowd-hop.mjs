// Everybody gets out of Charlie's way. Pedestrians have their own routed hop
// (pedestrian-hop.mjs); this covers everyone else, indoors and out, on foot and
// on wheels. It only moves the drawing: the actor's real position, dialogue
// reach, mission state and collision never change.
import {withinVehicle} from './walk-clearance.mjs?v=135';
import {interiorBlocked} from './interiors.mjs?v=135';
import {hopLift,hopSeconds} from './pedestrian-hop.mjs?v=135';
const byObject=new WeakMap();let byName=new Map(),game=null,room=null,last=null,running=false,blips=0;
const NONE={x:0,y:0,lift:0,a:0,moving:false};
const keyOf=p=>p.id??('walk' in p||'phase' in p?p:Math.round(p.x)+','+Math.round(p.y));
const find=p=>{const k=keyOf(p);return typeof k==='object'?byObject.get(k):byName.get(k);};
// Called once per played frame, before anyone is drawn.
export function stepCrowd(g,dt){
 if(g!==game||(g.interior||null)!==room){game=g;room=g.interior||null;byName=new Map();last=null;}
 const p=g.player;running=!!last&&dt>0&&Math.hypot(p.x-last.x,p.y-last.y)/dt>25;last={x:p.x,y:p.y};
 if(blips){blips=0;g.emit('workshopSound',{kind:'pedestrianBlip'});}
}
const free=(g,x,y)=>g.interior?!interiorBlocked(g.interior,x,y,11):!g.isBlocked(x,y,12)&&![...g.vehicles,...g.bikes,...g.traffic,...g.cops].some(v=>v.visible!==false&&Math.abs(v.x-x)<110&&Math.abs(v.y-y)<110&&withinVehicle(v,x,y,12));
function touching(g,x,y,start){
 if(!g.riding||g.interior)return (!start||running)&&Math.hypot(g.player.x-x,g.player.y-y)<(start?17:27);
 const c=g.actor,speed=c.speed||0;if(start&&Math.abs(speed)<4)return false;
 const lead=Math.max(-40,Math.min(40,speed*.14));
 return withinVehicle(c,x,y,start?9:16)||withinVehicle(c,x-lead*Math.cos(c.a),y-lead*Math.sin(c.a),9);
}
function landing(g,x,y){
 const c=g.riding&&!g.interior?g.actor:null,dx=x-(c||g.player).x,dy=y-(c||g.player).y;
 const away=c?c.a+((dy*Math.cos(c.a)-dx*Math.sin(c.a)>=0?1:-1)*Math.PI/2):Math.hypot(dx,dy)>.5?Math.atan2(dy,dx):(g.player.a||0)+Math.PI/2;
 for(const d of c?[56,72,40]:[34,42,26])for(const t of [0,.7,-.7,1.4,-1.4,2.2,-2.2]){
  const a=away+t,q={x:Math.cos(a)*d,y:Math.sin(a)*d};if(free(g,x+q.x,y+q.y))return q;
 }
 return null;
}
// Where to draw this person now, relative to where they really are.
export function crowdPose(g,p){
 if(g!==game||p.hop)return NONE;
 let s=find(p);const t=g.time;
 if(!s){
  if(!touching(g,p.x,p.y,true))return NONE;
  const to=landing(g,p.x,p.y);if(!to)return NONE;
  s={x:0,y:0,from:{x:0,y:0},to,age:0,t,lift:0,a:0,moving:true};blips++;
  const k=keyOf(p);typeof k==='object'?byObject.set(k,s):byName.set(k,s);
 }
 const dt=Math.max(0,Math.min(.1,t-s.t));s.t=t;
 if(s.age<hopSeconds){
  s.age=Math.min(hopSeconds,s.age+dt);const u=s.age/hopSeconds,k=1-(1-u)**2;
  s.x=s.from.x+(s.to.x-s.from.x)*k;s.y=s.from.y+(s.to.y-s.from.y)*k;s.lift=hopLift(u);s.a=0;s.wait=.45;return s;
 }
 s.lift=0;
 // Caught again where they landed: hop once more. Otherwise wait, then stroll back.
 if(touching(g,p.x+s.x,p.y+s.y,true)){const to=landing(g,p.x+s.x,p.y+s.y);if(to){s.from={x:s.x,y:s.y};s.to={x:s.x+to.x,y:s.y+to.y};s.age=0;blips++;return s;}}
 const d=Math.hypot(s.x,s.y);
 if(touching(g,p.x,p.y,false)){s.wait=.45;return s;}
 if((s.wait-=dt)>0)return s;
 const step=Math.min(d,58*dt);if(d<=step+.01){const k=keyOf(p);typeof k==='object'?byObject.delete(k):byName.delete(k);return NONE;}
 s.x-=s.x/d*step;s.y-=s.y/d*step;return s;
}
// For hats, shirt numbers and the like that are drawn after the person.
export const crowdOffset=p=>{const s=find(p);return s&&!p.hop?s:NONE;};
