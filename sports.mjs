import {markChipShot,observeChipShot} from './chips-easter-egg.mjs?v=148';
import {environmentSpeakerVisible,environmentAmbientBusy} from './environment-eggs.mjs?v=169';
import {sayAmbient} from './speech.mjs?v=169';
import {REC_PITCH} from './borough-layout.mjs?v=148';
import {COURT} from './outskirts-plan.mjs?v=142';
export const SPORTS={football:{...REC_PITCH,radius:10,drag:1.45},basketball:{x:COURT.x+14,y:COURT.y+14,w:COURT.w-28,h:COURT.h-28,radius:10,drag:1.9}};
export const GOAL={depth:34,halfWidth:39};
export const HOOPS=[{x:COURT.x+48,y:COURT.y+COURT.h/2,team:1},{x:COURT.x+COURT.w-48,y:COURT.y+COURT.h/2,team:0}];
export const RIM_HEIGHT=44,GRAVITY=180;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),inside=(p,f,pad=0)=>p.x>=f.x-pad&&p.x<=f.x+f.w+pad&&p.y>=f.y-pad&&p.y<=f.y+f.h+pad;
const lines={football:['Top bins!','Pen, ref!','Offside!','Play to the whistle!','Geoff Shreeves?','Man on!','Chiba!','Here, here…','Hold on Sue!','Bend it like Bryan'],basketball:['Kobe!','Swoosh!','Nothing but net!','One more shot!','Nothing but net','Travelling!','Foul!','Pass it!']};
export function inFootballArea(p,r=0){const f=SPORTS.football,cy=f.y+f.h/2;return inside(p,{x:f.x+r,y:f.y+r,w:f.w-2*r,h:f.h-2*r})||p.x-r>=f.x-GOAL.depth&&p.x+r<=f.x+f.w+GOAL.depth&&Math.abs(p.y-cy)+r<=GOAL.halfWidth;}
export class SportsGames {
 constructor(){this.matches=Object.fromEntries(Object.keys(SPORTS).map(kind=>[kind,{kind,active:false,scores:[0,0],comment:'',commentTime:0,commentClock:4,index:0,celebration:null}]));}
 get current(){return Object.values(this.matches).find(m=>m.active)||null;}
 update(dt,g,world){this.game=g;this.ambientBlocked=!!g.speech?.blocked;this.world=world;this.listener=g.actor;for(const [kind,m] of Object.entries(this.matches)){const active=!g.interior&&!g.circuit.active&&!g.destroyed&&(kind==='football'?inFootballArea(g.actor):inside(g.actor,SPORTS[kind],6));if(active&&!m.active){m.scores=[0,0];m.celebration=null;m.comment='';m.commentClock=4;world.resetBall(world.balls.find(b=>b.kind===kind));}if(!active){m.comment='';m.celebration=null;}m.active=active;if(!active)continue;m.commentTime=Math.max(0,m.commentTime-dt);m.commentClock-=dt;if(m.commentTime===0)m.comment='';if(m.celebration){m.celebration.remaining-=dt;if(m.celebration.remaining<=0)m.celebration=null;}if(m.commentClock<=0){this.say(kind);m.commentClock=9+m.index%4;}}}
 say(kind,text=null,speaker=null){const m=this.matches[kind];if(!m.active||this.ambientBlocked||this.game?.speech?.blocked||environmentAmbientBusy(this.game)||this.game?.speech?.voices(this.game).length)return;const players=(this.world?.[kind==='football'?'footballers':'basketballers']||[]).filter(p=>environmentSpeakerVisible(this.game,p));const p=speaker&&players.includes(speaker)?speaker:players.reduce((best,p)=>!best||distance(p,this.listener||p)<distance(best,this.listener||best)?p:best,null);if(!p)return;m.comment=text||lines[kind][m.index++%lines[kind].length];m.commentTime=3;sayAmbient(p,m.comment);}
 shoot(ball,actor,world,team=null){if(ball.resetWait>0||ball.shot)return false;
  this.world=world;ball.lastTeam=team;ball.resetWait=0;
  if(ball.kind==='football'){const f=SPORTS.football,a=team===null?actor.a:Math.atan2(f.y+f.h/2-ball.y,(team?f.x-20:f.x+f.w+20)-ball.x),power=team===null?500:420;ball.vx=Math.cos(a)*power;ball.vy=Math.sin(a)*power;if(team===null)markChipShot(ball,this.game,actor);this.say('football',null,team===null?null:actor);}
  else{const hoop=team===null?HOOPS.reduce((a,b)=>distance(ball,a)<distance(ball,b)?a:b):HOOPS.find(h=>h.team===team);const d=distance(ball,hoop),duration=1.05+d/650;ball.shot={from:{x:ball.x,y:ball.y},hoop:HOOPS.indexOf(hoop),rimHit:false};ball.vx=(hoop.x-ball.x)/duration;ball.vy=(hoop.y-ball.y)/duration;ball.z=0;ball.vz=(RIM_HEIGHT+.5*GRAVITY*duration*duration)/duration;this.say('basketball','Kobe!',team===null?null:actor);}return true;
 }
 score(kind,team,points,clean,g,reset,ball){const m=this.matches[kind];if(m.active){m.scores[team]+=points;m.celebration={text:kind==='football'?'GOAL!':points+' POINTS!',team,remaining:2.6,clean};this.say(kind,kind==='football'?'Top bins!':clean?'Swoosh!':'It counts!');g.emit('sportsScore',{kind,team,points,clean,scores:[...m.scores]});}reset(ball);ball.resetWait=1.2;}
 moveBall(ball,dt,g,reset){const f=SPORTS[ball.kind];
  for(let left=dt;left>1e-8;){const step=Math.min(left,1/120);left-=step;const old={x:ball.x,y:ball.y,z:ball.z||0};ball.x+=ball.vx*step;ball.y+=ball.vy*step;observeChipShot(ball,old,g);
   if(ball.kind==='basketball'&&ball.shot){ball.z=Math.max(0,old.z+ball.vz*step-.5*GRAVITY*step*step);ball.vz-=GRAVITY*step;
    if(old.z>RIM_HEIGHT&&ball.z<=RIM_HEIGHT&&ball.vz<0){const t=(old.z-RIM_HEIGHT)/(old.z-ball.z),p={x:old.x+(ball.x-old.x)*t,y:old.y+(ball.y-old.y)*t};for(const h of HOOPS){const d=distance(p,h);if(d<=14){const points=distance(ball.shot.from,h)>170?3:2;this.score('basketball',h.team,points,d<7&&!ball.shot.rimHit,g,reset,ball);return;}if(d<26){ball.shot.rimHit=true;ball.vx*=-.5;ball.vy*=-.5;ball.vz=32;g.emit('hoopRim');}}}
    if(ball.z<=0&&ball.vz<0){ball.shot=null;ball.vz=0;ball.vx*=.62;ball.vy*=.62;}
   }else{const damping=Math.exp(-f.drag*step);ball.vx*=damping;ball.vy*=damping;}
   if(ball.kind==='football'){for(const side of [0,1]){const line=side?f.x+f.w+ball.r:f.x-ball.r,a=old.x-line,b=ball.x-line;if(side?a<=0&&b>0:a>=0&&b<0){const t=(line-old.x)/(ball.x-old.x),y=old.y+(ball.y-old.y)*t;if(Math.abs(y-(f.y+f.h/2))+ball.r<=GOAL.halfWidth){this.score('football',side?0:1,1,false,g,reset,ball);return;}}}}
  }
  const speed=Math.hypot(ball.vx,ball.vy);ball.rotation+=speed*dt/ball.r;ball.age+=dt;if(ball.kind==='basketball'&&!ball.shot)ball.z=Math.abs(Math.sin(ball.age*9))*Math.min(8,speed*.12);
  if(ball.kind==='football'?!inFootballArea(ball,ball.r):!inside(ball,{x:f.x+ball.r,y:f.y+ball.r,w:f.w-2*ball.r,h:f.h-2*ball.r}))reset(ball);
 }
}
