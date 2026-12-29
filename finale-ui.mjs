// Two things that live in the page rather than on the canvas: a very convincing
// BUSTED, and the credits for Act 2.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const ACT_TWO_CREDITS_SECONDS=64;
const row=(who,what)=>`<p>${who}${what?` <small>${what}</small>`:''}</p>`,head=t=>`<p class="sting-credit-overline">${t}</p>`;
const ROLL=head('STARRING')+row('Charlie','THE REAL PODMASTER')+row('Lewis','FIREWORKS TECHNICIAN')+row('Isaac','ELECTRICAL ENGINEER')+row('Grandma','GOOD BEHAVIOUR')+row('Dad','DIDN’T MISS ANYTHING')
 +head('FEATURING')+row('Pookie','PARTNER IN CRIME')+row('The Podfather','SECOND PLACE')+row('Dave and Steve','NIGHT SHIFT')+row('The Borough','AND EVERYONE WHO CALLS IT HOME')
 +['CASTING','ORIGINAL SCORE','COSTUME DESIGN','EDITOR','PRODUCTION DESIGN','ENVIRONMENT ARTIST','CINEMATOGRAPHY','EXECUTIVE PRODUCER','WRITING','DIRECTOR'].map(t=>head(t)+row('Dad')).join('')
 +head('SPECIAL THANKS TO')+row('Claude')+row('Larry');
export class FinaleUI{
 constructor({parent,onCreditsDone,reduced}){
  Object.assign(this,{onCreditsDone,reduced});const b=this.busted=document.createElement('section');b.className='busted-screen fake-busted';b.hidden=true;b.setAttribute('aria-label','Busted');
  b.innerHTML='<div class="busted-stripe"><p>NENE VALLEY POLICE</p><h2 aria-label="Busted">'+[...'BUSTED'].map(l=>`<i>${l}</i>`).join('')+'</h2><span>NICE TRY, GRANDMA</span></div>';parent.append(b);this.letters=[...b.querySelectorAll('i')];this.stripe=b.firstChild;this.rest=[b.querySelector('p'),b.querySelector('span')];
  const s=this.screen=document.createElement('section');s.id='actTwoCredits';s.className='screen sting-credits act-two-credits';s.hidden=true;s.tabIndex=-1;s.setAttribute('aria-label','Grand Theft Grandma ending credits');
  s.innerHTML='<div class="sting-credit-sun" aria-hidden="true"></div><div class="sting-credit-grid" aria-hidden="true"></div><header><p>ACT 2: GRAND THEFT GRANDMA</p><img class="sting-credits-logo" src="./assets/game-logo.png" alt="Grand Theft Auto: Irthlingborough"></header><div class="sting-credit-window"><div class="sting-credit-roll">'+ROLL+'<p class="sting-credit-finale">Thanks for playing.</p></div></div><footer><b>THE STORY ENDS.</b><span>THE BOROUGH IS STILL YOURS.</span></footer>';parent.append(s);this.t=0;
 }
 // Slow, then stopped, then in a great many pieces.
 paint(look){
  const b=this.busted;if(!look||look.burst&&look.t-4-look.burst>1.5){if(!b.hidden){b.hidden=true;}return;}b.hidden=false;const inn=clamp(look.t/.55),u=look.burst?look.t-4-look.burst:0,grey=look.burst?clamp(1-u/.8):clamp(look.t/.35);
  b.style.backdropFilter=b.style.webkitBackdropFilter=`grayscale(${grey}) contrast(${1+.14*grey})`;b.style.background=`linear-gradient(rgba(23,20,36,${.2*grey}),rgba(37,19,45,${.42*grey}))`;
  this.stripe.style.background=`linear-gradient(90deg,transparent,rgba(27,16,44,${.73*grey*inn}) 25%,rgba(27,16,44,${.73*grey*inn}) 75%,transparent)`;this.stripe.style.borderColor=`rgba(255,192,207,${.2*grey*inn})`;
  for(const p of this.rest)p.style.opacity=String(look.burst?Math.max(0,1-u*7):clamp((look.t-.45)/.4));
  this.letters.forEach((el,i)=>{if(!look.burst){const k=1+(1-inn)**3*1.4+Math.min(.09,look.t*.02);el.style.transform=`scale(${k})`;el.style.opacity=String(inn);return;}
   const s=i-2.5,f=1-Math.exp(-u*3.3),x=s*(170+30*Math.abs(s))*f+(i%2?34:-26)*f,y=(i%2?-1:1)*(130+i*24)*f+430*u*u,r=(i%2?1:-1)*(260+i*70)*f;el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${1.09+f*(i%3?.6:1.7)})`;el.style.opacity=String(clamp(1.45-u*1.15));});
 }
 get creditsOpen(){return !this.screen.hidden;}
 startCredits(){this.t=0;this.screen.hidden=false;this.paintCredits();this.screen.focus();}
 paintCredits(){const t=clamp(this.t/ACT_TWO_CREDITS_SECONDS),roll=this.screen.querySelector('.sting-credit-roll'),v=this.screen.querySelector('.sting-credit-window');roll.style.transform='translateY('+(v.clientHeight*.65-t*(roll.scrollHeight+v.clientHeight*.32))+'px)';this.screen.style.opacity=String(Math.min(1,this.t/.8,(ACT_TWO_CREDITS_SECONDS-this.t)/1.6));}
 stepCredits(dt){if(!this.creditsOpen)return;this.t=Math.min(ACT_TWO_CREDITS_SECONDS,this.t+Math.max(0,dt));this.paintCredits();if(this.t>=ACT_TWO_CREDITS_SECONDS){this.screen.hidden=true;this.onCreditsDone?.();}}
 reset(){this.busted.hidden=true;this.screen.hidden=true;}
}
