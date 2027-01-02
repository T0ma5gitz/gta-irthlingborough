// The way in, behind a PIN, and the few controls there are once inside. No
// saved game is read or written here, and leaving reloads the page, so nothing
// that was changed for this can still be there afterwards.
import {KeypadScene} from './scene-keypad.mjs?v=166';
import {FloatingStick} from './controls.mjs?v=93';
import {ACT} from './act.mjs?v=112';
const PASS='ward-locked',KEYS={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ShiftLeft:'sprint',ShiftRight:'sprint'};
const TORCH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8v4l-2 4v11a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V10L8 6z" fill="currentColor"/><path d="M11 12h2v3h-2z" fill="#14170a"/></svg>';
const COG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
export function installAfter(api){
 let s=null,pad=null;
 const css=()=>{if(document.getElementById('afterCss'))return;const l=document.createElement('link');l.id='afterCss';l.rel='stylesheet';l.href=new URL('./after.css?v=177',import.meta.url);document.head.append(l);};
 function ask(){
  if(s||pad)return;css();const root=document.createElement('section');root.className='after-pin';document.body.append(root);const layer={root,audio:api.audio,sound:api.sound,finish(){const ok=scene.solved;gone();if(ok)pass();}};
  const scene=new KeypadScene(layer,'keypad',null);scene.code='6767';scene.note.remove();scene.pad.setAttribute('aria-label','PIN');let last=performance.now();
  const key=e=>{if(scene.key(e,e.type==='keydown')){e.preventDefault();}e.stopPropagation();};for(const k of ['keydown','keyup'])window.addEventListener(k,key,true);
  const tick=t=>{if(!pad)return;scene.step(Math.min(.05,(t-last)/1000));last=t;requestAnimationFrame(tick);};pad=scene;requestAnimationFrame(tick);
  function gone(){pad=null;root.remove();for(const k of ['keydown','keyup'])window.removeEventListener(k,key,true);}
 }
 // The east bank only exists in Act 2's map, so the page may have to open there first.
 function pass(){if(ACT===2){enter();return;}try{sessionStorage.setItem(PASS,'1');}catch{}location.replace('?act=2');}
 const waiting=()=>{try{const on=sessionStorage.getItem(PASS);sessionStorage.removeItem(PASS);return !!on&&ACT===2;}catch{return false;}};
 async function enter(){
  if(s)return;css();api.halt();const root=document.createElement('section');root.id='afterMode';root.className='busy';root.setAttribute('aria-label','Town');
  root.innerHTML='<div class="am-walk"></div><div class="am-stick" hidden><i></i></div><div class="am-hands"><button type="button" class="am-torch" data-do="torch" aria-label="Torch">'+TORCH+'</button><button type="button" class="am-shoot" aria-label="Hold to pull back, let go to shoot" aria-keyshortcuts="Space" hidden><i></i></button><button type="button" class="am-act" data-do="act" hidden></button></div><button type="button" class="am-menu" data-do="menu" aria-label="Test options">'+COG+'</button><button type="button" class="am-phone" data-do="phone" aria-label="Open phone" aria-haspopup="dialog" aria-keyshortcuts="I"></button><button type="button" class="am-map" data-do="map" aria-label="Open the map" aria-keyshortcuts="M"><canvas></canvas><span>N ↑</span><em></em></button><div class="am-panel" hidden></div><div class="am-wait"><i></i></div>';
  const app=api.canvas.parentElement,keys=new Set(),stick=new FloatingStick(58,.1),find=q=>root.querySelector(q);s={root,keys,stick,last:performance.now(),full:0,ready:false};api.menu.hidden=true;api.menu.inert=true;app.classList.add('after-active');document.body.append(root);
  api.free();const [{AfterWorld,PLACES},{AfterSound},{SKIES},{AfterPhone},{Wheel},{picture,THINGS}]=await Promise.all([import('./after-world.mjs?v=177'),import('./after-sound.mjs?v=177'),import('./after-life.mjs?v=177'),import('./after-phone.mjs?v=177'),import('./after-wheel.mjs?v=177'),import('./after-hand.mjs?v=177')]);await new Promise(r=>setTimeout(r,60));
  const sound=s.sound=new AfterSound(api.audio),world=s.world=new AfterWorld({reduced:api.reduced,dpr:api.readView().dpr,emit:(type,e)=>{if(type==='footstep')api.audio.footstep(e);if(type==='door')api.audio.door({entering:e.entering});}});world.hear=(k,e)=>sound.hear(k,e);globalThis.__A=world;
  const option=(k,l)=>'<label>'+k[1]+'<select data-set="'+k[0]+'">'+l.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label>';
  const panel=find('.am-panel');panel.innerHTML='<strong>Test options</strong>'+option(['go','Jump to'],[['','Stay here'],...PLACES.map((p,i)=>[i,p[0]])])+option(['time','Time'],[['','As it is'],['490','Dawn'],['730','Midday'],['1000','Dusk'],['1320','Night']])+option(['who','Infected'],[['night','After dark'],['always','Any time'],['none','None']])+option(['one','Bring me'],[['','Nobody'],['shambler','Shambler'],['runner','Runner'],['screamer','Screamer'],['bloater','Bloater'],['abomination','Abomination']])+option(['find','Pick up'],[['','Nothing'],...Object.entries(THINGS).filter(([,t])=>t.splash).map(([id,t])=>[id,t.name])])+option(['sky','Weather'],[['auto','Changing'],...Object.entries(SKIES).map(([k,v])=>[k,v.name])])+'<label class="am-check"><input type="checkbox" data-set="hold"> Stop the clock</label><div><button type="button" data-do="leave">Leave</button><button type="button" data-do="menu">Done</button></div>';
  panel.addEventListener('change',e=>{const k=e.target.dataset.set,v=e.target.value;if(k==='go'&&v!==''){const [,x,y,a,room]=PLACES[v];world.go(x,y,a,room);s.shown=false;e.target.value='';panel.hidden=true;}if(k==='time'&&v!==''){world.minutes=+v;e.target.value='';}if(k==='who'){world.horde.when=v;world.horde.arrive();}if(k==='one'&&v){world.horde.bring(v);e.target.value='';panel.hidden=true;}if(k==='find'&&v){world.hand.find(v);e.target.value='';panel.hidden=true;}if(k==='sky')world.sky.pick(v,v!=='auto');if(k==='hold')world.rate=e.target.checked?0:1;});
  const act=()=>{if(world.act())s.shown=false;},torch=()=>{if(world.hand.armed)return;world.auto=false;world.torch=!world.torch;world.horde.loud(world.g.player.x,world.g.player.y,120);sound.hear('click',{on:world.torch});};
  root.addEventListener('click',e=>{const w=e.target.closest('[data-do]')?.dataset.do;if(w==='act')act();if(w==='torch')torch();if(w==='phone')call();if(w==='map')call('Maps',true);if(w==='menu')panel.hidden=!panel.hidden;if(w==='leave')leave();});
  // The same button and the same phone, which has not had a good time of it.
  const icon=document.querySelector('#handsetButton svg').cloneNode(true),hands=[...root.children];icon.insertAdjacentHTML('beforeend','<path d="M24 29 17 26l-3-8-7-5M17 26l-6 4-5 1M17 26l-1 9M14 18l6-4 4-1" stroke="#0c0e10" stroke-width="2"/><path d="M23.600 28.400 17 25.500l-3-8-7-5M17 25.500l-6 4-5 1M17 25.500l-1 9M14 17.500l6-4 4-1" stroke="#f3f6ee" stroke-width=".9"/><path d="M22 31l3 5-4 2z" fill="#8c1216"/>');find('.am-phone').append(icon);
  const phone=s.phone=world.phone=new AfterPhone(root,{world,audio:api.audio,settings:api.settings,reduced:api.reduced,leave,closed(){for(const e of hands)e.inert=false;s.last=performance.now();}});
  // The first good look he gets at one of them.
  const book=import('./after-pages.mjs?v=177').catch(()=>null),art={};let kinds=[];const pic=k=>'./assets/after-'+(kinds.indexOf(k)+1)+'.webp';book.then(b=>{kinds=b?.KINDS||[];});setTimeout(async()=>{for(const k of (await book)?.KINDS||[]){art[pic(k)]??=Object.assign(new Image(),{src:new URL(pic(k),import.meta.url).href});}for(const t of Object.values(THINGS))if(t.splash)art[t.splash]??=Object.assign(new Image(),{src:new URL(t.splash,import.meta.url).href});},1500);
  const turn=()=>{const c=s.card;if(!c||performance.now()-c.at<650)return;c.el.remove();s.card=null;s.last=performance.now();for(const e of hands)e.inert=false;};
  const show=async(src,name,ok,sound2)=>{let img=art[src];if(!img||!img.complete||!img.naturalWidth)try{img=art[src]||=Object.assign(new Image(),{src:new URL(src,import.meta.url).href});await img.decode();}catch{return false;}if(s.card||phone.on||!ok())return false;clear();panel.hidden=true;const el=document.createElement('button');el.type='button';el.className='am-card';el.setAttribute('aria-label',name+'. Tap to continue');for(const c of ['am-far','am-near']){const i=new Image();i.src=img.src;i.alt='';i.className=c;el.append(i);}for(const e of hands)e.inert=true;s.card={el,at:performance.now()};el.addEventListener('click',turn);root.append(el);el.focus({preventScroll:true});sound.hear(sound2);return true;};
  world.meet=async k=>{const b=await book;if(!b||!b.KINDS.includes(k)||s.card)return;if(await show(pic(k),b.PAGES[k].title+'. Added to your journal',()=>true,'meet'))world.journal.add('enemies',b.PAGES[k]);};
  // And the first time he gets his hands on something.
  world.gain=id=>show(THINGS[id].splash,THINGS[id].name+'. Added to your bag',()=>world.bag.includes(id),'gain');
  const call=(app,solo)=>{if(phone.on||s.card||world.horde.down||world.fade>.5)return;api.audio.init();clear();panel.hidden=true;for(const e of hands)e.inert=true;phone.open(app,solo);};
  const wheel=s.wheel=new Wheel(root,{world,audio:api.audio,app,allowed:()=>s.ready&&!phone.on&&!s.card&&!world.horde.down&&world.fade<.5});
  const clear=()=>{keys.clear();stick.reset();paint();world.hand.cancel();wheel.gesture.cancel(true);};const paint=s.paint=()=>{const c=find('.am-stick');c.hidden=stick.pointerId===null;c.style.transform='translate('+stick.x+'px,'+stick.y+'px)';c.firstElementChild.style.transform='translate('+stick.knobX+'px,'+stick.knobY+'px)';};
  const zone=find('.am-walk');zone.addEventListener('pointerdown',e=>{api.audio.init();if(e.button>0)return;panel.hidden=true;if(stick.pointerId===null&&wheel.over(e.clientX,e.clientY)&&wheel.gesture.begin(e.pointerId,e.clientX,e.clientY)){e.preventDefault();s.from=[e.clientX,e.clientY];try{zone.setPointerCapture(e.pointerId);}catch{}return;}if(wheel.on)return;if(stick.begin(e.pointerId,e.clientX,e.clientY)){e.preventDefault();try{zone.setPointerCapture(e.pointerId);}catch{}paint();}});
  zone.addEventListener('pointermove',e=>{const was=wheel.gesture.pointerId===e.pointerId;wheel.gesture.move(e.pointerId,e.clientX,e.clientY);if(was&&wheel.gesture.pointerId===null)stick.begin(e.pointerId,...s.from);if(stick.move(e.pointerId,e.clientX,e.clientY)){e.preventDefault();paint();}});for(const k of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(k,e=>{wheel.gesture.end(e.pointerId,k!=='pointerup',e.clientX,e.clientY);if(stick.end(e.pointerId))paint();});
  const shoot=find('.am-shoot');shoot.insertAdjacentHTML('beforeend',picture('rocket'));shoot.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();api.audio.init();try{shoot.setPointerCapture(e.pointerId);}catch{}world.hand.press();});shoot.addEventListener('pointerup',()=>world.hand.release());for(const k of ['pointercancel','lostpointercapture'])shoot.addEventListener(k,()=>world.hand.cancel());for(const k of ['touchstart','touchmove','touchend'])shoot.addEventListener(k,e=>{if(e.cancelable)e.preventDefault();},{passive:false});
  root.addEventListener('contextmenu',e=>e.preventDefault());for(const k of ['touchstart','touchmove'])zone.addEventListener(k,e=>e.preventDefault(),{passive:false});
  window.addEventListener('keydown',e=>{e.stopPropagation();if(s.card){if(['Enter','Space','Escape','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat)turn();}return;}if(phone.on){phone.key(e);return;}if(e.target.closest?.('select,input'))return;if(wheel.key(e)){keys.clear();return;}if(e.code==='Space')e.preventDefault();if(KEYS[e.code]){e.preventDefault();keys.add(e.code);}if(e.repeat)return;if(world.hand.armed&&['Space','KeyF'].includes(e.code)){api.audio.init();world.hand.press();return;}if(['KeyE','Enter'].includes(e.code)){e.preventDefault();act();}if(e.code==='KeyF')torch();if(e.code==='Escape'||e.code==='KeyI'){e.preventDefault();call();}if(e.code==='KeyM')call('Maps',true);},true);
  window.addEventListener('keyup',e=>{e.stopPropagation();keys.delete(e.code);if(['Space','KeyF'].includes(e.code))world.hand.release();},true);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{clear();if(document.hidden)sound.stop();});
  s.act=find('.am-act');s.torch=find('.am-torch');s.shoot=shoot;s.map=find('.am-map');s.ready=true;
 }
 function leave(){if(s)s.ready=false;s?.sound?.stop();s?.world?.drop();location.replace(location.pathname);}
 function frame(t){
  const dt=Math.min(.05,Math.max(0,(t-s.last)/1000||0));s.last=t;if(!s.ready||document.hidden)return;const v=api.readView(),c=api.context,w=s.world,size=v.width+'x'+v.height+'x'+v.dpr;
  if(s.card){if(s.size!==size){s.size=size;w.draw(c,v,0);}return;}
  // Looking at the phone, the street waits.
  if(s.phone.on){s.phone.clock();if(s.size!==size){s.size=size;w.draw(c,v,0);}return;}s.size=size;
  // Everything in view is painted in one go, so the screen goes dark before it starts.
  if(w.fresh&&!s.shown){s.shown=true;c.setTransform(1,0,0,1,0,0);c.fillStyle='#040507';c.fillRect(0,0,c.canvas.width,c.canvas.height);s.root.classList.add('busy');return;}
  const q=s.stick,input={axisX:q.axisX,axisY:q.axisY};for(const k of s.keys)input[KEYS[k]]=true;
  // Pushed all the way out, he runs.
  s.full=Math.hypot(q.knobX,q.knobY)>=q.radius*.98?s.full+dt:0;if(s.full>.22)input.sprint=true;
  // Choosing something takes no time at all, or very nearly.
  if(s.wheel.on&&(w.horde.down||w.fade>.5))s.wheel.gesture.cancel(true);w.step(s.wheel.on?dt*.1:dt,input);const h=w.hand,b=s.shoot;if(b.hidden===h.armed){b.hidden=!h.armed;s.torch.hidden=h.armed;}
  if(h.armed){b.style.setProperty('--k',(h.cool?1-h.cool/2:h.charge).toFixed(3));b.dataset.s=h.cool?'cool':h.charge>=1?'tight':h.held?'pull':'';}
w.draw(c,v,dt);s.phone.mini(s.map,v,w.camera.zoom);s.root.classList.remove('busy');
  if((s.beat=(s.beat||0)+dt)>.1){const g=w.g,p=g.player,room=w.place;s.sound.step(s.beat,{x:p.x,y:p.y,moving:g.playerMoving},room?room.fx||[]:w.life.near({left:p.x-1500,right:p.x+1500,top:p.y-1500,bottom:p.y+1500}),w.sky,w.dark,room||null,w.horde.drones);if(room)w.life.seen=[];s.beat=0;const a=w.action;if(s.act.textContent!==a){s.act.textContent=a;}s.act.hidden=!a;s.torch.classList.toggle('on',w.torch);s.phone.step();}
 }
 const mode={get active(){return !!s;},ask,enter,frame};if(waiting())setTimeout(enter,0);return mode;
}
