// Two things that live in the page rather than on the canvas: a very convincing
// BUSTED, and the credits for Act 2.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
import {titles} from './incident-art.mjs?v=128';
import {impactScale} from './recovery-view.mjs?v=128';
// Where each letter starts and stops in the real thing.
const INK=[611,403,450,134],CUTS=[0,78.5,151,221.5,298.5,371,450];
export const ACT_TWO_CREDITS_SECONDS=64;
const row=(who,what)=>`<p>${who}${what?` <small>${what}</small>`:''}</p>`,head=t=>`<p class="sting-credit-overline">${t}</p>`;
const ROLL=head('STARRING')+row('Charlie','THE REAL PODMASTER')+row('Lewis','FIREWORKS TECHNICIAN')+row('Isaac','ELECTRICAL ENGINEER')+row('Grandma','GOOD BEHAVIOUR')+row('Dad','DIDN’T MISS ANYTHING')
 +head('FEATURING')+row('Pookie','PARTNER IN CRIME')+row('The Podfather','SECOND PLACE')+row('Dave and Steve','NIGHT SHIFT')+row('The Borough','AND EVERYONE WHO CALLS IT HOME')
 +['CASTING','ORIGINAL SCORE','COSTUME DESIGN','EDITOR','PRODUCTION DESIGN','ENVIRONMENT ARTIST','CINEMATOGRAPHY','EXECUTIVE PRODUCER','WRITING','DIRECTOR'].map(t=>head(t)+row('Dad')).join('')
 +head('PROGRAMMING')+row('Claude')+head('SPECIAL THANKS TO')+row('Larry');
export class FinaleUI{
 constructor({parent,canvas,onCreditsDone,reduced}){
  Object.assign(this,{canvas,onCreditsDone,reduced});const b=this.busted=document.createElement('section');b.className='fake-busted';b.hidden=true;b.setAttribute('aria-label','Busted');
  // The same artwork as every other arrest, but in six pieces.
  const word=this.word=document.createElement('div'),[x,y,w,h]=INK;word.style.aspectRatio=w+'/'+h;this.letters=CUTS.slice(0,-1).map((from,i)=>{const n=CUTS[i+1]-from,d=document.createElement('i'),img=document.createElement('img');d.style.cssText=`left:${from/w*100}%;width:${n/w*100}%`;img.src=titles.busted;img.alt='';img.style.cssText=`width:${1672/n*100}%;left:${-(x+from)/n*100}%;top:${-y/h*100}%`;d.append(img);word.append(d);return d;});b.append(word);parent.append(b);
  const t=this.card=document.createElement('section');t.className='next-sunday';t.hidden=true;t.setAttribute('role','status');parent.append(t);
  const s=this.screen=document.createElement('section');s.id='actTwoCredits';s.className='screen sting-credits act-two-credits';s.hidden=true;s.tabIndex=-1;s.setAttribute('aria-label','Grand Theft Grandma ending credits');
  s.innerHTML='<div class="sting-credit-sun" aria-hidden="true"></div><div class="sting-credit-grid" aria-hidden="true"></div><header><p>ACT 2: GRAND THEFT GRANDMA</p><img class="sting-credits-logo" src="./assets/game-logo.png" alt="Grand Theft Auto: Irthlingborough"></header><div class="sting-credit-window"><div class="sting-credit-roll">'+ROLL+'<p class="sting-credit-finale">Thanks for playing.</p></div></div><footer><b>THE STORY ENDS.</b><span>THE BOROUGH IS STILL YOURS.</span></footer>';parent.append(s);this.t=0;
 }
 // Slow, then stopped, then in a great many pieces.
 paint(look){
  const b=this.busted,u=look?.burst??0;if(this.grey!==(look?.grey||0)){this.grey=look?.grey||0;this.canvas.style.filter=this.grey>.004?'grayscale('+this.grey.toFixed(3)+')':'';}
  if(!look||look.t<2||u>1.6){if(!b.hidden)b.hidden=true;return;}b.hidden=false;
  // It lands exactly as the real one does, then makes room for whoever is coming.
  const tall=innerHeight>innerWidth,k=look.shift||0,scale=(this.reduced?.()?1:impactScale(look.t-2))*(1-(tall?0:.24)*k);this.word.style.transform=`translateY(${(tall?.21:.31)*innerHeight*k}px) scale(${scale})`;
  this.letters.forEach((el,i)=>{if(look.burst==null){el.style.transform='';el.style.opacity='1';return;}
   const s=i-2.5,f=1-Math.exp(-u*3.3),x=s*(170+30*Math.abs(s))*f+(i%2?34:-26)*f,y=(i%2?-1:1)*(130+i*24)*f+430*u*u,r=(i%2?1:-1)*(260+i*70)*f;el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${1+f*(i%3?.6:1.7)})`;el.style.opacity=String(clamp(1.45-u*1.15));});
 }
 caption(c){const t=this.card;if(!c){if(!t.hidden)t.hidden=true;return;}t.hidden=false;if(this.typed!==c.text){this.typed=c.text;const p=document.createElement('p'),rest=document.createElement('i');rest.textContent=c.full.slice(c.text.length);p.append(c.text,rest);t.replaceChildren(p);}t.style.opacity=String(c.alpha);}
 get creditsOpen(){return !this.screen.hidden;}
 startCredits(){this.t=0;this.screen.hidden=false;this.paintCredits();this.screen.focus();}
 paintCredits(){const t=clamp(this.t/ACT_TWO_CREDITS_SECONDS),roll=this.screen.querySelector('.sting-credit-roll'),v=this.screen.querySelector('.sting-credit-window');roll.style.transform='translateY('+(v.clientHeight*.65-t*(roll.scrollHeight+v.clientHeight*.32))+'px)';this.screen.style.opacity=String(Math.min(1,this.t/.8,(ACT_TWO_CREDITS_SECONDS-this.t)/1.6));}
 stepCredits(dt){if(!this.creditsOpen)return;this.t=Math.min(ACT_TWO_CREDITS_SECONDS,this.t+Math.max(0,dt));this.paintCredits();if(this.t>=ACT_TWO_CREDITS_SECONDS){this.screen.hidden=true;this.onCreditsDone?.();}}
 reset(){this.busted.hidden=this.card.hidden=true;this.screen.hidden=true;}
}
