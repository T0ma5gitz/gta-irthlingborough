// The keypad on the control room door, which slides up the way the phone does,
// and the longest close-up in the game.
import {CODE} from './isaac-plan.mjs?v=122';
import {HINT,WAIL} from './isaac-script.mjs?v=123';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
// Seven bars: top, top right, bottom right, bottom, bottom left, top left, middle.
const BARS=['4,1 20,1 17,4.6 7,4.6','21,2 21,18 17.6,15.4 17.6,5','21,21 21,37 17.6,34 17.6,23.600','4,38 20,38 17,34.4 7,34.4','3,21 3,37 6.4,34 6.4,23.6','3,2 3,18 6.4,15.4 6.4,5','5,19.5 7.500,17.6 16.500,17.6 19,19.5 16.500,21.4 7.500,21.4'];
const DIGIT=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
const digit=d=>'<svg viewBox="0 0 24 39" aria-hidden="true">'+BARS.map((p,i)=>`<polygon points="${p}" class="${d!==null&&DIGIT[d][i]==='1'?'on':''}"/>`).join('')+'</svg>';
const LOGO='<svg viewBox="0 0 104 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#1f5f86"/><path d="M21 5 10 21h7l-3 10 12-17h-7z" fill="#ffd257"/><path d="M6 26q4-3 8 0m9 0q4-3 8 0" fill="none" stroke="#d9f0f4" stroke-width="2" stroke-linecap="round"/><text x="40" y="16" fill="#dfe9ec">NENE</text><text x="40" y="31" fill="#f0a24a">POWER</text></svg>';
export class KeypadScene{
 constructor(layer,kind,g){
  this.l=layer;this.g=g;this.t=0;this.typed='';this.wait=0;this.solved=0;this.gone=0;this.finger=-1e9;
  const p=this.pad=document.createElement('div');p.className='keypad';p.setAttribute('role','dialog');p.setAttribute('aria-label','Control room door keypad');
  p.innerHTML='<div class="keypad-head">'+LOGO+'<i class="keypad-lamp"></i></div><div class="keypad-lcd" role="status" aria-label="Code"></div><div class="keypad-keys">'+[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-n="${n}">${n}</button>`).join('')+'<button type="button" data-n="c" aria-label="Clear">C</button><button type="button" data-n="0">0</button><button type="button" data-n="x" aria-label="Step away from the door">✕</button></div>';
  this.note=document.createElement('p');this.note.className='keypad-note';this.note.textContent=HINT;this.note.setAttribute('role','status');this.note.hidden=true;
  layer.root.append(p,this.note);this.lcd=p.querySelector('.keypad-lcd');this.show();layer.sound.play('panelUp');requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('up')));
  // A number goes in as the finger lands. The click that follows belongs to that
  // same tap, and some phones cannot tell it from a screen reader's, so any click
  // close behind a finger is ignored.
  const touched=()=>{this.finger=performance.now();};for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchend'])p.addEventListener(type,touched,{passive:true});
  p.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();layer.audio.init();this.press(b.dataset.n);});
  p.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&performance.now()-this.finger>700)this.press(b.dataset.n);});
 }
 show(){this.lcd.innerHTML=[0,1,2,3].map(i=>digit(i<this.typed.length?+this.typed[i]:null)).join('');this.lcd.setAttribute('aria-label',this.typed||'Empty');}
 press(k){
  if(this.wait>0||this.solved||this.gone||this.t<.25)return;const b=this.pad.querySelector(`[data-n="${k}"]`);b?.classList.add('down');setTimeout(()=>b?.classList.remove('down'),110);
  if(k==='x'){this.l.sound.play('panelUp');this.away();return;}
  if(k==='c'){this.l.sound.play('beep',{rate:.7});this.typed='';this.show();return;}
  this.l.sound.play('beep',{rate:.88+(+k||10)*.03});this.typed+=k;this.show();if(this.typed.length<4)return;
  if(this.typed===(this.code||CODE)){this.solved=.001;this.pad.classList.add('right');}else{this.wait=.95;this.bad=false;}
 }
 away(){this.gone=.001;this.pad.classList.remove('up');this.note.classList.remove('on');}
 key(e,down){
  const n=/^(Digit|Numpad)(\d)$/.exec(e.code)?.[2];if(n!==undefined){if(down&&!e.repeat){this.l.audio.init();this.press(n);}return true;}
  if(['Backspace','Delete','KeyC'].includes(e.code)){if(down&&!e.repeat)this.press('c');return true;}
  if(e.code==='Escape'){if(down&&!e.repeat)this.press('x');return true;}
  return false;
 }
 step(dt){
  this.t+=dt;if(this.t>5&&this.note.hidden){this.note.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>this.note.classList.add('on')));}
  if(this.wait>0){this.wait-=dt;if(!this.bad&&this.wait<.75){this.bad=true;this.pad.classList.add('wrong');this.l.sound.play('wrong');}if(this.wait<=0){this.pad.classList.remove('wrong');this.typed='';this.show();}}
  if(this.solved){const was=this.solved;this.solved+=dt;if(was<.22&&this.solved>=.22)this.l.sound.play('right');if(this.solved>1&&!this.gone)this.away();}
  if(this.gone){this.gone+=dt;if(this.gone>.36){const q=this.g?.story?.two?.quest;if(q&&this.solved)q.cracked=true;this.l.finish();}}
 }
 leave(){this.pad.remove();this.note.remove();}
 draw(c,w,h){const k=ease(this.gone?1-this.gone/.36:this.t/.3)*.5;c.fillStyle='rgba(8,8,20,'+k.toFixed(3)+')';c.fillRect(0,0,w,h);}
}
// ---- His little face ------------------------------------------------------------
const FACES=['isaac-close','isaac-close-crying'];let faces=null;
export const warmFaces=()=>faces??=FACES.map(n=>{const i=new Image();i.decoding='async';i.src='assets/portraits/winter/'+n+'.svg?v=121';return i;});
const HOLD=2.6;
export class FaceScene{
 constructor(layer){this.l=layer;this.t=0;this.pics=warmFaces();}
 canSkip(){return this.t>HOLD+.5;}
 step(dt){
  // The silence is the joke, so it does not start until the picture is there.
  if(!this.pics[0].complete&&this.l.t<3)return;this.t+=dt;
  if(this.t>HOLD&&!this.said){this.said=true;this.l.sound.play('wail');this.l.say(['Isaac',WAIL],{plain:true,wait:true,then:()=>this.l.finish()});}
 }
 draw(c,w,h){
  c.fillStyle='#afc7c5';c.fillRect(0,0,w,h);const cry=this.t>=HOLD,p=this.pics[cry?1:0];if(!p.complete||!p.naturalWidth)return;
  const still=this.l.reduced(),z=(still?1:1+Math.min(this.t,HOLD)*.05)*(cry?1.1:1),tall=w<h,size=Math.min(tall?w*1.5:h*1.42,h*1.42)*z,s=cry&&!still?Math.max(0,1.9-(this.t-HOLD))/1.9:0;
  // The picture is 216 by 96, with his face around the middle of it.
  const k=size/96,x=w/2-108*k+Math.sin(this.t*47)*3*s,y=h*(tall?.44:.47)-46*k+Math.cos(this.t*53)*2.4*s;c.drawImage(p,x,y,216*k,96*k);
  if(tall&&y+96*k<h){c.fillStyle='#3f8f56';c.fillRect(0,y+96*k-1,w,h);}
  const g=c.createLinearGradient(0,h*.7,0,h);g.addColorStop(0,'rgba(16,10,24,0)');g.addColorStop(1,'rgba(16,10,24,'+(cry?.72:.25)+')');c.fillStyle=g;c.fillRect(0,h*.6,w,h*.4);
 }
}
