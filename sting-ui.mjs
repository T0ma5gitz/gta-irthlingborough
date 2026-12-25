// Mission-specific presentation. The mission owns all clocks/checkpoints; this
// view only paints them and reports deliberate player acknowledgements.
export const STING_CREDITS_SECONDS=44;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const stingClockText=seconds=>{const n=Math.max(0,Number.isFinite(seconds)?seconds:0);return '00:'+n.toFixed(1).padStart(4,'0');};
const html=`<section id="stingPrompt" class="screen sting-prompt-screen" role="dialog" aria-modal="true" aria-labelledby="stingPromptTitle" tabindex="-1" hidden><article class="sting-prompt-card"><span class="sting-kicker">THE STING / LAST ORDERS</span><h2 id="stingPromptTitle"></h2><div class="sting-vehicle-scene" aria-hidden="true"><span class="sting-driveway"></span><canvas id="stingPromptVehicle" width="520" height="260"></canvas></div><p id="stingPromptText"></p><button id="stingPromptDismiss" class="primary" type="button">LET’S GO →</button></article></section><aside id="stingChallengeHud" class="sting-challenge-hud" aria-live="off" hidden><div id="stingBossHud" hidden><div class="sting-boss-track" role="progressbar" aria-label="Criminal vehicle health" aria-valuemin="0" aria-valuemax="100"><i></i></div></div><div id="stingTimerHud" role="timer" aria-label="Time left to reach home" hidden><span>DAD’S ALMOST HOME</span><strong>00:40.0</strong></div></aside><section id="stingCredits" class="screen sting-credits" aria-label="GTA Irthlingborough ending credits" tabindex="-1" hidden><div class="sting-credit-sun" aria-hidden="true"></div><div class="sting-credit-grid" aria-hidden="true"></div><header><p>A WARDSTAR GAMES STORY</p><img class="sting-credits-logo" src="./assets/game-logo.png" alt="Grand Theft Auto: Irthlingborough"></header><div class="sting-credit-window"><div class="sting-credit-roll"><p class="sting-credit-overline">STARRING</p><p>Charlie <small>THE DRIVER</small></p><p>Lewis <small>FRONT SEAT COMMENTARY</small></p><p>Isaac <small>TECHNICAL DIFFICULTIES</small></p><p>Grandma <small>RETIRED. APPARENTLY.</small></p><p>Dad <small>BACK FROM GERMANY</small></p><p class="sting-credit-overline">FEATURING</p><p>Pookie <small>PARTNER IN CRIME</small></p><p>The Borough <small>AND EVERYONE WHO CALLS IT HOME</small></p><p class="sting-credit-overline">CASTING</p><p>Dad</p><p class="sting-credit-overline">ORIGINAL SCORE</p><p>Dad</p><p class="sting-credit-overline">COSTUME DESIGN</p><p>Dad</p><p class="sting-credit-overline">EDITOR</p><p>Dad</p><p class="sting-credit-overline">PRODUCTION DESIGN</p><p>Dad</p><p class="sting-credit-overline">ENVIRONMENT ARTIST</p><p>Dad</p><p class="sting-credit-overline">CINEMATOGRAPHY</p><p>Dad</p><p class="sting-credit-overline">EXECUTIVE PRODUCER</p><p>Dad</p><p class="sting-credit-overline">WRITING</p><p>Dad</p><p class="sting-credit-overline">DIRECTOR</p><p>Dad</p><p class="sting-credit-overline">SPECIAL THANKS TO</p><p>Codex</p><p class="sting-credit-finale">Thanks for playing.</p></div></div><footer><b>THE STORY ENDS.</b><span>THE BOROUGH IS STILL YOURS.</span></footer></section>`;
export class StingUI {
 constructor({parent=document.body,onDismiss,onCreditsDone,picture}={}){this.api={onDismiss,onCreditsDone,picture};const host=document.createElement('div');host.className='sting-ui-root';host.innerHTML=html;parent.append(host);this.root=host;this.prompt=host.querySelector('#stingPrompt');this.hud=host.querySelector('#stingChallengeHud');this.creditScreen=host.querySelector('#stingCredits');host.querySelector('#stingPromptDismiss').onclick=()=>this.dismiss();this.promptKind=null;this.creditElapsed=0;this.creditCallback=null;this.timerDock=null;this.timerViewport=null;}
 get promptOpen(){return !!this.promptKind;}
 get creditsOpen(){return !this.creditScreen.hidden;}
 showPrompt({kind='hurry',title='HURRY HOME!',text='Get Gertrude fixed along the way!',vehicle}={}){this.promptKind=kind;this.prompt.dataset.kind=kind;this.prompt.querySelector('#stingPromptTitle').textContent=title;this.prompt.querySelector('#stingPromptText').textContent=text;const canvas=this.prompt.querySelector('#stingPromptVehicle');this.api.picture?.(canvas,vehicle?.type||'rs3',null,kind==='parking'?100:vehicle?.hp??28);this.prompt.querySelector('#stingPromptDismiss').textContent=kind==='parking'?'BACK TO PARKING →':kind==='launch'?'READY TO LAUNCH →':'LET’S GO →';this.prompt.hidden=false;this.hud.hidden=kind!=='parking';this.prompt.querySelector('#stingPromptDismiss').focus();}
 dismiss(){if(!this.promptOpen)return false;const kind=this.promptKind;if(this.api.onDismiss?.(kind)===false)return false;this.hidePrompt();return true;}
 hidePrompt(){this.promptKind=null;this.prompt.hidden=true;}
 render(g,{visible=true,boss=null,remaining=null,camera=null,width=window.innerWidth,height=window.innerHeight,shake={x:0,y:0}}={}){
  const mission=g?.story?.sting,s=mission?.state,presenting=mission?.timerPresenting;
  if(presenting)remaining=s.remaining;
  document.body?.classList?.toggle('sting-countdown',remaining!==null&&visible);
  const bossEl=this.root.querySelector('#stingBossHud'),timer=this.root.querySelector('#stingTimerHud');
  this.hud.hidden=!visible||(!boss&&remaining===null)||this.creditsOpen||this.promptOpen&&this.promptKind!=='parking';bossEl.hidden=!boss;timer.hidden=remaining===null;
  this.hud.dataset.mode=boss?'boss':'timer';this.hud.dataset.warning=String(this.promptKind==='parking');
  if(boss&&camera){
   const hp=clamp(boss.hp??100,0,100),track=bossEl.querySelector('.sting-boss-track');track.setAttribute('aria-valuenow',String(Math.round(hp)));track.querySelector('i').style.width=hp+'%';track.dataset.critical=String(hp<=25);
   // The top edge of the rotated body, plus a fixed visual gap. No edge clamp.
   const extent=(Math.abs(Math.sin(boss.a||0))*38+Math.abs(Math.cos(boss.a||0))*18)*camera.zoom;
   Object.assign(this.hud.style,{left:(width/2+(boss.x-camera.x)*camera.zoom+(shake.x||0))+'px',top:(height/2+(boss.y-camera.y)*camera.zoom+(shake.y||0)-extent-13)+'px',transform:'translate(-50%,-100%)',opacity:'1'});
  }
  if(remaining!==null){
   timer.querySelector('strong').textContent=stingClockText(remaining);timer.dataset.running=String(!!mission?.timed);timer.setAttribute('aria-label',Math.ceil(Math.max(0,remaining))+' seconds left to reach home');
   this.positionTimer(g,camera,width,height);
   const intro=s.phase==='timer-intro',t=s.elapsed,settle=clamp((t-1.8)/.8,0,1),ease=settle*settle*(3-2*settle),dock=this.timerDock;
   this.hud.dataset.intro=String(intro);this.hud.dataset.launch=String(s.phase==='launch-ready');
   if(intro){const x=width/2+(dock.x+66-width/2)*ease,y=height/2+(dock.y+25-height/2)*ease;
    Object.assign(this.hud.style,{left:x+'px',top:y+'px',transform:'translate(-50%,-50%) scale('+(Math.min(2.8,(width-28)/132)-(Math.min(2.8,(width-28)/132)-1)*ease)+')',opacity:t<1.8&&Math.floor(t/.3)%2===1?'0':'1'});
   }else Object.assign(this.hud.style,{left:dock.x+'px',top:dock.y+'px',transform:'none',opacity:'1'});
  }
 }
 positionTimer(g,camera,w,h){
  const key=w+'x'+h;
  // Only a real viewport change may redock. Dialogues, actors and transient
  // notifications never influence this position once the intro has settled.
  if(this.timerDock&&this.timerViewport===key)return;
  const el=document.getElementById?.('mapDock'),rect=el?.getBoundingClientRect(),style=el&&document.defaultView?.getComputedStyle(el);
  const css=style&&Number.isFinite(parseFloat(style.top))&&Number.isFinite(parseFloat(style.height))?{right:w-parseFloat(style.right),bottom:parseFloat(style.top)+parseFloat(style.height)}:null;
  const map=rect?.width>0&&rect?.height>0?rect:css||{right:w-(w<=650?14:h<=650?21:24),bottom:h<=500&&w>h?(w<=650?148:144):w<=650?172:207};
  this.timerViewport=key;this.timerDock={x:map.right-132,y:map.bottom+10};
  document.documentElement?.style?.setProperty('--sting-clock-y',this.timerDock.y+'px');
 }

 startCredits({elapsed=0,onDone}={}){this.hidePrompt();this.hud.hidden=true;this.creditElapsed=clamp(elapsed,0,STING_CREDITS_SECONDS);this.creditCallback=onDone;this.creditScreen.hidden=false;this.paintCredits();this.creditScreen.focus();}
 paintCredits(){const t=clamp(this.creditElapsed/STING_CREDITS_SECONDS,0,1),roll=this.creditScreen.querySelector('.sting-credit-roll'),viewport=this.creditScreen.querySelector('.sting-credit-window');roll.style.transform='translateY('+(viewport.clientHeight*.65-t*(roll.scrollHeight+viewport.clientHeight*.5))+'px)';this.creditScreen.style.opacity=String(Math.min(1,this.creditElapsed/.65,(STING_CREDITS_SECONDS-this.creditElapsed)/1.2));}
 stepCredits(dt,visible=true){if(!this.creditsOpen||!visible)return;this.creditElapsed=Math.min(STING_CREDITS_SECONDS,this.creditElapsed+Math.max(0,dt));this.paintCredits();if(this.creditElapsed>=STING_CREDITS_SECONDS){const done=this.creditCallback||this.api.onCreditsDone;this.stopCredits();done?.();}}
 stopCredits(){this.creditScreen.hidden=true;this.creditCallback=null;}
 reset(){this.hidePrompt();this.hud.hidden=true;this.stopCredits();this.timerDock=null;this.timerViewport=null;document.body?.classList?.remove('sting-countdown');}
}
