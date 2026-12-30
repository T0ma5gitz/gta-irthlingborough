// Waking up, and then the important part: the score.
import {ripple,Snapshot,calmDown} from './giant-dream.mjs?v=137';
import {inked,haze,safe} from './scene-giant.mjs?v=148';
import {drawPrint} from './giant-legs.mjs?v=137';
import {board,enter,makesIt,PLACES} from './giant-scores.mjs?v=137';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},comma=n=>Math.round(n).toLocaleString('en-GB'),FACE='Impact,"Arial Black",sans-serif',PI=Math.PI;
// The hall, coming back a wave at a time.
export class GiantWake{
 constructor(l){this.l=l;this.t=0;this.calm=l.reduced();this.game=document.getElementById('game');}
 step(dt){this.t+=Math.min(dt,.1);if(this.t>=2.3)this.l.finish();}
 leave(){calmDown();}
 draw(c,w,h){const t=this.t,k=1-clamp((t-.2)/1.9);if(k<=0)return;if(this.game?.width)c.drawImage(this.game,0,0,w,h);const a=1-ease(t/.95);if(a>0&&Snapshot.last){c.save();c.globalAlpha=a;Snapshot.last.draw(c,w,h);c.restore();}ripple(this.l.canvas,c,w,h,this.calm?0:34*k*k**.4,t+4.2);haze(c,w,h,.75*k*k);}
}
const ROWS=[['house','Homes'],['big','Big buildings'],['bridge','The bridge'],['car','Cars'],['police','Police cars'],['heli','Helicopter'],['light','Trees and lampposts']];
export class BoardScene{
 constructor(l,kind,g){
  this.l=l;this.t=0;this.phase='count';const r=g.story.two?.quest?.result||{score:0,tally:{}};this.score=r.score;this.rows=ROWS.filter(([k])=>r.tally[k]>0).map(([k,name])=>({k,name,n:+r.tally[k]}));this.said=0;this.name=[...board().last];this.at=0;this.place=-1;this.age=0;this.inset=safe(l.root);this.old=board().scores[0]?.s||0;l.sound.warm(['giantPing','giantReady','giantGo'],9000);
 }
 get counted(){return .5+this.rows.length*.3;}
 step(dt){
  dt=Math.min(dt,.1);this.t+=dt;this.age+=dt;if(this.phase!=='count')return;
  const n=Math.min(this.rows.length,Math.floor((this.t-.5)/.3)+1);while(this.said<n)this.l.sound.play('giantPing',{level:.7,rate:.9+this.said++*.09});
  if(this.t>this.counted+.1&&!this.sum){this.sum=true;this.l.sound.play('giantReady');}
  if(this.t>this.counted+1.5)this.next();
 }
 next(){if(makesIt(this.score)){this.phase='name';this.age=0;}else this.show();}
 show(){this.phase='board';this.age=0;this.l.rest(()=>this.l.finish());}
 ok(){if(this.phase!=='name'||this.age<.3)return;this.place=enter(this.name.join(''),this.score);this.l.sound.play('giantGo');this.show();}
 turn(i,d){this.at=i;const k=(this.name[i].charCodeAt(0)-65+d+26)%26;this.name[i]=String.fromCharCode(65+k);this.l.sound.play('giantPing',{level:.35,rate:1.2+k*.012});}
 tap(x,y,key){
  x/=this.scale||1;y/=this.scale||1;
  if(this.phase==='count'){if(this.t>.4){this.t=Math.max(this.t,this.counted+1.2);this.said=this.rows.length;}return;}
  if(this.phase!=='name'||key)return;for(const b of this.hits||[])if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h){b.go();return;}
 }
 // A thumb dragged up or down a letter spins it.
 press(x,y){const r=this.l.root.getBoundingClientRect(),m=this.scale||1;x=r.left+(x-r.left)/m;this.spin=0;this.held=(this.hits||[]).find(b=>b.letter!==undefined&&x-r.left>b.x&&x-r.left<b.x+b.w)?.letter;}
 pan(dx,dy){if(this.phase!=='name'||this.held===undefined)return;this.spin+=dy;while(Math.abs(this.spin)>22){const s=Math.sign(this.spin);this.turn(this.held,s);this.spin-=22*s;}}
 key(e,down){
  if(this.phase!=='name')return false;if(!down)return true;const c=e.code;this.l.audio.init();
  if(/^Key[A-Z]$/.test(c)){this.name[this.at]=c[3];this.at=Math.min(2,this.at+1);this.l.sound.play('giantPing',{level:.35,rate:1.4});}
  else if(c==='ArrowUp')this.turn(this.at,-1);else if(c==='ArrowDown')this.turn(this.at,1);else if(c==='ArrowLeft'||c==='Backspace')this.at=Math.max(0,this.at-1);else if(c==='ArrowRight'||c==='Tab')this.at=Math.min(2,this.at+1);else if((c==='Enter'||c==='Space')&&!e.repeat)this.ok();
  return true;
 }
 draw(c,w,h){
  // The same board on every screen, only bigger.
  const tall=h>w,m=this.scale=clamp(tall?Math.min(w/390,h/780):Math.min(w/800,h/390),.75,2.6),i={};for(const k in this.inset)i[k]=this.inset[k]/m;w/=m;h/=m;const L=Math.max(16,i.left+8),R=w-Math.max(16,i.right+8),T=Math.max(12,i.top+6),B=h-Math.max(12,i.bottom+6),t=this.t;c.save();c.scale(m,m);
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b1840');g.addColorStop(1,'#5a2446');c.fillStyle=g;c.fillRect(0,0,w,h);
  // He has been across here.
  for(let k=0;k<7;k++){const u=k/6;drawPrint(c,w*(-.02+u*1.02),h*(.86-u*.66)+(k%2?h*.09:-h*.09)*(tall?.5:1),-Math.atan2(h*.66,w),k%2?1:-1,.17,Math.min(w,h)/560);}
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const mid=tall?w/2:L+(R-L)*.235,left=tall?L:L,wide=tall?R-L:(R-L)*.47;
  const drop=ease(t/.35),size=Math.min(tall?58:46,wide/5.6),ty=T+size*.62;c.save();c.translate(mid,ty-(1-drop)*90);c.rotate(-.03);const gold=c.createLinearGradient(0,-size/2,0,size/2);gold.addColorStop(0,'#fff7b8');gold.addColorStop(.45,'#ffd23f');gold.addColorStop(.55,'#ff8a2e');gold.addColorStop(1,'#ff3b5c');inked(c,'ISAACZILLA',0,0,size,gold,size*.13);c.restore();
  const top=ty+size*.72,bottom=tall?top+(B-top)*.42:B;
  if(this.phase==='name')this.initials(c,mid,left,wide,top,bottom,tall);else this.sums(c,mid,left,wide,top,bottom,tall);
  this.table(c,tall?L:L+(R-L)*.52,tall?bottom+10:T,tall?R-L:(R-L)*.48,tall?B-bottom-58:B-T-(this.phase==='board'?26:0),tall);c.restore();
 }
 sums(c,mid,left,wide,top,bottom,tall){
  const big=tall?66:58,room=bottom-top-big-8,row=Math.min(tall?29:27,room/Math.max(5,this.rows.length)),px=row*.66,x0=left+wide*.08,x1=left+wide*.92;
  this.rows.forEach((r,i)=>{const u=ease((this.t-.5-i*.3)/.18);if(u<=0)return;const y=top+row*(i+.5)+4;c.globalAlpha=u;c.font='700 '+px+'px Arial,sans-serif';c.fillStyle='#ffe0e4';c.textAlign='left';c.fillText(r.name,x0-(1-u)*30,y);c.textAlign='right';c.font='900 '+px*1.12+'px '+FACE;c.fillStyle='#ffd23f';c.fillText('x '+comma(r.n),x1,y);c.globalAlpha=1;c.fillStyle='#ffffff1c';c.fillRect(x0,y+row*.48,x1-x0,1);});
  const u=clamp((this.t-this.counted-.1)/.9);if(u<=0&&this.rows.length)return;const k=1-(1-u)**3,n=this.score*(this.rows.length?k:1),y=bottom-big*.56,pop=1+.16*Math.max(0,1-Math.abs(u-1)*8)*(this.phase==='count'?1:0);c.save();c.textAlign='center';c.translate(mid,y);c.scale(pop,pop);inked(c,comma(n),0,0,big*.86,'#fff36b',7);c.restore();
 }
 initials(c,mid,left,wide,top,bottom,tall){
  this.hits=[];const h=bottom-top,best=this.score>this.old,cap=Math.min(26,h*.1),bw=Math.min(70,wide*.2),gap=10,okW=bw*1.05,all=bw*3+gap*3+okW,x0=mid-all/2,lh=Math.min(bw*1.12,h*.32),ah=Math.min(48,h*.18),y0=top+cap*2+18+ah,on=Math.sin(this.age*7)>-.35;
  inked(c,comma(this.score),mid,top+cap*.6,cap*1.25,'#fff36b',4);inked(c,best?'NEW HIGH SCORE!':'You’re on the board!',mid,top+cap*1.9+2,cap*.86,best?'#7cf0d0':'#ffe0e4',4);
  for(let i=0;i<3;i++){const x=x0+i*(bw+gap);for(const [d,y] of [[-1,y0-ah],[1,y0+lh]]){c.fillStyle='#ff8fab';const cx=x+bw/2,cy=y+ah/2,s=Math.min(15,ah*.32);c.beginPath();c.moveTo(cx-s*1.2,cy-d*s*.6);c.lineTo(cx+s*1.2,cy-d*s*.6);c.lineTo(cx,cy+d*s*.8);c.closePath();c.fill();this.hits.push({x,y,w:bw,h:ah,letter:i,go:()=>this.turn(i,d)});}
   c.fillStyle=this.at===i?'#ffe0e4':'#1b1430';c.strokeStyle='#ffb6c6';c.lineWidth=3;c.beginPath();c.roundRect(x,y0,bw,lh,10);c.fill();c.stroke();c.fillStyle=this.at===i?'#2b1840':'#ffe0e4';c.globalAlpha=this.at===i&&!on?.55:1;c.font='900 '+lh*.76+'px '+FACE;c.fillText(this.name[i],x+bw/2,y0+lh*.54);c.globalAlpha=1;this.hits.push({x,y:y0,w:bw,h:lh,letter:i,go:()=>{this.at=i;}});}
  const x=x0+3*(bw+gap);c.fillStyle='#7cf0d0';c.beginPath();c.roundRect(x,y0,okW,lh,12);c.fill();c.fillStyle='#17332d';c.font='900 '+lh*.44+'px '+FACE;c.fillText('OK',x+okW/2,y0+lh*.53);this.hits.push({x:x-4,y:y0-14,w:okW+20,h:lh+28,go:()=>this.ok()});
 }
 table(c,x,y,w,h,tall){
  c.fillStyle='#1b1430d9';c.strokeStyle='#ffb6c6';c.lineWidth=2.5;c.beginPath();c.roundRect(x,y,w,h,16);c.fill();c.stroke();const head=Math.min(44,h*.13),row=(h-head-10)/PLACES,list=board().scores,px=Math.min(25,row*.68);c.textAlign='center';inked(c,'HIGH SCORES',x+w/2,y+head*.56,head*.56,'#ffe0e4',4);
  for(let i=0;i<PLACES;i++){
   const r=list[i],cy=y+head+row*(i+.5),mine=i===this.place,a=mine?clamp(this.age/.2):1;if(mine){c.fillStyle='rgba(255,143,171,'+(.34+.22*Math.sin(this.age*6))+')';c.beginPath();c.roundRect(x+8,cy-row*.46,w-16,row*.92,8);c.fill();}
   c.save();c.globalAlpha=a*(r?1:.32);c.translate(x+w/2,cy);const s=mine?1+.5*(1-ease(this.age/.25)):1;c.scale(s,s);c.font='900 '+px+'px '+FACE;c.textAlign='left';c.fillStyle=['#ffd23f','#d9e1ea','#e0a070'][i]||'#a994b8';c.fillText(String(i+1),-w/2+w*.08,0);c.fillStyle=mine?'#ffffff':'#ffe0e4';c.fillText(r?r.n:'– – –',-w/2+w*.23,0);c.textAlign='right';c.fillStyle=mine?'#fff36b':'#ffd23f';c.fillText(r?comma(r.s):'–',w/2-w*.08,0);c.restore();
  }
 }
}
