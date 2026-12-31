// Sprocket League: the app itself. Menus, thumbs, scoreboard and the frame loop.
import {clamp,idle,len} from './sprocket-physics.mjs?v=159';
import {Match,RIVALS} from './sprocket-match.mjs?v=159';
import {LEVELS} from './sprocket-bots.mjs?v=159';
import {View} from './sprocket-view.mjs?v=159';
import {Noise} from './sprocket-sound.mjs?v=159';
import {Music,ANTHEMS} from './sprocket-music.mjs?v=159';
const KEY='ward-irth-sprocket-v1';
const read=()=>{try{return {level:'rookie',minutes:5,won:0,lost:0,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch{return {level:'rookie',minutes:5,won:0,lost:0};}};
const time=s=>{const n=Math.max(0,Math.ceil(s));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const KEYS={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ShiftLeft:'boost',ShiftRight:'boost',KeyQ:'slide',KeyE:'slide'};
const pick=(name,list,on)=>'<div class="sl-pick" role="group" aria-label="'+name+'">'+list.map(([v,t])=>'<button type="button" data-'+name+'="'+v+'" aria-pressed="'+(String(v)===String(on))+'">'+t+'</button>').join('')+'</div>';
export class SprocketApp{
 constructor(host,{sound,names,touch,mixer}){
  this.host=host;this.tap=sound;this.names=names;this.touch=touch;this.mixer=mixer;this.data=read();this.keys=new Set();this.stick=null;this.fingers=new Map();this.slow=0;this.labels=[];
  host.innerHTML='<div class="sl"><canvas class="sl-view" role="img" aria-label="Sprocket League"></canvas><div class="sl-tags" aria-hidden="true"></div>'+
   '<div class="sl-score" hidden><b class="sl-blue">0</b><time>5:00</time><b class="sl-orange">0</b></div><div class="sl-chat" aria-live="polite"></div><div class="sl-award" aria-live="polite"></div><div class="sl-shout" aria-live="assertive"></div>'+
   '<div class="sl-pads" hidden><div class="sl-zone"><div class="sl-stick"><i></i></div></div><div class="sl-key sl-jump" data-hold="jump"><span>JUMP</span></div>'+
   '<div class="sl-key sl-go-key" data-hold="go"><span>GO</span></div><div class="sl-key sl-boost" data-hold="boost"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="sl-tank" cx="50" cy="50" r="45" pathLength="100"/></svg><strong>34</strong><span>BOOST</span></div></div><div class="sl-menu"></div></div>';
  const q=s=>host.querySelector(s);this.root=q('.sl');this.root.app=this;this.canvas=q('canvas');this.menu=q('.sl-menu');this.board=q('.sl-score');this.pads=q('.sl-pads');this.shout=q('.sl-shout');this.chat=q('.sl-chat');this.awards=q('.sl-award');this.tags=q('.sl-tags');
  this.parts={blue:q('.sl-blue'),orange:q('.sl-orange'),clock:q('.sl-score time'),tank:q('.sl-tank'),left:q('.sl-boost strong'),knob:q('.sl-stick i'),base:q('.sl-stick'),zone:q('.sl-zone')};
  this.input();this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(this.match&&this.mode==='play')this.pause();});this.canvas.addEventListener('webglcontextrestored',()=>this.make());
  this.hide=()=>{if(document.hidden)this.pause();};document.addEventListener('visibilitychange',this.hide);this.blur=()=>{this.letGo();this.pause();};window.addEventListener('blur',this.blur);
  if(this.make()){this.noise=new Noise(()=>this.mixer?.());this.music=new Music(()=>this.mixer?.());this.title();}
 }
 make(){try{this.view=new View(this.canvas);return true;}catch{this.view=null;this.menu.innerHTML='<div class="sl-card"><h2>No kick-off today</h2><p>This phone’s browser can’t draw in 3D.</p></div>';this.mode='none';return false;}}
 save(){try{localStorage.setItem(KEY,JSON.stringify(this.data));}catch{}}
 // ---- Menus --------------------------------------------------------------
 set(mode){this.mode=mode;this.root.dataset.mode=mode;const on=mode==='play';this.board.hidden=mode==='title'||mode==='none';this.pads.hidden=!on||!this.touch();this.host.closest('[data-app]')?.toggleAttribute('data-playing',on);if(!on)this.letGo();}
 title(){
  this.music?.hush(.4);
  this.match=new Match({level:'pro',minutes:99,names:this.names,emit:(k,d)=>this.scenery(k,d)});this.match.auto=true;this.match.time=2.4;this.clear();this.set('title');this.view.cut();
  const d=this.data;
  this.menu.innerHTML='<div class="sl-title"><h2 class="sl-logo"><span>SPROCKET</span><span>LEAGUE</span></h2><p class="sl-line">Football. But with rocket cars.</p>'+
   '<div class="sl-card"><button type="button" class="sl-go" data-act="play">KICK OFF</button>'+pick('level',Object.entries(LEVELS).map(([k,v])=>[k,v.name]),d.level)+pick('minutes',[[2,'2 min'],[5,'5 min']],d.minutes)+
   '<p class="sl-record">Won '+d.won+' · Lost '+d.lost+'</p><button type="button" class="sl-plain" data-act="help">How to play</button></div></div>';
 }
 help(){
  const t=this.touch(),k=(a,b)=>'<li><b>'+a+'</b> '+b+'</li>';
  this.menu.innerHTML='<div class="sl-card sl-help"><h2>How to play</h2><ul>'+(t?
   k('GO','Hold it to drive. Let go to slow down.')+k('Stick','Steers left and right on the ground. In the air it tilts the car any way you push it.')+k('JUMP','Tap to jump. Tap again with the stick pushed over to flip that way.')+k('BOOST','Rocket power, while the tank lasts. Collect orange orbs to refill it.')+k('Flying','Jump, pull the stick back to lift the nose, then boost.')+k('Tip','Turn your phone sideways for a wider view.'):
   k('WASD / arrows','Drive on the ground, tilt the car in the air.')+k('Shift','Boost, while the tank lasts. Collect orange orbs to refill it.')+k('Space','Jump. Press again with a direction to flip that way.')+k('Q or E','Drift.')+k('Esc','Pause.'))+
   '</ul><button type="button" class="sl-go" data-act="back">GOT IT</button></div>';
 }
 play(){
  const d=this.data;this.save();this.clear();this.music?.hush(.4);this.music?.ready([...this.names,...RIVALS]);this.match=new Match({level:d.level,minutes:d.minutes,names:this.names,emit:(k,x)=>this.event(k,x)});this.menu.innerHTML='';this.set('play');this.view.cut();this.view.sparks=[];
  this.labels=this.match.cars.slice(1).map(c=>{const n=document.createElement('span');n.className=c.team?'sl-o':'sl-b';n.textContent=c.name;this.tags.append(n);return {c,n};});
 }
 pause(){
  if(this.mode!=='play'||this.match.phase==='end')return;this.set('pause');
  this.menu.innerHTML='<div class="sl-card"><h2>Paused</h2><button type="button" class="sl-go" data-act="resume">RESUME</button><button type="button" class="sl-plain" data-act="leave">Leave match</button></div>';
 }
 finish(){
  const m=this.match,[a,b]=m.score,won=a>b,row=c=>'<tr class="'+(c.human?'sl-me':'')+'"><th>'+esc(c.name)+(c===m.mvp?' <em>MVP</em>':'')+'</th><td>'+c.points+'</td><td>'+c.goals+'</td><td>'+c.assists+'</td><td>'+c.saves+'</td><td>'+c.shots+'</td></tr>',side=t=>'<tbody class="'+(t?'sl-o':'sl-b')+'">'+m.cars.filter(c=>c.team===t).sort((x,y)=>y.points-x.points).map(row).join('')+'</tbody>';
  this.data[won?'won':'lost']++;this.save();this.clear();this.set('end');
  this.menu.innerHTML='<div class="sl-card sl-end"><h2 class="'+(won?'sl-b':'sl-o')+'">'+(won?'BLUE WIN!':'ORANGE WIN!')+'</h2><p class="sl-final"><b class="sl-b">'+a+'</b> – <b class="sl-o">'+b+'</b></p>'+this.song(m.mvp.name)+'<table><thead><tr><th></th><th>Points</th><th>Goals</th><th>Assists</th><th>Saves</th><th>Shots</th></tr></thead>'+side(won?0:1)+side(won?1:0)+'</table><button type="button" class="sl-go" data-act="play">PLAY AGAIN</button><button type="button" class="sl-plain" data-act="title">Main menu</button></div>';
 }
 // The phone's own cross: out of a match first, then out of the app.
 leave(){
  if(this.mode==='play'&&this.match.phase!=='end'){this.pause();return true;}
  if(this.mode==='pause'||this.mode==='end'){this.title();return true;}
  return false;
 }
 act(b){
  const {act,level,minutes}=b.dataset;
  if(level||minutes){if(level)this.data.level=level;else this.data.minutes=Number(minutes);this.save();for(const n of b.parentElement.children)n.setAttribute('aria-pressed',String(n===b));return;}
  if(act==='play')this.play();if(act==='help')this.help();if(act==='back'||act==='title'||act==='leave')this.title();if(act==='resume'){this.menu.innerHTML='';this.set('play');}
 }
 // ---- Thumbs and keys ----------------------------------------------------
 input(){
  this.menu.addEventListener('click',e=>{const b=e.target.closest('button');if(b)this.act(b);});
  const p=this.parts,zone=p.zone;
  zone.addEventListener('pointerdown',e=>{e.preventDefault();if(this.stick)return;const r=zone.getBoundingClientRect(),R=this.reach();this.stick={id:e.pointerId,x:clamp(e.clientX-r.left,R,Math.max(R,r.width-R*.6)),y:clamp(e.clientY-r.top,R*.6,Math.max(R,r.height-R*.9)),dx:0,dy:0};this.grab(zone,e);this.move(e);});
  zone.addEventListener('pointermove',e=>this.move(e));for(const k of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(k,e=>{if(this.stick?.id===e.pointerId){this.stick=null;this.paintStick();}});
  // One thumb can slide from GO to BOOST or JUMP and back without lifting off.
  const keys=[...this.pads.querySelectorAll('[data-hold]')],put=(id,b)=>{const k=b.dataset.hold;if(this.fingers.get(id)===k)return;this.fingers.set(id,k);if(k==='jump')this.hop();light();},light=()=>{const on=[...this.fingers.values()];for(const b of keys)b.classList.toggle('sl-on',on.includes(b.dataset.hold));};
  for(const b of keys){
   b.addEventListener('pointerdown',e=>{e.preventDefault();this.grab(b,e);put(e.pointerId,b);});
   b.addEventListener('pointermove',e=>{if(!this.fingers.has(e.pointerId))return;for(const n of keys){const r=n.getBoundingClientRect();if(Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<r.width/2){put(e.pointerId,n);break;}}});
   for(const x of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(x,e=>{if(this.fingers.delete(e.pointerId))light();});
  }
  this.canvas.addEventListener('pointerdown',()=>this.match?.skip());this.pads.addEventListener('pointerdown',()=>{if(this.match?.phase==='replay')this.match.skip();});
 }
 grab(el,e){try{el.setPointerCapture(e.pointerId);}catch{}}
 reach(){return Math.max(40,this.parts.base.offsetWidth/2);}
 move(e){
  const s=this.stick;if(!s||s.id!==e.pointerId)return;const r=this.parts.zone.getBoundingClientRect(),R=this.reach()*.82;let x=e.clientX-r.left-s.x,y=e.clientY-r.top-s.y;const l=Math.hypot(x,y);if(l>R){x*=R/l;y*=R/l;}s.dx=x/R;s.dy=-y/R;this.paintStick();
 }
 paintStick(){const s=this.stick,{base,knob}=this.parts,R=this.reach()*.82;base.classList.toggle('sl-on',!!s);base.style.left=s?s.x+'px':'';base.style.top=s?s.y+'px':'';knob.style.transform=s?'translate('+s.dx*R+'px,'+-s.dy*R+'px)':'';}
 letGo(){this.keys.clear();this.stick=null;this.fingers.clear();this.backing=this.pinned=0;this.paintStick();for(const b of this.pads.querySelectorAll('.sl-on'))b.classList.remove('sl-on');}
 key(e){
  if(e.metaKey||e.ctrlKey&&e.code!=='ControlLeft'||e.altKey)return false;
  if(e.code==='Escape'||e.code==='KeyI'){if(this.leave()){e.preventDefault();return true;}return false;}
  if(this.mode!=='play'){if((e.code==='Enter'||e.code==='Space')&&!e.repeat&&!e.target?.closest?.('button')){e.preventDefault();this.menu.querySelector('.sl-go')?.click();return true;}return false;}
  if(this.match.phase==='replay'&&!e.repeat&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();this.match.skip();return true;}
  const k=KEYS[e.code];if(!k)return false;e.preventDefault();if(k==='jump'&&!e.repeat)this.hop();this.keys.add(e.code);return true;
 }
 // However quick the tap, it counts.
 hop(){this.latch=true;if(this.match)this.match.me.down=false;}
 release(e){this.keys.delete(e.code);}
 read(){
  const q=idle(),on=k=>[...this.keys].some(c=>KEYS[c]===k),s=this.stick,c=this.match.me,held=k=>[...this.fingers.values()].includes(k),ease=(v,dead)=>Math.sign(v)*Math.pow(clamp((Math.abs(v)-dead)/(1-dead)),1.25);
  q.jump=!!this.latch||held('jump')||on('jump');q.boost=held('boost')||on('boost');q.slide=c.ground&&on('slide');
  q.x=s?ease(s.dx,.1):Number(on('right'))-Number(on('left'));const y=s?ease(s.dy,.2):Number(on('up'))-Number(on('down'));
  if(!c.ground){// In the air the stick tilts the car: forwards, back, or over to either side.
   q.y=y;q.roll=q.x*.5;q.yaw=q.x*.45;q.steady=true;this.pinned=0;return q;
  }
  // On the ground it only steers. GO drives; let go of it and the car slows.
  const go=held('go')||q.boost;q.gas=go?1:s||this.touch()?0:y;q.lift=1200;
  // Nose against something with GO held down: it backs itself out.
  if(this.backing>0){this.backing-=1/60;q.gas=-1;q.boost=false;return q;}
  this.pinned=go&&this.match.phase==='play'&&len(c.v)<60?(this.pinned||0)+1/60:0;if(this.pinned>.7){this.pinned=0;this.backing=.6;}
  return q;
 }
 // ---- What the match says ------------------------------------------------
 scenery(kind,d){if(kind==='goal')this.view.explode(d.at,d.team);}
 event(kind,d){
  const n=this.noise,v=this.view,m=this.match,near=c=>c===m?.me?1:.35*clamp(1.4-Math.hypot(c.p[0]-m.me.p[0],c.p[1]-m.me.p[1])/2400);
  if(kind==='count'){if(d.n)this.big(String(d.n),'',.75);else this.big('GO!','',.7);n.play(d.n?'count':'go');}
  if(kind==='hit'){n.play('hit',clamp(d.x/2600)*Math.max(.35,near(d.car)));if(d.x>700)v.burst(m.ball.p,[.8,.9,1],Math.min(16,d.x/150),700,34,.35,200);if(d.car===m.me)v.shake=Math.max(v.shake,clamp(d.x/9000,0,.18));}
  if(kind==='bounce')n.play('bounce',clamp(d.x/2400)*.6);
  if(['jump','flip','land','bump'].includes(kind)&&d.car){const k=near(d.car);if(k>.05)n.play(kind,k*(kind==='land'?clamp((d.x||0)/700):kind==='bump'?clamp((d.x||0)/1400):1));}
  if(kind==='pad'&&d.car===m.me){n.play(d.x.big?'full':'orb');v.burst([d.x.x,d.x.y,60],[1,.65,.15],d.x.big?18:6,520,30,.4,100);}
  if(kind==='demo'){n.play('demo');v.burst(d.car.p,[1,.5,.12],70,1500,80,.9,500);v.shake=Math.max(v.shake,near(d.car)*.4);if(d.car===m.me)this.big('DEMOLISHED','by '+d.by.name,1.6);}
  if(kind==='back'&&d.car===m.me)v.cut();
  if(kind==='award'&&d.car===m.me)this.award(d.text,d.n);
  if(kind==='goal'){n.play('goal');this.music?.anthem(d.by.name);v.explode(d.at,d.team);this.big(d.own?'OWN GOAL!':esc(d.by.name).toUpperCase()+' SCORED!',Math.round(d.speed*.621)+' mph'+(d.help?' · assist '+esc(d.help.name):''),2.3,d.team);}
  if(kind==='replay'){v.cut();v.sparks=[];this.shout.innerHTML='<small class="sl-replay">REPLAY<i>'+(this.touch()?'Tap':'Space')+' to skip</i></small>'+this.song(m.goal.by.name);this.shout.className='sl-shout sl-low';this.until=1e9;}
  if(kind==='time'){if(d.n>10)this.big(d.n===60?'1 MINUTE LEFT':'30 SECONDS LEFT','',1.4);else{n.play('tick');this.big(d.n?String(d.n):'','',.7);}}
  if(kind==='overtime')this.sudden=true;
  if(kind==='chat')this.say.push({...d,at:this.clock+d.delay});
  if(kind==='end'){n.play('end');this.music?.anthem(d.mvp.name,1.5);n.swell=1;this.big(d.won?'BLUE WIN!':'ORANGE WIN!','',9,d.won?0:1);for(let i=0;i<4;i++)v.burst([(i-1.5)*1500,0,900],[[.2,.5,1],[1,.5,.1]][d.won?0:1],60,1300,60,2,350);}
 }
 big(text,small,hold,team){this.shout.className='sl-shout'+(team===0?' sl-b':team===1?' sl-o':'');this.shout.innerHTML=text?'<strong>'+text+'</strong>'+(small?'<small>'+small+'</small>':''):'';this.until=this.clock+hold;}
 award(text,n){const s=document.createElement('p');s.innerHTML='<b>'+esc(text)+'</b> +'+n;this.awards.append(s);this.noise.play('award');this.gone.push({n:s,at:this.clock+2.2});}
 song(name){const a=ANTHEMS[name];return a?'<p class="sl-song">♪ '+a[1]+' <span>'+esc(name)+'’s anthem</span></p>':'';}
 clear(){this.clock=0;this.until=0;this.say=[];this.gone=[];this.sudden=false;this.labels=[];for(const n of [this.shout,this.chat,this.awards,this.tags])n.replaceChildren();}
 // ---- Every frame --------------------------------------------------------
 step(dt){
  const now=performance.now();let real=(now-(this.last||now-16))/1000;this.last=now;if(real>.5)real=.016;dt=Math.min(real,.05);
  if(this.mode==='none'||!this.view||this.view.gl.isContextLost())return;
  const m=this.match,v=this.view,play=this.mode==='play';this.clock+=dt;
  // An older phone gets a softer picture rather than a slower match.
  this.slow+=((real>.026?1:0)-this.slow)*.02;if(this.slow>.6&&v.scale>.5){v.scale=Math.max(.5,v.scale-.15);this.slow=0;}
  const tick=m.tick;if(this.mode!=='pause')m.step(dt,play?this.read():idle());if(m.tick!==tick||m.phase!=='play')this.latch=false;
  if(this.sudden&&m.phase==='count'){this.sudden=false;this.big('SUDDEN DEATH','Next goal wins',1.6);}
  if(play&&m.phase==='end'&&m.time>3){this.finish();}
  const seen=m.frame(),w=seen||m,ball=w.ball,still=this.mode==='pause'?0:dt;
  if(still&&m.phase!=='count')for(const c of w.cars)v.trail(c,still);
  if(this.mode==='title'||this.mode==='end')v.orbit([0,0,120],still,.09,2700,620);
  else if(m.phase==='end')v.orbit([0,0,200],still,.2,2200,700);
  else if(seen){const c=seen.cars[m.goal.by.id];if(!seen.hidden)v.follow(c,ball,still);if(seen.hidden&&!this.popped){this.popped=true;v.explode(m.at,m.goal.team);this.noise.play('goal');}}
  else v.follow(m.me,m.hidden?{p:m.at}:ball,still,{hold:m.phase==='boom'});
  if(m.phase!=='replay')this.popped=false;
  if(this.wasReplay&&!seen){v.cut();this.shout.replaceChildren();if(m.phase==='count')this.big('3','',.7);}this.wasReplay=!!seen;
  v.draw({ball,cars:w.cars,hidden:w.hidden,last:m.last},still,{pads:m.pads});
  this.noise.step(dt,seen?null:m.me,play&&m.phase!=='end');this.tune(m);
  if(play||this.mode==='pause')this.paint(m,w,seen);
 }
 // The music follows the match: up for the last half minute, out of the way for an anthem.
 tune(m){
  const u=this.music;if(!u)return;u.step();const p=m.phase,quiet=this.mode==='play'&&(p==='boom'||p==='replay'||p==='end')||this.mode==='end'&&u.song;
  if(this.mode==='pause'){u.set(m.phase==='boom'||m.phase==='replay'?'anthem':'pause',.4);return;}
  if(quiet){u.set('anthem',.12);return;}
  if(this.mode==='title')u.set('title',.8);else if(this.mode==='end')u.set('after',2);
  else{if(u.song)u.hush(.7);u.set(m.overtime||m.clock<=30?'late':p==='count'?'count':'play',m.clock<=30&&!m.overtime&&p==='play'?3:1);}
 }
 paint(m,w,seen){
  this.root.dataset.phase=m.phase;
  const p=this.parts,set=(n,t)=>{if(n.textContent!==t)n.textContent=t;};set(p.blue,String(m.score[0]));set(p.orange,String(m.score[1]));set(p.clock,m.overtime?'+'+time(m.extra):time(m.clock));p.clock.classList.toggle('sl-late',m.overtime||m.clock<=30);
  const b=Math.round(m.me.boost);set(p.left,String(b));p.tank.style.strokeDashoffset=String(100-m.me.boost);
  if(this.clock>this.until&&this.shout.firstChild)this.shout.replaceChildren();
  this.say=this.say.filter(s=>{if(s.at>this.clock)return true;const n=document.createElement('p');n.className=s.car.team?'sl-o':'sl-b';n.innerHTML='<b>'+esc(s.car.name)+'</b> '+esc(s.text);this.chat.append(n);while(this.chat.children.length>3)this.chat.firstChild.remove();this.gone.push({n,at:this.clock+3.4});return false;});
  this.gone=this.gone.filter(g=>g.at>this.clock||(g.n.remove(),false));
  const W=this.canvas.clientWidth,H=this.canvas.clientHeight,hide=m.phase==='end';
  for(const l of this.labels){const c=w.cars[l.c.id],q=hide||c.gone?null:this.view.project([c.p[0],c.p[1],c.p[2]+78]);const on=q&&q.x>-.05&&q.x<1.05&&q.y>0&&q.y<1;l.n.style.opacity=on?String(clamp(1.25-q.far/75,.35,.95)):'0';if(on)l.n.style.transform='translate('+(q.x*W).toFixed(1)+'px,'+(q.y*H).toFixed(1)+'px) translate(-50%,-100%) scale('+clamp(14/q.far+.55,.62,1).toFixed(2)+')';}
 }
 destroy(){document.removeEventListener('visibilitychange',this.hide);window.removeEventListener('blur',this.blur);this.host.closest('[data-app]')?.removeAttribute('data-playing');this.noise?.destroy();this.music?.destroy();this.music=null;this.view?.destroy();this.view=null;this.mode='none';}
}
