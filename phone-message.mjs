import {liftPhone,lowerPhone} from './phone-lift.mjs?v=107';
export const MESSAGE_HISTORY=[{sender:'Lewis',text:'Can I go on your PlayStation bruh? 😎 '},{sender:'Charlie',text:'😩 only if I can go on your VR…'}];
export const PHONE_REPLY='On it',MESSAGE_DELAY=1,TYPE_INTERVAL=.075,SEND_SECONDS=.24;
const stages=['waiting','ready','typing','draft','sending','sent'];
export function messageState(raw,reply=PHONE_REPLY){const stage=stages.includes(raw?.stage)?raw.stage:'waiting';return {stage,elapsed:Number.isFinite(raw?.elapsed)?Math.max(0,Math.min(4,raw.elapsed)):0,received:raw?.received===true||stage!=='waiting',reply:['draft','sent','sending'].includes(stage)?reply:stage==='typing'?reply.slice(0,Math.min(reply.length,raw?.reply?.length||0)):''};}
export function beginReply(state){if(state.stage!=='ready')return false;state.stage='typing';state.elapsed=0;state.reply='';return true;}
export function sendReply(state){if(state.stage!=='draft')return false;state.stage='sending';state.elapsed=0;return true;}
export function advanceMessage(state,dt,reply=PHONE_REPLY){const events=[];if(!Number.isFinite(dt)||dt<0||['ready','draft','sent'].includes(state.stage))return events;state.elapsed+=dt;
 if(state.stage==='waiting'&&state.elapsed>=MESSAGE_DELAY-1e-8){state.stage='ready';state.elapsed=0;if(!state.received){state.received=true;events.push('phoneText');}events.push('save');}
 else if(state.stage==='typing'){const chars=Math.min(reply.length,Math.floor((state.elapsed+1e-8)/TYPE_INTERVAL));if(chars>state.reply.length){state.reply=reply.slice(0,chars);events.push('phoneTyping','save');}if(chars===reply.length){state.stage='draft';state.elapsed=0;events.push('save');}}
 else if(state.stage==='sending'&&state.elapsed>=SEND_SECONDS-1e-8){state.stage='sent';state.elapsed=0;events.push('save');}return events;
}
export function canOpenPhone({overlay='game',dialog=false,important=0,cinematic=false,missionPassed=false,banner=false,waitingSpeech=false}={}){return overlay==='game'&&!dialog&&!important&&!cinematic&&!missionPassed&&!banner&&!waitingSpeech;}
// Written narrative interaction. No stage or elapsed time ever dismisses it.
export class PhoneMessage {
 constructor(element,api={}){this.element=element;this.api=api;this.panel=element.querySelector(".message-phone");this.keyboard=element.querySelector('#phoneKeyboard');this.sendButton=element.querySelector('#phoneSend');this.dismissButton=element.querySelector('#phoneDismiss');this.keyboard.onclick=()=>this.reply();
  const composer=element.querySelector('#phoneComposer');
  composer.onclick=e=>{if(this.state?.stage==='ready'&&!this.sendButton.contains?.(e.target))this.reply();};
  composer.onkeydown=e=>{if(e.target===composer&&['Enter',' '].includes(e.key)){e.preventDefault();this.reply();}};
  this.sendButton.onclick=()=>this.send();this.dismissButton.onclick=()=>this.dismiss();this.thread=element.querySelector('#phoneThread');this.originalAnchor=this.thread.style?.overflowAnchor||'';this.followLatest=true;this.manualThreadScroll=false;
  const manual=()=>{if(this.id==='sunday-lunch')this.manualThreadScroll=true;};
  for(const type of ['wheel','touchmove'])this.thread.addEventListener?.(type,manual,{passive:true});
  this.thread.addEventListener?.('pointermove',e=>{if(e.buttons)manual();},{passive:true});
  this.thread.addEventListener?.('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))manual();});
  this.thread.addEventListener?.('scroll',()=>{if(this.id==='sunday-lunch'&&this.manualThreadScroll){this.followLatest=this.thread.scrollHeight-this.thread.clientHeight-this.thread.scrollTop<=24;if(this.followLatest)this.manualThreadScroll=false;}},{passive:true});
  this.reset();if(typeof ResizeObserver==='function'){this.resizeObserver=new ResizeObserver(()=>{if(this.open)this.scrollLatest();});this.resizeObserver.observe(element.querySelector('#phoneThread'));}}
 get open(){return !!this.id;}
 show(event,state){const entering=!this.open,sunday=event.id==='sunday-lunch',keepPosition=sunday&&this.id===event.id&&!this.followLatest,previousTop=this.thread.scrollTop;if(this.id!==event.id){this.followLatest=true;this.manualThreadScroll=false;}if(this.thread.style)this.thread.style.overflowAnchor=sunday?'none':this.originalAnchor;this.incomingOnly=!!event.incomingOnly;this.id=event.id;
  for(const node of [this.element.querySelector('#phoneIncoming'),this.element.querySelector('#phoneOutgoing')])node.classList.remove('message-arrive','message-send');
  this.contact=event.sender||event.speaker||'Lewis';this.replyText=event.reply??PHONE_REPLY;this.state=state||messageState(null,this.replyText);this.text=event.text;const el=this.element;el.querySelector('#phoneIncoming').textContent=event.text;el.querySelector('#phoneOutgoing').textContent=this.replyText;el.querySelector('#phoneName').textContent=this.contact+' ›';const portrait=el.querySelector('.phone-contact img');portrait.src=event.portrait||(this.contact==='Dad'?'assets/portraits/dad.svg?v=71':'assets/lewis-portrait.svg?v=71');portrait.alt=this.contact+' portrait';this.keyboard.setAttribute?.('aria-label','Tap the keyboard to reply '+this.replyText);
  // Rebuild only the written history. A fresh Lewis conversation always retains
  // the original exchange; a Dad conversation must never inherit Lewis's text.
  if(typeof document!=='undefined'&&el.querySelectorAll){for(const node of el.querySelectorAll('.history'))node.remove();const thread=el.querySelector('#phoneThread'),before=el.querySelector('#phoneIncoming');for(const line of event.history??MESSAGE_HISTORY){const node=document.createElement('p');node.className='message-bubble '+(line.sender==='Charlie'?'outgoing':'incoming')+' history';node.textContent=line.text;thread.insertBefore(node,before);}}
  el.querySelector('#phoneComposer').hidden=!!event.incomingOnly&&!event.keepKeyboard;this.keyboard.hidden=!!event.incomingOnly&&!event.keepKeyboard;el.hidden=false;this.render();this.scrollLatest();if(keepPosition)this.thread.scrollTop=previousTop;el.focus?.({preventScroll:true});
  if(entering)this.transition(false,()=>this.scrollLatest());
 }
 step(dt,visible){if(this.motion||!this.open||!visible)return;const previous=this.state.stage,events=advanceMessage(this.state,dt,this.replyText);for(const e of events){if(e==='save')this.api.save?.();else this.api.sound?.(e);}this.render(previous);}
 reply(){if(this.motion||!this.open||!beginReply(this.state))return false;this.api.save?.();this.render();return true;}
 send(){if(this.motion||!this.open||!sendReply(this.state))return false;this.api.sound?.('phoneSend');this.api.save?.();this.render('draft');return true;}
 dismiss(){
  if(!this.open||this.motion||this.state.stage!=='sent')return false;
  this.transition(true,()=>{this.id=null;this.element.hidden=true;this.api.dismiss?.();});return true;
 }
 transition(closing,finish=()=>{}){
  const panel=this.panel;
  if(!this.api.game||!panel?.animate||typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches){finish();return;}
  panel.inert=true;
  const animation=closing?lowerPhone(panel):liftPhone(panel,this.api.game());
  this.motion=animation;
  const done=()=>{
   if(this.motion!==animation)return;
   this.motion=null;panel.inert=false;finish();
  };
  animation.finished.then(done,done);
 }
 scrollLatest(){if(this.id==='sunday-lunch'&&!this.followLatest)return;const thread=this.element.querySelector('#phoneThread');thread.scrollTop=thread.scrollHeight;}
 render(previous){const s=this.state,el=this.element,incoming=el.querySelector('#phoneIncoming'),outgoing=el.querySelector('#phoneOutgoing'),changed=previous&&previous!==s.stage;
  const history=changed&&s.stage==='ready'?[...(el.querySelectorAll?.('.history')||[])]:[],positions=history.map(p=>p.getBoundingClientRect().top);
  el.dataset.stage=s.stage;incoming.hidden=s.stage==='waiting';outgoing.hidden=this.id==='sunday-lunch'&&this.incomingOnly||!['sending','sent'].includes(s.stage);el.querySelector('#phoneDelivered').hidden=this.id==='sunday-lunch'&&this.incomingOnly||s.stage!=='sent';el.querySelector('#phoneDraft').textContent=['typing','draft'].includes(s.stage)?s.reply:'';el.querySelector('#phoneComposer').classList.toggle('has-draft',['typing','draft'].includes(s.stage));el.querySelector('#phoneComposer').tabIndex=s.stage==='ready'?0:-1;this.keyboard.disabled=s.stage!=='ready';this.keyboard.classList.toggle('reply-ready',s.stage==='ready');this.sendButton.disabled=s.stage!=='draft';this.sendButton.classList.toggle('send-ready',s.stage==='draft');this.dismissButton.disabled=s.stage!=='sent';el.querySelector('#phoneHint').textContent=s.stage==='waiting'?'Conversation with '+this.contact:s.stage==='ready'?'Tap the keyboard to reply':s.stage==='typing'?'Typing…':s.stage==='draft'?'Tap Send to send your reply':s.stage==='sending'?'Sending…':'Reply sent · put the phone away when you’re ready';
  if(changed){if(s.stage==='ready')incoming.classList.add('message-arrive');if(s.stage==='sending')outgoing.classList.add('message-send');this.scrollLatest();
   if(!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches))history.forEach((p,i)=>{const dy=positions[i]-p.getBoundingClientRect().top;if(dy>0)p.animate?.([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)'});});
  }
 }
 reset(){const motion=this.motion;this.motion=null;motion?.cancel();if(this.panel)this.panel.inert=false;this.id=null;this.state=null;this.followLatest=true;this.manualThreadScroll=false;if(this.thread?.style)this.thread.style.overflowAnchor=this.originalAnchor;this.element.hidden=true;for(const id of ['#phoneIncoming','#phoneOutgoing'])this.element.querySelector(id)?.classList.remove('message-arrive','message-send');}
}
