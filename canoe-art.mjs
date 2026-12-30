// The canoe, the water it moves through, and what lives under it.
import {line,dot,oval,box,words} from './east-kit.mjs?v=139';
import {CANOE,BOOMS,RAFT} from './river-plan.mjs?v=148';
import {riverAt} from './east-plan.mjs?v=148';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),near=(p,a,m)=>p.x>a.left-m&&p.x<a.right+m&&p.y>a.top-m&&p.y<a.bottom+m;
const HULL='#b8322b',RIM='#e9cf9a',WOOD='#b98a58',DARK='#6d4a2f',HIDE='#2f625e',LIT='#4f8f84',SHADE='#1d4244',PALE='#a9d3bd';
const shell=(c,l,w)=>{c.beginPath();c.moveTo(-l/2,0);c.bezierCurveTo(-l*.36,-w*.52,-l*.2,-w/2,0,-w/2);c.bezierCurveTo(l*.2,-w/2,l*.36,-w*.52,l/2,0);c.bezierCurveTo(l*.36,w*.52,l*.2,w/2,0,w/2);c.bezierCurveTo(-l*.2,w/2,-l*.36,w*.52,-l/2,0);c.closePath();};
function ringed(c,q){const k=q.age/q.life;c.globalAlpha=(1-k)*.62;c.strokeStyle='#e6f7fb';c.lineWidth=1.7*(1-k*.6);c.beginPath();c.ellipse(q.x,q.y,(3+k*21)*q.size,(2+k*14)*q.size,0,0,TAU);c.stroke();if(q.size>.7){c.globalAlpha=(1-k)*.3;c.beginPath();c.ellipse(q.x,q.y,(1+k*12)*q.size,(1+k*8)*q.size,0,0,TAU);c.stroke();}}
function boom(c,b,t,area){
 const r=riverAt(b.y);if(b.y<area.top-60||b.y>area.bottom+60||r.right<area.left||r.left>area.right)return;
 const n=Math.round((r.right-r.left)/46),P=i=>{const u=i/n;return {x:r.left+6+(r.right-r.left-12)*u,y:b.y+Math.sin(u*PI)*13+Math.sin(t*1.1+i*.9)*1.4};};
 c.strokeStyle='#e8dcb8';c.lineWidth=1.8;c.beginPath();for(let i=0;i<=n;i++){const p=P(i);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);}c.stroke();
 for(let i=1;i<n;i++){const p=P(i);if(!near(p,area,20))continue;oval(c,p.x+2,p.y+4,8,4.6,'#0f273050');dot(c,p.x,p.y,6.4,'#a8431d');dot(c,p.x-.6,p.y-1.2,5.2,'#f0762c');oval(c,p.x-.4,p.y-.6,5.3,1.5,'#fff3df');dot(c,p.x-2,p.y-3.4,1.3,'#ffffffb0');}
 // A sign on a raft, for anybody who has not taken the hint.
 const m=P(n/2),y=m.y+Math.sin(t*.9)*1.6;c.globalAlpha=.3;box(c,m.x-60,y+2,124,17,'#0f2730',5);c.globalAlpha=1;box(c,m.x-60,y-6,120,16,DARK,3);for(let k=0;k<8;k++)box(c,m.x-58+k*14.6,y-5,13.4,12,k%2?'#8f6a45':'#a07a52',1);
 for(const s of [-38,38])box(c,m.x+s-2.5,y-20,5,20,'#6d4f35',1);box(c,m.x-54,y-50,108,34,'#8f2a24',3);box(c,m.x-52,y-48,104,30,'#fff6e8',2);words(c,b.text,m.x,y-34.5,13.5,'#b52b24',96);words(c,b.sub,m.x,y-24,6.6,'#4b5560',98);
}
// A bathing raft: four barrels, some planks, and room for one teabag.
const CLEATS=[-1,1].flatMap(u=>[-1,1].map(v=>({x:u*(RAFT.w/2-6),y:v*(RAFT.h/2-6)})));
function raft(c,t,area){
 const {x,y,w,h}=RAFT;if(!near(RAFT,area,80))return;const b=Math.sin(t*1.05)*1.1;
 c.save();c.strokeStyle='#dff2f7';c.lineWidth=1.5;for(const k of [0,.5]){const u=(t*.22+k)%1;c.globalAlpha=(1-u)*.42;c.beginPath();c.ellipse(x,y+3,w*.56+u*17,h*.56+u*13,0,0,TAU);c.stroke();}c.globalAlpha=.32;box(c,x-w/2-1,y-h/2+7,w+6,h+3,'#0f2730',6);c.globalAlpha=1;
 c.translate(x,y+b);line(c,w/2-4,-h/2+3,w/2+26,-h/2-25,'#d9c79a',1.6);dot(c,w/2+26,-h/2-25,4.4,'#a8431d');dot(c,w/2+25.4,-h/2-26,3.6,'#f0762c');
 for(const v of [-h/2+9,0,h/2-9])for(const s of [-1,1]){box(c,s*(w/2)-6,v-7,12,14,'#23506b',4);box(c,s*(w/2)-6,v-1.4,12,2.4,'#5f93ad',0);}
 const n=Math.round(h/7),k=(h-2)/n;box(c,-w/2,-h/2,w,h,DARK,2);for(let i=0;i<n;i++)box(c,-w/2+1,-h/2+1+i*k,w-2,k-.9,i%2?'#a57a50':'#b98a58',1);for(const s of [-1,0,1])for(let i=0;i<n;i++)dot(c,s*(w/2-7),-h/2+1+(i+.45)*k,.8,'#5b3d27');
 // Something to tie up to, whichever side you come in from.
 for(const q of CLEATS){dot(c,q.x+1,q.y+1.6,4.2,'#2b1b1255');dot(c,q.x,q.y,3.8,'#3d454d');dot(c,q.x-.6,q.y-.8,2.2,'#7d8890');}
 for(const s of [-1,1])box(c,s*(w/2-9)-1.5,h/2-3,3,8,'#cdd6da',1);line(c,w/2-10.5,h/2+3,w/2-7.5,h/2+3,'#cdd6da',1.4);c.restore();
}
export function drawCanoeWater(c,g,area,time){
 const b=g.story?.two?.canoe;if(!b||g.interior)return;const t=c.still?0:time;for(const q of BOOMS)boom(c,q,t,area);raft(c,t,area);if(!near(b,area,420))return;const trip=b.trip;
 c.save();c.lineCap='round';
 if(trip?.phase==='lair')deep(c,trip,b,t);
 // The wake: two lines easing apart, and a bit of foam down the middle.
 for(const q of b.wake){const k=q.age/2.6,w=7+q.age*(13+15*q.k),x=Math.cos(q.a),y=Math.sin(q.a);c.globalAlpha=(1-k)**1.3*.85*q.k;c.strokeStyle='#e4f5fa';c.lineWidth=3*(1-k*.65);
  for(const s of [-1,1]){const u=q.x-y*w*s,v=q.y+x*w*s;c.beginPath();c.moveTo(u+x*8,v+y*8);c.lineTo(u-x*8-y*s*3,v-y*8+x*s*3);c.stroke();}
  if(k<.4){c.globalAlpha=(1-k/.4)*.5*q.k;dot(c,q.x,q.y,3.8+q.age*5,'#f2fbfd');}}
 for(const q of b.rings)ringed(c,q);c.globalAlpha=1;c.restore();
}
// Everything going on underneath, from above.
function deep(c,trip,b,t){
 const d=trip.dark||0,s=trip.swirl||0;
 if(d>.01){c.globalAlpha=d;const q=c.createRadialGradient(b.x,b.y-20,20,b.x,b.y-20,290);q.addColorStop(0,'rgba(6,26,36,.7)');q.addColorStop(.55,'rgba(6,26,36,.42)');q.addColorStop(1,'rgba(6,26,36,0)');c.fillStyle=q;c.fillRect(b.x-290,b.y-310,580,580);c.globalAlpha=1;}
 if(s>.01){const e=trip.state.elapsed;c.strokeStyle='#d7eff5';for(let i=0;i<5;i++){c.globalAlpha=s*(.5-.06*i);c.lineWidth=3-i*.35;c.beginPath();for(let k=0;k<=26;k++){const a=e*(3.7-i*.35)+i*1.9+k*.1,r=(30+i*21+k*.9);c.lineTo(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r*.8);}c.stroke();}c.globalAlpha=1;}
 const w=trip.shadow;if(!w)return;
 // Head first, a very long neck, a great deal of middle, and a tail that keeps going.
 const X=u=>w.x+Math.sin(w.t*2.6-u*.021)*(5+u*.05),R=[[-4,3],[3,12],[14,17],[27,14],[42,11],[84,13],[112,24],[150,41],[190,46],[230,37],[268,22],[310,12],[352,6]];
 const wide=u=>{let i=0;while(i<R.length-2&&u>R[i+1][0])i++;const [a,b]=[R[i],R[i+1]],q=clamp((u-a[0])/(b[0]-a[0])),s=q*q*(3-2*q);return a[1]+(b[1]-a[1])*s;},at=[];for(let u=-4;u<=352;u+=8)at.push(u);
 c.fillStyle='#03131b';c.beginPath();at.forEach((u,i)=>i?c.lineTo(X(u)-wide(u),w.y+u):c.moveTo(X(u)-wide(u),w.y+u));[...at].reverse().forEach(u=>c.lineTo(X(u)+wide(u),w.y+u));c.closePath();
 for(const u of [140,222])for(const m of [-1,1]){const a=m*(.55+Math.sin(w.t*3.2+u)*.3),r=u<200?34:24,x=X(u)+m*(u<200?58:44),y=w.y+u+13;c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.ellipse(x,y,r,12,a,0,TAU,true);}
 c.moveTo(X(352)+17,w.y+364);c.ellipse(X(352),w.y+364,17,9,0,0,TAU,true);
 // Soft at the edges: there is a lot of water in the way.
 c.globalAlpha=.3*w.fade;c.lineJoin='round';c.strokeStyle='#03131b';c.lineWidth=12;c.stroke();c.globalAlpha=.62*w.fade;c.fill();c.globalAlpha=1;
}
export function drawCanoe(c,g,area,time){
 const b=g.story?.two?.canoe;if(!b||g.interior||!near(b,area,420))return;const trip=b.trip,t=c.still?0:time;if(trip?.beast)beast(c,trip);
 const l=CANOE.l,w=CANOE.w,rock=Math.sin(b.t*4.4)*b.roll,bob=Math.sin(t*1.3)*.7;
 c.save();c.translate(b.x,b.y+bob);c.rotate(b.a);c.globalAlpha=.32;c.save();c.rotate(-b.a);c.translate(4,7);c.rotate(b.a);shell(c,l,w);c.fillStyle='#0b222c';c.fill();c.restore();c.globalAlpha=1;
 c.translate(0,rock*1.6);c.scale(1,1-Math.abs(rock)*.05);shell(c,l,w);c.fillStyle='#7d1f1b';c.fill();c.save();c.scale(.985,.93);shell(c,l,w);c.fillStyle=HULL;c.fill();c.restore();c.save();c.scale(.95,.8);shell(c,l,w);c.fillStyle=RIM;c.fill();c.restore();
 c.save();c.scale(.92,.7);shell(c,l,w);c.fillStyle='#8a5f3a';c.fill();c.clip();c.fillStyle='#5f3f27';c.fillRect(-l/2,rock>0?-w/2:w*.12,l,w*.38);for(let u=-36;u<=36;u+=6)line(c,u,-w/2,u,w/2,'#a9794a80',1.3);c.restore();
 for(const u of [-21,15]){box(c,u-3.5,-8.6,8,17.2,DARK,1);box(c,u-3.5,-8.6,6,17.2,WOOD,1);}line(c,-l*.4,0,-l*.47,0,RIM,2.4);line(c,l*.4,0,l*.47,0,RIM,2.4);
 // A lamp on the front, because somebody's mum would insist.
 box(c,29,-3,6,6,'#2b333a',2);dot(c,32,0,2.1,'#ffe2a0');
 if(!trip||trip.phase==='in'||trip.phase==='raft')paddle(c,{u:-2,v:0,a:.13,flat:1});c.restore();
 if(b.tied){line(c,b.x-6,b.y+38,8368,4020,'#e8dcb8',1.8);line(c,b.x-5,b.y-30,8368,3948,'#e8dcb8',1.8);}
 if(trip?.phase==='raft'||trip?.to?.raft&&trip.phase==='out'){
  // Bow or stern, whichever is handier, to the nearest cleat. With some slack.
  let best=null;for(const e of [b.bow(.9),b.bow(-.9)])for(const q of CLEATS){const d=Math.hypot(RAFT.x+q.x-e.x,RAFT.y+q.y-e.y);if(!best||d<best.d)best={d,e,q:{x:RAFT.x+q.x,y:RAFT.y+q.y}};}
  c.strokeStyle='#e8dcb8';c.lineWidth=1.8;c.beginPath();c.moveTo(best.e.x,best.e.y+bob);c.quadraticCurveTo((best.e.x+best.q.x)/2+3,(best.e.y+best.q.y)/2+7,best.q.x,best.q.y);c.stroke();
 }
 const lit=g.clock.light.dark;if(c.night&&lit>.2){const p=b.bow(.75);c.night.point(p.x,p.y,trip?170:70,'#ffe0a8',(trip?.85:.4)*lit);c.night.glow?.(p.x,p.y,16,'#ffe0a8',.5*lit);}
}
function paddle(c,{u,v,a}){c.save();c.translate(u,v);c.rotate(a);line(c,-27,0,24,0,'#6d4a2f',3.2);line(c,-27,-.6,24,-.6,'#d5a972',1.7);line(c,-28,-3.4,-28,3.4,'#8a5f3a',3);c.beginPath();c.ellipse(31,0,10.5,4.7,0,0,TAU);c.fillStyle='#8a5f3a';c.fill();c.beginPath();c.ellipse(31,-.6,9,3.6,0,0,TAU);c.fillStyle='#e0b67e';c.fill();c.restore();}
// Arms and paddle go over the top of whoever is using them.
export function drawCanoeOver(c,g,area,time){
 const b=g.story?.two?.canoe;if(!b||g.interior||!near(b,area,420))return;const trip=b.trip;
 if(trip&&!['in','out','raft'].includes(trip.phase)){
  // From out in front to back past the hip; between strokes it comes round to the other side.
  const s=b.side,k=b.stroke,pull=clamp((1-k)/.62),rest=trip.phase==='lair'&&trip.state.elapsed>1.4,back=k<=0;
  const m=rest?0:back?.45:Math.sin(clamp(.18+pull*.82)*PI),a=rest?PI/2+Math.sin(b.t*9)*.12:s*(1.02+(back?.38:pull*1.12)),reach=8-(back?.5:pull)*9;
  const col=g.family.active;c.save();c.translate(b.x,b.y);c.rotate(b.a);c.translate(-7+reach,s*4*m);
  const hx=Math.cos(a),hy=Math.sin(a);for(const h of [-15,7]){line(c,-reach+1,(h<0?-1:1)*s*6-s*4*m,hx*h,hy*h,SLEEVE[col]||'#73d3d3',5);dot(c,hx*h,hy*h,2.9,'#d5b28a');}
  paddle(c,{u:0,v:0,a});c.restore();
 }
 for(const d of b.drops){c.globalAlpha=.25;oval(c,d.x,d.y,d.r,d.r*.6,'#0f2730');c.globalAlpha=.92;dot(c,d.x,d.y-d.z,d.r,d.r>1.7?'#f4fcff':'#bfe4ee');}c.globalAlpha=1;
}
const SLEEVE={charlie:'#ef8433',lewis:'#3f78c4',isaac:'#4f9a63'};
// ---- Her --------------------------------------------------------------------------------------------
const foam=(c,x,y,w,e,k=1)=>{for(let i=0;i<3;i++){const q=(e*.8+i/3)%1;c.globalAlpha=(1-q)*.75*k;c.strokeStyle='#eefafd';c.lineWidth=3-q*1.6;c.beginPath();c.ellipse(x,y,w*(.8+q*.65),w*(.3+q*.26),0,0,TAU);c.stroke();}c.globalAlpha=1;};
function beast(c,trip){
 const p=trip.pose();if(!p)return;const {x,y,side,up,e}=p,S=-side;
 // Nothing below the waterline: she is standing in it.
 const above=(at,wide,high,fn)=>{c.save();c.beginPath();c.rect(at-wide,y-high,wide*2,high+7);c.clip();fn();c.restore();};
 for(const [d,h,w,lag] of [[122,17,21,.2],[88,29,29,.1],[46,41,36,0]]){const k=clamp(p.humps*(1+lag)-lag),X=x+side*d,H=h*k+Math.sin(e*2.1+d)*2*k;if(k<.02)continue;
  above(X,w+14,90,()=>{c.fillStyle=SHADE;c.beginPath();c.ellipse(X,y+4,w+2,H+4,0,PI,TAU);c.fill();c.fillStyle=HIDE;c.beginPath();c.ellipse(X,y+5,w-1,H,0,PI,TAU);c.fill();c.fillStyle=LIT;c.beginPath();c.ellipse(X-6,y+1-H*.42,w*.5,H*.34,-.12,0,TAU);c.fill();for(let i=-1;i<2;i++)oval(c,X+i*w*.36,y-H*.72+Math.abs(i)*H*.24,3.2,2.2,PALE+'90');for(let i=-2;i<3;i++){const u=X+i*w*.33,v=y+3-Math.sqrt(1-(i*.33)**2)*H;c.fillStyle=SHADE;c.beginPath();c.moveTo(u-4,v+3);c.lineTo(u,v-6);c.lineTo(u+4,v+3);c.fill();}});foam(c,X,y+4,w,e+d,k);}
 if(up>.01){
  // Up it goes, and up, and then the head arrives.
  const rise=132*up,sway=p.sway*7*up,tip={x:x+S*(20+10*up)+sway,y:y-rise},mid={x:x-S*20+sway*.3,y:y-rise*.5};
  above(x,150,260,()=>{c.lineCap='round';const neck=(o,k,w1,w2)=>{const L=[],R=[];for(let i=0;i<=14;i++){const u=i/14,v=1-u,X=v*v*v*(x+S*6)+3*v*v*u*(x+S*18)+3*v*u*u*mid.x+u*u*u*tip.x+o,Y=v*v*v*(y+10)+3*v*v*u*(y-rise*.34)+3*v*u*u*(y-rise*.86)+u*u*u*tip.y,w=w1*v+w2*u;L.push([X-w,Y]);R.push([X+w,Y]);}c.fillStyle=k;c.beginPath();[...L,...R.reverse()].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill();};
   neck(0,SHADE,25,13);neck(0,HIDE,22.5,11);neck(S*7,PALE+'70',6.5,3.6);neck(-S*6,LIT+'a0',5,3);
   for(let i=1;i<7;i++){const u=i/7.4,v=1-u,X=v*v*v*(x+S*6)+3*v*v*u*(x+S*18)+3*v*u*u*mid.x+u*u*u*tip.x,Y=v*v*v*(y+10)+3*v*v*u*(y-rise*.34)+3*v*u*u*(y-rise*.86)+u*u*u*tip.y,w=23*v+11*u;c.fillStyle=SHADE;c.beginPath();c.moveTo(X-S*(w-2),Y-6);c.lineTo(X-S*(w+8),Y-1);c.lineTo(X-S*(w-2),Y+6);c.fill();}
   head(c,tip.x,tip.y,S,p);});
  foam(c,x+S*4,y+5,31,e,up);
  // River, coming off her in sheets.
  if(!c.still){const wet=up*(1-clamp((e-8.6)/2));c.strokeStyle='#dff4f9';for(let i=0;i<9;i++){const q=(e*1.5+i*.27)%1;c.globalAlpha=wet*(1-q)*.8;c.lineWidth=2.4-q;const u=i/9,X=x+S*(4+16*u)+(i%2?10:-10)*(1-u*.4),Y=y-rise*(1-u)*.96;c.beginPath();c.moveTo(X,Y+q*30);c.lineTo(X,Math.min(y+3,Y+q*30+13));c.stroke();}c.globalAlpha=1;}
 }
 if(p.tail>.01){const T=trip.tail(),k=p.tail,h=74*k,a=side*(.25+p.slap*1.25);c.save();c.beginPath();c.rect(T.x-120,T.y-150,240,155);c.clip();c.translate(T.x,T.y+8);c.rotate(a);c.fillStyle=SHADE;c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-9,-h*.6,-4,-h);c.lineTo(4,-h);c.quadraticCurveTo(9,-h*.6,13,0);c.fill();c.fillStyle=HIDE;c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(-7,-h*.6,-2,-h);c.lineTo(3,-h);c.quadraticCurveTo(6,-h*.6,9,0);c.fill();
  for(const [q,o] of [[SHADE,0],[HIDE,3]]){c.fillStyle=q;c.beginPath();c.moveTo(0,-h+10);c.bezierCurveTo(-14,-h-2,-34+o,-h-6,-42+o*1.6,-h-24+o);c.bezierCurveTo(-22,-h-22+o,-8,-h-16+o,0,-h-8+o);c.bezierCurveTo(8,-h-16+o,22,-h-22+o,42-o*1.6,-h-24+o);c.bezierCurveTo(34-o,-h-6,14,-h-2,0,-h+10);c.fill();}c.restore();foam(c,T.x,T.y+4,20,e,k);}
}
// A small polite face on something the size of a bus.
function head(c,x,y,S,p){
 c.save();c.translate(x,y);c.scale(S,1);c.rotate(-.1-p.mouth*.22);
 for(const [u,h] of [[-7,-15],[2,-17]]){line(c,u,-8,u-2,h,SHADE,3.6);dot(c,u-2,h,3.1,LIT);}
 if(p.mouth>.03){c.fillStyle='#6b2436';c.beginPath();c.ellipse(15,7,15,4+p.mouth*6,.16,0,TAU);c.fill();c.fillStyle=SHADE;c.beginPath();c.ellipse(13,10+p.mouth*7,16,4.6,.2+p.mouth*.16,0,TAU);c.fill();}
 c.fillStyle=SHADE;c.beginPath();c.ellipse(5,0,25,13.5,.06,0,TAU);c.fill();c.fillStyle=HIDE;c.beginPath();c.ellipse(5,-.8,23,11.8,.06,0,TAU);c.fill();c.fillStyle=LIT;c.beginPath();c.ellipse(3,-5,16,4.6,.04,0,TAU);c.fill();oval(c,22,2,8,7,HIDE);dot(c,26,-1,1.5,'#16302f');
 if(p.mouth<=.03){c.strokeStyle='#16302f';c.lineWidth=1.6;c.beginPath();c.moveTo(27,6);c.quadraticCurveTo(17,10,7,5.4);c.stroke();}
 dot(c,7,-5,5.6,'#16302f');if(p.blink)line(c,3,-5,11,-5,LIT,3);else{dot(c,7,-5,4.6,'#f6efc6');dot(c,8.6,-4.4,2.4,'#16211f');dot(c,7.6,-6,1,'#fff');}c.restore();
}
