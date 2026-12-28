// The cell door, the bassline, and the title. Every cue is taken from the
// music's own clock, so the picture lands with it on any device.
import {actTwo,grandmaScript,grandTheft,warmLogo,BLOCKS} from './title-letters.mjs?v=114';
export const CUES={slam:.62,bass:2.35,crash:8.78,last:15.47,end:18.6};
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
export class TitleScene{
 constructor(layer){
  this.l=layer;warmLogo();this.t=-.25;this.shake=0;this.said={};this.music=null;this.waiting=true;const begun=performance.now();
  layer.sound.readyJingle().then(b=>this.start(b));this.late=()=>performance.now()-begun>2500;
 }
 start(buffer){if(!this.waiting||this.l.scene!==this)return;this.waiting=false;this.music=buffer?this.l.sound.startJingle(buffer):null;this.quiet=!this.music;}
 canSkip(){return false;}
 tap(){if(this.t>CUES.crash+2.2&&!this.out)this.out=this.t;}
 action(){this.tap();}
 leave(){this.music?.stop();}
 step(dt){
  if(this.waiting){if(this.late())this.start(null);else return;}
  const m=this.music;this.t=m&&m.ctx.state==='running'&&m.time<19.4?m.time:this.t+dt;this.shake=Math.max(0,this.shake-dt*34);
  const at=(k,fn)=>{if(!this.said[k]&&this.t>=CUES[k]){this.said[k]=true;fn();}};
  at('slam',()=>{this.shake=13;if(this.quiet)this.l.sound.play('cell');});at('crash',()=>{this.shake=22;if(this.quiet)this.l.audio.effects?.play('grandmaReveal');});at('last',()=>{this.shake=6;});
  const o=this.out?ease((this.t-this.out)/.8):ease((this.t-CUES.end+.9)/.9);if(this.out&&o>0&&this.music){this.music.stop();}this.l.fade(o);if(o>=1)this.l.finish();
 }
 draw(c,w,h){
  const t=this.t,j=this.l.reduced()?0:this.shake;c.translate((Math.random()-.5)*j,(Math.random()-.5)*j);
  if(this.waiting)return;
  if(t<CUES.crash)this.door(c,w,h,t);
  const u=Math.min(w,h*1.75);
  if(t>=CUES.bass&&t<CUES.crash){const f=ease((t-CUES.bass)/1.6),grow=1+(t-CUES.bass)*.022,W=Math.min(w*.62,u*.46)*grow;
   // A search light, going over the letters.
   const sx=w/2+Math.sin((t-CUES.bass)*.98-1.4)*W*.72,sy=h*.47;c.save();c.globalAlpha=f;actTwo(c,w/2,h*.47,W);c.globalCompositeOperation='multiply';c.restore();
   const g=c.createRadialGradient(sx,sy,W*.06,sx,sy,W*.62);const dim=.86-.5*ease((t-6.4)/2);g.addColorStop(0,'rgba(5,4,12,0)');g.addColorStop(.45,`rgba(5,4,12,${dim*.45})`);g.addColorStop(1,`rgba(5,4,12,${dim})`);c.fillStyle=g;c.fillRect(-40,-40,w+80,h+80);
  }
  if(t>=CUES.crash)this.name(c,w,h,t-CUES.crash,u);
 }
 // Bars sliding shut across what little light there is.
 door(c,w,h,t){
  if(t>CUES.bass+1.6)return;const f=t<CUES.slam?clamp((t-.05)/(CUES.slam-.05))**2.2:1,fade=1-ease((t-1.05)/1.2),gap=Math.max(42,w/13);if(fade<=0)return;c.save();c.globalAlpha=fade;
  const g=c.createRadialGradient(w*.5,h*.42,10,w*.5,h*.42,Math.max(w,h)*.62);g.addColorStop(0,'#6c7f97');g.addColorStop(.5,'#2b3548');g.addColorStop(1,'#0a0d15');c.fillStyle=g;c.fillRect(-30,-30,w+60,h+60);
  const x0=-w*(1-f);c.fillStyle='#05070c';for(let x=x0+gap*.4;x<x0+w+20;x+=gap){c.fillRect(x,-30,gap*.26,h+60);}c.fillRect(x0-20,h*.2,w+24,gap*.34);c.fillRect(x0-20,h*.74,w+24,gap*.34);c.fillStyle='#8fa3bb55';for(let x=x0+gap*.4;x<x0+w+20;x+=gap)c.fillRect(x+2,-30,3,h+60);c.fillStyle='#05070c';c.fillRect(x0+w-gap*.5,-30,gap*.62,h+60);c.restore();
 }
 name(c,w,h,t,u){
  const hit=ease(t/.13),z=1+(1-hit)*1.5,flash=clamp(1-t/.5),W=Math.min(w*.9,h*1.0),bw=W*.8,bh=bw*BLOCKS.h/BLOCKS.w,cy=h*.5+W*.05;
  // Rays in the title's two colours, turning slowly.
  c.fillStyle='#1c1030';c.fillRect(-40,-40,w+80,h+80);
  c.save();c.translate(w/2,cy);const R=Math.hypot(w,h);c.rotate(t*.05);for(let i=0;i<18;i++){c.rotate(TAU/18);c.fillStyle=i%2?`rgba(255,107,149,${.34+flash*.3})`:`rgba(70,200,196,${.28+flash*.3})`;c.beginPath();c.moveTo(0,0);c.lineTo(R,-R*.09);c.lineTo(R,R*.09);c.fill();}c.restore();
  const v=c.createRadialGradient(w/2,cy,W*.2,w/2,cy,R*.62);v.addColorStop(0,'rgba(10,6,20,0)');v.addColorStop(1,'rgba(8,5,16,.78)');c.fillStyle=v;c.fillRect(-40,-40,w+80,h+80);
  // Snow, because it is winter now.
  if(!this.l.reduced())for(let i=0;i<70;i++){const s=.5+rnd(i)*1.6,x=((rnd(i+.3)*w+Math.sin(t*.7+i)*22-t*12*s)%w+w)%w,y=(rnd(i+.6)*h+t*34*s)%h;c.globalAlpha=.25+rnd(i+.8)*.45;c.fillStyle='#fff';c.beginPath();c.arc(x,y,s*1.3,0,TAU);c.fill();}c.globalAlpha=1;
  c.save();c.translate(w/2,cy);c.scale(z,z);const beat=t>CUES.last-CUES.crash?Math.max(0,1-(t-CUES.last+CUES.crash)*3)*.035:0;c.scale(1+beat,1+beat);
  // A solid shape behind the blocks keeps the rays off the lettering.
  c.save();c.fillStyle='#05030a';c.beginPath();const k=bw/BLOCKS.w;for(const [a,b,q,r] of [[10,20,750,300],[150,250,730,226]])c.roundRect((a-BLOCKS.w/2)*k,-bh*.78+(b-22)*k*.98,q*k,r*k,26*k);c.fill();c.restore();
  grandTheft(c,0,-bh*.78+bh/2,bw);grandmaScript(c,0,bh*.5,W*.98);actTwo(c,0,-bh*.78-W*.085,W*.17);c.restore();
  if(flash>0){c.fillStyle=`rgba(255,255,255,${flash*.85})`;c.fillRect(-40,-40,w+80,h+80);}
 }
}
