// Four years of Steve's life, on a table: the whole borough, with working
// lampposts. Later on, what is left of it.
import {roads,W,H} from './terrain.mjs?v=142';
import {openSurvey} from './ground-survey.mjs?v=112';
import {TARGETS} from './giant-plan.mjs?v=142';
import {drawPrint} from './giant-legs.mjs?v=137';
import {box,line,dot,hash,words,shade} from './east-kit.mjs?v=139';
import {bridgePoint,GAP} from './bridge-state.mjs?v=142';
import {MODEL_TABLE} from './power-rooms.mjs?v=137';
const TAU=Math.PI*2,PI=Math.PI,T=MODEL_TABLE,K=T.w/W,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),FINE=4;
export const onModel=(x,y)=>({x:T.x+x*K,y:T.y+y*K});
const survey=globalThis.Image?openSurvey('assets/winter-overview.jpg?v=112'):{ready:false},streets=roads.filter(r=>r.surface==='road'&&r.length>900);
// Where he trod, near enough, in the order it will be put right.
const steps=Array.from({length:27},(_,i)=>{const n=hash(i,41);if(i>16){const j=i-17;return {x:10400-j*900-n%260,y:H*(.66+.12*Math.sin(j*.8))+(i%2?1:-1)*300,a:PI-.15+Math.sin(j)*.2,side:i%2?1:-1,at:.12+((j*7)%10)/10*.7};}return {x:900+i*610+n%240,y:H*(.68-.42*Math.sin(i/16*2.6))+(i%2?1:-1)*330+(n>>>8)%260,a:-.5+i*.07,side:i%2?1:-1,at:.2+((i*7)%17)/17*.72};});
const order=TARGETS.map((t,i)=>({t,at:.08+((i*29)%TARGETS.length)/TARGETS.length*.86}));
let sheet=null,sheetKey='';
function paintTown(good){
 // The picture is shared with the map, and arrives when it arrives.
 const key=(survey.ready?'r':'w')+(good>=1?'done':Math.floor(good*14));if(sheet&&key===sheetKey)return sheet;sheetKey=key;sheet??=document.createElement('canvas');sheet.width=T.w*FINE;sheet.height=Math.ceil(H*K*FINE);
 const c=sheet.getContext('2d'),k=K*FINE,bad=good<1;c.fillStyle='#a9bb8b';c.fillRect(0,0,sheet.width,sheet.height);if(survey.ready){c.imageSmoothingQuality='high';c.drawImage(survey.image,0,0,sheet.width,sheet.height);c.globalCompositeOperation='soft-light';c.fillStyle='#ffe2a866';c.fillRect(0,0,sheet.width,sheet.height);c.globalCompositeOperation='source-over';}
 c.save();c.scale(k,k);c.lineCap='round';c.lineJoin='round';
 if(bad)for(const [i,s] of steps.entries())if(good<s.at){c.save();c.translate(s.x,s.y);c.scale(3,3);c.strokeStyle='#241a14cc';c.lineWidth=9;for(let j=0;j<9;j++){const a=j/9*TAU+hash(i,j)%9/14,l=150+hash(j,i)%150;c.beginPath();c.moveTo(Math.cos(a)*60,Math.sin(a)*45);c.lineTo(Math.cos(a+.16)*l*.7,Math.sin(a+.16)*l*.6);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.stroke();}drawPrint(c,-77,0,s.a,s.side,.9,1.06,'#2a1f18');drawPrint(c,-74,5,s.a,s.side,1,.96,'#7d6248');c.restore();}
 // And the bridge, which is the last thing he will get round to.
 if(good<.9){const q=[[GAP.from,-1.15],[GAP.to,-1.15],[GAP.to,1.15],[GAP.from,1.15]].map(([u,k])=>bridgePoint(u,k*92));c.fillStyle='#5d8fab';c.beginPath();q.forEach((p,i)=>{const o=Array.isArray(p)?{x:p[0],y:p[1]}:p;i?c.lineTo(o.x,o.y):c.moveTo(o.x,o.y);});c.fill();for(let j=0;j<7;j++){const p=bridgePoint(GAP.from+90+j*92,(hash(j,5)%150)-75),n=hash(j,6);c.save();c.translate(p.x??p[0],p.y??p[1]);c.rotate(n%6);c.fillStyle='#8b8f92';c.fillRect(-46,-26,92,52);c.fillStyle='#4a4f54';c.fillRect(-40,-20,80,30);c.restore();}}
 for(const {t,at} of order){const cx=t.x+t.w/2,cy=t.y+t.h/2;if(bad&&good<at){c.fillStyle='#1d1613aa';c.fillRect(t.x-30,t.y-30,t.w+60,t.h+60);for(let j=0;j<9;j++){const n=hash(j,cx|0);c.save();c.translate(t.x+n%Math.max(1,t.w|0),t.y+(n>>>9)%Math.max(1,t.h|0));c.rotate(n%7);c.fillStyle=[t.colour,'#c9a672','#8b7a66','#e8dcc0'][j%4];c.fillRect(-50,-22,100,44);c.restore();}continue;}
  // Card and balsa, standing up off the board.
  if(t.tall){const u=t.id==='turbine'?0:t.id==='chimney'?46:t.w*.4,h=t.tall.h*.8;if(!u)continue;c.fillStyle='#14101444';c.beginPath();c.moveTo(cx-u,cy);c.lineTo(cx+u,cy);c.lineTo(cx+u+h*.4,cy+h*.2);c.lineTo(cx+u*.4+h*.4,cy+h*.24);c.fill();const g=c.createLinearGradient(cx-u,0,cx+u,0);g.addColorStop(0,'#fff');g.addColorStop(.5,'#dfe3e2');g.addColorStop(1,'#8d989c');c.fillStyle=t.id==='chimney'?'#d2543f':g;c.beginPath();c.moveTo(cx-u,cy);c.lineTo(cx-u*.7,cy-h);c.lineTo(cx+u*.7,cy-h);c.lineTo(cx+u,cy);c.fill();if(t.id!=='chimney'){c.fillStyle='#39434b';c.beginPath();c.ellipse(cx,cy-h,u*.7,u*.24,0,0,TAU);c.fill();}continue;}
  const up=t.kind==='big'?110:72;c.fillStyle='#14101455';c.fillRect(t.x+up*.7,t.y+up*.4,t.w,t.h);c.fillStyle=shade(t.colour,-.45);c.fillRect(t.x,t.y+t.h-up,t.w,up);c.drawImage(sheet,t.x*k,t.y*k,t.w*k,t.h*k,t.x,t.y-up,t.w,t.h);c.strokeStyle='#ffffff66';c.lineWidth=14;c.strokeRect(t.x,t.y-up,t.w,t.h);
 }
 // Every lamppost, by hand.
 for(const [i,r] of streets.entries())for(let d=180;d<r.length;d+=520){const n=Math.min(r.points.length-1,Math.floor(d/r.length*r.points.length)),p=r.points[n],q=r.points[Math.max(0,n-1)],a=Math.atan2(p.y-q.y,p.x-q.x)+PI/2,x=p.x+Math.cos(a)*(r.width/2+26),y=p.y+Math.sin(a)*(r.width/2+26);if(bad&&(hash(i,d)%100)/100>good)continue;c.fillStyle='#ffdf8a55';c.beginPath();c.arc(x,y,54,0,TAU);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.arc(x,y,20,0,TAU);c.fill();}
 c.restore();return sheet;
}
const place=(r,d)=>{let i=1;while(i<r.cumulative.length-1&&r.cumulative[i]<d)i++;const a=r.points[i-1],b=r.points[i],u=clamp((d-r.cumulative[i-1])/(r.cumulative[i]-r.cumulative[i-1]||1)),q=Math.atan2(b.y-a.y,b.x-a.x);return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,a:q};};
const COATS=['#e24b3b','#f4c542','#3f7fd0','#f2f2ea','#27313a','#ef8a2e','#5fb58a'];
// Little motors, little magnets. They have never once crashed.
function traffic(c,t,good){
 for(const [i,r] of streets.entries())for(let n=0;n<Math.max(1,Math.round(r.length/1500));n++){if(good<1&&(hash(i,n+90)%100)/100>good*.9)continue;const lap=r.length*2,s=(t*(150+hash(i,n)%90)+hash(n,i)%9999)%lap,back=s>r.length,p=place(r,back?lap-s:s),a=p.a+(back?PI:0),o=r.width*.23,at=onModel(p.x-Math.sin(a)*o*-1,p.y+Math.cos(a)*o*-1);c.save();c.translate(at.x,at.y);c.rotate(a);c.fillStyle='#0006';c.fillRect(-1.5,-.6,3.4,2);c.fillStyle=COATS[hash(i,n+4)%7];c.fillRect(-1.6,-.9,3.2,1.8);c.fillStyle='#ffffffb0';c.fillRect(.2,-.6,.7,1.2);c.restore();}
 for(let i=0;i<64;i++){if(good<1&&(hash(i,61)%100)/100>good)continue;const b=order[hash(i,17)%order.length].t,n=hash(i,23),u=t*.35+i,p=onModel(b.x+b.w*(.5+Math.sin(u+n)*.9),b.y+b.h+80+Math.cos(u*.8+n)*50);dot(c,p.x+.4,p.y+.5,.75,'#0005');dot(c,p.x,p.y,.72,COATS[i%7]);dot(c,p.x+.1,p.y-.35,.4,'#e2bb93');}
 // The turbine goes round, because of course it does.
 const w=TARGETS.find(b=>b.id==='turbine');if(w&&good>=order.find(o=>o.t===w).at){const p=onModel(w.x+w.w/2,w.y);line(c,p.x,p.y,p.x,p.y-11,'#f3f5f5',1);for(let i=0;i<3;i++){const a=t*1.7+i*TAU/3;line(c,p.x,p.y-11,p.x+Math.cos(a)*5.4,p.y-11+Math.sin(a)*5.4,'#fff',.8);}}
}
function sign(c,x,y){box(c,x+2,y+3,84,24,'#0000002e',2);line(c,x+12,y+20,x+9,y+31,'#6b4a2c',3);line(c,x+72,y+20,x+75,y+31,'#6b4a2c',3);box(c,x,y,84,22,'#b3241f',2);box(c,x+2,y+2,80,18,'#fbf1da',1);words(c,'DO NOT TOUCH',x+42,y+11.6,10,'#b3241f',74);}
// Legs, frame, and whatever is on top. `state`: covered, or how mended it is.
export function drawModelTable(c,g,time){
 const m=g.story?.two?.model,{x,y,w,h}=T,covered=!m||m.covered,good=m?m.good:1;
 box(c,x-6,y+2,w+20,h+22,'#00000036',7);for(const u of [x-3,x+w-9]){box(c,u,y+h-2,12,18,'#5b3d25',2);box(c,u+2,y+h-2,4,18,'#7f5836',1);}box(c,x-9,y-9,w+18,h+18,'#5b3d25',5);box(c,x-7,y-7,w+14,h+12,'#8a5f3a',4);box(c,x-3,y-3,w+6,h+5,'#4a3120',2);
 if(covered){
  // Something large, under a dust sheet, that nobody will discuss.
  c.save();c.fillStyle='#d8d3c6';c.beginPath();c.moveTo(x-13,y-11);for(let i=0;i<=9;i++)c.lineTo(x-13+i*(w+26)/9,y-12-(i%2)*2);for(let i=0;i<=6;i++)c.lineTo(x+w+13+(i%2)*3,y-11+i*(h+30)/6);for(let i=12;i>=0;i--)c.lineTo(x-13+i*(w+26)/12,y+h+19+(i%2)*6);for(let i=6;i>=0;i--)c.lineTo(x-13-(i%2)*3,y-11+i*(h+30)/6);c.fill();
  const gr=c.createLinearGradient(x,y,x+w*.3,y+h);gr.addColorStop(0,'#fffdf4');gr.addColorStop(1,'#cfc8b8');box(c,x-4,y-4,w+8,h+6,gr,5);for(const [u,v,r] of [[.79,.23,15],[.83,.22,14],[.3,.4,10],[.44,.7,9],[.6,.44,8],[.16,.72,8]]){const px=x+w*u,py=y+h*v,q=c.createRadialGradient(px-r*.35,py-r*.4,1,px,py,r*1.5);q.addColorStop(0,'#ffffff');q.addColorStop(.6,'#ded8ca99');q.addColorStop(1,'#a9a29300');c.fillStyle=q;c.beginPath();c.arc(px,py,r*1.5,0,TAU);c.fill();}
  for(let i=0;i<13;i++){const u=x-6+i*(w+12)/12;line(c,u,y+h+3,u+3,y+h+20,'#a8a193',1.3);}for(let i=0;i<6;i++){const n=hash(i,33);line(c,x+n%w,y+8+(n>>>8)%(h-30),x+n%w+26,y+20+(n>>>8)%(h-30),'#b9b2a366',1.6);}c.restore();
 }else{
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.drawImage(paintTown(good),x,y,w,h);traffic(c,time,good);c.restore();const gl=c.createLinearGradient(x,y,x+w*.6,y+h);gl.addColorStop(0,'#fff3cf33');gl.addColorStop(.6,'#fff3cf00');c.fillStyle=gl;c.fillRect(x,y,w,h);
  // What fell off the edge.
  if(good<1){const left=Math.round(34*(1-good));for(let i=0;i<left;i++){const n=hash(i,77),u=x-26+n%(w+52),v=i%3?y+h+22+(n>>>7)%20:y-14-(n>>>7)%9;c.save();c.translate(u,v);c.rotate(n%6);box(c,-3-n%3,-2,6+n%5,3+n%3,['#c9a672','#a55d40','#8b9aa0','#e8dcc0','#6f8f5c'][i%5],.6);c.restore();}for(let i=0;i<Math.round(6*(1-good));i++){const n=hash(i,78),u=x+12+n%(w-24),v=y+h+27+(n>>>8)%12;box(c,u-3,v-1.6,6,3.2,COATS[i%7],1);dot(c,u-2,v+1.8,.9,'#222');dot(c,u+2,v+1.8,.9,'#222');}}
 }
 sign(c,x+8,y+h+3);
}
// A purple ring, for a very square thing.
export function drawTableRing(c,time){const k=.5+.5*Math.sin(time*3.4),r=17+k*2.5;c.save();c.beginPath();c.roundRect(T.x-r,T.y-r,T.w+r*2,T.h+r*2+14,24);c.fillStyle='#ad57ff26';c.fill();c.strokeStyle='#432361';c.lineWidth=5;c.stroke();c.strokeStyle='#c58aff';c.lineWidth=2.8;c.stroke();c.restore();}
// The things they are holding.
export function drawModelTools(c,m){
 const s=m.steve,d=m.dave;if(!m.present)return;if(s.visible!==false&&s.busy>0){const px=s.x+3,py=s.y-31-Math.abs(Math.sin(m.t*3.1))*2;line(c,s.x+6,s.y-10,px,py+7,'#c9d2d5',1.5);line(c,px,py+7,px,py,'#39434b',1.3);dot(c,px,py-.6,1.7,'#fff3c4');}
 if(m.spark>0){const p=onModel(5800,6900);c.globalAlpha=clamp(m.spark);const g=c.createRadialGradient(s.x+3,s.y-34,0,s.x+3,s.y-34,20);g.addColorStop(0,'#fff3c4');g.addColorStop(1,'#ffd26a00');c.fillStyle=g;c.fillRect(s.x-20,s.y-56,46,46);c.globalAlpha=1;}
 if(d.visible!==false){c.save();c.translate(d.x,d.y);c.rotate(d.a);dot(c,11,8,3.6,'#eee7d6');dot(c,11,8,2.5,'#5d3a26');c.restore();}
}
