import {BLACKOUT} from './blackout.mjs?v=127';
import {Weather} from './weather.mjs?v=112';
// Steinfurt's time scale and daylight curves. Keep the display preference
// separate from the saved world minute, including across a new story.
const preference='ward-irth-v2-time-mode';
const valid=m=>['dynamic','day','night'].includes(m);
function readMode(){
 try{const m=localStorage.getItem(preference);if(valid(m))return m;}catch{}
 return 'dynamic';
}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;

// Minutes since midnight. The two fixed modes never overwrite the running clock.
export class WorldClock{
 constructor(saved,weather){
  this.weather=new Weather(weather);
  this.minutes=Number.isFinite(saved)&&saved>=0&&saved<1440?saved:720;
  this.mode=readMode();
  this.light={};
  this.update(0);
 }
 get display(){return this.staged!=null?this.staged:this.mode==='day'?720:this.mode==='night'?0:this.minutes;}
 get text(){
  const n=Math.floor(this.display+1e-8)%1440;
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 }
 select(mode){
  if(!valid(mode)||this.mode===mode)return;
  this.from={...this.light};this.elapsed=0;this.mode=mode;
  try{localStorage.setItem(preference,mode);}catch{}
  this.update(0);
 }
 update(dt,advance=true){
  const before=this.minutes;
  if(advance&&this.staged==null&&this.mode==='dynamic'){
   // Map to elapsed seconds in the 20-minute cycle to split boundary frames exactly.
   const seconds=(before<300?before/2:before<1260?before-150:1110+(before-1260)/2);
   const next=(seconds+dt)%1200;
   this.minutes=next<150?next*2:next<1110?next+150:1260+(next-1110)*2;
   if(this.minutes>1440-1e-8)this.minutes=0;
  }
  const h=this.display/60,l=this.light;
  // Both ends of midnight have identical values and zero direct sunlight.
  const dawn=ease((h-5)/3),dusk=ease((h-16)/5);
  l.dark=1-dawn+dusk;
  l.gold=dawn*(1-ease((h-6.9)/1.1))*.68+ease((h-16)/2.45)*(1-ease((h-18.45)/1.05));
  l.blue=ease((h-5)/.85)*(1-ease((h-5.85)/1.25))+ease((h-18.7)/1.1)*(1-ease((h-19.8)/1.2));
  const arc=h<12?-ease((12-h)/6):ease((h-12)/7);
  l.x=arc*1.16;l.y=.23+.43*Math.abs(arc);
  l.sun=ease((h-5.7)/1.8)*(1-ease((h-18)/1.8));
  l.soft=Math.abs(arc);
  this.weather.update(l,this.mode,this.minutes,advance?dt:0,this.minutes<before);
  // A scene can set its own hour and its own sky; the real ones wait.
  if(this.stagedSnow)Object.assign(l,this.stagedSnow);
  if(this.from){
   const t=ease((this.elapsed+=dt)/1.65);
   for(const key in l)l[key]=mix(this.from[key],l[key],t);
   if(t===1)this.from=null;
  }
 }
}

// Position-stable staggering for fixtures. Moving lights use a shared ramp.
export function lampLevel(dark,x,y){
 if(BLACKOUT.on&&x!==undefined)return 0;
 if(dark<=0||dark>=1)return dark;
 const delay=x===undefined?.11:.04+.19*(.5+.5*Math.sin(x*.132+y*.451));
 return ease((dark-delay)/.72);
}
export function blendColour(day,night,t){
 if(t<=0)return day;
 if(t>=1)return night;
 const a=parseInt(day.slice(1),16),b=parseInt(night.slice(1),16);
 let rgb=0;
 for(let i=0;i<24;i+=8)rgb|=Math.round(mix((a>>i)&255,(b>>i)&255,t))<<i;
 return '#'+rgb.toString(16).padStart(6,'0');
}
