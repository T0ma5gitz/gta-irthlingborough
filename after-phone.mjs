// His phone, afterwards. The same one, in the same place, working the same way;
// most of what was on it just has nothing left to talk to. Nothing is saved here.
import {Handset,appIcon} from './handset.mjs?v=169';
import {liftPhone,lowerPhone} from './phone-lift.mjs?v=107';
import {safe,row,para,back} from './phone-pages.mjs?v=169';
import {drawBoroughMap} from './borough-view.mjs?v=169';
import {MAP_PLACES,mapPlace,pinFor,alreadyThere,routeMetres} from './map-places.mjs?v=169';
import {MAP_W,roadPoint,route} from './terrain.mjs?v=148';
import {H} from './world.mjs?v=169';
import {TouchGuard} from './touch-guard.mjs?v=161';
import {mapView,lookaheadWidth} from './map-view.mjs?v=71';
import {layoutMapLabels} from './text-legibility.mjs?v=161';
import {drawIndoorMap,PLANNED_ROOMS} from './indoor-map.mjs?v=169';
import {INTERIORS} from './interiors.mjs?v=169';
import {paintGlass,Fault} from './after-glass.mjs?v=173';
import {Journal,journalPage,SECTIONS} from './after-journal.mjs?v=173';
const OPEN=['Home','Bag','Maps','Journal','Settings'],HUE='#e8e810',WAY='#8de7d8';
const BATTERY='<svg class="ap-battery" width="27" height="17" viewBox="21 0 24 15" role="img" aria-label="Battery low" fill="currentColor"><rect x="24" y="3.5" width="17" height="9" rx="2" fill="none" stroke="currentColor"/><path d="M42 6.500h2v3h-2z"/><path d="M26 5.500h2.400v5H26z" fill="#ff3b30"/></svg>',SIGNAL='<span class="ap-signal">NO SIGNAL</span>';
const JOURNAL='<i class="hs-icon" style="--swatch:#6d4428"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h16a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H8z" fill="#f1e4c8" stroke="none"/><path d="M6 4h5v24H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" fill="#3a2314" stroke="none"/><path d="M15 10.500h7M15 15h7M15 19.500h4.500" stroke="#6b5540"/><path d="M20 28v-5.500h3.500V31l-1.750-1.600L20 31z" fill="#e8e810" stroke="none"/></svg></i>';
// What he can be carrying, and what it looks like in the bag.
const THINGS={torch:{name:'Torch',text:'Still working. Point yourself at whatever you want to see.',art:'<path d="M20 52h50l20-15h16a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H90L70 76H20a5 5 0 0 1-5-5V57a5 5 0 0 1 5-5z" fill="#3b4347"/><path d="M90 37h12v54H90L70 76V52z" fill="#566166"/><path d="M102 37h4a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5h-4z" fill="#f4eeb4"/><path d="M24 52v24m8-24v24m8-24v24" stroke="#252b2e" stroke-width="3"/><rect x="51" y="47" width="13" height="8" rx="3" fill="#e8e810"/>'}};
const picture=id=>'<svg viewBox="0 0 128 128" aria-hidden="true">'+THINGS[id].art+'</svg>';
const CONTROLS=[['On foot','Move with your left thumb, or WASD / the arrow keys. Push all the way out, or hold Shift, to run. The yellow button, or E, goes in and out of places.'],['Torch','Tap the torch, or press F. It points wherever you’re facing.'],['Your phone','Press I to open it and Escape to put it away. M goes straight to the map.'],['Finding your way','The minimap shows where you are and your route. Tap it to open the whole map, then tap a place to set a waypoint.']];
let base=null;
// The same map, with the colour gone out of it.
function town(){
 if(base)return base;base=document.createElement('canvas');base.width=Math.round(MAP_W/5);base.height=1440;const c=base.getContext('2d'),{width:w,height:h}=base;drawBoroughMap(c,w,h);
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=.66;c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.fillRect(0,0,w,h);c.globalAlpha=1;c.globalCompositeOperation='multiply';c.fillStyle='#bcc0b2';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';return base;
}
// Where he is on a map of the streets, even if the streets are overhead.
function spot(g){
 const p=g.player,id=g.interior;if(!id)return p;if(id!=='dig'&&id!=='mine')return INTERIORS[id].door;
 const a=INTERIORS.cave.door,b=INTERIORS.police.door,on=u=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
 if(id==='dig')return on(Math.max(0,Math.min(1,(p.x-165)/2115)));const hole=on(.4);return {x:hole.x+(p.x-1000)*.3,y:hole.y+(p.y-545)*.3};
}
const below=g=>['cave','dig','mine'].includes(g.interior);
// The way to somewhere, and him, drawn the same on both maps.
function trace(c,view,me,pin,q,wide){
 const a=roadPoint(me),b=roadPoint(pin);c.lineJoin=c.lineCap='round';c.beginPath();[me,a,...route(a,b),b,pin].forEach((p,i)=>{const z=view.project(p);i?c.lineTo(z.x,z.y):c.moveTo(z.x,z.y);});for(const [col,l] of [['#14181c',wide*1.9],[WAY,wide]]){c.strokeStyle=col;c.lineWidth=l*q;c.stroke();}
 const z=view.project(pin);c.beginPath();c.arc(z.x,z.y,wide*2.35*q,0,7);c.fillStyle=WAY;c.fill();c.strokeStyle='#14181c';c.lineWidth=1.6*q;c.stroke();
}
function marker(c,at,look,r,q,rough){
 c.save();c.translate(at.x,at.y);if(rough){c.fillStyle='#e8e81033';c.strokeStyle='#e8e81099';c.lineWidth=1.4*q;c.setLineDash([5*q,4*q]);c.beginPath();c.arc(0,0,r*2.4,0,7);c.fill();c.stroke();c.setLineDash([]);}
 c.rotate(look);c.beginPath();c.moveTo(r,0);c.lineTo(-r*.7,-r*.7);c.lineTo(-r*.4,0);c.lineTo(-r*.7,r*.7);c.closePath();c.fillStyle=HUE;c.strokeStyle='#14181c';c.lineWidth=1.8*q;c.stroke();c.fill();c.restore();
}
export class AfterPhone extends Handset{
 constructor(root,api){
  // The page's own phone steps aside, so there is only ever one with its name on.
  document.getElementById('phoneScreen')?.remove();
  const el=document.createElement('section');el.id='phoneScreen';el.className='screen phone-screen';el.hidden=true;el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.innerHTML='<article class="message-phone" data-hub="true"><div id="hsLayer"><header class="hs-status"><time></time>'+SIGNAL+BATTERY+'<button type="button" data-go="close" aria-label="Close phone"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4L14 14M14 4L4 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header><div id="hsContent"></div><small role="status"></small><button class="hs-home" data-go="Home" aria-label="Return to homescreen"><i></i></button><div class="ap-over" aria-hidden="true"><b class="ap-line"></b><b class="ap-tear"></b><b class="ap-tear"></b><b class="ap-tear"></b><b class="ap-dark"></b><canvas class="ap-glass"></canvas></div></div></article>';
  root.append(el);const {world}=api;let motion=null;
  const clock={get text(){const m=Math.floor(world.minutes);return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');},
   get mode(){return world.rate?'dynamic':world.dark<.5?'day':'night';},select(v){world.rate=v==='dynamic'?1:0;if(v!=='dynamic')world.minutes=v==='day'?730:1320;}},g={clock};
  super(el.firstElementChild,{game:()=>g,settings:api.settings,sound:k=>api.audio.effects?.play(k),busy:()=>!!motion,guide:()=>'',news:()=>({}),seen(){},save:()=>true,map:(c,w,h)=>this.map(c,w,h),pin:(id,say)=>this.pin(id,say),
   animate:(closing,done)=>{
    if(api.reduced()||!this.panel.animate){done();return;}
    this.panel.inert=true;const m=motion=closing?lowerPhone(this.panel):liftPhone(this.panel,g);this.dress(closing);
    const end=()=>{if(motion!==m)return;motion=null;this.panel.inert=false;done();};m.finished.then(end,end);
   },
   close:where=>{el.hidden=true;if(where==='title')api.leave();else api.closed();}});
  this.el=el;this.world=world;this.own=api;this.fault=new Fault(this.layer,this.screen,api.reduced);this.journal=world.journal??=new Journal();world.bag??=['torch'];world.view??='close';
  this.layer.addEventListener('click',e=>{const b=e.target.closest('[data-camera=walk] button');if(b)world.view=b.dataset.zoom;});
  let from=null;this.screen.addEventListener('pointerdown',e=>{from=e.target.closest('.jn-page')?{x:e.clientX,y:e.clientY}:null;});
  this.screen.addEventListener('pointerup',e=>{if(!from)return;const dx=e.clientX-from.x,dy=e.clientY-from.y;from=null;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.6)this.leaf(dx<0?1:-1);});
  new ResizeObserver(()=>{if(!el.hidden)this.crack();}).observe(this.panel);
 }
 get on(){return !this.el.hidden;}
 crack(){const c=this.layer.querySelector('.ap-glass'),w=this.panel.clientWidth,h=this.panel.clientHeight;if(!w||c.dataset.size===w+'x'+h)return;c.dataset.size=w+'x'+h;paintGlass(c,w,h);}
 // The glass that is lifted up to the eye, and put away again, is the same glass.
 dress(closing){
  const d=this.el.querySelector('.phone-device'),c=document.createElement('canvas'),s=this.layer.querySelector('.ap-glass');c.className='ap-glass';c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0);d.querySelector('.phone-glass').append(c);if(closing)return;
  d.querySelector('.lock-status > svg:last-child').insertAdjacentHTML('beforebegin',SIGNAL);d.querySelector('.lock-date').textContent='';
  const dark=document.createElement('b');dark.className='ap-dark';c.before(dark);dark.animate([{opacity:.0},{opacity:.7,offset:.2},{opacity:.1,offset:.45},{opacity:.5,offset:.6},{opacity:0}],{duration:330,delay:760,easing:'steps(6,end)'});
 }
 open(app='Home',solo=false){this.el.hidden=false;this.crack();super.open(app,solo);this.el.focus({preventScroll:true});this.fault.start();}
 close(where){if(!this.active||this.api.busy())return;this.fault.stop();super.close(where);}
 key(e){
  if(e.code==='Escape'||e.code==='KeyI'||e.code==='KeyM'&&this.solo){e.preventDefault();if(!e.repeat)this.close();return;}
  if(this.panel.dataset.app==='Journal'&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();this.leaf(e.code==='ArrowRight'?1:-1);return;}
  if(e.code==='Tab'){const l=[...this.layer.querySelectorAll('button:not(:disabled),input')].filter(n=>n.getClientRects().length),i=l.indexOf(document.activeElement);e.preventDefault();l[(i+(e.shiftKey?-1:1)+l.length)%l.length]?.focus();}
 }
 select(key){
  const [app,to]=key.split('/');if(app==='Journal'&&to){if(this.api.busy())return;if(SECTIONS[to]){this.journal.open=to;this.view('Journal');}else this.leaf(to==='on'?1:-1);return;}
  if(!OPEN.includes(app)&&!['close','menu-confirm','pin'].includes(app))return;super.select(key);
 }
 leaf(way){if(!this.journal.turn(way))return;this.view('Journal');if(!this.own.reduced())this.screen.querySelector('.jn-page').animate([{transform:'perspective(900px) rotateY('+way*38+'deg)',opacity:.2},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'});}
 view(key){this.render(key);}
 // Under a thumb the map goes wherever it is pushed, and glides to a stop, as in the game.
 chart(box){
  super.chart(box);const hand=this.hand??=new TouchGuard(null,{});let s=null;
  box.addEventListener('touchstart',e=>{hand.gliding=null;const t=e.touches[0];s=e.touches.length===1?{scroller:box,id:t.identifier,startX:t.clientX,startY:t.clientY,x:t.clientX,y:t.clientY}:null;},{passive:true});
  box.addEventListener('touchmove',e=>{const t=s&&[...e.changedTouches].find(t=>t.identifier===s.id);if(!t)return;if(e.cancelable)e.preventDefault();if(!s.pan&&Math.hypot(t.clientX-s.startX,t.clientY-s.startY)<8)return;hand.pan(s,t.clientX,t.clientY);s.x=t.clientX;s.y=t.clientY;},{passive:false});
  box.addEventListener('touchend',()=>{if(s?.pan)hand.glide(box,s.pan);s=null;});box.addEventListener('touchcancel',()=>{s=null;});
 }
 render(key){
  const s=this.screen,[app,detail]=key.split('/'),w=this.world;this.back=detail!==undefined?app:'Home';this.panel.dataset.app=app;
  this.el.setAttribute('aria-label',app==='Home'?'Phone':app);this.el.removeAttribute('aria-labelledby');this.status.textContent='';s.scrollTop=0;
  this.layer.querySelector('[data-go=close]').setAttribute('aria-label',app==='Home'?'Close phone':this.solo?'Close map':detail!==undefined?'Back to '+app:'Return to homescreen');
  if(app==='Home'){
   const b=n=>'<button data-go="'+n+'"'+(OPEN.includes(n)?'':' disabled')+'>'+(n==='Journal'?JOURNAL:appIcon(n))+'<span>'+n+'</span></button>';
   s.innerHTML='<button class="hs-now" disabled><small>NO CONNECTION</small><strong>Can’t update right now</strong></button><div class="hs-grid">'+['Photos','Bag','Compendium','Records','Progression','Snake','Sprocket League','Journal'].map(b).join('')+'</div><div class="hs-grid hs-dock">'+['iMessage','Maps','iCar','Settings'].map(b).join('')+'</div>';
  }else if(app==='Journal')s.innerHTML=journalPage(this.journal);
  else if(app==='Maps'){
   s.innerHTML='<h2>Maps</h2><p class="hs-map-hint" role="status">'+safe(this.hint())+'</p><div class="hs-map" data-pan><div><canvas aria-label="Town map"></canvas><div class="hs-map-names"></div></div></div><div class="hs-key"><span><i style="background:'+HUE+'"></i>You</span><span><i style="background:'+WAY+'"></i>Waypoint</span></div>';this.chart(s.querySelector('.hs-map'));
  }else if(app==='Bag'){
   const id=w.bag[detail];if(id){s.innerHTML='<h2>Bag</h2>'+back('Bag')+'<article class="hs-detail">'+picture(id)+'<h3>'+safe(THINGS[id].name)+'</h3>'+para(THINGS[id].text)+'</article>';return;}
   s.innerHTML='<h2>Bag</h2>'+para(w.bag.length?w.bag.length+(w.bag.length===1?' item':' items')+' in your bag':'Your bag is empty.')+'<div class="hs-collection">'+w.bag.map((id,i)=>'<button data-go="Bag/'+i+'">'+picture(id)+'<strong>'+safe(THINGS[id].name)+'</strong></button>').join('')+'</div>';
  }else if(detail==='controls')s.innerHTML=back('Settings')+'<h2>Controls & tips</h2><div class="hs-list">'+CONTROLS.map(([a,b])=>'<div class="hs-note"><div><strong>'+a+'</strong><p>'+b+'</p></div></div>').join('')+'</div>';
  else if(detail==='menu')s.innerHTML='<h2>Settings</h2>'+para('Return to the main menu?')+'<div class="hs-list">'+row('menu-confirm','Return to Main Menu')+row('Settings','Cancel')+'</div>';
  else{
   const pick=(mode,label,now,l)=>'<div><span>'+label+'</span><div class="hs-segment" role="group" aria-label="'+label+'" data-camera="'+mode+'" data-value="'+now+'">'+l.map(n=>'<button data-zoom="'+n.toLowerCase()+'" aria-pressed="'+(now===n.toLowerCase())+'">'+n+'</button>').join('')+'</div></div>';
   s.innerHTML='<h2>Settings</h2><div class="hs-list">'+row('Settings/controls','Controls & tips')+row('Settings/menu','Return to Main Menu')+'</div><section class="hs-group">'+[['sfx','Effects volume'],['music','Music volume']].map(([k,l])=>'<label>'+l+'<input type="range" min="0" max="1" step=".01" data-volume="'+k+'" value="'+this.api.settings.values[k]+'"></label>').join('')+'</section><section class="hs-group hs-cameras">'+pick('walk','Camera',w.view,['Close','Far'])+pick('time','Time of Day',this.api.game().clock.mode,['DYNAMIC','DAY','NIGHT'])+'</section>';
  }
 }
 hint(){
  const g=this.world.g,pin=this.world.pin;if(pin){const n=pin.title.replace(/^(Visit|Find|Go) |\.$/g,'');return n[0].toUpperCase()+n.slice(1)+' · '+routeMetres(spot(g),pin).toLocaleString('en-GB')+' m. Tap again to clear.';}
  return below(g)?'You’re underground. This is a rough guess.':'Tap a place to set a waypoint and get a route.';
 }
 say(text){const box=this.screen.querySelector('.hs-map'),hint=this.screen.querySelector('.hs-map-hint');if(!box)return;this.names(box);clearTimeout(this.remark);hint.textContent=text||this.hint();hint.classList.toggle('hs-remark',!!text);if(text)this.remark=setTimeout(()=>{if(hint.isConnected){hint.textContent=this.hint();hint.classList.remove('hs-remark');}},2600);}
 pin(id,say){const w=this.world,p=mapPlace(id);if(!p)return;if(w.pin?.place===id){w.pin=null;say('');return;}if(alreadyThere({mapActor:spot(w.g)},p)){say('You’re already there.');return;}w.pin=pinFor(p);say('');}
 // Once he is there, the line has done its job.
 step(){const w=this.world,p=w.pin;if(p&&!w.g.interior&&Math.hypot(p.x-w.g.player.x,p.y-w.g.player.y)<p.near)w.pin=null;}
 // The one in the corner, which follows him about.
 mini(box,v,zoom){
  const w=this.world,g=w.g,canvas=box.firstElementChild,q=v.dpr,W=Math.round(box.clientWidth*q),T=Math.round(box.clientHeight*q);if(!W)return;if(canvas.width!==W||canvas.height!==T){canvas.width=W;canvas.height=T;}
  const c=canvas.getContext('2d'),text=w.pin&&!g.interior?Math.round(Math.hypot(w.pin.x-g.player.x,w.pin.y-g.player.y)*.24)+' m':'',far=box.lastElementChild;if(far.textContent!==text)far.textContent=text;
  if(PLANNED_ROOMS.has(g.interior)){const view=drawIndoorMap(c,W,T,g,q);c.save();c.globalCompositeOperation='saturation';c.globalAlpha=.66;c.fillStyle='#808080';c.fillRect(0,0,W,T);c.globalCompositeOperation='multiply';c.globalAlpha=1;c.fillStyle='#bcc0b2';c.fillRect(0,0,W,T);c.restore();marker(c,view.project(g.player),w.look,7*q,q);return;}
  const me=spot(g),view=mapView(W,T,{actor:me,bounds:{width:MAP_W,height:H},visibleWidth:lookaheadWidth(v.width,v.height,zoom,W/T)});
  c.fillStyle='#1d201f';c.fillRect(0,0,W,T);c.drawImage(town(),view.x,view.y,MAP_W*view.scale,H*view.scale);if(w.pin)trace(c,view,me,w.pin,q,2);marker(c,view.project(me),w.look,7*q,q,below(g));
 }
 map(canvas,width,height){
  const c=canvas.getContext('2d'),q=1.6,aspect=MAP_W/H,w=Math.round(Math.max(width*1.45,height*1.55*aspect,900*MAP_W/8000)),h=Math.round(w/aspect),me=spot(this.world.g),pin=this.world.pin;
  canvas.width=w*q;canvas.height=h*q;canvas.style.width=w+'px';canvas.style.height=h+'px';
  const view=mapView(canvas.width,canvas.height,{actor:me,bounds:{width:MAP_W,height:H},full:true,padding:12}),at=view.project(me);
  c.fillStyle='#1d201f';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(town(),view.x,view.y,MAP_W*view.scale,H*view.scale);
  if(pin)trace(c,view,me,pin,q,3.4);
  c.save();c.font='700 11.5px system-ui,sans-serif';const ids=new Map(MAP_PLACES.map(p=>[p.name,p.id])),names=layoutMapLabels(MAP_PLACES.map(p=>{const z=view.project(p.at);return {x:z.x/q,y:z.y/q-6,text:p.name};}),w,h,15,s=>c.measureText(s).width+8);
  c.scale(q,q);for(const n of names){const x=n.x+n.w/2,y=n.y+n.h/2;if(Math.hypot(x-n.anchorX,y-n.anchorY)>11){c.strokeStyle='#d9ddc8aa';c.lineWidth=1.2;c.beginPath();c.moveTo(n.anchorX,n.anchorY+6);c.lineTo(x,y);c.stroke();}}c.restore();
  marker(c,at,this.world.look,10*q,q,below(this.world.g));
  return {x:at.x/canvas.width,y:at.y/canvas.height,names:names.map(n=>({...n,id:ids.get(n.text),on:ids.get(n.text)===pin?.place}))};
 }
}
