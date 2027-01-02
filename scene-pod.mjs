// Santa Pod's own screens: the poster on the garage wall, the bill for each
// event, and the drag race, which is one thumb and a needle.
import {POSTER,CARDS} from './charlie-script.mjs?v=145';
import {LENGTH,DRIFT_TARGET,showTime} from './charlie-plan.mjs?v=148';
import {speechBubble} from './speech.mjs?v=169';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const box=(c,x,y,w,h,k,r=3)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
const shape=(c,p,k)=>{c.fillStyle=k;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill();};
// As big as it can be without going over.
function fit(c,t,x,y,w,size,k,font='900',align='center'){c.font=font+' '+size+'px "Arial Black",Impact,Arial,sans-serif';const m=c.measureText(t).width;if(m>w)c.font=font+' '+size*w/m+'px "Arial Black",Impact,Arial,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=k;c.fillText(t,x,y);}
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
// ---- The poster ------------------------------------------------------------------
export function paintPoster(c,w,h){
 box(c,0,0,w,h,'#efe2bd',0);const u=w/100;c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 // Sunburst, two cars nose to nose, and an enormous amount of red.
 const cy=h*.5;for(let i=0;i<28;i++){const a=i/28*TAU;if(i%2)continue;shape(c,[[w/2,cy],[w/2+Math.cos(a)*h,cy+Math.sin(a)*h],[w/2+Math.cos(a+TAU/28)*h,cy+Math.sin(a+TAU/28)*h]],'#f6d27c');}
 box(c,0,0,w,h*.125,'#1f3f8f',0);fit(c,POSTER.top,w/2,h*.066,w*.86,12*u,'#fff','italic 900');
 for(const [t,y,s] of [[POSTER.title[0],.2,21],[POSTER.title[1],.31,19]]){fit(c,t,w/2+u*.9,h*y+u*1.1,w*.9,s*u,'#7d1712');fit(c,t,w/2,h*y,w*.9,s*u,'#d5281f');}
 const car=(x,d,k,dark)=>{c.save();c.translate(x,h*.545);c.scale(d*u,u);for(const q of [-13,13]){dot(c,q,6.4,5.6,'#17191d');dot(c,q,6.4,2.6,'#c9ced1');}shape(c,[[-23,6],[-23,-1],[-15,-3],[-8,-10],[6,-10],[13,-3],[22,0],[23,6]],k);shape(c,[[-7,-3.4],[-4.4,-8],[4.6,-8],[9,-3.4]],'#22303a');shape(c,[[-23,2],[22,2],[23,4],[-23,4]],dark);c.restore();};
 for(let i=0;i<13;i++){const q=i%2?1:-1;c.globalAlpha=.55;dot(c,w/2+q*(38+rnd(i)*12)*u,h*(.555+rnd(i+.4)*.035),(3+rnd(i+.7)*4)*u,'#f7f3e6');}c.globalAlpha=1;
 car(w*.27,1,'#858d98','#d5281f');car(w*.74,-1,'#fdfdfb','#c9a24a');
 box(c,0,h*.6,w,h*.045,'#17191d',0);for(let i=0;i<20;i++)for(let j=0;j<2;j++)if((i+j)%2)box(c,i*w/20,h*(.6+j*.0225),w/20+.4,h*.0225+.4,'#f7f3e6',0);
 box(c,0,h*.645,w,h*.235,'#d5281f',0);fit(c,POSTER.prize,w/2,h*.687,w*.8,8.5*u,'#ffe9a8');fit(c,POSTER.money,w/2+u*.9,h*.792+u*1.1,w*.9,25*u,'#7d1712');fit(c,POSTER.money,w/2,h*.792,w*.9,25*u,'#fff');
 box(c,0,h*.88,w,h*.12,'#17191d',0);fit(c,POSTER.when,w/2,h*.943,w*.8,12*u,'#ffd257');
 c.strokeStyle='#0000001a';c.lineWidth=u*.7;for(const y of [.333,.667]){c.beginPath();c.moveTo(0,h*y);c.lineTo(w,h*y+u);c.stroke();}c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2+u*.6,h);c.stroke();c.restore();
}
export class PosterScene{
 constructor(l){this.l=l;this.t=0;l.fade(1);l.rest(()=>l.finish());l.sound.play('posterSlap');}
 step(dt){this.t+=dt;this.l.fade(1-ease(this.t/.3));}
 draw(c,w,h){
  // Corrugated garage wall, and tape on the corners.
  c.fillStyle='#4c565f';c.fillRect(0,0,w,h);for(let x=0;x<w+30;x+=30){c.fillStyle='#5b6670';c.fillRect(x,0,14,h);c.fillStyle='#434c55';c.fillRect(x+24,0,5,h);}
  const g=c.createRadialGradient(w/2,h*.42,20,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,'rgba(255,240,205,.2)');g.addColorStop(1,'rgba(8,10,16,.72)');c.fillStyle=g;c.fillRect(0,0,w,h);
  const H=Math.min(h*.9,(w*.86)*1.42),W=H/1.42,z=this.l.reduced()?1:.93+.07*ease(this.t/2.4);c.save();c.translate(w/2,h/2);c.rotate(-.018);c.scale(z,z);box(c,-W/2+9,-H/2+12,W,H,'#0000005c',0);c.translate(-W/2,-H/2);paintPoster(c,W,H);
  for(const [x,y,a] of [[0,0,-.7],[W,0,.7],[0,H,.7],[W,H,-.7]]){c.save();c.translate(x,y);c.rotate(a);box(c,-W*.07,-W*.028,W*.14,W*.056,'#f6efd0b8',1);c.restore();}c.restore();
 }
}
// ---- What each event wants -----------------------------------------------------------
function bill(l,key,go){
 const d=CARDS[key]||key,tap=l.touch()?'tap':'click or press Space',text=s=>s.replace('{tap}',tap).replace('{Tap}',tap[0].toUpperCase()+tap.slice(1)).replace('{drift}',l.touch()?'tap DRIFT':'tap Space').replace('{target}',DRIFT_TARGET.toLocaleString('en-GB')),p=document.createElement('div');p.className='pod-card';p.setAttribute('role','dialog');p.setAttribute('aria-label',d.title);
 p.innerHTML='<header><small>SANTA POD '+(d.n?'WINTER SHOWDOWN':'RACEWAY')+'</small><b>'+(d.n?'EVENT '+d.n+' OF 3':'')+'</b></header><h2>'+d.title+'</h2><p class="pod-win">'+text(d.win)+'</p><ul>'+d.how.map(t=>'<li>'+text(t)+'</li>').join('')+'</ul><button type="button">'+d.button+'</button>';
 const b=p.querySelector('button');b.onclick=e=>{e.stopPropagation();l.audio.init();if(!p.gone){p.gone=true;l.sound.play('cardGo');go();}};l.root.append(p);requestAnimationFrame(()=>requestAnimationFrame(()=>{p.classList.add('up');b.focus({preventScroll:true});}));
 p.go=()=>b.onclick({stopPropagation(){}});return p;
}
export class PodCardScene{
 constructor(l,kind,g){this.l=l;this.g=g;this.t=0;this.out=0;l.fade(1);const q=g.story.two.quest;this.p=bill(l,q.card,()=>{this.out=.001;this.p.classList.remove('up');});}
 step(dt){this.t+=dt;const q=this.g.story.two.quest;q?.derby&&(q.clock+=dt);this.g.east.pod.breathe(dt);if(this.out){this.out+=dt;this.l.fade(ease(this.out/.4));if(this.out>.46)this.l.finish();}else this.l.fade(1-ease((this.t-.1)/.5));}
 key(e,down){if(down&&!e.repeat&&['Space','Enter','KeyE'].includes(e.code)&&this.t>.4){this.p.go();return true;}return false;}
 leave(){this.p.remove();}
 draw(c,w,h){c.fillStyle='rgba(10,10,22,.42)';c.fillRect(0,0,w,h);}
}
// ---- The engines, since the game's own are asleep while a scene is up -------------------
class Revs{
 constructor(l){this.l=l;this.list=[];}
 start(){const a=this.l.audio,c=a.ctx;if(!c||!a.sfx||c.state==='closed'||this.list.length)return;for(const [type,mul,level,side] of [['sawtooth',1,.075,'me'],['square',.5,.05,'me'],['sawtooth',1.17,.03,'him']]){const o=c.createOscillator(),f=c.createBiquadFilter(),v=c.createGain();o.type=type;f.type='lowpass';f.Q.value=2;v.gain.value=0;o.connect(f);f.connect(v);v.connect(a.sfx);o.start();this.list.push({o,f,v,mul,level,side});}}
 set(me,him,on,pitch=1){const c=this.l.audio.ctx;if(!c)return;const t=c.currentTime;for(const n of this.list){const r=n.side==='me'?me:him,k=clamp(r.rev);n.o.frequency.setTargetAtTime((44+k*142)*n.mul*(n.side==='me'?pitch||1:1)*(r.cut?.86:1),t,.022);n.f.frequency.setTargetAtTime((260+k*k*1900)*(n.side==='me'?Math.max(1,pitch**.6):1),t,.03);n.v.gain.setTargetAtTime(on&&(n.side!=='me'||pitch)?n.level*(n.side==='me'?Math.min(1,1.15/pitch**.35):1)*(.35+.65*k)*(r.cut?.4:1):0,t,.03);}}
 stop(){const c=this.l.audio.ctx;for(const n of this.list){try{n.v.gain.setTargetAtTime(0,c.currentTime,.05);n.o.onended=()=>{n.o.disconnect();n.f.disconnect();n.v.disconnect();};n.o.stop(c.currentTime+.3);}catch{}}this.list=[];}
}
// Foot down, clutch in: she sits up near the middle of the dial and shakes.
const held=(d,t,more=0)=>{const warm=d.stage==='ready'&&d.t<1.45,up=d.stage==='run'?1:ease(d.t/.5);return (warm?.72+.05*Math.sin(t*11):.58+more+.035*Math.sin(t*9.3)+.018*Math.sin(t*23))*up;};
const RED='#ff5b46',PINK='#ff8fab',GOLD='#ffd257',GO='#5cf07a';
export class DragScene{
 constructor(l,kind,g){this.l=l;this.g=g;this.t=0;this.out=0;this.dim=1;this.pulse=0;l.fade(1);this.revs=new Revs(l);const q=this.q=g.story.two.quest;q.drag=null;
  // He has already read this once if he is back after losing.
  if(!q.dragCard){q.startDrag(g);}else this.p=bill(l,q.dragCard,()=>{q.state.said.dragCard=true;this.p.classList.remove('up');this.g.emit('save');q.startDrag(g);const p=this.p;setTimeout(()=>p.remove(),400);});}
 leave(){this.p?.remove();this.revs.stop();}
 canSkip(){return false;}
 go(){if(!this.q.drag||this.out||this.t<.3)return;const how=this.q.dragTap(this.g);if(!how)return;this.pulse=1;const s=this.l.sound,legs=this.q.drag.me.pedals;s.play(how==='foul'?'wrong':legs?'chainRattle':'shift',{rate:(how==='early'?.7:1)*(legs?1.7:1),level:legs?.45:1});if(how==='perfect')s.play('multUp',{rate:1.3});}
 press(){this.tapped=performance.now();this.go();}
 tap(x,y,key){if(key||performance.now()-(this.tapped||-1e9)>700)this.go();}
 key(e,down){if(down&&!e.repeat&&['Space','Enter','KeyE','ArrowUp','KeyW'].includes(e.code)){this.l.audio.init();if(this.p&&!this.q.drag)this.p.go();else this.go();return true;}return ['Space','Enter','KeyE'].includes(e.code);}
 step(dt){
  this.t+=dt;this.pulse=Math.max(0,this.pulse-dt*5);const q=this.q,g=this.g,d=q.drag;this.dim+=((d?0:1)-this.dim)*Math.min(1,dt*6);
  if(!d){g.east.pod.breathe(dt);this.l.fade(1-ease((this.t-.1)/.5));return;}
  const was={lights:d.lights,stage:d.stage,run:d.run,mine:d.mine};q.dragStep(dt,g);
  if(d.lights!==was.lights&&d.lights>0)this.l.sound.play(d.lights===4?'countGo':'countIn');
  if(d.mine!=null&&was.mine==null)this.l.sound.play('lapDone');if(d.stage==='over'&&was.stage!=='over')this.l.sound.play(d.verdict==='won'?'eventWon':'multLost');
  this.revs.start();const m=d.me,h=d.him.car,wait=d.stage==='ready'||d.stage==='run'?held(d,this.t):0,his=d.stage==='ready'||d.stage==='run'?held(d,this.t+1.7,.05):0;this.revs.set({rev:m.off?(d.mine!=null?m.v/500:wait):m.rev,cut:m.gap>0||m.bog>0},{rev:h.off?his:h.rev,cut:h.gap>0},d.stage!=='over'||d.t<2,q.pitch);
  let f=d.t<.5&&d.stage==='ready'?1-ease(d.t/.45):0;
  if(d.stage==='over'){const hold=d.verdict==='foul'?2.2:2.7;if(d.t>hold)f=ease((d.t-hold)/.4);if(d.t>hold+.45){if(q.dragDone){this.l.fade(1);this.revs.stop();this.l.finish();return;}q.nextRun(g);f=1;}}
  this.l.fade(f);
 }
 draw(c,w,h){
  if(this.dim>.01){c.fillStyle='rgba(10,10,22,'+(.42*this.dim).toFixed(3)+')';c.fillRect(0,0,w,h);}const d=this.q.drag;if(!d)return;
  const tall=w<h,S=this.q.sides,solo=this.q.single,m=d.me,him=d.him.car,R=tall?Math.min(w*.27,h*.16,116):Math.min(h*.29,w*.155,126),X=tall?w/2:w-R-Math.max(26,w*.045),Y=tall?h-R-Math.max(40,h*.055):h*.56;
  c.save();c.textBaseline='middle';
  // How far there is to go, for both of them.
  const px=tall?26:Math.max(40,w*.055),y0=h*(tall?.68:.86),y1=h*(tall?.2:.2),at=s=>y0+(y1-y0)*clamp(s/LENGTH);
  box(c,px-9,y1-12,18,y0-y1+24,'#14171ecc',9);for(let i=0;i<6;i++)for(let j=0;j<2;j++)if((i+j)%2)box(c,px-9+i*3,y1-6+j*3,3,3,'#fff',0);
  for(const [s,k,t,side] of [[him.s,'#f4f5f3',S.him.letter,-1],[m.s,PINK,S.me.letter,1]]){const x=px+side*11;dot(c,x,at(s),11,'#14171e');dot(c,x,at(s),9.4,k);c.font='900 11px Arial,sans-serif';c.textAlign='center';c.fillStyle='#1b2024';c.fillText(t,x,at(s)+.5);}
  // Best of three.
  const sy=tall?Math.max(74,h*.1):30,row=(x,name,n,k,left)=>{c.font='800 13px Arial,sans-serif';c.textAlign=left?'right':'left';c.fillStyle='#fff';c.fillText(name,x,sy);const tw=c.measureText(name).width+12;for(let i=0;i<2;i++){dot(c,left?x-tw-i*16:x+tw+i*16,sy,5.6,'#ffffff40');if(i<n)dot(c,left?x-tw-i*16:x+tw+i*16,sy,5.6,k);}};
  if(solo){c.font='800 13px Arial,sans-serif';const t=solo.time?'BEST  '+showTime(solo.time)+' s  '+solo.name:'NO TIMES YET',tw=c.measureText(t).width+34;box(c,w/2-tw/2,sy-15,tw,30,'#1c2030d6',15);c.textAlign='center';c.fillStyle=GOLD;c.fillText(t,w/2,sy+.5);}
  else{box(c,w/2-(tall?168:188),sy-15,tall?336:376,30,'#1c2030d6',15);row(w/2-28,tall?S.him.short:S.him.name,d.lost,'#f4f5f3',true);row(w/2+28,S.me.name,d.won,PINK,false);c.font='900 12px Arial,sans-serif';c.textAlign='center';c.fillStyle=GOLD;c.fillText('RUN '+d.run,w/2,sy+.5);}
  this.tree(c,d,tall?w-34:w*.5-Math.min(200,w*.25),tall?h*.34:h*.42,tall?.86:1);
  this.dial(c,d,X,Y,R);
  // What he just did, and what to do now.
  const say=(t,k,size,x,y)=>{c.font='900 '+size+'px Arial,sans-serif';c.textAlign='center';c.lineJoin='round';c.strokeStyle='#14171e';c.lineWidth=size*.24;c.strokeText(t,x,y);c.fillStyle=k;c.fillText(t,x,y);};
  const age=this.q.clock-d.saidAt;if(d.said&&age<1&&d.stage==='run'){c.globalAlpha=clamp(2.6-age*2.6);say(d.said,d.how==='perfect'?GO:d.how==='early'||d.how==='slow'?RED:d.how==='late'?GOLD:'#fff',tall?24:23,X,Y-R-(tall?26:24)-age*12);c.globalAlpha=1;}
  else{const tap=this.l.touch()?'TAP':'SPACE';let t='';if(d.stage==='ready')t=d.t>1.4?'WAIT FOR THE GREEN':'';else if(d.stage==='run'&&m.off&&d.mine==null)t=tap+' TO LAUNCH!';else if(d.stage==='run'&&(m.pedals||m.gear<m.gears)&&d.mine==null&&m.needle>=m.green[m.gear][0]-.03)t=tap+(m.pedals?' TO PEDAL!':' TO SHIFT!');if(t)say(t,d.stage==='run'?GO:'#fff',tall?21:19,X,Y-R-(tall?26:24));}
  this.crowd(c,w,h);
  if(d.stage==='over'){const k=ease(d.t/.22),y=h*(tall?.42:.36),name={won:solo?'YOU WIN':'YOU WIN THE RUN',lost:S.him.name+' WINS IT',foul:'RED LIGHT'}[d.verdict];c.globalAlpha=k;const bw=Math.min(w-30,440),bx=tall?w/2:w*.5;box(c,bx-bw/2,y-50,bw,d.verdict==='foul'?86:106,'#1c2030f0',10);box(c,bx-bw/2,y-50,bw,5,d.verdict==='won'?GO:RED,3);c.font='900 '+Math.min(27,bw*.066)+'px Arial,sans-serif';c.textAlign='center';c.fillStyle=d.verdict==='won'?GO:'#fff';c.fillText(name,bx,y-18);c.font='700 16px Arial,sans-serif';c.fillStyle='#dfe5ea';
   if(d.verdict==='foul')c.fillText('You went before the green.',bx,y+14);else{c.fillText(S.me.full+'  '+(d.mine!=null?showTime(d.mine)+' s':'—'),bx,y+13);c.fillText(S.him.full+'  '+(d.his!=null?showTime(d.his)+' s':'—'),bx,y+36);}c.globalAlpha=1;}
  c.restore();
 }
 // The stands have opinions.
 crowd(c,w,h){
  const v=this.q.view;if(!v)return;c.save();c.font='700 14px "Courier New",monospace';c.textAlign='center';c.textBaseline='top';
  for(const s of this.q.crowd.voice){const b=speechBubble(c,s.actor,s.text,v,w,h),x=clamp(b.left,w>h?w*.09:8,(w>h?w*.655:w-8)-b.width);c.globalAlpha=clamp(Math.min(s.age/.12,s.left/.25));c.fillStyle='#2c2944ed';c.beginPath();c.roundRect(x,b.top,b.width,b.height,6);c.fill();c.beginPath();c.moveTo(b.x-5,b.y-1);c.lineTo(b.x,b.y+7);c.lineTo(b.x+5,b.y-1);c.fill();c.fillStyle='#fbd3df';b.lines.forEach((l,i)=>c.fillText(l,x+b.width/2,b.top+10+i*18));}
  c.restore();
 }
 tree(c,d,x,y,s){
  const a=d.stage==='ready'||d.verdict==='foul'&&d.stage==='over'?1:d.stage==='over'?0:clamp(2.4-d.t*1.4);if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);box(c,-27,-92,54,184,'#14171eee',12);c.strokeStyle='#ffffff2b';c.lineWidth=2;c.strokeRect(-27,-92,0,0);
  const lit=(v,on,k,r=16)=>{if(on){const g=c.createRadialGradient(0,v,2,0,v,40);g.addColorStop(0,k+'aa');g.addColorStop(1,k+'00');c.fillStyle=g;c.beginPath();c.arc(0,v,40,0,TAU);c.fill();}dot(c,0,v,r,'#000');dot(c,0,v,r-2.4,on?k:'#2d3038');if(on)dot(c,-4,v-5,3.4,'#ffffffb0');};
  const foul=d.verdict==='foul'&&d.stage==='over',n=foul?0:d.lights;for(let i=0;i<3;i++)lit(-70+i*34,d.stage==='ready'&&n>i,'#ffb326');lit(32,d.stage==='run','#53ef6c');lit(67,foul,'#ff4634');c.restore();
 }
 dial(c,d,x,y,R){
  const m=d.me,A=PI*.78,B=PI*2.22,ang=v=>A+(B-A)*clamp(v,0,1.06)/1.06,run=d.stage==='run'&&!m.off,n=m.off?(d.stage==='ready'||d.stage==='run'&&d.mine==null?held(d,this.t):0):m.needle,gear=clamp(m.gear,1,m.gears),band=m.pedals||gear<m.gears?m.green[gear]:null,hot=run&&band&&n>=band[0]&&n<=band[1];
  c.save();c.translate(x,y);const z=1+this.pulse*.05;c.scale(z,z);dot(c,0,4,R+9,'#0000004d');dot(c,0,0,R+8,'#2a2f3a');dot(c,0,0,R+4,'#12151c');if(hot){c.strokeStyle=GO+'aa';c.lineWidth=7;c.beginPath();c.arc(0,0,R+6,0,TAU);c.stroke();}
  c.lineCap='butt';const arc=(a,b,k,t,r=R*.86)=>{c.strokeStyle=k;c.lineWidth=t;c.beginPath();c.arc(0,0,r,ang(a),ang(b));c.stroke();};arc(0,1.06,'#39404e',R*.13);arc(1,1.06,RED,R*.13);if(band)arc(band[0],band[1],hot?GO:'#35b356',R*.17);
  for(let i=0;i<=8;i++){const a=ang(i/8);c.strokeStyle='#f1f4f6';c.lineWidth=2.4;c.beginPath();c.moveTo(Math.cos(a)*R*.76,Math.sin(a)*R*.76);c.lineTo(Math.cos(a)*R*.66,Math.sin(a)*R*.66);c.stroke();c.font='700 '+R*.12+'px Arial,sans-serif';c.textAlign='center';c.fillStyle='#c5ccd3';c.fillText(String(i),Math.cos(a)*R*.55,Math.sin(a)*R*.55);}
  const a=ang(n);c.save();c.rotate(a);shape(c,[[-R*.12,-R*.035],[R*.88,-R*.012],[R*.88,R*.012],[-R*.12,R*.035]],hot?'#fff':'#ff7a5c');c.restore();dot(c,0,0,R*.25,'#1f2430');dot(c,0,0,R*.22,'#0e1117');
  c.textAlign='center';c.fillStyle=hot?GO:'#fff';c.font='900 '+R*.3+'px Arial,sans-serif';c.fillText(m.pedals?String(m.strokes):String(gear),0,R*.015);c.fillStyle='#fff';c.font='900 '+R*.22+'px Arial,sans-serif';c.fillText(String(Math.round(m.v*.24)),0,R*.56);c.fillStyle='#9aa4ae';c.font='700 '+R*.1+'px Arial,sans-serif';c.fillText('MPH',0,R*.74);c.restore();
 }
}
