// The way into Act 2 once Act 1 is finished: a seat at home, a question, and
// Charlie nodding off to Dad's piano. Nothing here runs once Act 2 has begun.
import {ARMCHAIR_POSE,HOME_STANDING_POSE,HOME_ARMCHAIR} from './home-scene.mjs?v=145';
import {interiorBlocked} from './interiors.mjs?v=161';
import {walkingPath} from './following-trail.mjs?v=161';
import {putAway} from './garage-store.mjs?v=151';
import {HOME} from './borough-layout.mjs?v=148';
import {actTwo,ACT_W} from './title-letters.mjs?v=114';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Act 1, all of it, and Dad has said so.
export const finished=g=>g.adventure?.data.completionCelebration?.phase==='complete';
export const SEAT_TIMES={pan:5.4,sit:1.15,doze:5.3},SEAT_REACH=68;
// Lewis gives up the chair for the floor by the television, where Act 2 finds him.
export const LEWIS_BY_TV={x:140,y:330,a:Math.PI,seated:false,controller:true};
export class ArmchairSeat{
 // kept: told to carry on exploring. told: Act 2 is open. seen: shown the chair.
 constructor(raw=null){this.seen=raw?.seen===true;this.told=this.seen||raw?.told===true;this.kept=this.told||raw===true||raw?.kept===true;this.news=false;this.phase='idle';this.elapsed=0;this.clear=false;this.path=[];}
 snapshot(){return this.kept?{kept:true,told:this.told,seen:this.seen}:null;}
 get locked(){return ['pan','ask','walk','sit','doze','gone'].includes(this.phase);}
 get cinematic(){return ['pan','walk','sit','doze','gone'].includes(this.phase);}
 get dozing(){return this.phase==='doze'||this.phase==='gone';}
 go(phase){this.phase=phase;this.elapsed=0;}
 // 0 is the ordinary view of the room, 1 is close on the chair.
 get drift(){
  const e=this.elapsed;if(this.phase==='pan')return ease(e/1.5)*(1-ease((e-3.9)/1.5));
  if(this.phase==='sit')return .55*ease(e/SEAT_TIMES.sit);if(this.phase==='doze')return .55+.45*ease(e/SEAT_TIMES.doze);return this.phase==='gone'?1:0;
 }
 // How far his eyes have closed: heavy, open again, heavier, then shut.
 get lids(){
  if(this.phase==='gone')return 1;if(this.phase!=='doze')return 0;const e=this.elapsed,up=(a,b)=>ease((e-a)/(b-a));
  return .46*up(.7,1.35)-.38*up(1.5,2.05)+.62*up(2.35,3.05)-.42*up(3.15,3.6)+.72*up(3.9,4.9);
 }
 get piano(){return this.phase==='gone'?0:this.phase==='doze'?1-ease((this.elapsed-.6)/4.2):1;}
 get marker(){if(!this.seen||this.phase==='walk'||this.phase==='sit'||this.dozing)return 0;return this.phase==='pan'?ease((this.elapsed-.7)/.8):1;}
 near(g){return g.interior==='home'&&!g.riding&&dist(g.player,ARMCHAIR_POSE)<SEAT_REACH;}
 actionLabel(g){return this.seen&&this.phase==='idle'&&this.near(g)?'SIT DOWN':'';}
 act(g){if(!this.actionLabel(g))return false;this.go('ask');g.resetDrivingInputs?.(true);g.emit('lockInput');g.emit('seatAsk');return true;}
 answer(yes,g){
  if(this.phase!=='ask')return false;if(!yes){this.go('idle');return true;}
  this.path=walkingPath(g.player,HOME_STANDING_POSE,(x,y,r)=>interiorBlocked('home',x,y,r),11)||[];this.path.push({...HOME_STANDING_POSE});this.go('walk');return true;
 }
 wake(g){this.go('idle');Object.assign(g.player,HOME_STANDING_POSE);}
 step(dt,g){
  this.elapsed+=dt;if(this.locked)g.time+=dt;
  if(this.phase==='idle'){if(g.interior==='home'&&dist(g.player,ARMCHAIR_POSE)<4)Object.assign(g.player,HOME_STANDING_POSE);if(this.clear&&this.elapsed>.9){
   const open=finished(g),home=g.interior==='home';
   if(open&&!this.told||!open&&!this.kept&&home){this.news=open;this.go('splash');g.emit('seatSplash',{open});}
   // The next time he is in the front room, a look at the chair.
   else if(open&&!this.seen&&home){this.seen=true;this.go('pan');g.resetDrivingInputs?.(true);g.emit('lockInput');g.emit('save');}
  }}
  // The clock only runs again once the splash has been put away.
  else if(this.phase==='splash'){if(this.elapsed>.3&&this.clear){this.kept=true;if(this.news)this.told=true;this.go('idle');g.emit('save');}}
  else if(this.phase==='pan'){if(this.elapsed>=SEAT_TIMES.pan)this.go('idle');}
  else if(this.phase==='walk'){
   let left=132*dt;while(left>0&&this.path.length){const to=this.path[0],d=dist(g.player,to);if(d>.01)g.player.a=Math.atan2(to.y-g.player.y,to.x-g.player.x);const n=Math.min(left,d);if(d>0){g.player.x+=(to.x-g.player.x)*n/d;g.player.y+=(to.y-g.player.y)*n/d;}g.player.walk=(g.player.walk||0)+n/16;left-=n;if(n>=d-1e-6)this.path.shift();}
   if(!this.path.length||this.elapsed>4)this.go('sit');
  }else if(this.phase==='sit'){
   const f=clamp(this.elapsed/SEAT_TIMES.sit),k=ease(f);Object.assign(g.player,{x:HOME_STANDING_POSE.x+(ARMCHAIR_POSE.x-HOME_STANDING_POSE.x)*k,y:HOME_STANDING_POSE.y+(ARMCHAIR_POSE.y-HOME_STANDING_POSE.y)*k+Math.sin(f*Math.PI)*18,a:Math.PI,walk:0});if(f>=1){Object.assign(g.player,ARMCHAIR_POSE);this.go('doze');}
  }else if(this.phase==='doze'){if(this.elapsed>=SEAT_TIMES.doze){this.go('gone');g.emit('seatAsleep');}}
 }
}
// ACT 2, over the chair, in the title's own letters and colours.
export function drawSeatMarker(c,g,time,still=false){
 const seat=g.story?.seat,show=g.interior==='home'?seat?.marker||0:0;if(!show)return;
 const x=HOME_ARMCHAIR.x+HOME_ARMCHAIR.w/2,y=HOME_ARMCHAIR.y+HOME_ARMCHAIR.h/2,beat=still?.5:.5+.5*Math.sin(time*3.1);
 c.save();c.globalAlpha=show;
 for(const [color,r,w] of [['#ff6f9f',46+beat*5,3.4],['#77ded8',53+(1-beat)*5,2.2]]){c.strokeStyle=color;c.lineWidth=w;c.globalAlpha=show*(.55+.4*(color==='#ff6f9f'?beat:1-beat));c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();}
 c.globalAlpha=show;const w=74*(1+beat*.07);actTwo(c,x,y-(still?0:Math.sin(time*1.55)*2),w,{glow:16*ACT_W/74,pulse:beat});c.restore();
}
// The same borough, six months on: everything is kept, and winter begins.
export function actTwoSave(snapshot){
 const s=JSON.parse(JSON.stringify(snapshot));delete s.family;
 Object.assign(s,{act:2,worldMinutes:600,interior:null,insideShop:false,inCar:false,onBike:false,wanted:0,player:{x:HOME.x,y:HOME.y+35,a:Math.PI/2,walk:0}});
 s.story={...s.story,two:{phase:'dig',passed:[],said:{}}};delete s.story.seat;return putAway(s);
}
export const SEAT_SPLASH={id:'act-one',typeLabel:'ACT 1 COMPLETE',name:'Irthlingborough is all yours',added:'KEEP EXPLORING',story:false,
 text:'Everything you haven’t done yet is still out there, all the way to 100%.',
 picture:'<svg viewBox="0 0 250 150" role="img" aria-label="The borough’s rooftops at sunset"><defs><linearGradient id="keepSky" x2="0" y2="1"><stop offset="0" stop-color="#4b3f78"/><stop offset=".55" stop-color="#e07f9a"/><stop offset="1" stop-color="#ffc98a"/></linearGradient></defs><rect width="250" height="150" rx="12" fill="url(#keepSky)"/><circle cx="168" cy="92" r="24" fill="#ffe7b0"/><path d="M0 104l40-12 42 10 46-14 50 14 72-16v64H0z" fill="#7a5f86"/><g fill="#2b2440"><path d="M96 118V62l9-34 9 34v56z"/><path d="M0 118h30V98l16-14 16 14v20h16v-12l14-12 14 12v12h26V96l18-15 18 15v22h14v-16l16-13 16 13v16h36v32H0z"/></g><g fill="#ffd17d"><path d="M38 102h7v8h-7zM86 110h6v7h-6zM149 100h8v9h-8zM197 106h7v8h-7zM102 74h6v9h-6z"/></g></svg>'};
export const OPEN_SPLASH={id:'act-two',typeLabel:'100% COMPLETE',name:'ACT 2 UNLOCKED',added:'WINTER IS COMING',story:false,
 text:'When you’re ready for what’s next, head home and take a seat.',
 picture:'<svg viewBox="0 0 250 150" role="img" aria-label="The armchair at home"><defs><radialGradient id="seatGlow"><stop offset="0" stop-color="#ff8fab" stop-opacity=".55"/><stop offset=".6" stop-color="#77ded8" stop-opacity=".22"/><stop offset="1" stop-color="#77ded8" stop-opacity="0"/></radialGradient></defs><ellipse cx="125" cy="76" rx="122" ry="74" fill="url(#seatGlow)"/><ellipse cx="125" cy="132" rx="66" ry="9" fill="#140f2455"/><g stroke="#2b2440" stroke-width="4" stroke-linejoin="round"><path d="M80 118l-5 15h10l5-13zM170 118l5 15h-10l-5-13z" fill="#6b4a3a"/><path d="M82 34q0-20 22-20h42q22 0 22 20v54H82z" fill="#8e9eae"/><path d="M92 80h66v26H92z" fill="#b7bdc2"/><path d="M58 66q0-14 15-14t15 14v52q0 6-6 6H64q-6 0-6-6zM162 66q0-14 15-14t15 14v52q0 6-6 6h-18q-6 0-6-6z" fill="#9eaec0"/><path d="M88 102h74v20H88z" fill="#71839b"/></g><g fill="#61728a"><circle cx="109" cy="40" r="2.6"/><circle cx="125" cy="34" r="2.6"/><circle cx="141" cy="40" r="2.6"/><circle cx="117" cy="56" r="2.6"/><circle cx="133" cy="56" r="2.6"/></g></svg>'};
// The black screen between the acts. It waits for a tap, because after a
// reload a phone will not make a sound until it has had one.
export function laterCard(parent,onTap,{reduced=false}={}){
 const el=document.createElement('button');el.type='button';el.className='a2-dark on';el.innerHTML='<div><span>Six months later…</span><small>TAP TO CONTINUE</small></div>';parent.append(el);
 document.documentElement.classList.remove('a2-arriving');let ready=false,done=false;
 setTimeout(()=>el.classList.add('said'),reduced?0:450);setTimeout(()=>{ready=true;el.classList.add('ready');el.focus({preventScroll:true});},reduced?500:2300);
 el.onclick=()=>{if(!ready||done)return;done=true;onTap();el.classList.remove('said','ready');setTimeout(()=>el.classList.remove('on'),reduced?0:900);setTimeout(()=>el.remove(),reduced?50:2700);};
 return el;
}
