// A single seed and two cursors reconstruct the whole shower, including drying.
// Fixed day has its own calendar, so a mode switch never consumes a dynamic shower.
import {winter} from './season.mjs?v=103';
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0;
function shower(seed,day){
 let n=(seed+Math.imul(day,0x9e3779b1))>>>0;
 const random=()=>{n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;return n/4294967296;};
 const slot=random(),duration=132+random()*96,drying=90+random()*50;
 const first=day===0?765:495,last=Math.min(950,1140-duration-drying);
 return {day,start:first+slot*(last-first),duration,drying};
}
export class Weather{
 constructor(saved){
  this.seed=valid(saved?.seed)||1+Math.floor(Math.random()*4294967294);
  this.day=valid(saved?.day);
  this.fixed=Number.isFinite(saved?.fixed)&&saved.fixed>=0?saved.fixed:720;
  this.dynamicEvent=shower(this.seed,this.day);
  this.fixedEvent=shower(this.seed,Math.floor(this.fixed/1440));
 }
 snapshot(){return {seed:this.seed,day:this.day,fixed:this.fixed};}
 update(l,mode,minutes,dt,wrapped){
  l.rain=l.wet=l.cloud=l.canopy=0;
  if(mode==='night')return;
  let event=this.dynamicEvent;
  if(mode==='day'){
   this.fixed+=dt;
   const d=Math.floor(this.fixed/1440);
   if(this.fixedEvent.day!==d)this.fixedEvent=shower(this.seed,d);
   event=this.fixedEvent;minutes=this.fixed%1440;
  }else if(wrapped)event=this.dynamicEvent=shower(this.seed,++this.day);
  // Winter brings snow every day; summer keeps its showers to alternate days.
  if(!winter&&event.day%2)return;
  const t=minutes-event.start,d=event.duration,tail=t-d;
  if(t<0||tail>=event.drying)return;
  const u=t/d;
  l.rain=ease(u/.37)*(1-ease((u-.74)/.26));
  l.wet=ease((u-.08)/.45)*(1-ease((tail-8)/(event.drying-8)));
  l.cloud=ease(u/.22)*(1-ease((u-.76)/.58));
  // A rank threshold sweeps through the crowd. Late closers linger for eight seconds.
  l.canopy=.51*(.5*ease(u/.1)+.5*ease((u-.1)/.29))*(1-ease((u-.76)/(.24+8/d)));
  l.sun*=1-.60*l.cloud;
  l.soft+=(1-l.soft)*l.cloud;
 }
}
