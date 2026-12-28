// Version 2.0.10 presentation layer. Everything here is display-only: it reads
// game state and never changes story, mission, input or save state.

const MISSION_TITLES=['','The Ball','A Familiar Car','Following the Trail','Grand Theft Audi','The Sting'];
const ACT_TWO_TITLES=['','Visiting Time','You Alright, Larry?','Do Not Pull','A Day at the Pod'];
const TITLE_SECONDS=4.6,DIP_SECONDS=.5,BAR_RELEASE_SECONDS=1,METER_SECONDS=5.2;
// Five missions (10+5+20+15+25) and three odd jobs (5 each). Display scale only.
export const RESPECT_MAX=90,RESPECT_MILESTONE=15;

// Which story mission is running right now (0 = none).
export function runningMission(g){
 const s=g?.story;if(!s)return 0;if(s.two)return s.two.mission?20+s.two.mission:0;
 if(s.phase!=='complete')return s.active?1:0;
 if(s.fifth)return s.sting.active?5:0;
 if(s.fourth)return s.audi.active?4:0;
 if(s.third)return s.trail.active?3:0;
 return s.followup.active?2:0;
}

const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);

export class Presentation{
 constructor(host,before){
  const make=(cls,html='')=>{const el=document.createElement('div');el.className=cls;el.innerHTML=html;el.setAttribute('aria-hidden','true');host.insertBefore(el,before);return el;};
  this.bars=[make('cine-bar cine-top'),make('cine-bar cine-bottom')];
  this.card=make('v2-title','<small></small><strong></strong>');
  this.card.removeAttribute('aria-hidden');this.card.setAttribute('role','status');this.card.setAttribute('aria-live','polite');
  this.dip=make('scene-dip');
  this.meter=make('v2-respect','<span>RESPECT</span><div class="v2-respect-track"><div class="v2-respect-fill"></div><i title="Whilton Mill"></i></div><b></b><small></small>');
  this.meter.querySelector('i').style.left=(100*RESPECT_MILESTONE/RESPECT_MAX)+'%';
  this.respect=null;this.meterQueue=null;this.meterAge=-1;
  this.game=null;this.bar=0;this.barTarget=0;this.barRelease=0;this.mission=0;this.pending=0;this.cardAge=-1;this.dipLeft=0;this.reduced=false;
  this.render(0,0);
 }
 // A new or loaded game re-baselines silently, so loading a save mid-mission
 // never replays a title card.
 adopt(g){this.game=g;this.mission=runningMission(g);this.pending=this.mission===1&&["opening","opening-dialog"].includes(g.story.phase)?1:0;this.cardAge=-1;this.dipLeft=0;this.bar=0;this.barTarget=0;this.barRelease=0;this.respect=respectOf(g);this.meterQueue=null;this.meterAge=-1;this.render(0,0);}
 hide(){this.bar=0;this.barTarget=0;this.cardAge=-1;this.dipLeft=0;if(this.meterAge>=0)this.meterAge=-1;this.render(0,0);}
 sceneChanged(){if(!this.reduced)this.dipLeft=DIP_SECONDS;}
 step(dt,{g,playing,clear,toast=false,reduced,audio,cutscene=false}){
  this.reduced=reduced;
  if(g!==this.game)return this.adopt(g);
  const now=runningMission(g);
  if(now!==this.mission){if(now>this.mission)this.pending=now;else if(!now)this.pending=0;this.mission=now;}
  // Wait for a clear screen (no dialogue, phone or cutscene lock) before titling.
  if(this.pending&&playing&&clear&&this.cardAge<0){
   const n=this.pending;this.pending=0;this.cardAge=0;
   this.card.querySelector('small').textContent=n>20?'ACT 2 · MISSION '+(n-20):'MISSION '+n;
   this.card.querySelector('strong').textContent=n>20?ACT_TWO_TITLES[n-20]:MISSION_TITLES[n];
  }
  if(this.cardAge>=0&&playing){this.cardAge+=dt;if(this.cardAge>TITLE_SECONDS)this.cardAge=-1;}
  // Respect: animate from the old total to the new one once the screen is clear.
  const respect=respectOf(g);
  if(respect!==this.respect){if(respect>this.respect)this.meterQueue={from:this.meterQueue?.from??this.respect,to:respect};this.respect=respect;}
  if(this.meterQueue&&this.meterAge<0&&playing&&clear&&!toast&&this.cardAge<0){this.meterRun=this.meterQueue;this.meterQueue=null;this.meterAge=0;this.meterNote=null;this.meterSounds=0;}
  if(this.meterAge>=0&&playing){this.meterAge+=dt;this.meterStep(audio);if(this.meterAge>METER_SECONDS)this.meterAge=-1;}
  if(this.dipLeft>0)this.dipLeft=Math.max(0,this.dipLeft-dt);
  const t=this.cardAge,card=t<0?0:Math.min(ease(t/.45),ease((TITLE_SECONDS-t)/.6));
  // Scripted scenes (camera pans, staged walks) ease letterbox bars in and out.
  // cutscene: true/false, or null to hold through in-between screens (portrait
  // loading, tutorials, phone, laptop). Bars only retract once control has been
  // back for a full second, so short gaps between beats never rubber-band them.
  if(cutscene===true){this.barTarget=1;this.barRelease=0;}
  else if(cutscene===false&&this.barTarget){this.barRelease+=dt;if(this.barRelease>=BAR_RELEASE_SECONDS)this.barTarget=0;}
  const want=this.barTarget||0;this.bar+=Math.sign(want-this.bar)*Math.min(Math.abs(want-this.bar),dt/.55);
  this.render(card,this.dipLeft/DIP_SECONDS);
 }
 meterStep(audio){
  const {from,to}=this.meterRun,t=this.meterAge,k=ease((t-.5)/1.4),value=Math.round(from+(to-from)*k);
  const show=Math.min(ease(t/.35),ease((METER_SECONDS-t)/.5));
  const m=this.meter;m.hidden=show<=0;m.style.opacity=String(show);
  m.querySelector('.v2-respect-fill').style.width=Math.min(100,100*value/RESPECT_MAX)+'%';
  m.querySelector('b').textContent=value+' / '+RESPECT_MAX;
  const crossed=from<RESPECT_MILESTONE&&to>=RESPECT_MILESTONE,max=to>=RESPECT_MAX;
  if(t>=1.9&&!this.meterNote){
   this.meterNote=max?'MAXIMUM RESPECT':crossed?'Whilton Mill will let you race now':'+'+(to-from);
   m.querySelector('small').textContent=this.meterNote;m.dataset.state=max?'max':crossed?'milestone':'gain';
   if(max||crossed)chime(audio,max);
  }else if(t<1.9){m.querySelector('small').textContent='+'+(to-from);m.dataset.state='filling';}
  // Soft ticks while the bar fills.
  const ticks=Math.min(8,to-from);
  while(this.meterSounds<ticks&&k>=(this.meterSounds+1)/ticks){tick(audio,this.meterSounds++);}
 }
 render(card,dip){
  const bars=this.reduced?0:Math.max(card,ease(this.bar||0));
  this.bars[0].style.transform='translateY('+(-100+100*bars)+'%)';
  this.bars[1].style.transform='translateY('+(100-100*bars)+'%)';
  for(const b of this.bars)b.hidden=bars<=0;
  this.card.hidden=card<=0;this.card.style.opacity=String(card);
  this.card.style.setProperty('--slide',((1-card)*28).toFixed(1)+'px');
  if(this.meterAge<0)this.meter.hidden=true;
  this.dip.hidden=dip<=0;this.dip.style.opacity=String(ease(dip));
 }
}

const respectOf=g=>Number(g?.adventure?.data?.respect)||0;
function note(audio,midi,at,length,level,type='triangle'){
 const o=audio.ctx.createOscillator(),v=audio.ctx.createGain();
 o.type=type;o.frequency.value=440*2**((midi-69)/12);
 v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(level,at+.012);v.gain.exponentialRampToValueAtTime(.001,at+length);
 o.connect(v);v.connect(audio.sfx);o.start(at);o.stop(at+length+.02);o.onended=()=>{o.disconnect();v.disconnect();};
}
function tick(audio,i){if(!audio?.ctx||!audio.sfx||audio.ctx.state!=='running')return;note(audio,76+i%5*2,audio.ctx.currentTime,.09,.045,'sine');}
// A short celebratory phrase for reaching Whilton Mill's 15 and for maximum Respect.
function chime(audio,big){
 if(!audio?.ctx||!audio.sfx||audio.ctx.state!=='running')return;
 const t=audio.ctx.currentTime+.02,notes=big?[72,76,79,84,79,84,88]:[72,76,79,84];
 notes.forEach((n,i)=>{note(audio,n,t+i*.11,.38,.14);note(audio,n-12,t+i*.11,.3,.05,'sine');});
}
