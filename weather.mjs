// A single seed and two cursors reconstruct the whole shower, including drying.
// Fixed day has its own calendar, so a mode switch never consumes a dynamic shower.
import {winter} from './season.mjs?v=112';
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0;
function shower(seed,day){
 let n=(seed+Math.imul(day,0x9e3779b1))>>>0;
 const random=()=>{n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;return n/4294967296;};
 const slot=random(),duration=132+random()*96,drying=90+random()*50;
 const first=day===0?765:495,last=Math.min(950,1140-duration-drying);
 return {day,start:first+slot*(last-first),duration,drying};
}
// Snow takes most of a day over it: six or seven minutes to turn the town white,
// a short lie, then seven or eight to melt, often on into the evening. All spans
// are real seconds; only the start is a clock time. It comes every other day,
// so a whole bare day follows each thaw.
function snowfall(seed,day){
 let n=(seed+Math.imul(day,0x9e3779b1))>>>0;
 const random=()=>{n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;return n/4294967296;};
 const start=day===0?735:450+random()*180;
 return {day,start,build:360+random()*60,lie:70+random()*30,melt:430+random()*50};
}
const plan=winter?snowfall:shower;
// The minute at which a given day is at its heaviest, or lying at its deepest.
export function heaviest(snow,seed,day,lying){
 const e=(snow?snowfall:shower)(seed,day);return Math.round(e.start+(snow?lying?e.build+e.lie*.5:e.build*.6:e.duration*(lying?.85:.5)));
}
// Real seconds into the twenty-minute day; the night hours pass twice as fast.
const elapsed=m=>m<300?m/2:m<1260?m-150:1110+(m-1260)/2;
// Nearly even from end to end, so no moment of the change stands out.
const steady=u=>u<=0?0:u>=1?1:.45*u+.55*ease(u);
function lay(l,e,t){
 const melting=t-e.build-e.lie;
 if(t<0||melting>=e.melt)return;
 const u=t/e.build,ending=1-ease((t-e.build*.9)/(e.build*.1+e.lie*.8));
 // Stray flakes first, then proper snow; it settles a little after it starts.
 l.rain=(.25*ease(u/.1)+.75*ease((u-.12)/.45))*ending;
 l.wet=steady((u-.03)/.97)*(1-steady(melting/e.melt));
 l.cloud=.85*ease(u/.3)*(1-ease((t-e.build)/(e.lie+e.melt*.3)));
 l.canopy=.51*ease((u-.2)/.3)*(1-ease((t-e.build*.85)/(e.build*.15+e.lie*.6)));
}
export class Weather{
 constructor(saved){
  this.seed=valid(saved?.seed)||1+Math.floor(Math.random()*4294967294);
  this.day=valid(saved?.day);
  this.fixed=Number.isFinite(saved?.fixed)&&saved.fixed>=0?saved.fixed:720;
  this.dynamicEvent=plan(this.seed,this.day);
  this.fixedEvent=plan(this.seed,Math.floor(this.fixed/1440));
 }
 snapshot(){return {seed:this.seed,day:this.day,fixed:this.fixed};}
 update(l,mode,minutes,dt,wrapped){
  l.rain=l.wet=l.cloud=l.canopy=0;
  if(mode==='night')return;
  let event=this.dynamicEvent;
  if(mode==='day'){
   this.fixed+=dt;
   const d=Math.floor(this.fixed/1440);
   if(this.fixedEvent.day!==d)this.fixedEvent=plan(this.seed,d);
   event=this.fixedEvent;minutes=this.fixed%1440;
  }else if(wrapped)event=this.dynamicEvent=plan(this.seed,++this.day);
  // Snow and showers both keep to alternate days, starting with the first.
  if(winter){
   const span=mode==='day'?m=>m:elapsed,length=mode==='day'?1440:1200,now=span(minutes);
   // Yesterday's thaw can run past midnight.
   if(this.before?.day!==event.day-1||event.day%2===0)this.before=event.day%2?snowfall(this.seed,event.day-1):null;
   if(this.before)lay(l,this.before,now+length-span(this.before.start));
   if(event.day%2===0&&now>=span(event.start))lay(l,event,now-span(event.start));
   l.sun*=1-.60*l.cloud;l.soft+=(1-l.soft)*l.cloud;
   return;
  }
  if(event.day%2)return;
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
