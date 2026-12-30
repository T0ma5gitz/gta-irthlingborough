// Everybody watching at Santa Pod, and what they shout. They only ever talk
// about what has just happened in front of them.
import {STANDS,SITTERS,LINERS,TERRACE} from './pod-plan.mjs?v=148';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const SHOUTS={
 grid:['It’s a family car!','Come on, Gertrude!','Is he even old enough?','My money’s on the white one.','Somebody’s dad wants that back!'],
 perfectLaunch:['What a launch!','He’s gone!','Look at him go!'],
 slowLaunch:['It’s GREEN, mate!','Wake up!','Any day now!'],
 perfect:['Listen to that!','Lovely change!','He’s flying!','Go on, son!'],
 early:['Too early!','She’s bogging down!'],
 late:['Change gear!','Red line! Red line!'],
 foul:['Red light!','He’s jumped it!'],
 runWon:['He’s done it!','Did you SEE that?','In a family car!'],
 runLost:['Unlucky!','Get him next time!','Close one!'],
 driftGo:['Get it sideways!','Come on, Gertrude!'],
 slide:['Sideways!','More smoke!','Hold it! Hold it!','Look at that angle!'],
 link:['ANOTHER one!','He’s linked it!','Don’t stop now!'],
 risk:['Bank it! Bank it!','Don’t bank it!','Keep going! Actually, stop!','My heart can’t take this!'],
 bank:['Get in!','Safe as houses!','That’ll do nicely!'],
 bigBank:['WHAT a run!','Look at that score!','Unreal!'],
 off:['He’s off the track!','Too wide!','Ohhh, he’s lost the lot!'],
 clip:['Mind the tyres!','Ouch!','That’s all of it gone!'],
 lap:['One more lap!','Last lap! Go on!'],
 himGo:['It’s The Podfather!','Here he goes!','Phones out, everybody!'],
 himSlide:['He makes it look EASY!','Look at the smoke!','That is so clean.','Every single time!'],
 himDone:['Nobody’s beating that.','Same time next year, then.'],
 derbyGo:['Is that an ice cream van?','Two 99s, please!','Go on, Mr Whippy!'],
 hit:['OOOOH!','Right up the back!','That’s got to hurt!','Again! Again!','He felt that one!'],
 ouch:['Look out!','Behind you!','Not the cone!'],
 boom:['BOOM!','He’s OUT!','Did you see that go up?','Another one gone!'],
 caravan:['There goes the caravan!','That was somebody’s holiday!'],
 low:['The cone’s coming off!','Hang on, Mr Whippy!','Keep moving!'],
 last:['It’s just the two of them!','Get him! Get the Podfather!'],
 derbyWon:['MR WHIPPY! MR WHIPPY!','I’ve seen everything now!']
};
// How long before anybody would say that sort of thing again.
const REST={himSlide:3.6,perfect:2.6,hit:3.4,ouch:6,slide:5,risk:7,link:3,bank:3.5,low:9,boom:0,grid:9,mid:5,crush:1.6};
export class Crowd{
 // Some things need saying differently, depending on what has turned up.
 constructor(rng=Math.random,own=null){this.rng=rng;this.own=own;this.voice=[];this.last={};this.used={};this.t=0;this.noise=0;}
 // Somebody within earshot of the camera, and not on top of the last one.
 seat(where,v,text=''){
  const half=v?{x:v.w/v.zoom/2,y:v.h/v.zoom/2}:{x:400,y:300},q=v||{x:0,y:0},edge=Math.min(half.x*.96,(Math.min(24,text.length)*4.6+24)/(v?.zoom||1)),keep=x=>clamp(x,q.x-half.x+edge,q.x+half.x-edge);let list;
  if(where==='strip'){const left=this.rng()<.58,y=(this.rng()*.75-.5)*half.y*1.1;return {x:keep(left?STANDS[0].x+STANDS[0].w-14:SITTERS[0].x+4),y:q.y+y,dy:y,ride:true};}
  list=where==='pad'?LINERS:TERRACE;
  const inside=p=>Math.abs(p.x-q.x)<half.x-edge&&Math.abs(p.y-q.y)<half.y-30/(v?.zoom||1)&&p.y<q.y+half.y-(v&&v.h>v.w?300:30)/(v?.zoom||1)&&p.y>q.y-half.y+(v&&v.h>v.w?345:168)/(v?.zoom||1),near=list.filter(inside),from=near.length?near:[...list].sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y)).slice(0,4),far=from.filter(p=>this.voice.every(s=>Math.hypot(s.actor.x-p.x,s.actor.y-p.y)>120)),p=(far.length?far:from)[Math.floor(this.rng()*(far.length||from.length))];
  if(!p)return null;return near.length?{x:p.x,y:p.y}:{x:keep(p.x),y:clamp(p.y,q.y-half.y+(v&&v.h>v.w?350:172)/(v?.zoom||1),q.y+half.y-(v&&v.h>v.w?300:40)/(v?.zoom||1))};
 }
 shout(key,where,view,{force=false}={}){
  const pool=this.own?.[key]||SHOUTS[key];if(!pool||!force&&this.t-(this.last[key]??-99)<(REST[key]??2)||this.voice.length>=2)return false;
  if(!force&&this.voice.some(v=>v.age<.45))return false;
  const seen=this.used[key]??=[];let left=pool.filter(s=>!seen.includes(s));if(!left.length){seen.length=0;left=pool;}
  const text=left[Math.floor(this.rng()*left.length)],actor=this.seat(where,view,text);if(!actor)return false;this.last[key]=this.t;seen.push(text);this.voice.push({actor,text,left:2.1,age:0,id:'crowd-'+key+'-'+this.t.toFixed(2)});return true;
 }
 step(dt,view){this.t+=dt;this.noise=Math.max(0,this.noise-dt*.5);for(const v of this.voice){v.left-=dt;v.age+=dt;if(v.actor.ride&&view)v.actor.y=view.y+v.actor.dy;}this.voice=this.voice.filter(v=>v.left>0);}
 // A cheer from all of them at once.
 roar(k=1){this.noise=Math.max(this.noise,k);}
 get voices(){return this.voice.map(v=>({actor:v.actor,text:v.text,id:v.id,exact:true}));}
}
