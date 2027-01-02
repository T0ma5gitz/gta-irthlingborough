// What has happened to the phone: the glass, what is on it, and the screen behind
// it giving up now and then. Drawn once for a size, the same way every time.
import {rng} from './after-plan.mjs?v=175';
const TAU=Math.PI*2;
// A blow: rays out from a point, joined up by rings, which is how glass goes.
function blow(c,x,y,{rays,reach,seed,near=7,grow=1.42,from=0,to=TAU}){
 const r=rng(seed),arms=[];
 for(let i=0;i<rays;i++){let a=from+(to-from)*(i+.5+(r()-.5)*.75)/rays;const long=reach*(i%5<2?.8+r()*.2:.26+r()*.4),pts=[];for(let d=near*(.6+r()*.5);;d*=grow){a+=(r()-.5)*.11;pts.push([x+Math.cos(a)*Math.min(d,long),y+Math.sin(a)*Math.min(d,long)]);if(d>=long)break;}arms.push(pts);}
 const whole=to-from>TAU-.01,pairs=arms.map((a,i)=>[a,arms[i+1]||(whole?arms[0]:null)]).filter(p=>p[1]),lines=[];
 for(const [a,b] of pairs)for(let j=0;j<Math.min(a.length,b.length)-1;j++){
  const far=j/9;if(j<7&&r()<.8-far*.95){const light=r()<.55;c.fillStyle=light?'rgba(255,255,255,'+(.05+r()*.16*(1-far)).toFixed(3)+')':'rgba(6,8,12,'+(.08+r()*.24*(1-far)).toFixed(3)+')';c.beginPath();c.moveTo(...a[j]);c.lineTo(...a[j+1]);c.lineTo(...b[j+1]);c.lineTo(...b[j]);c.fill();}
  if(j&&r()<1.06-far*1.05){const m=[(a[j][0]+b[j][0])/2+(r()-.5)*near*.7,(a[j][1]+b[j][1])/2+(r()-.5)*near*.7];lines.push([[a[j],m,b[j]],1-far]);}
 }
 for(const a of arms){for(let j=1;j<a.length;j++)lines.push([[a[j-1],a[j]],Math.max(.52,1.15-j*.075)]);
  if(a.length>6&&r()<.8){const j=4+Math.floor(r()*(a.length-5)),[u,v]=a[j],t=Math.atan2(v-a[j-1][1],u-a[j-1][0])+(r()<.5?-1:1)*(.35+r()*.5),l=30+r()*reach*.22,bend=(r()-.5)*.4;lines.push([[[u,v],[u+Math.cos(t)*l*.5,v+Math.sin(t)*l*.5],[u+Math.cos(t+bend)*l,v+Math.sin(t+bend)*l]],.5]);}}
 c.lineCap=c.lineJoin='round';
 for(const [col,dx,w,al] of [['6,8,13',.9,1.7,.62],['255,255,255',0,.95,.86]])for(const [pts,k] of lines){c.strokeStyle='rgba('+col+','+(al*Math.min(1,k)).toFixed(3)+')';c.lineWidth=w*(.5+k*.6);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0]+dx,p[1]+dx):c.moveTo(p[0]+dx,p[1]+dx));c.stroke();}
 // Crushed right where it landed.
 for(let i=0;i<46;i++){const a=from+r()*(to-from),d=r()*r()*near*3.4,u=x+Math.cos(a)*d,v=y+Math.sin(a)*d,s=1+r()*3.4,t=r()*TAU;c.fillStyle=r()<.55?'rgba(244,248,252,'+(.35+r()*.5).toFixed(2)+')':'rgba(8,10,14,.72)';c.beginPath();for(let q=0;q<3;q++)c[q?'lineTo':'moveTo'](u+Math.cos(t+q*2.1)*s,v+Math.sin(t+q*2.1)*s*(.5+r()*.6));c.fill();}
 return lines;
}
const sheet=(w,h,k)=>{const s=document.createElement('canvas');s.width=Math.ceil(w*k);s.height=Math.ceil(h*k);const c=s.getContext('2d');c.scale(k,k);return [s,c];};
// Left by somebody's hand: pressed once, or wiped along the edge and off it.
function print(c,k,x,y,a,w,seed,strength){
 const r=rng(seed),W=w*2.6,[s,p]=sheet(W,W,k);p.translate(W/2,W/2);p.scale(1,.74);
 const g=p.createRadialGradient(w*.1,-w*.08,0,0,0,w*.62);g.addColorStop(0,'rgba(122,12,14,.5)');g.addColorStop(.6,'rgba(108,9,12,.74)');g.addColorStop(.86,'rgba(84,5,8,.86)');g.addColorStop(1,'rgba(84,5,8,0)');p.fillStyle=g;p.beginPath();for(let i=0;i<=40;i++){const t=i/40*TAU,q=w*(.55+Math.sin(t*3+seed)*.025+r()*.03);p[i?'lineTo':'moveTo'](Math.cos(t)*q,Math.sin(t)*q);}p.fill();
 p.globalCompositeOperation='destination-out';p.lineWidth=w*.036;for(let i=1;i<11;i++){let t=r()*TAU;for(let n=0;n<3;n++){const l=.7+r()*1.5;p.strokeStyle='rgba(0,0,0,'+(.25+r()*.55).toFixed(2)+')';p.beginPath();for(let q=0;q<=8;q++){const u=t+l*q/8,d=i*w*.056*(1+.07*Math.sin(u*2+i*.4));p[q?'lineTo':'moveTo'](w*.1+Math.cos(u)*d*1.06,w*.05+Math.sin(u)*d);}p.stroke();t+=l+.25;}}
 for(let i=0;i<9;i++){const u=(r()-.5)*w,v=(r()-.5)*w,q=w*(.08+r()*.17),h=p.createRadialGradient(u,v,0,u,v,q);h.addColorStop(0,'rgba(0,0,0,.6)');h.addColorStop(1,'rgba(0,0,0,0)');p.fillStyle=h;p.fillRect(u-q,v-q,q*2,q*2);}
 c.save();c.globalAlpha=strength;c.translate(x,y);c.rotate(a);c.drawImage(s,-W/2,-W/2,W,W);c.restore();
}
function wipe(c,x,y,a,w,l,bend,seed){
 const r=rng(seed);c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';
 for(let i=0;i<34;i++){const v=(r()+r()-1)*.5,from=r()*.14,to=from+(.22+r()*.78)*(1-Math.abs(v)*.9),n=14,dry=.3+r()*.7;c.lineWidth=w*(.022+r()*.06);for(let q=0;q<n;q++){const u=from+(to-from)*q/n,z=from+(to-from)*(q+1)/n;if(r()<u*.5)continue;c.strokeStyle='rgba('+(92+r()*32|0)+',8,11,'+(.62*dry*(1-u*.8)).toFixed(2)+')';c.beginPath();c.moveTo(u*l,v*w*(1-u*.25)+bend*u*u);c.lineTo(z*l,v*w*(1-z*.25)+bend*z*z);c.stroke();}}
 const g=c.createRadialGradient(0,0,0,0,0,w*.5);g.addColorStop(0,'rgba(104,8,11,.8)');g.addColorStop(.7,'rgba(96,7,10,.55)');g.addColorStop(1,'rgba(90,6,9,0)');c.fillStyle=g;c.beginPath();c.ellipse(l*.05,0,w*.62,w*.46,0,0,TAU);c.fill();c.restore();
}
function spots(c,x,y,size,n,seed){const r=rng(seed);for(let i=0;i<n;i++){const a=r()*TAU,d=size*r()*r(),q=.6+r()*r()*3.6;c.fillStyle='rgba('+(96+r()*36|0)+',9,12,'+(.55+r()*.35).toFixed(2)+')';c.beginPath();c.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,q*(1+r()*.7),q,a,0,TAU);c.fill();}}
export function paintGlass(canvas,w,h){
 const k=Math.min(3,globalThis.devicePixelRatio||1);canvas.width=Math.ceil(w*k);canvas.height=Math.ceil(h*k);const c=canvas.getContext('2d');c.scale(k,k);const d=Math.hypot(w,h),low={x:w*.035,y:h*.942},high={x:w*.985,y:h*.3};
 // The display has bled behind the worst of it.
 const r=rng(8);for(const [col,q] of [['70,28,120',1.16],['6,6,12',1]]){c.fillStyle='rgba('+col+','+(q>1?.34:.93)+')';c.beginPath();for(let i=0;i<=26;i++){const t=i/26*TAU,z=Math.min(w,h)*.068*q*(.72+.28*Math.sin(t*3+.6)+rng(i%26+40)()*.34);c[i?'lineTo':'moveTo'](low.x-4+Math.cos(t)*z*1.1,low.y+8+Math.sin(t)*z*1.2);}c.fill();}
 const a=blow(c,low.x,low.y,{rays:17,reach:d*.84,seed:21,near:9}),b=blow(c,high.x,high.y,{rays:13,reach:d*.44,seed:5,near:6.5});blow(c,w*.3,h*-.004,{rays:7,reach:d*.2,seed:33,near:4,from:.15,to:Math.PI-.15});
 // It has run into the cracks nearest to where it was held.
 c.lineCap='round';for(const [l,o,reach] of [[a,low,d*.15],[b,high,d*.1]])for(const [pts,q] of l)if(Math.hypot(pts[0][0]-o.x,pts[0][1]-o.y)<reach&&r()<.34){c.strokeStyle='rgba(104,8,12,'+(.35+r()*.5).toFixed(2)+')';c.lineWidth=.8+r()*1.3*q;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();}
 const s=Math.min(w,h,470)/390;
 print(c,k,w-9*s,h*.655,-.35,29*s,3,.8);print(c,k,w-4*s,h*.706,-.2,27*s,9,.66);wipe(c,2*s,h*.405,1.42,21*s,74*s,9*s,12);print(c,k,w*.63,h-5*s,1.25,26*s,15,.66);wipe(c,w*.8,3*s,.13,15*s,60*s,-5*s,18);
 spots(c,w-16*s,h*.6,46*s,15,4);spots(c,8*s,h*.37,38*s,12,6);spots(c,w*.16,h-12*s,44*s,13,7);spots(c,w*.955,h*.035,26*s,9,10);
}
// A screen on its way out. Never more than three dips at a time, and never to white.
export class Fault{
 constructor(layer,content,reduced){this.layer=layer;this.content=content;this.reduced=reduced;}
 start(wait=2400){this.stop();if(!this.reduced())this.timer=setTimeout(()=>{this.go();this.start(3800+Math.random()*7600);},wait);}
 stop(){clearTimeout(this.timer);this.timer=0;}
 go(){
  const bad=Math.random(),time=180+Math.random()*230,dark=this.layer.querySelector('.ap-dark'),tears=this.layer.querySelectorAll('.ap-tear');
  dark?.animate(bad<.3?[{opacity:0},{opacity:.82,offset:.12},{opacity:.12,offset:.3},{opacity:.6,offset:.42},{opacity:0,offset:.6},{opacity:.3,offset:.8},{opacity:0}]:[{opacity:0},{opacity:.42,offset:.2},{opacity:.04,offset:.5},{opacity:.26,offset:.7},{opacity:0}],{duration:bad<.3?time*1.9:time*1.3,easing:'steps(7,end)'});
  if(bad>.62)return;const shift=(Math.random()<.5?-1:1)*(3+Math.random()*7);
  this.content.animate([{transform:'none'},{transform:'translateX('+shift+'px) skewX('+(shift*.14).toFixed(2)+'deg)',offset:.2},{transform:'translateX('+(-shift*.5)+'px)',offset:.5},{transform:'none'}],{duration:time,easing:'steps(5,end)'});
  for(const t of tears){t.style.top=(4+Math.random()*88)+'%';t.style.height=(2+Math.random()*20)+'px';t.animate([{opacity:0,transform:'translateX(-12%)'},{opacity:.85,transform:'translateX(7%)',offset:.25},{opacity:.3,transform:'translateX(-5%)',offset:.6},{opacity:0,transform:'none'}],{duration:time,easing:'steps(5,end)'});}
 }
}
