// What every brother's own mission does: move from one moment to the next, say
// things out loud, and walk people about. Each mission adds its own story.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Errand{
 get phase(){return this.state.phase;}
 enter(phase,g){this.state.phase=phase;this.state.elapsed=0;this.queued=false;this.marks={};this.line=null;this.chat=[];g.family?.heelys?.stop();this.begin(g);g.resetDrivingInputs?.(true);g.emit('save');g.emit('lockInput');}
 // The same, without his hands ever leaving the controls.
 slip(phase,g){this.state.phase=phase;this.state.elapsed=0;this.queued=false;this.marks={};this.fresh=false;g.emit('save');}
 attach(g){this.begin(g,true);}
 stand(g,pose){g.inCar=false;g.onBike=false;g.interior=null;g.insideShop=false;g.access.sequence=null;Object.assign(g.player,{walk:0},pose);g.family.heelys.stop();}
 say(p,text,seconds=2.9){this.line={actor:p,text,left:seconds};}
 // One after another, however many people have something to say. No actor: him.
 tell(actor,text,seconds=2.7,wait=.3){this.chat.push({actor,text,seconds,wait});}
 me(text,seconds=2.6,wait=.3){this.tell(null,text,seconds,wait);}
 once(key){if(this.state.said[key])return false;this.state.said[key]=true;return true;}
 at(key,when,fn){if(!this.marks[key]&&this.state.elapsed>=when){this.marks[key]=true;fn();}}
 walk(p,to,speed,dt,face){const d=dist(p,to);if(d<2){if(face!==undefined)p.a+=turn(face-p.a)*Math.min(1,dt*8);return true;}const n=Math.min(d,speed*dt);p.a=Math.atan2(to.y-p.y,to.x-p.x);p.x+=Math.cos(p.a)*n;p.y+=Math.sin(p.a)*n;p.walk=(p.walk||0)+n/16;return false;}
 // Not all setting off on the same foot.
 stagger(list){list.forEach((w,i)=>{const f=[.35,.6,.15,.8,.55,.3,.7][i%7],[a,b]=w.beat;w.x=a.x+(b.x-a.x)*f;w.y=a.y+(b.y-a.y)*f;});}
 // Up and down his beat, with a look round at each end.
 patrol(w,dt){
  if(w.look>0){w.look-=dt;w.a+=Math.cos((1.7-w.look)*3.6)*dt*1.15;if(w.look<=0)w.to=1-w.to;return;}
  const q=w.beat[w.to],to=Math.atan2(q.y-w.y,q.x-w.x),off=turn(to-w.a);
  if(Math.abs(off)>.06){w.a+=clamp(off,-2.3*dt,2.3*dt);if(Math.abs(off)>.5)return;}
  if(this.walk(w,q,50,dt))w.look=1.7;
 }
 speak(dt){
  if(this.line&&(this.line.left-=dt)<=0)this.line=null;
  if(!this.line&&this.chat.length&&(this.chat[0].wait-=dt)<=0){const q=this.chat.shift();this.say(q.actor,q.text,q.seconds);}
 }
 voices(g){return this.line?[{actor:this.line.actor||g.actor,...(this.line.actor?{}:{player:true}),text:this.line.text,id:this.id+'-'+this.line.text,exact:true}]:[];}
 idle(dt){this.clock+=dt;}
}
