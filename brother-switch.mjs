// Changing brother: hold on whoever is being played, slide to a face, let go.
// The camera steps up above the borough, crosses it, and steps down again.
import {INTERIORS} from './interiors.mjs?v=124';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
export const SWITCH_TIMING=Object.freeze({hold:500,beat:.44,pause:.2,pan:1,out:1.92,inside:2.92,total:4.84});
const cycle=SWITCH_TIMING.beat+SWITCH_TIMING.pause;
const progress=t=>clamp((Math.floor(t/cycle)+smooth((t%cycle)/SWITCH_TIMING.beat))/3,0,1);

export class SwitchGesture{
 constructor({allowed,refusal,show,paint,hide,confirm,refuse=()=>{},haptic=()=>{},clock=globalThis}){Object.assign(this,{allowed,refusal,show,paint,hide,confirm,refuse,haptic,clock});this.pointerId=null;this.active=false;this.faces=[];}
 get pending(){return this.pointerId!==null;}
 begin(id,x,y,wait=SWITCH_TIMING.hold){
  if(this.pending||!this.allowed())return false;
  Object.assign(this,{pointerId:id,x,y,active:false,picked:-1});
  if(!wait){this.open();return true;}
  this.timer=this.clock.setTimeout(()=>{if(this.pointerId===id)this.open();},wait);return true;
 }
 open(){
  if(!this.allowed()){this.cancel();return;}
  const why=this.refusal();if(why){this.cancel(true);this.refuse(why);return;}
  this.active=true;this.faces=this.show(this.x,this.y);try{this.haptic();}catch{}this.paint(-1);
 }
 move(id,x,y){
  if(id!==this.pointerId)return;
  if(!this.active){if(Math.hypot(x-this.x,y-this.y)>12)this.cancel();return;}
  const hit=this.faces.findIndex(p=>Math.hypot(x-p.x,y-p.y)<=p.radius);if(hit!==this.picked)this.pick(hit);
 }
 pick(i){this.picked=i;this.paint(i);}
 end(id,cancelled=false,x=this.x,y=this.y){
  if(id!==this.pointerId)return;
  if(this.active&&!cancelled)this.move(id,x,y);
  this.accept(cancelled);
 }
 accept(cancelled=false){const face=this.active&&!cancelled?this.faces[this.picked]:null;this.cancel(!!face);if(face)this.confirm(face.id);}
 cancel(quiet=false){const exhale=this.active&&!quiet;this.clock.clearTimeout(this.timer);this.timer=null;this.pointerId=null;this.active=false;this.picked=-1;this.hide(exhale);}
}

// Camera only. Taking over the other brother happens at the top of the climb,
// so both ends of the journey are always the real, living town.
export class SwitchCamera{
 constructor({camera,size,take,settle,aim,onBeat=()=>{},onWind=()=>{},onFinish=()=>{}}){Object.assign(this,{camera,size,take,settle,aim,onBeat,onWind,onFinish});this.running=false;this.fired=new Set();}
 begin(g,target,now){
  if(this.running)return false;
  const {width:w,height:h}=this.size(),there=g.family.place(g,target),c=this.camera;
  const door=g.interior?INTERIORS[g.interior].door:null,actor=door||{x:g.actor.x,y:g.actor.y};
  this.g=g;this.target=target;this.room=g.interior;this.toRoom=g.family.records[target].interior||null;
  this.from={normal:door?{x:door.x+c.x-g.player.x,y:door.y+c.y-g.player.y,zoom:c.zoom}:{x:c.x,y:c.y,zoom:c.zoom},actor:{x:actor.x,y:actor.y},pose:{x:c.x,y:c.y,zoom:c.zoom}};
  const seen=p=>Math.abs(p.x-c.x)*c.zoom<=w/2&&Math.abs(p.y-c.y)*c.zoom<=h/2;
  this.short=this.room===this.toRoom&&(!!this.room||seen(there));
  this.sky=skyZoom(w,h,c.zoom);this.started=now;this.elapsed=0;this.running=true;this.taken=false;this.fired.clear();this.to=null;
  if(this.short){this.takeOver(false);this.duration=.46;this.onBeat('short');}
  this.update(now);return true;
 }
 takeOver(alive){this.taken=true;this.take(this.target,alive);}
 get phase(){const t=this.elapsed;return this.short?'near':t<SWITCH_TIMING.out?'out':t<SWITCH_TIMING.inside?'pan':'in';}
 // Where he is on the town map right now, and the view the game will want of him.
 landing(){
  const g=this.g,{width:w,height:h}=this.size();
  if(!g.interior){const n=this.aim(g,w,h);return {actor:{x:g.actor.x,y:g.actor.y},normal:{x:n.x,y:n.y,zoom:n.zoom}};}
  const door=INTERIORS[g.interior].door,n=this.inside||{x:g.player.x,y:g.player.y,zoom:1};
  return {actor:{x:door.x,y:door.y},normal:{x:door.x+n.x-g.player.x,y:door.y+n.y-g.player.y,zoom:n.zoom}};
 }
 update(now){
  if(!this.running)return;const T=SWITCH_TIMING,t=this.elapsed=Math.max(0,(now-this.started)/1000);
  if(this.short){if(t>=this.duration)this.finish();return;}
  if(t>=T.out&&!this.taken)this.takeOver(true);
  if(t>=T.total){this.finish();return;}
  const times=[0,cycle,cycle*2,T.out,T.inside,T.inside+cycle,T.inside+cycle*2];let latest=-1;
  for(let i=0;i<times.length;i++)if(t>=times[i]&&!this.fired.has(i)){this.fired.add(i);latest=i;}
  if(latest>=0)this.onBeat(latest===3?'pan':latest<3?'out':'in',latest);
  let a,b,k,z;const log=(p,q,f)=>Math.exp(Math.log(p)+(Math.log(q)-Math.log(p))*f);this.roomAlpha=0;
  if(t<T.out){k=progress(t);a=this.from.normal;b=this.from.actor;z=log(a.zoom,this.sky,k);this.roomAlpha=this.room?1-smooth(k*3):0;}
  else{
   const to=this.landing();
   if(t<T.inside){const u=(t-T.out)/T.pan;k=smooth(u);a=this.from.actor;b=to.actor;z=this.sky;this.onWind(Math.hypot(b.x-a.x,b.y-a.y)*6*u*(1-u)/T.pan,u);}
   else{k=progress(t-T.inside);a=to.actor;b=to.normal;z=log(this.sky,b.zoom,k);this.roomAlpha=this.g.interior?smooth((k-.62)/.38):0;}
  }
  if(this.phase!=='pan')this.onWind(0,1);
  this.pose={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,zoom:z};Object.assign(this.camera,this.pose);
 }
 // The quick swap: the ordinary view, eased across from where it was.
 near(view){const k=smooth(this.elapsed/this.duration),a=this.from.pose;return {x:a.x+(view.x-a.x)*k,y:a.y+(view.y-a.y)*k,zoom:a.zoom+(view.zoom-a.zoom)*k};}
 finish(){
  if(!this.running)return;if(!this.taken)this.takeOver(true);this.running=false;this.settle();
  const g=this.g,{width:w,height:h}=this.size(),to=g.interior?this.inside||{x:g.player.x,y:g.player.y,zoom:1}:this.aim(g,w,h);
  Object.assign(this.camera,{x:to.x,y:to.y,zoom:to.zoom});this.inside=null;this.onWind(0,1);this.onFinish();
 }
}
// High enough to feel like the sky, low enough that the painted ground tiles
// still fit in the terrain cache.
export function skyZoom(w,h,zoom){let z=Math.max(.24,Math.min(.42,zoom*.34));while((Math.ceil(w/z/1024)+1)*(Math.ceil(h/z/1024)+1)>20)z+=.01;return z;}
export class SwitchWind{
 constructor(ctx,destination){this.ctx=ctx;this.destination=destination;}
 update(speed,progress){
  if(progress>=1){this.stop();return;}
  const c=this.ctx,t=c.currentTime;
  if(!this.source){
   const buffer=c.createBuffer(1,c.sampleRate,c.sampleRate),data=buffer.getChannelData(0);let seed=713;
   for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/4294967296*2-1;}
   this.source=c.createBufferSource();this.source.buffer=buffer;this.source.loop=true;this.filter=c.createBiquadFilter();this.filter.type='bandpass';this.filter.Q.value=.6;this.gain=c.createGain();this.gain.gain.value=0;
   this.source.connect(this.filter);this.filter.connect(this.gain);this.gain.connect(this.destination);this.source.start();
  }
  const ratio=Math.min(1,Math.max(0,speed)/9000),envelope=Math.sin(Math.PI*clamp(progress,0,1));
  this.source.playbackRate.setTargetAtTime(.7+ratio*1.5,t,.025);this.filter.frequency.setTargetAtTime(280+ratio*2500,t,.025);this.gain.gain.setTargetAtTime((.12+ratio*.38)*envelope,t,.02);
 }
 stop(){if(!this.source)return;const {source,filter,gain}=this,t=this.ctx.currentTime;this.source=null;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.012);try{source.stop(t+.055);}catch{}source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};}
}
