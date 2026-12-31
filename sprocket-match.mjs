// Sprocket League: the rules. Kick-offs, the clock, goals, replays, sudden death.
import * as P from './sprocket-physics.mjs?v=158';
import {Bots} from './sprocket-bots.mjs?v=158';
const {add,sub,len,unit,scale,dot,clamp,STEP}=P;
const SPOTS=[[-2048,-2560,Math.PI/4],[2048,-2560,Math.PI*3/4],[-256,-3840,Math.PI/2],[256,-3840,Math.PI/2],[0,-4608,Math.PI/2]];
const BACK=[[-2304,-4608],[-2688,-4608],[2304,-4608],[2688,-4608]];
export const RIVALS=['Grandma_GG','xX_Dad_Xx','NotLarry'];
const CHAT={
 goalFor:['Nice shot!','Great pass!','What a goal!','Wow!','Calculated.'],goalAgainst:['What a save!','No problem.','We’ve got this.','Defending…'],
 oops:['Whoops…','Sorry!','My fault.'],save:['What a save!','Nice block!','Close one!'],demo:['Okay.','Rude.','Hey!'],start:['Good luck!','Have fun!'],end:['gg','Well played.','One. More. Game.'],
 grandma:['What a save!','What a save!','What a save!']
};
const any=a=>a[Math.floor(Math.random()*a.length)];
const shot=o=>{const a=new Float32Array(10+o.cars.length*11);let i=0;const put=v=>{a[i++]=v[0];a[i++]=v[1];a[i++]=v[2];};put(o.ball.p);put(o.ball.f);put(o.ball.u);a[i++]=o.hidden?1:0;for(const c of o.cars){put(c.p);put(c.f);put(c.u);a[i++]=c.gone>0?1:0;a[i++]=(c.lit?1:0)+(c.sonic>0?2:0);}return a;};
export class Match{
 constructor({level='pro',minutes=5,names=['Charlie','Lewis','Isaac'],emit=()=>{}}={}){
  this.minutes=minutes;this.clock=minutes*60;this.score=[0,0];this.over=0;this.time=0;this.left=0;this.emit=emit;this.bots=new Bots(level);this.level=level;
  this.ball=P.newBall();this.pads=P.newPads();this.tape=[];this.tick=0;this.overtime=false;this.path=[];this.touches=[];this.hidden=false;this.extra=0;
  this.cars=[...names,...RIVALS].map((name,i)=>P.newCar({name,team:i<3?0:1,human:i===0,id:i,points:0,goals:0,assists:0,saves:0,shots:0,demos:0}));
  this.kickoff(true);
 }
 get me(){return this.cars[0];}
 say(c,text,delay=.5){this.emit('chat',{car:c,text,delay});}
 kickoff(first=false){
  this.phase='count';this.time=0;this.beat=4;this.hidden=false;this.tape=[];this.touches=[];this.ran=false;this.last=null;Object.assign(this.ball,P.newBall());
  for(const p of this.pads)p.wait=0;
  const order=[...SPOTS.keys()].sort(()=>Math.random()-.5).slice(0,3);
  for(const team of [0,1])this.cars.filter(c=>c.team===team).forEach((c,i)=>{
   const [x,y,a]=SPOTS[order[i]],s=team?-1:1;this.park(c,x*s,y*s,a+(team?Math.PI:0));c.boost=34;
  });
  if(first)for(const c of this.cars.slice(1))if(Math.random()<.4)this.say(c,any(CHAT.start),.6+Math.random()*1.6);
 }
 park(c,x,y,a){Object.assign(c,P.newCar({p:[x,y,P.CAR.ride],f:[Math.cos(a),Math.sin(a),0],boost:34}),{name:c.name,team:c.team,human:c.human,id:c.id});this.bots.minds.delete(c);}
 // Everything the cars do that anyone else should know about.
 note(kind,c,x,y){
  if(kind==='hit'||kind==='touch')this.touched(c,kind==='hit'?x:0);
  if(kind==='demo'){this.demolish(x,c);return;}
  this.emit(kind,{car:c,x,y});
 }
 touched(c,force){
  this.ran=true;const before=this.path,dir=c.team?-1:1,own=before.find(s=>P.inGoal([s.p[0],s.p[1],0])===-dir&&Math.abs(s.p[1])>P.FIELD.y),t=this.clock;
  if(this.touches[0]?.c!==c){this.touches.unshift({c,at:this.left});this.touches.length=Math.min(6,this.touches.length);}else this.touches[0].at=this.left;
  this.last=c;if(force>200)this.emit('hit',{car:c,x:force});
  // Looked at again a moment later, once it has really left the bonnet.
  this.look={c,own:!!own&&own.t<2.6,in:.09};
 }
 judge(){
  const {c,own}=this.look,dir=c.team?-1:1;this.look=null;this.path=P.foresee(this.ball,4);
  const to=this.path.at(-1),goal=Math.abs(to.p[1])>P.FIELD.y+P.BALL_R*.9?Math.sign(to.p[1]):0;
  if(own&&goal!==-dir&&(c.saveAt??-9)<this.left-3){c.saveAt=this.left;c.saves++;this.award(c,50,'Save');if(Math.random()<.6)this.say(any(this.cars.filter(o=>o!==c&&!o.human)),any(CHAT.save),.5);}
  if(goal===dir&&(c.shotAt??-9)<this.left-2.5){c.shotAt=this.left;c.shots++;this.award(c,20,'Shot on goal');}
 }
 award(c,n,text){c.points+=n;this.emit('award',{car:c,n,text});}
 demolish(c,by){
  if(c.gone)return;c.gone=3;by.demos++;this.emit('demo',{car:c,by});this.award(by,25,'Demolition');if(!c.human&&Math.random()<.5)this.say(c,any(CHAT.demo),.6);
 }
 respawn(c){const [x,y]=any(BACK),s=c.team?-1:1;this.park(c,x*s,y*s,Math.PI/2*s);this.emit('back',{car:c});}
 scored(side){
  const team=side>0?0:1,b=this.ball,speed=len(b.v)*.036;this.score[team]++;this.phase='boom';this.time=0;this.hidden=true;this.side=side;
  const by=this.touches.find(t=>t.c.team===team)?.c||this.cars.find(c=>c.team===team),own=this.touches[0]&&this.touches[0].c.team!==team;
  const help=this.touches.find(t=>t.c.team===team&&t.c!==by&&this.left-t.at<6)?.c;
  by.goals++;this.award(by,100,'Goal');if(help){help.assists++;this.award(help,50,'Assist');}
  this.goal={by,help,team,speed,own};this.at=[...b.p];
  // Everybody anywhere near is flung back up the pitch.
  for(const c of this.cars){
   if(c.gone)continue;const o=sub(c.p,b.p),l=len(o);if(l>3600)continue;const k=1-l/3600,d=unit([o[0],o[1]-side*500,0]);
   c.v=add(scale(d,700+1700*k),[0,0,1],420+900*k);Object.assign(c,{ground:false,flip:null,spare:false,jumped:true,hold:0,air:0});add(c.p,[0,0,1],12);c.w=[0,1,2].map(()=>(Math.random()-.5)*11*k);
  }
  this.emit('goal',{...this.goal,at:this.at,side});
  const mates=this.cars.filter(c=>!c.human);
  const g=this.cars.find(c=>c.name===RIVALS[0]);
  if(team===1&&Math.random()<.5)CHAT.grandma.forEach((t,i)=>this.say(g,t,.7+i*.45));
  else{this.say(any(mates.filter(c=>c.team===team&&c!==by)),any(CHAT.goalFor),.8);if(own&&!this.touches[0].c.human)this.say(this.touches[0].c,any(CHAT.oops),1.2);else if(Math.random()<.6)this.say(any(mates.filter(c=>c.team!==team)),any(CHAT.goalAgainst),1.3);}
 }
 finish(){
  this.phase='end';this.time=0;const won=this.score[0]>this.score[1],top=this.cars.filter(c=>(c.team===0)===won).sort((a,b)=>b.points-a.points||b.goals-a.goals)[0];
  this.mvp=top;this.emit('end',{won,mvp:top});for(const c of this.cars.slice(1))if(Math.random()<.5)this.say(c,any(CHAT.end),.7+Math.random()*1.5);
 }
 skip(){if(this.phase==='replay'&&this.time>.25)this.replayDone();}
 replayDone(){this.view=null;if(this.overtime||this.clock<=0){if(this.score[0]!==this.score[1])return this.finish();this.sudden();}this.kickoff();if(this.overtime)this.time=-1.7;}
 sudden(){this.overtime=true;this.extra=0;this.emit('overtime',{});}
 step(dt,input){
  this.time+=dt;this.over+=dt;
  if(this.phase==='count'){
   const n=3-Math.floor(this.time/.85);if(n!==this.beat&&n>=0&&n<4){this.beat=n;this.emit('count',{n});}
   // Rev it, turn the wheels, but nobody goes anywhere.
   for(const c of this.cars)c.steer+=((c.human?input.x:0)-c.steer)*Math.min(1,dt*12);
   if(n<=0){this.phase='play';this.path=P.foresee(this.ball,4);}return;
  }
  if(this.phase==='replay'){
   const pace=this.time>2.9?.45:1;this.view=Math.min(this.tape.length-1,(this.view||0)+dt*30*pace);if(this.view>=this.tape.length-1&&this.time>1)this.replayDone();return;
  }
  if(this.phase==='end'){if(this.time<2.2)this.world(dt*.35,P.idle(),true);return;}
  const slow=this.phase==='boom'&&this.time<.5?.4:1;this.world(dt*slow,input,this.phase==='boom');
  if(this.phase==='boom'&&this.time>2.5){this.phase='replay';this.time=0;this.view=0;this.tape=this.tape.slice(-Math.round(30*(3.9+.9+1.2)));this.tape=this.tape.slice(0,-Math.round(30*1.2)||undefined);this.emit('replay',{});}
 }
 world(dt,input,loose){
  this.debt=(this.debt||0)+dt;
  while(this.debt>=STEP){
   this.debt-=STEP;this.left+=STEP;this.tick++;
   const kickoff=!this.ran,w={ball:this.ball,pads:this.pads,kickoff};
   if(this.tick%12===0&&!loose){this.path=P.foresee(this.ball,3.2);this.bots.roles(this.cars,this.path,this.ball,kickoff);}
   const note=(k,c,x,y)=>this.note(k,c,x,y);
   for(const c of this.cars){
    c.seen-=STEP;
    if(c.gone){c.gone-=STEP;if(c.gone<=0){c.gone=0;if(!loose)this.respawn(c);else c.gone=.1;}continue;}
    P.stepCar(c,loose?P.idle():c.human&&!this.auto?input:this.bots.drive(c,w,STEP),STEP,note);
    if(!this.hidden)P.strike(c,this.ball,note);
    if(!loose)P.gather(c,this.pads,note);
   }
   for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)if(!this.cars[i].gone&&!this.cars[j].gone)P.crash(this.cars[i],this.cars[j],note);
   for(const p of this.pads)if(p.wait)p.wait=Math.max(0,p.wait-STEP);
   if(!this.hidden){P.stepBall(this.ball,STEP,v=>{if(v>140)this.emit('bounce',{x:v});});P.turnBall(this.ball,STEP);}
   if(this.tick%4===0){this.tape.push(shot(this));if(this.tape.length>230)this.tape.shift();}
   if(loose)continue;
   if(this.look&&(this.look.in-=STEP)<=0)this.judge();
   const g=P.inGoal(this.ball.p);if(g){this.scored(g);return;}
   if(!this.ran)continue;
   if(this.overtime)this.extra+=STEP;
   else if(this.clock>0){const s=Math.ceil(this.clock);this.clock=Math.max(0,this.clock-STEP);const n=Math.ceil(this.clock);if(n!==s&&(n<=10||n===30||n===60))this.emit('time',{n});}
   // The whistle waits for the ball to come down.
   else if(this.ball.p[2]<P.BALL_R+6||P.nearest(this.ball.p).n[2]>.9&&P.nearest(this.ball.p).d<P.BALL_R+6){if(this.score[0]===this.score[1]){this.sudden();this.kickoff();this.time=-1.7;}else this.finish();return;}
  }
 }
 // The world as it was, while a replay is running.
 frame(){
  if(this.phase!=='replay'||!this.tape.length)return null;const k=Math.floor(this.view),a=this.tape[k],b=this.tape[Math.min(this.tape.length-1,k+1)],t=this.view-k,g=(i)=>P.lerp(a[i],b[i],t),v=i=>[g(i),g(i+1),g(i+2)];
  const jump=i=>Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2])>400?[a[i],a[i+1],a[i+2]]:v(i);
  return {ball:{p:jump(0),f:unit(v(3)),u:unit(v(6))},hidden:a[9]>0,cars:this.cars.map((c,i)=>{const o=10+i*11;return {...c,p:jump(o),f:unit(v(o+3)),u:unit(v(o+6)),gone:a[o+9],lit:a[o+10]%2===1,sonic:a[o+10]>=2?1:0};})};
 }
}
