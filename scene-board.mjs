// The board, close up: Lewis writing on it, and later the whole plan going up.
import {BOARD,paintBoard,warmBoard,BLANK,WRITTEN,TITLED,PLANNED} from './plan-board.mjs?v=131';
import {PLAN_TALK} from './act-two-script.mjs?v=145';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
let wall=null;
function bricks(){
 if(wall)return wall;wall=document.createElement('canvas');wall.width=wall.height=480;const c=wall.getContext('2d');c.fillStyle='#4b3b35';c.fillRect(0,0,480,480);
 for(let r=0;r<12;r++)for(let i=-1;i<6;i++){const x=i*96+(r%2)*48,y=r*40,q=rnd((((i%5)+5)%5)*7+r*13+r%2);c.fillStyle=['#73402f','#7d4836','#69392b','#784332','#5f3428'][Math.floor(q*5)];for(const u of [0,480,-480]){c.beginPath();c.roundRect(x+u+2,y+2,92,36,4);c.fill();}}
 return wall;
}
class BoardScene{
 constructor(layer){this.l=layer;warmBoard();this.t=0;this.pen=null;this.hand=0;this.squeak=0;this.at={x:760,y:420};}
 view(w,h,room=0){const k=Math.min((w-28)/(BOARD.w+70),(h-room-26)/(BOARD.h+70));return {k,x:(w-BOARD.w*k)/2,y:Math.max(16,(h-room-BOARD.h*k)/2)};}
 backdrop(c,w,h){c.fillStyle=c.createPattern(bricks(),'repeat');c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,-h*.08,20,w/2,h*.2,Math.max(w,h)*.85);g.addColorStop(0,'rgba(255,214,140,.2)');g.addColorStop(.4,'rgba(60,34,24,.35)');g.addColorStop(1,'rgba(12,8,14,.88)');c.fillStyle=g;c.fillRect(0,0,w,h);}
 board(c,w,h,state,room=0){
  this.backdrop(c,w,h);const v=this.view(w,h,room);c.save();c.translate(v.x,v.y);c.scale(v.k,v.k);c.fillStyle='#0000004d';c.beginPath();c.roundRect(-14,-4,BOARD.w+46,BOARD.h+44,16);c.fill();
  const pen=paintBoard(c,state);if(pen){this.pen=pen;this.at.x+=(pen.x-this.at.x)*.5;this.at.y+=(pen.y-this.at.y)*.5;}this.reach=Math.max(520,(h-v.y)/v.k-this.at.y+90);this.arm(c);c.restore();const g=c.createRadialGradient(w/2,h*.36,w*.2,w/2,h*.4,Math.max(w,h)*.72);g.addColorStop(0,'rgba(255,226,170,.05)');g.addColorStop(1,'rgba(14,8,18,.5)');c.fillStyle=g;c.fillRect(0,0,w,h);
 }
 // Lewis's hand, and the sleeve of his blue hoodie.
 arm(c){
  if(this.hand<=.01)return;const off=(1-ease(this.hand))*(this.reach||520),x=this.at.x+off*.8,y=this.at.y+off;c.save();c.translate(x,y);
  c.save();c.globalAlpha=.2;c.translate(14,22);c.fillStyle='#000';c.beginPath();c.ellipse(92,120,64,34,.9,0,TAU);c.fill();c.restore();
  const fade=(k,o=1)=>{const f=c.createLinearGradient(172,226,346,502),[r,g,b]=[1,3,5].map(i=>parseInt(k.slice(i,i+2),16));for(const [q,v] of [[0,1],[.4,1],[.72,.5],[1,0]])f.addColorStop(q,`rgba(${r},${g},${b},${v*o})`);return f;};
  c.lineCap='butt';for(const [k,n] of [['#27477c',124],['#3b6fc0',112]]){c.strokeStyle=fade(k);c.lineWidth=n;c.beginPath();c.moveTo(160,207);c.lineTo(350,508);c.stroke();}c.lineCap='round';c.lineWidth=5;for(const q of [.12,.26]){c.strokeStyle=fade('#335fa6');c.beginPath();const u=172+248*q,v=226+394*q;c.moveTo(u-46,v+32);c.quadraticCurveTo(u+4,v+12,u+48,v-28);c.stroke();}
  c.strokeStyle='#335fa6';c.lineWidth=26;c.beginPath();c.moveTo(118,226);c.lineTo(204,172);c.stroke();
  c.strokeStyle='#22252c';c.lineWidth=17;c.beginPath();c.moveTo(12,14);c.lineTo(106,112);c.stroke();c.strokeStyle=this.ink||'#2b3c66';c.lineWidth=17;c.beginPath();c.moveTo(12,14);c.lineTo(30,33);c.stroke();c.fillStyle='#22252c';c.beginPath();c.moveTo(-1,-1);c.lineTo(17,7);c.lineTo(6,19);c.fill();
  c.fillStyle='#f0cba6';c.strokeStyle='#c1956f';c.lineWidth=3;c.beginPath();c.ellipse(110,134,55,46,.75,0,TAU);c.fill();c.stroke();for(const [a,b,l,q] of [[56,72,46,.86],[70,104,46,.72],[84,134,42,.6],[104,160,34,.5]]){c.save();c.translate(a,b);c.rotate(q);c.beginPath();c.roundRect(-8,-13,l+14,26,13);c.fill();c.stroke();c.restore();}
  c.save();c.translate(80,58);c.rotate(1.25);c.beginPath();c.roundRect(-10,-14,66,28,14);c.fill();c.stroke();c.restore();c.fillStyle='#f0cba6';c.beginPath();c.ellipse(120,130,38,34,.75,0,TAU);c.fill();c.restore();
 }
 // Nothing goes on the board until the pen is there to put it on.
 get ready(){return this.hand>.97;}
 reachFor(to,dt){if(this.hand<.05)this.at={...to};const k=Math.min(1,dt*9);this.at.x+=(to.x-this.at.x)*k;this.at.y+=(to.y-this.at.y)*k;return Math.hypot(to.x-this.at.x,to.y-this.at.y)<9;}
 writing(dt,on,rate=1){this.hand=clamp(this.hand+dt*(on?3:-2.4));if(on&&this.ready&&(this.squeak-=dt)<=0){this.squeak=.12+Math.random()*.13;this.l.sound.play('pen',{rate:(.82+Math.random()*.4)*rate,level:.7+Math.random()*.4});}}
}
export class WriteScene extends BoardScene{
 constructor(layer,kind){super(layer);this.first=kind==='write1';this.span=this.first?4.2:4;this.done=0;this.f=0;this.ink=this.first?'#27375f':'#c22f3d';this.state=this.first?{...BLANK}:{...WRITTEN};this.at=this.first?{x:150,y:158}:{x:150,y:68};}
 step(dt){
  this.t+=dt;const on=this.t>.45&&this.f<1;this.writing(dt,on);if(on&&this.ready)this.f=clamp(this.f+dt/this.span);if(this.f>=1)this.done+=dt;if(this.first)this.state.words=this.f;else this.state.title=this.f;
  if(this.done>.7&&!this.asked){this.asked=true;this.l.rest(()=>{this.away=.001;});}if(this.away)this.away+=dt;
  this.l.fade(this.t<.35?1-this.t/.35:clamp((this.away||0)/.35));if(this.away>.4)this.l.finish();
 }
 draw(c,w,h){const p=this.l.reduced()?0:ease(this.t/6)*.03;c.translate(w/2,h/2);c.scale(1+p,1+p);c.translate(-w/2,-h/2);this.board(c,w,h,this.state);}
}
export class PlanScene extends BoardScene{
 constructor(layer){super(layer);this.state={...TITLED,plan:[0,0,0]};this.ink='#c22f3d';this.at={x:150,y:166};this.drawing=-1;this.step1=0;this.room=0;}
 canSkip(){return this.t>1;}
 step(dt){
  this.t+=dt;this.room+=((this.l.speech&&!this.l.speech.silent||this.talking?this.space():0)-this.room)*Math.min(1,dt*5);
  if(this.t<.35)this.l.fade(1-this.t/.35);else if(!this.leaving)this.l.fade(0);
  let on=false;
  if(this.t>.9&&this.state.cross<1){on=true;if(this.ready)this.state.cross=clamp(this.state.cross+dt/1.35);if(this.state.cross>=1)this.pause=.7;}
  else if(this.pause>0){this.pause-=dt;if(this.pause<=0)this.speak();}
  // One drawing after another, always by hand: quicker if the talk has moved on.
  const i=this.state.plan.findIndex(f=>f<1);
  if(i>=0&&i<=this.drawing){this.ink='#d23b3b';on=true;const f=this.state.plan[i],there=f>0||this.reachFor({x:48+i*312+62,y:228},dt);if(this.ready&&there)this.state.plan[i]=clamp(f+dt/(i<this.drawing||this.hurry?.9:3.4));}
  else if(this.pinUp&&this.hand<=0){this.pinUp=false;this.cards=.001;this.pinned=0;}
  this.writing(dt,on);
  if(this.cards){this.cards+=dt;const n=clamp(this.cards/.95,0,3),was=Math.ceil(this.state.cards);this.state.cards=n;if(Math.floor(n+.72)>(this.pinned||0)&&this.pinned<3){this.pinned++;this.l.sound.play('pin',{rate:.92+this.pinned*.06});}if(n>=3&&this.cards>3.6)this.l.act('RIGHT THEN',false);}
  if(this.leaving){this.leaving+=dt;this.l.fade(clamp(this.leaving/.4));if(this.leaving>.45)this.l.finish();}
 }
 space(){return Math.min(112,this.l.h*.27);}
 action(){if(this.cards>3.6&&!this.leaving)this.leaving=.001;}
 speak(){
  this.talking=true;const list=PLAN_TALK.slice(),l=this.l;let n=0;
  const go=()=>{const line=list.shift();if(!line){l.say(null);this.talking=false;this.pinUp=true;return;}if(!line[1]){l.say(null);this.hurry=true;l.speech={left:2.3,then:go,silent:true};return;}if(n<3)this.drawing=n;l.say(line,{wait:true,then:go});n++;};go();
 }
 draw(c,w,h){this.board(c,w,h,this.state,this.room);}
}
// A good look at it, for as long as he likes.
export class LookScene extends BoardScene{
 constructor(layer,kind,g){super(layer);this.state=g?.story?.two?.board||PLANNED;const two=g?.story?.two;this.two=two?.primed&&two.state.said.pieces?two:null;}
 // Everything is on the board. All that is left is to do it.
 action(){
  if(!this.two||this.ask||this.away)return;const l=this.l;l.rest(null);l.act('');l.sound.play('click');const a=this.ask=document.createElement('div');a.className='scene-ask';a.setAttribute('role','dialog');a.setAttribute('aria-label','Commence breakout?');a.innerHTML='<strong>Commence breakout?</strong><p>There’s no going back until Grandma’s home.</p><div><button type="button" class="yes">Let’s do it</button><button type="button" class="no">Not yet</button></div>';
  a.querySelector('.yes').onclick=e=>{e.stopPropagation();if(this.away)return;this.two.committed=true;l.sound.play('found');this.leave();this.away=.001;};a.querySelector('.no').onclick=e=>{e.stopPropagation();this.leave();l.act('COMMENCE BREAKOUT');l.rest(()=>{this.away=.001;l.act('');});};l.root.append(a);a.querySelector('.yes').focus({preventScroll:true});
 }
 leave(){this.ask?.remove();this.ask=null;}
 key(e,down){if(!this.ask)return false;if(!down||e.repeat)return true;if(e.code==='Escape'){this.ask.querySelector('.no').click();return true;}if(['Enter','Space'].includes(e.code)){(document.activeElement?.classList.contains('no')?this.ask.querySelector('.no'):this.ask.querySelector('.yes')).click();return true;}if(['Tab','ArrowLeft','ArrowRight'].includes(e.code)){const n=this.ask.querySelector('.no'),y=this.ask.querySelector('.yes');(document.activeElement===y?n:y).focus();return true;}return true;}
 step(dt){this.t+=dt;if(this.t>.35&&!this.asked){this.asked=true;this.l.rest(()=>{this.away=.001;this.l.act('');});if(this.two)this.l.act('COMMENCE BREAKOUT');}if(this.away)this.away+=dt;this.l.fade(this.t<.3?1-this.t/.3:clamp((this.away||0)/.25));if(this.away>.28)this.l.finish();}
 draw(c,w,h){this.board(c,w,h,this.state,this.two?84:0);}
}
// A job done: the tick. Lewis, given a pen, gets carried away.
export class TickScene extends BoardScene{
 constructor(layer,kind,g){
  super(layer);const who=this.who=g?.story?.two?.quest?.who||'lewis',was=g?.story?.two?.board||PLANNED;this.state={...was,done:[...was.done.filter(id=>id!==who),who],tick:{[who]:0},boom:who==='lewis'?0:was.boom||0,beast:who==='charlie'?0:was.beast||0};this.extra={lewis:'boom',charlie:'beast'}[who];this.draws=!!this.extra;
  this.ink='#2f9e57';const card=['isaac','charlie','lewis'].indexOf(who);this.at={x:48+card*312+222,y:514};this.after=0;
 }
 step(dt){
  this.t+=dt;const s=this.state,who=this.who,ticking=this.t>.8&&s.tick[who]<1;let on=ticking;
  if(ticking&&this.ready)s.tick[who]=clamp(s.tick[who]+dt/.55);
  if(this.draws&&s.tick[who]>=1&&s[this.extra]<1){this.after+=dt;if(this.after>.55){on=true;const k=this.extra,there=s[k]>0||this.reachFor(k==='boom'?{x:1000,y:300}:{x:440,y:366},dt);this.ink=k==='boom'?'#d23b3b':s[k]<.15?'#23262e':s[k]<.42?'#e88a1a':s[k]<.9?'#d99a00':'#d23b3b';if(this.ready&&there)s[k]=clamp(s[k]+dt/(k==='boom'?6.2:6.8));}}
  this.writing(dt,on,this.draws&&s[this.extra]>0?.86:1);
  if(s.tick[who]>=1&&(!this.draws||s[this.extra]>=1)&&!this.asked&&this.hand<=0){this.asked=true;this.l.rest(()=>{this.away=.001;});}if(this.away)this.away+=dt;
  this.l.fade(this.t<.4?1-this.t/.4:clamp((this.away||0)/.35));if(this.away>.4)this.l.finish();
 }
 draw(c,w,h){this.board(c,w,h,this.state);}
}
