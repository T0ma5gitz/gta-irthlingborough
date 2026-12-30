// The pizza, seen properly for the first time. One slice goes up, and up, and
// the cheese goes with it.
import {LOOKS} from './brother-look.mjs?v=131';
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=u=>{u=clamp(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,rnd=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s);};
const GRIP=2.05,LIFT=3,TOP=8.7,W0=250,W1=290;
const rad=d=>d*PI/180;
export class PizzaScene{
 constructor(layer,kind,g){this.l=layer;this.t=0;this.drops=[];this.marks={};this.sleeve=(LOOKS[g.family?.active]||LOOKS.charlie).color;this.strings=Array.from({length:13},(_,i)=>({u:i/12,w:mix(3.2,9.5,rnd(i)),sag:mix(.1,.42,rnd(i+20)),snap:i%4===1?mix(.42,.8,rnd(i+40)):9,to:rnd(i+60),j:rnd(i+80)*TAU}));this.blobs=Array.from({length:46},(_,i)=>({a:rnd(i+100)*TAU,r:Math.sqrt(rnd(i+150))*.9,s:mix(.05,.14,rnd(i+200)),k:rnd(i+250)}));}
 canSkip(){return false;}
 at(key,when,fn){if(!this.marks[key]&&this.t>=when){this.marks[key]=1;fn();}}
 // Three heaves, each of them a bit more hopeful than the last.
 get up(){const e=this.t;if(e<LIFT)return e<GRIP+.2?0:.022*Math.abs(Math.sin((e-GRIP-.2)*8.2));const u=(e-LIFT)/(TOP-LIFT);return clamp(.022+.978*(.3*ease(u/.3)+.32*ease((u-.32)/.3)+.38*ease((u-.65)/.35)));}
 step(dt){
  this.t+=dt;const s=this.l.sound;this.at('sizzle',.05,()=>s.play('panSizzle'));this.at('grip',GRIP,()=>s.play('squelch'));this.at('tug',GRIP+.45,()=>s.play('cheeseStretch',{level:.4,rate:1.35}));
  this.at('one',LIFT,()=>s.play('cheeseStretch',{level:.8}));this.at('two',LIFT+1.8,()=>s.play('cheeseStretch',{level:.9,rate:1.14}));this.at('three',LIFT+3.7,()=>s.play('cheeseStretch',{level:1,rate:1.3}));
  if(this.tip&&this.up>.1&&(this.drip=(this.drip||.3)-dt)<=0){this.drip=mix(.16,.42,Math.random());this.drops.push({x:this.tip.x+(Math.random()-.5)*this.R*.3,y:this.tip.y,v:20,r:mix(1.6,3.6,Math.random())});if(Math.random()<.4)s.play('oilDrip',{level:.35,rate:.85+Math.random()*.5});}
  for(const d of this.drops){d.v+=950*dt;d.y+=d.v*dt;}this.drops=this.drops.filter(d=>d.y<(this.floor||9e9));
  if(this.t>TOP+.45)this.l.finish();
 }
 draw(c,w,h){
  const t=this.t,tall=w<h,still=this.l.reduced(),R=this.R=Math.min(w*(tall?.45:.36),h*.56),flat=.46,up=this.up,cx=w/2,z=1+ease(t/2.4)*.05,cy=h*(tall?.69:.75)+up*h*.07,ry=R*flat;this.floor=cy+ry*.1;
  // An evening at the raceway, a long way out of focus.
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#141a2d');sky.addColorStop(.6,'#2c3048');sky.addColorStop(1,'#1c1a24');c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){const x=rnd(i)*w,y=rnd(i+30)*h*.6+up*h*.05,r=mix(9,34,rnd(i+60))*Math.min(w,h)/520;c.globalAlpha=.08+rnd(i+90)*.16;c.fillStyle=['#ffd27a','#ff8a5a','#9fd0ff','#ffe9b8'][i%4];c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}c.globalAlpha=1;
  c.save();c.translate(cx,cy);c.scale(z,z);c.translate(-cx,-cy);
  // The table.
  const ty=cy-ry*1.35;c.fillStyle='#5b3d2a';c.fillRect(-w,ty,w*3,h*2);for(let i=-9;i<=9;i++){c.strokeStyle='#3b271b';c.lineWidth=3;c.beginPath();c.moveTo(cx+i*R*.27,ty);c.lineTo(cx+i*R*.52,h*1.500);c.stroke();}c.fillStyle='#8a6243';c.fillRect(-w,ty,w*3,3);
  this.box(c,cx,cy,R,ry);this.pie(c,cx,cy,R,flat,t);
  const s=this.pose(cx,cy,R,ry,h,up,t,still);this.pull(c,cx,cy,R,ry,s,up,t,still);this.slice(c,s,R,t);this.arm(c,s,w,h,R,t);c.restore();
  c.fillStyle='#e8962eee';for(const d of this.drops){c.beginPath();c.moveTo(d.x,d.y-d.r*3.2);c.quadraticCurveTo(d.x+d.r*1.300,d.y,d.x,d.y+d.r);c.quadraticCurveTo(d.x-d.r*1.300,d.y,d.x,d.y-d.r*3.2);c.fill();}
  this.steam(c,cx,cy,R,t,still);const v=c.createRadialGradient(cx,h*.6,Math.min(w,h)*.35,cx,h*.55,Math.max(w,h)*.8);v.addColorStop(0,'rgba(12,8,20,0)');v.addColorStop(1,'rgba(12,8,20,.62)');c.fillStyle=v;c.fillRect(0,0,w,h);
 }
 box(c,cx,cy,R,ry){
  const f=R*1.2,b=R*1.06,y0=cy-ry*1.16,y1=cy+ry*1.22,d=R*.16,poly=(p,k)=>{c.fillStyle=k;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
  poly([[cx-f-R*.1,y1+d+8],[cx+f+R*.16,y1+d+8],[cx+b+R*.1,y0],[cx-b,y0]],'#00000055');
  // Lid, leaning back, with a lunch's worth of grease in it already.
  const top=y0-R*.92;poly([[cx-b,y0],[cx+b,y0],[cx+b*.96,top],[cx-b*.96,top]],'#c79f6b');poly([[cx-b+9,y0],[cx+b-9,y0],[cx+b*.96-9,top+8],[cx-b*.96+9,top+8]],'#dfbd8a');
  for(const [u,v,r] of [[-.4,.3,.22],[.35,.45,.3],[.05,.72,.16],[.62,.8,.12]]){c.fillStyle='#b9853f66';c.beginPath();c.ellipse(cx+u*R,y0-v*R*.9,r*R,r*R*.6,.2,0,TAU);c.fill();}
  c.fillStyle='#a3382cc0';c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.round(R*.2)+'px Arial,sans-serif';c.fillText('PIZZERIA',cx,top+R*.3);c.font='italic 700 '+Math.round(R*.075)+'px Georgia,serif';c.fillText('Santa Pod’s finest',cx,top+R*.46);
  poly([[cx-b,y0],[cx+b,y0],[cx+f,y1],[cx-f,y1]],'#b98f5b');poly([[cx-b+10,y0+7],[cx+b-10,y0+7],[cx+f-13,y1-5],[cx-f+13,y1-5]],'#d9b984');poly([[cx-f,y1],[cx+f,y1],[cx+f*.985,y1+d],[cx-f*.985,y1+d]],'#a47a48');c.fillStyle='#8a6236';c.fillRect(cx-R*.12,y1,R*.24,d*.45);
  c.fillStyle='#b9853f55';c.beginPath();c.ellipse(cx+R*.12,cy+ry*.16,R*1.06,ry*1.03,0,0,TAU);c.fill();
 }
 pie(c,cx,cy,R,flat,t){
  c.save();c.translate(cx,cy);c.scale(1,flat);const gone=this.t>GRIP,arc=(r,k,cut=true)=>{c.fillStyle=k;c.beginPath();if(cut&&gone){c.moveTo(0,0);c.arc(0,0,r,rad(W1),rad(W0)+TAU);}else c.arc(0,0,r,0,TAU);c.closePath();c.fill();};
  c.save();c.translate(0,R*.09);arc(R,'#8a5424');c.restore();if(gone){c.fillStyle='#c98f45';c.beginPath();c.moveTo(0,0);c.arc(0,0,R*.93,rad(W0),rad(W1));c.closePath();c.fill();c.fillStyle='#e0a64a';for(let i=0;i<7;i++){c.beginPath();c.ellipse(Math.cos(rad(W0+6+i*5))*R*(.3+rnd(i)*.55),Math.sin(rad(W0+6+i*5))*R*(.3+rnd(i)*.55),R*.07,R*.05,0,0,TAU);c.fill();}}
  arc(R,'#c07f36');arc(R*.965,'#d99a4b');for(let i=0;i<30;i++){const a=i/30*TAU,on=((a*180/PI)%360);if(gone&&on>W0-3&&on<W1+3)continue;c.fillStyle=i%3?'#a4642a':'#f0bf73';c.beginPath();c.ellipse(Math.cos(a)*R*.945,Math.sin(a)*R*.945,R*.045*(1+rnd(i)),R*.03,a+PI/2,0,TAU);c.fill();}
  const g=c.createRadialGradient(-R*.2,-R*.3,R*.05,0,0,R);g.addColorStop(0,'#ffe07a');g.addColorStop(.55,'#fbc63c');g.addColorStop(1,'#eda72b');arc(R*.87,g);
  c.save();c.beginPath();if(gone){c.moveTo(0,0);c.arc(0,0,R*.98,rad(W1),rad(W0)+TAU);c.closePath();}else c.arc(0,0,R*.98,0,TAU);c.clip();
  // Two slices of pepperoni, last seen going under.
  for(const [x,y] of [[-.42,.18],[.38,-.12],[.16,.52]]){c.fillStyle='#b8432c';c.beginPath();c.arc(x*R,y*R,R*.1,0,TAU);c.fill();c.fillStyle='#fbc63ccc';c.beginPath();c.ellipse(x*R+R*.02,y*R-R*.02,R*.095,R*.075,.5,0,TAU);c.fill();}
  for(const b of this.blobs){const x=Math.cos(b.a)*b.r*R*.86,y=Math.sin(b.a)*b.r*R*.86,s=b.s*R*(1+(this.l.reduced()?0:Math.sin(t*3+b.k*20)*.05));c.fillStyle=b.k<.3?'#fff0a6':b.k<.62?'#ffd658':b.k<.86?'#f3b231':'#d98a2a';c.globalAlpha=b.k>.86?.65:.85;c.beginPath();c.ellipse(x,y,s*1.250,s*.9,b.a,0,TAU);c.fill();c.globalAlpha=1;}
  // Oil, in pools.
  for(let i=0;i<9;i++){const a=rnd(i+300)*TAU,r=rnd(i+320)*.72*R,s=R*mix(.05,.11,rnd(i+340));c.fillStyle='#e07a1a70';c.beginPath();c.ellipse(Math.cos(a)*r,Math.sin(a)*r,s*1.300,s,a,0,TAU);c.fill();c.fillStyle='#fff3c4c0';c.beginPath();c.ellipse(Math.cos(a)*r-s*.3,Math.sin(a)*r-s*.3,s*.34,s*.16,-.4,0,TAU);c.fill();}
  c.restore();
  // It does not stop at the crust.
  c.fillStyle='#f9c640';for(const [d,l] of [[24,.17],[58,.24],[83,.15],[112,.27],[146,.2],[172,.13],[205,.15],[338,.13]]){const a=rad(d),x=Math.cos(a)*R,y=Math.sin(a)*R,n=R*.085;c.beginPath();c.moveTo(Math.cos(a-.13)*R*.84,Math.sin(a-.13)*R*.84);c.quadraticCurveTo(x-n,y,x-n*.7,y+l*R/flat*.62);c.quadraticCurveTo(x,y+l*R/flat*.98,x+n*.7,y+l*R/flat*.62);c.quadraticCurveTo(x+n,y,Math.cos(a+.13)*R*.84,Math.sin(a+.13)*R*.84);c.closePath();c.fill();}
  c.restore();
 }
 // Lying down to start with; hanging, more or less, from then on.
 pose(cx,cy,R,ry,h,up,t,still){
  const k=ease(up/.2),lie={x:cx,y:cy-ry*.96},high=-h*.02-R*.2,crust={x:cx+(still?0:Math.sin(t*1.7)*R*.035*k),y:mix(lie.y,high,clamp(up*1.02))},sway=(still?0:Math.sin(t*2.300)*.1)*k,len=mix(ry*.93,R*1.12+R*.18*ease((up-.2)/.6),k),half=mix(Math.sin(rad(20))*R,R*.37,k);
  const tip={x:crust.x+Math.sin(sway+.22*k)*len*.62,y:crust.y+len};this.tip=up>.04?tip:null;return {crust,tip,half,k,len,sway};
 }
 edge(s,side,u){const m={x:mix(s.crust.x,s.tip.x,.5)-s.half*.16*s.k*Math.sin(s.sway*6+1),y:mix(s.crust.y,s.tip.y,.52)},a={x:s.crust.x+side*s.half,y:s.crust.y+s.half*.1},b={x:m.x+side*s.half*.62,y:m.y},q=(1-u)*(1-u),r=2*u*(1-u),v=u*u;return {x:a.x*q+b.x*r+s.tip.x*v,y:a.y*q+b.y*r+s.tip.y*v};}
 pull(c,cx,cy,R,ry,s,up,t,still){
  if(this.t<GRIP)return;const long=Math.max(0,s.tip.y-cy);c.lineCap='round';
  for(const q of this.strings){
   const side=q.u<.5?-1:1,on=Math.abs(q.u-.5)*2,from=this.edge(s,side,1-on*.72),a=rad(side<0?W0:W1),r=mix(.04,.86,on),to={x:cx+Math.cos(a)*R*r,y:cy+Math.sin(a)*ry*r},d=Math.hypot(from.x-to.x,from.y-to.y),thin=q.w*R/260*Math.max(.24,1-d/(R*4.600)),sag=q.sag*Math.min(d,R)*.35*(1-ease(up*1.400)),wob=still?0:Math.sin(t*5+q.j)*Math.min(10,d*.02);
   if(up>q.snap){const w=(up-q.snap)*9,l=mix(d*.4,R*.22,clamp(w));for(const [p,dir] of [[from,1],[to,-1]]){if(dir<0&&w>.6)continue;c.strokeStyle='#ffd24a';c.lineWidth=thin*1.300;c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(p.x+wob*2,p.y+dir*l*.5,p.x+wob*3.500,p.y+dir*l);c.stroke();c.fillStyle='#ffd24a';c.beginPath();c.arc(p.x+wob*3.500,p.y+dir*l,thin*1.200,0,TAU);c.fill();}continue;}
   const mx=(from.x+to.x)/2+wob+side*sag*.3,my=(from.y+to.y)/2+sag;c.strokeStyle='#e9a52c';c.lineWidth=thin+2;c.beginPath();c.moveTo(from.x,from.y);c.quadraticCurveTo(mx,my,to.x,to.y);c.stroke();c.strokeStyle='#ffd85c';c.lineWidth=thin;c.beginPath();c.moveTo(from.x,from.y);c.quadraticCurveTo(mx,my,to.x,to.y);c.stroke();c.strokeStyle='#fff3b8b0';c.lineWidth=Math.max(.7,thin*.28);c.beginPath();c.moveTo(from.x-1,from.y);c.quadraticCurveTo(mx-1,my,to.x-1,to.y);c.stroke();
   // Where it lets go of the rest of the pizza, reluctantly.
   c.fillStyle='#fbc63c';c.beginPath();c.moveTo(to.x-thin*3,to.y+2);c.quadraticCurveTo(to.x,to.y-2,to.x+(mx-to.x)*.05,to.y-Math.min(R*.16,d*.2));c.quadraticCurveTo(to.x+thin,to.y,to.x+thin*3,to.y+2);c.closePath();c.fill();
  }
 }
 slice(c,s,R,t){
  if(this.t<GRIP-.02)return;const outline=(g=0)=>{c.beginPath();for(let i=0;i<=12;i++){const p=this.edge(s,-1,i/12);i?c.lineTo(p.x-g*(1-i/12),p.y+g*(i/12)):c.moveTo(p.x-g,p.y);}for(let i=12;i>=0;i--){const p=this.edge(s,1,i/12);c.lineTo(p.x+g*(1-i/12),p.y+g*(i/12));}c.closePath();};
  c.fillStyle='#a5662a';c.save();c.translate(3+4*s.k,4+3*s.k);outline();c.fill();c.restore();const g=c.createLinearGradient(0,s.crust.y,0,s.tip.y);g.addColorStop(0,'#f3b231');g.addColorStop(.4,'#ffd85c');g.addColorStop(1,'#ffca3e');c.fillStyle=g;outline(R*.012);c.fill();
  c.save();outline(R*.012);c.clip();for(let i=0;i<16;i++){const u=rnd(i+400)*.92+.04,p=this.edge(s,-1,u),q=this.edge(s,1,u),m=rnd(i+430);c.fillStyle=['#fff0a6','#ffdf70','#f0a92c','#e07a1a80'][i%4];c.beginPath();c.ellipse(mix(p.x,q.x,m),mix(p.y,q.y,m)+(t*14*s.k+i*9)%(R*.1),R*.055*(1+rnd(i)),R*.035+R*.03*s.k,0,0,TAU);c.fill();}const p=this.edge(s,-1,.3),q=this.edge(s,1,.3);c.fillStyle='#b8432c';c.beginPath();c.ellipse(mix(p.x,q.x,.4),mix(p.y,q.y,.5),R*.085,R*.05+R*.03*s.k,.2,0,TAU);c.fill();c.fillStyle='#ffd04ab8';c.beginPath();c.ellipse(mix(p.x,q.x,.44),mix(p.y,q.y,.5)-R*.012,R*.075,R*.04+R*.02*s.k,.2,0,TAU);c.fill();c.restore();
  // Cheese that has given up on the slice altogether.
  if(s.k>.1)for(const [side,u,l] of [[-1,.35,.24],[1,.5,.33],[-1,.72,.36],[1,.82,.22],[1,1,.42]]){const p=this.edge(s,side,u),n=l*R*ease((this.up-.05)/.4)*(1+Math.sin(t*2+u*9)*.06),r=R*.034;c.fillStyle='#fdca42';c.beginPath();c.moveTo(p.x-r*1.500,p.y-r);c.quadraticCurveTo(p.x-r*.5,p.y+n*.6,p.x-r,p.y+n);c.arc(p.x,p.y+n,r,PI,0,true);c.quadraticCurveTo(p.x+r*.5,p.y+n*.6,p.x+r*1.500,p.y-r);c.closePath();c.fill();}
  const h=mix(R*.05,R*.09,s.k);c.fillStyle='#a4642a';c.beginPath();c.ellipse(s.crust.x,s.crust.y+3,s.half*1.080,h*1.150,0,0,TAU);c.fill();c.fillStyle='#d99a4b';c.beginPath();c.ellipse(s.crust.x,s.crust.y,s.half*1.060,h,0,0,TAU);c.fill();c.fillStyle='#f0c07a';c.beginPath();c.ellipse(s.crust.x-s.half*.2,s.crust.y-h*.3,s.half*.6,h*.3,0,0,TAU);c.fill();
 }
 arm(c,s,w,h,R,t){
  const come=ease((t-1.15)/.8);if(come<=0)return;const skin='#e0b088',deep='#c48f68',away=(1-come)*R*1.700,x=s.crust.x+s.half*.42+away,y=s.crust.y-R*.02+away*.75,ex=x+R*1.500,ey=y+R*1.250,a=Math.atan2(ey-y,ex-x);
  c.save();c.lineCap='round';c.strokeStyle='#00000030';c.lineWidth=R*.27;c.beginPath();c.moveTo(x+R*.24,y+R*.24);c.lineTo(ex+8,ey+16);c.stroke();c.strokeStyle=deep;c.lineWidth=R*.2;c.beginPath();c.moveTo(x+R*.1,y+R*.08);c.lineTo(ex,ey);c.stroke();c.strokeStyle=skin;c.lineWidth=R*.17;c.beginPath();c.moveTo(x+R*.1,y+R*.07);c.lineTo(ex,ey);c.stroke();
  // Sleeve, pushed up a bit. Not far enough.
  const sx=x+Math.cos(a)*R*.62,sy=y+Math.sin(a)*R*.62;c.lineCap='butt';c.strokeStyle=this.sleeve;c.lineWidth=R*.34;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Math.cos(a)*R*3,sy+Math.sin(a)*R*3);c.stroke();c.strokeStyle='#00000028';c.lineWidth=R*.34;for(let i=0;i<9;i++){const u=i*.23*R+R*.06;c.beginPath();c.moveTo(sx+Math.cos(a)*u,sy+Math.sin(a)*u);c.lineTo(sx+Math.cos(a)*(u+R*.022),sy+Math.sin(a)*(u+R*.022));c.stroke();}c.strokeStyle='#00000038';c.beginPath();c.moveTo(sx-1,sy);c.lineTo(sx+Math.cos(a)*R*.05,sy+Math.sin(a)*R*.05);c.stroke();
  c.translate(x,y);c.rotate(a-PI);c.fillStyle=deep;c.beginPath();c.ellipse(-R*.1,0,R*.17,R*.145,0,0,TAU);c.fill();c.fillStyle=skin;c.beginPath();c.ellipse(-R*.105,-R*.008,R*.155,R*.13,0,0,TAU);c.fill();
  c.lineCap='round';for(let i=0;i<4;i++){const v=(i-1.500)*R*.066;c.strokeStyle=deep;c.lineWidth=R*.068;c.beginPath();c.moveTo(-R*.03,v);c.quadraticCurveTo(R*.09,v*1.100,R*.125-Math.abs(i-1.500)*R*.02,v*.8+R*.035);c.stroke();c.strokeStyle=skin;c.lineWidth=R*.052;c.stroke();c.fillStyle='#f3d3b8';c.beginPath();c.arc(R*.125-Math.abs(i-1.500)*R*.02,v*.8+R*.035,R*.014,0,TAU);c.fill();}
  c.strokeStyle=deep;c.lineWidth=R*.078;c.beginPath();c.moveTo(-R*.09,R*.1);c.quadraticCurveTo(R*.02,R*.17,R*.09,R*.12);c.stroke();c.strokeStyle=skin;c.lineWidth=R*.06;c.stroke();c.restore();
 }
 steam(c,cx,cy,R,t,still){c.lineCap='round';for(let i=0;i<6;i++){const u=still?.4:(t*.23+i/6)%1,x=cx+(i-2.500)*R*.28,y=cy-u*R*1.350,s=Math.sin(u*7+i*2)*R*.07;c.globalAlpha=Math.sin(u*PI)*.17;c.strokeStyle='#fff';c.lineWidth=R*(.06+u*.12);c.beginPath();c.moveTo(x+s,y);c.bezierCurveTo(x+s+R*.12,y-R*.12,x+s-R*.12,y-R*.24,x+s+R*.02,y-R*.38);c.stroke();}c.globalAlpha=1;}
}
