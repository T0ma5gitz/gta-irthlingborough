// Everything the big night needs drawing, indoors and out.
import {box,dot,line,oval,shape,hash,shutter,words} from './east-kit.mjs?v=139';
import {drawBeast,drawSheet} from './pod-cars.mjs?v=129';
import {crateArt} from './larry-art.mjs?v=145';
import {laundryCart,lampAt} from './prison-art.mjs?v=145';
import {TOWERS} from './prison-plan.mjs?v=118';
import {drawVehicleExplosion} from './vehicle-health.mjs?v=145';
import {bodyShape} from './impact-physics.mjs?v=145';
import {SHED,UNDER,GATE,SPARE,LAUNDRY,HIDES,SPREAD,torchAt} from './finale-plan.mjs?v=145';
import {inventoryPicture} from './inventory.mjs?v=145';
import {POOL} from './riot.mjs?v=145';
import {BRIDGE_STATE} from './bridge-state.mjs?v=145';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mine=g=>g.story?.two?.finale||null;
const near=(a,p,r)=>p.x>a.left-r&&p.x<a.right+r&&p.y>a.top-r&&p.y<a.bottom+r;
const lamp=t=>{const l=lampAt(TOWERS[t]);return {x:l.x,y:l.y+48};};

// ---- On the ground ---------------------------------------------------------------
export function drawFinaleGround(c,g,a){
 const q=mine(g);if(!q||g.interior)return;const p=q.phase;
 if(['dash','jump','blown'].includes(p))for(const b of SPARE)if(BRIDGE_STATE.phase!=='gone'&&near(a,b,120)){for(let i=0;i<(b.h>60?2:1);i++){const v=b.h>60?(i?19:-19):0;crateArt(c,b.x-Math.sin(b.a)*v,b.y+Math.cos(b.a)*v,b.a);}}
 if(['yard','spotted'].includes(p)&&!(p==='spotted'&&q.hid==='cart')&&near(a,LAUNDRY,60))laundryCart(c,LAUNDRY.x,LAUNDRY.y,0);
 for(const k of q.cones||[])if(p==='dash'&&near(a,k,40)){c.save();c.translate(k.x,k.y);oval(c,2,3,7,4,'#00000033');if(k.hit&&Math.hypot(k.vx,k.vy)>14){c.rotate(k.a);shape(c,[[-9,-5],[8,0],[-9,5]],'#f07a35');box(c,-11,-6,3.4,12,'#c9501f',1);line(c,-2,-3,-2,3,'#fff',3);}else{box(c,-6,-4,12,9,'#c9501f',1.5);dot(c,0,0,4.4,'#f07a35');dot(c,0,0,2.8,'#fff');dot(c,0,0,1.3,'#f07a35');}c.restore();}
}

// ---- Out of the garage, very quietly ------------------------------------------------
function shed(c,q,person,body){
 const {x,y,w,h,line:bottom}=SHED,r=q.roll,open=q.door;box(c,x,y,w,h,'#14181c',1);const g1=c.createLinearGradient(0,y,0,bottom);g1.addColorStop(0,'#1a2026');g1.addColorStop(1,'#4a4c49');c.globalAlpha=.8;c.fillStyle=g1;c.fillRect(x,y,w,h);c.globalAlpha=1;
 c.save();c.beginPath();c.rect(x+1,y+h*(1-open),w-2,h+2);c.rect(x-300,bottom,w+600,500);c.clip();
 if(r)drawBeast(c,r,body,{lamps:0,roll:q.rolled||0});for(const p of q.pushers){person(c,p,'#87a7ae',p.scale);arms(c,p,14);}c.restore();
 if(open<.98){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();shutter(c,x,y-h*open,w,h,'#d4d5c8');box(c,x,y+h*(1-open)-3,w,3,'#899791',0);c.restore();}
}
const SLEEVE={Charlie:'#e8752b',Lewis:'#3f74c4',Isaac:'#3f8f56'};
function arms(c,p,reach){for(const s of [-1,1]){const x=p.x+Math.cos(p.a)*2-Math.sin(p.a)*9*s,y=p.y+Math.sin(p.a)*2+Math.cos(p.a)*9*s,u=x+Math.cos(p.a)*reach,v=y+Math.sin(p.a)*reach;c.lineCap='round';line(c,x,y,u,v,SLEEVE[p.name]||'#87a7ae',5);dot(c,u,v,2.9,'#d5b28a');}}

// ---- Everybody outside -----------------------------------------------------------------
function torchBeam(c,from,to,r,power=1){
 const n=Math.atan2(to.y-from.y,to.x-from.x),nx=-Math.sin(n),ny=Math.cos(n);c.save();c.globalCompositeOperation='screen';const z=c.createLinearGradient(from.x,from.y,to.x,to.y);z.addColorStop(0,`rgba(255,250,226,${.62*power})`);z.addColorStop(1,`rgba(255,246,210,${.12*power})`);
 shape(c,[[from.x+nx*2,from.y+ny*2],[to.x+nx*r*.8,to.y+ny*r*.8],[to.x-nx*r*.8,to.y-ny*r*.8],[from.x-nx*2,from.y-ny*2]],z);pool(c,to.x,to.y,r,power);c.restore();
}
// An ordinary torch, in an ordinary hand, and one beam out of the end of it.
function handTorch(c,p,long=0,power=1){
 const h=torchAt(p);c.save();c.translate(h.x,h.y);c.rotate(p.a);
 if(long){c.save();c.globalCompositeOperation='screen';const z=c.createLinearGradient(0,0,long,0);z.addColorStop(0,`rgba(255,249,222,${.6*power})`);z.addColorStop(.35,`rgba(255,244,205,${.26*power})`);z.addColorStop(1,'rgba(255,240,195,0)');c.fillStyle=z;c.beginPath();c.moveTo(2,-2.4);c.lineTo(long,-long*.3);c.quadraticCurveTo(long*1.12,0,long,long*.3);c.lineTo(2,2.4);c.fill();c.restore();}
 line(c,-12,-1.5,-5,0,'#34465a',4.8);dot(c,-5,0,3,'#d5b28a');box(c,-7,-1.9,10,3.8,'#15191d',1.4);box(c,1,-2.8,4,5.6,'#2f383f',1.2);dot(c,5,0,2.5,'#fffbe2');c.restore();
}
function pool(c,x,y,r,power=1){c.save();c.translate(x,y);c.scale(1,.8);const o=c.createRadialGradient(0,0,r*.1,0,0,r*1.08);o.addColorStop(0,`rgba(248,251,255,${.55*power})`);o.addColorStop(.72,`rgba(236,244,255,${.38*power})`);o.addColorStop(.9,`rgba(226,238,255,${.24*power})`);o.addColorStop(1,'rgba(215,230,255,0)');c.fillStyle=o;c.beginPath();c.arc(0,0,r*1.08,0,TAU);c.fill();c.restore();}
function fallen(c,p,person){c.save();c.translate(p.x,p.y);c.scale(1,.9);c.rotate(PI/2);person(c,{...p,x:0,y:0,a:0,walk:Math.sin(p.x)*2,lift:0},p.color,1.1,p.trim);c.restore();}
export function drawFinaleActors(c,g,person,drawCar,body,time=0){
 const q=mine(g);if(!q||g.interior)return;const p=q.phase;
 if(p==='push')shed(c,q,person,body);
 for(const v of q.fleet)if(v.visible!==false&&!v.crushed)drawCar(c,v,false,!!v.police);
 for(const v of q.edge)if(['landed'].includes(p))drawCar(c,v,false,true);
 if(['cart','spotted'].includes(p)&&q.cartAt&&(p==='cart'||q.hid==='cart')){const m=q.moved>0&&!c.still?Math.sin(time*26)*.03:0;laundryCart(c,q.cartAt.x,q.cartAt.y,m);const t=Math.max(0,Math.sin(time*.7))*(q.moved>0?0:1);if(q.lit<=0&&t>.8){dot(c,q.cartAt.x-4,q.cartAt.y-3,4.4,'#d5b28a');for(const s of [-2,2])dot(c,q.cartAt.x-4+s,q.cartAt.y-3.5,.8,'#20262c');}}
 if(p==='hopin'){const e=q.state.elapsed,k=e-.72,w=k>0&&!c.still?Math.sin(k*26)*.07*Math.exp(-k*5):0;laundryCart(c,LAUNDRY.x,LAUNDRY.y,w);if(k>=0)inTheWash(c,person,LAUNDRY,q.sink);}
 if(['gotya','busted','smash','getin','dash'].includes(p)&&q.cartAt){const e=q.state.elapsed,w=p==='gotya'&&!c.still?e<.4?Math.sin(time*26)*.03:Math.sin(e*24)*.05*clamp((e-.5)*4)*clamp((1.6-e)*2):0;laundryCart(c,q.cartAt.x,q.cartAt.y,(q.cartAt.a||0)+w);if(p==='gotya'&&e<.95)inTheWash(c,person,q.cartAt,q.sink);}
 for(const w of q.actors){if(w.visible===false)continue;
  if(w.lying){fallen(c,w,person);continue;}c.save();c.globalAlpha*=w.opacity??1;
  person(c,w,w.color,1.1,w.trim);
  if(w.arm)for(const s of [-1,1])line(c,w.x+Math.cos(w.a+s*.7)*8,w.y+Math.sin(w.a+s*.7)*8,w.x+Math.cos(w.a+s*.35)*20,w.y+Math.sin(w.a+s*.35)*20-Math.abs(Math.sin(time*9+s))*2,w.color,4.6);
  if(w.kit==='mechanic'&&p==='strip'&&Math.hypot(g.player.x-w.x,g.player.y-w.y)<420){const u=Math.sin(time*7)*4;line(c,w.x+6,w.y-5,w.x+12+u,w.y-18,'#3f5b73',4);dot(c,w.x+12+u,w.y-19,3,'#d5b28a');}
  c.restore();}
 for(const b of q.bits)if(b.z<60)bit(c,b);
}
// Down among the pillowcases, or on the way back up out of them. sink: 0 standing in it, 1 gone.
function inTheWash(c,person,at,sink){
 if(sink>=1)return;const s=1-.3*sink;c.save();c.globalAlpha*=clamp((1-sink)*3);person(c,{id:'fin-wash',name:'Grandma',kit:'stripes',x:at.x,y:at.y-3+sink*2,a:PI/2,walk:0,nameless:true},'#eceae2',1.1*s,'#2f3b46');c.restore();
 // The washing closes over her as she goes.
 c.save();c.globalAlpha*=clamp(sink*2.2);for(const [u,v,r,k] of [[-11,-4,8.5,'#f3f1ea'],[10,-6,8,'#f8f6ef'],[-5,4,8,'#c9d2d6'],[8,3,8.5,'#dfe4e4'],[0,-2,8,'#f3f1ea']]){const o=1.35-.35*sink;oval(c,at.x+u*o,at.y+v*o,r*(.55+.45*sink),r*.72*(.55+.45*sink),k,u*.1);}c.restore();
}
function bit(c,b){c.save();c.globalAlpha*=clamp(b.life*2.4);if(b.z>1){c.globalAlpha*=.28;oval(c,b.x+b.z*.2,b.y+b.z*.2,b.w*.6,b.h*.6,'#0b1016');c.globalAlpha/=.28;}c.translate(b.x,b.y-b.z*.7);if(b.round){dot(c,0,0,b.w*.5,b.color);c.restore();return;}c.rotate(b.a);box(c,-b.w/2,-b.h/2,b.w,b.h,b.color,1);box(c,-b.w/2,-b.h/2,b.w,Math.max(1,b.h*.25),'#ffffff40',1);c.restore();}

// ---- Gertrude 2.0 leaves things flatter than she found them -------------------------------
export function drawWrecks(c,g,drawCar,area){
 for(const w of g.beast?.wrecks||[]){const k=w.crushed;if(!near(area,w,130)||w.visible===false)continue;if(k.age>8.7&&Math.floor(k.age*(k.age>9.4?13:8))%2)continue;const s=k.squash,{length:L,width:W}=bodyShape(w);
  c.save();c.translate(w.x,w.y);c.rotate(w.a);c.scale(1+.035*s,1-.13*s);c.rotate(-w.a);c.translate(-w.x,-w.y);drawCar(c,w,false,!!w.police);c.restore();
  // Roof in, bonnet up, glass everywhere, and two very clear tyre marks.
  c.save();c.translate(w.x,w.y);c.rotate(w.a);c.globalAlpha*=s;c.fillStyle='#12181c55';c.beginPath();c.roundRect(-L*.31,-W*.42,L*.62,W*.84,6);c.fill();
  for(let i=0;i<9;i++){const a=hash(i,k.seed*99|0),x=(a%100/100-.5)*L*.84,y=((a>>>7)%100/100-.5)*W*.74,n=(a>>>13)%628/100,l=6+(a>>>5)%13;line(c,x,y,x+Math.cos(n)*l,y+Math.sin(n)*l*.6,'#0c1114a8',2);line(c,x+1,y+1.6,x+1+Math.cos(n)*l,y+1.6+Math.sin(n)*l*.6,'#ffffff3c',1);}
  for(const y of [-W*.17,W*.17]){c.fillStyle='#1c2023c0';for(let u=-L*.4;u<L*.4;u+=7)c.fillRect(u,y-4.6,4.4,9.2);}
  for(const x of [-L*.18,L*.13])for(let i=0;i<7;i++){const a=hash(i+30,x|0);dot(c,x+a%14-7,(a>>>6)%30-15,1+(a>>>9)%2*.6,'#dff3f8');}
  for(const u of [-1,1])for(const v of [-1,1])dot(c,u*(L/2-4),v*(W/2-7),2.6,'#0e1215');c.restore();
  if(!c.still&&k.age<6)for(let i=0;i<3;i++){const f=(k.age*.5+i/3)%1;c.globalAlpha=(1-f)*.3*clamp(6-k.age);dot(c,w.x+Math.cos(w.a)*L*.3+Math.sin(f*7+i)*6,w.y+Math.sin(w.a)*L*.3-f*42,5+f*13,'#d5dde1');}c.globalAlpha=1;}
}
export function drawBeastFolk(c,g,person,area){
 for(const p of g.beast?.folk||[]){if(!near(area,p,80))continue;c.save();c.globalAlpha*=p.opacity;person(c,p,p.color,1.04,p.trim);if(p.fist>.05){const x=p.x+9,y=p.y-8-p.fist*11;c.lineCap='round';line(c,p.x+6,p.y-3,x,y,p.color,4.6);dot(c,x,y,3.4,'#d5b28a');}c.restore();}
}
// A lick of flame from each exhaust, and enough light to see it by.
export function drawBeastFlames(c,g){
 const b=g.beast;if(!b?.flames.length)return;const r=g.rs3;for(const f of b.flames){const u=f.age/f.span,k=Math.sin(Math.min(1,u*1.7)*PI*.5)*(1-u)**.6*f.power,x=r.x-Math.cos(r.a)*(f.back||48),y=r.y-Math.sin(r.a)*(f.back||48);c.night?.powered(()=>{c.night.point(x-Math.cos(r.a)*34,y-Math.sin(r.a)*34,300*k+40,'#ff9a3c',Math.min(1,k*1.25));c.night.glow(x-Math.cos(r.a)*18,y-Math.sin(r.a)*18,70*k,'#ffb04a',k*.8);});
  c.save();c.translate(x,y);c.rotate(r.a+PI);for(const s of [-(f.wide||9),f.wide||9]){for(const [len,wid,col] of [[62,11,'#f2662a'],[44,7.5,'#ffae3c'],[25,4.4,'#fff2b8']]){const l=len*k*(.86+.24*Math.sin(f.age*90+s)),v=wid*k;c.globalAlpha=.94;c.fillStyle=col;c.beginPath();c.moveTo(0,s-v*.6);c.quadraticCurveTo(l*.5,s-v,l,s+Math.sin(f.age*70+s)*3);c.quadraticCurveTo(l*.5,s+v,0,s+v*.6);c.fill();}}c.restore();}
}

// ---- Over the top of the dark --------------------------------------------------------------
function star(c,b){
 const u=b.t/b.span;if(u<=0)return;const r=(1-(1-u)**3)*b.r,fall=u*u*34,n=b.kind===2?16:26;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.globalAlpha=Math.min(1,(1-u)*1.9);
 if(u<.16){const k=1-u/.16,g=c.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r*.7);g.addColorStop(0,'rgba(255,255,240,.95)');g.addColorStop(.35,b.color+'88');g.addColorStop(1,b.color+'00');c.globalAlpha=k;c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,b.r*.7,0,TAU);c.fill();c.globalAlpha=1;}
 const h=c.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r*1.25);h.addColorStop(0,b.color+'55');h.addColorStop(1,b.color+'00');c.save();c.globalAlpha=(1-u)*.8;c.fillStyle=h;c.beginPath();c.arc(b.x,b.y,b.r*1.25,0,TAU);c.fill();c.restore();
 for(let ring=0;ring<(b.kind===1?2:1);ring++)for(let i=0;i<n;i++){const a=i/n*TAU+b.seed+ring*.12,k=ring?.55:b.kind===2?1:.82+hash(i,b.seed|0)%36/100,x=b.x+Math.cos(a)*r*k,y=b.y+Math.sin(a)*r*k+fall,tail=b.kind===2?.55:.24;line(c,b.x+Math.cos(a)*r*k*(1-tail),b.y+Math.sin(a)*r*k*(1-tail)+fall*.7,x,y,i%3===0?b.two:b.color,(1-u)*4.4+.8);dot(c,x,y,(1-u)*3.4+.5,i%3===0?b.two:'#fffdf0');}
 if(u>.45&&b.kind!==2&&!c.still)for(let i=0;i<18;i++){const a=hash(i,b.seed*7|0),q=a%628/100,k=(a>>>8)%100/100;if(Math.sin(b.t*50+a)>.1)dot(c,b.x+Math.cos(q)*r*k,b.y+Math.sin(q)*r*k+fall*1.3,1.9,'#fff8d4');}
 c.restore();
}
// The moment itself: a long way up, and coming straight at the camera.
function flying(c,g,q,body){
 const r=g.rs3,j=q.j,s=j.scale||1,up=clamp((s-1)/2.4),lift=j.z*.55,tip=(j.tip||0);c.save();
 c.globalAlpha=.5*(1-up*.72);c.translate(r.x+14+up*70,r.y+16+up*90);c.rotate(r.a);c.scale(1-.62*up,1-.62*up);box(c,-46,-29,96,58,'#05080c',18);c.restore();
 c.save();c.translate(r.x,r.y-lift);c.rotate(r.a+(j.sway||0));const sq=j.squash||0;c.scale(s*(1-Math.abs(tip)*.07+sq*.09),s*(1+sq*.07));drawBeast(c,{x:0,y:0,a:0},body,{lamps:1,shadow:false,...g.beast.wheels});c.restore();
}
export function drawFinaleOver(c,g,person,body,time=0){
 const q=mine(g);if(!q||g.interior)return;const p=q.phase;
 for(const b of q.beams()){const l=lamp(b.t);c.save();c.globalCompositeOperation='screen';const n=Math.atan2(b.y-l.y,b.x-l.x),nx=-Math.sin(n),ny=Math.cos(n),z=c.createLinearGradient(l.x,l.y,b.x,b.y);z.addColorStop(0,'rgba(225,238,255,.5)');z.addColorStop(1,'rgba(205,225,255,.07)');const v=b.r*.92;shape(c,[[l.x+nx*5,l.y+ny*5],[b.x+nx*v,b.y+ny*v*.8],[b.x-nx*v,b.y-ny*v*.8],[l.x-nx*5,l.y-ny*5]],z);pool(c,b.x,b.y,b.r,.5);const o=c.createRadialGradient(l.x,l.y,0,l.x,l.y,30);o.addColorStop(0,'rgba(255,255,255,.95)');o.addColorStop(1,'rgba(220,235,255,0)');c.fillStyle=o;c.beginPath();c.arc(l.x,l.y,30,0,TAU);c.fill();c.restore();}
 // Where it is safe to stand, once they are looking for it.
 if(p==='yard')for(const [i,h] of HIDES.entries()){if(i===0||i!==q.state.hide+1)continue;c.save();c.globalAlpha=.34+.12*Math.sin(time*4);c.strokeStyle='#ff9fc4';c.lineWidth=2.5;c.setLineDash([7,8]);c.beginPath();c.ellipse(h.x,h.y,h.r,h.r*.8,time*.3,0,TAU);c.stroke();c.restore();}
 const t=q.torch;if(t){if(t.t!==undefined&&t.t!==null){const l=lamp(t.t);torchBeam(c,l,t,t.r);}else for(const w of q.actors)if(w.torch){handTorch(c,w);torchBeam(c,torchAt(w),t,t.r*.8,.85);}}
 else for(const w of q.actors)if(w.torch&&w.visible!==false)handTorch(c,w,150);
 if(p==='smash'&&!q.gateDown)coming(c,g.rs3,time);
 if(['busted','smash'].includes(p)&&!q.gateDown&&q.cracks>0)cracks(c,q,time);
 for(const b of q.bits)if(b.z>=60)bit(c,b);
 for(const b of q.blasts)if(b.age>=0)drawVehicleExplosion(c,{pose:{x:b.x,y:b.y,a:0},x:b.x,y:b.y,age:b.age*1.6});
 for(const b of q.bursts)star(c,b);
 if(q.airborne&&q.j)flying(c,g,q,body);
}
// Before she is on the screen, her lights are.
function coming(c,r,time){
 const x=r.x,y=r.y+40,l=Math.min(420,GATE.y-y),n=420;if(l<8)return;c.save();c.globalCompositeOperation='lighter';c.beginPath();c.rect(x-260,y-90,520,l+90);c.clip();
 for(const [s,w,a] of [[-14,34,.5],[14,34,.5],[0,120,.3]]){const b=c.createLinearGradient(0,y,0,y+n);b.addColorStop(0,`rgba(255,249,226,${a})`);b.addColorStop(.5,`rgba(255,244,210,${a*.45})`);b.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=b;c.beginPath();c.moveTo(x+s-9,y);c.lineTo(x+s+9,y);c.lineTo(x+s*2.4+w,y+n);c.lineTo(x+s*2.4-w,y+n);c.fill();}
 for(const s of [-19,-11,-4,4,11,19]){const f=16+Math.sin(time*30+s)*2,o=c.createRadialGradient(x+s,y-14,0,x+s,y-14,f);o.addColorStop(0,'rgba(255,255,250,.95)');o.addColorStop(.3,'rgba(255,248,220,.5)');o.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=o;c.beginPath();c.arc(x+s,y-14,f,0,TAU);c.fill();}
 c.restore();
}
// Six floodlights, one gate, and not quite enough gate.
function cracks(c,q,time){
 const {x,y}=GATE,k=q.cracks*(.86+.14*Math.sin(time*41)),jig=(q.rattle||0)*Math.sin(time*57)*1.4;c.save();c.globalCompositeOperation='lighter';
 const ray=(u,w,l,a)=>{const b=c.createLinearGradient(0,y-4,0,y+l);b.addColorStop(0,`rgba(255,246,214,${.6*a*k})`);b.addColorStop(1,'rgba(255,240,196,0)');c.fillStyle=b;c.beginPath();c.moveTo(x+u-w,y-6);c.lineTo(x+u+w,y-6);c.lineTo(x+u*1.9+w*9,y+l);c.lineTo(x+u*1.9-w*9,y+l);c.fill();};
 ray(0,4,250,1);for(const u of [-68,-34,34,68])ray(u,1.8,170,.55);
 c.globalAlpha=k;box(c,x-1.6+jig,y-78,3.4,80,'#fff8de',0);for(const u of [-68,-51,-34,-17,17,34,51,68])box(c,x+u+jig,y-74,1.1,72,'#ffe9b0aa',0);box(c,x-76,y+1,152,3.6,'#fff4cf',0);const o=c.createRadialGradient(x,y-34,4,x,y-34,120);o.addColorStop(0,'rgba(255,248,220,.65)');o.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=o;c.beginPath();c.arc(x,y-34,120,0,TAU);c.fill();c.restore();
}
// Bits of gate either side of where the gate was.
// At first they are still a gate. Then they are bent, and then they are out of the way.
export function drawGateWreck(c,G,k=1){for(const s of [-1,1]){const o=1-k;c.save();c.translate(G.x+s*(G.half*(.5+.5*k)-7*k),G.y-20-16*o);c.rotate(s*(.34*k+.5*Math.sin(k*PI)));c.scale(1+1.9*o,1+.12*o);shape(c,[[-9,-44],[10,-52],[13,18],[-3,24],[-13,2]],'#2f3a43');shape(c,[[-6,-40],[7,-46],[10,14],[-2,19],[-9,0]],'#5a6a75');line(c,-7,-18,9,-22,'#3b4750',4);line(c,-8,4,10,0,'#3b4750',4);c.restore();}line(c,G.x-G.half,G.y+5,G.x+G.half,G.y+5,'#59626a',3);}
export function finaleLights(n,g){
 const q=mine(g);if(!q||g.interior)return;n.powered(()=>{
  for(const b of q.beams())n.point(b.x,b.y,b.r*1.9,'#e9f1ff',.86);const t=q.torch;if(t)n.point(t.x,t.y,150,'#fff4d6',1);for(const w of q.actors)if(w.torch&&w.visible!==false){const h=torchAt(w);n.point(h.x,h.y,190,'#fff0cc',.95,w.a,null,4);n.point(w.x,w.y,46,'#fff0cc',.45);}
  if(q.phase==='smash'&&!q.gateDown){const r=g.rs3;for(const [d,rad,k] of [[70,150,1],[200,200,.95],[340,220,.7]])n.point(r.x,r.y+d,rad,'#fff3d0',k);}
  if(['busted','smash'].includes(q.phase)&&!q.gateDown&&q.cracks>0){n.point(GATE.x,GATE.y+60,240*q.cracks,'#fff0c4',.95*q.cracks);n.point(GATE.x,GATE.y-90,260,'#fff0c4',q.cracks);}
  for(const b of q.bursts){const u=b.t/b.span;n.point(b.x,b.y,b.r*2.9,b.color,(1-u)*.42);}for(const b of q.blasts)n.point(b.x,b.y,320,'#ffb35a',.62*clamp(1.3-b.age));
  if(q.phase==='push'&&q.roll){n.point(SHED.cx,SHED.line+30,150,'#cfdcff',.36);}
  if(q.phase==='mechanic'||q.phase==='fitting'||q.phase==='strip'){n.point(3990,2590,240,'#ffe2ae',.9);n.point(4140,2590,220,'#ffe2ae',.8);}
  if(q.phase==='hopout')n.point(g.rs3.x-40,g.rs3.y,210,'#ffe9c0',.5);
 });
}

// ---- Indoors ---------------------------------------------------------------------------------
export function drawFinaleRoom(c,g,person,body,time=0){
 const q=mine(g);if(!q||!g.interior)return;const p=q.phase;
 if(p==='sheetoff'&&g.interior==='base'){const off=1-q.sheet;if(q.sheet<.995){c.save();c.translate(UNDER.x,UNDER.y);c.rotate(UNDER.a);c.scale(1.94,1.94);drawBeast(c,{x:0,y:0,a:0},body,{lamps:0});c.restore();}
  if(q.sheet>.01){c.save();c.translate(UNDER.x-off*96,UNDER.y-off*78);c.scale(2*(1-off*.42),2.08*(1-off*.5));c.globalAlpha=clamp(q.sheet*5);drawSheet(c,0,0,-PI/2+off*.7);c.restore();}
  if(q.sheet<.35){c.save();c.globalAlpha=clamp((.35-q.sheet)*5);const x=396,y=186;shape(c,[[x-26,y+6],[x-16,y-14],[x+2,y-10],[x+16,y-17],[x+27,y+2],[x+13,y+15],[x-8,y+11]],'#a39c88');shape(c,[[x-22,y+4],[x-14,y-11],[x+2,y-7],[x+14,y-13],[x+22,y+1],[x+11,y+11],[x-7,y+7]],'#cfc8b4');line(c,x-12,y-4,x+8,y+4,'#a39c88',1.4);c.restore();}}
 if(p==='lunch'&&g.interior==='grandma')sundayLunch(c);
 if(p==='lunch'&&g.interior==='grandma'||q.steve&&g.interior==='power-station'&&['stroll','lever'].includes(p))for(const w of q.actors)person(c,w,w.color,w.name==='Grandma'?1.12:1.08,w.trim);
}
// ---- Sunday lunch, everybody's favourite -------------------------------------------------------
// Two things in the kitchen already have a picture: the same one that was in his pocket.
const plated={};
function picture(c,id,x,y,s,a=0){
 let i=plated[id];if(!i&&typeof Image!=='undefined'){i=plated[id]=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(inventoryPicture(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" ').replace(/<ellipse cx="65" cy="114"[^>]*>/,''));}
 if(!i?.complete||!i.naturalWidth)return;c.save();c.translate(x,y);c.rotate(a);c.drawImage(i,-s/2,-s/2,s,s);c.restore();
}
const plate=(c,x,y,r=17)=>{oval(c,x+1.5,y+2.5,r,r,'#3a2c2840');dot(c,x,y,r,'#f6f1e6');dot(c,x,y,r*.76,'#e6decf');dot(c,x-.5,y-.6,r*.71,'#fbf7ee');};
const egg=(c,x,y,s=1)=>{c.fillStyle='#fffdf6';c.beginPath();for(let i=0;i<=14;i++){const n=i/14*TAU,r=s*(5.1+Math.sin(n*3+x)*.7+Math.cos(n*2+y)*.6);c.lineTo(x+Math.cos(n)*r,y+Math.sin(n)*r);}c.closePath();c.fill();c.strokeStyle='#ddd2ba';c.lineWidth=.5;c.stroke();dot(c,x+.3,y,2.4*s,'#f2a625');dot(c,x-.4,y-.7,.9*s,'#ffd978');};
function bacon(c,x,y,a,l=13){c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';for(const [o,w,k] of [[0,4.4,'#a8443d'],[-.9,1.3,'#f1c3b1'],[1.1,.9,'#e8a797']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(let i=0;i<=8;i++){const u=-l/2+l*i/8,v=o+Math.sin(i*1.5)*1.1;i?c.lineTo(u,v):c.moveTo(u,v);}c.stroke();}c.restore();}
function toast(c,x,y,a,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);box(c,-4.9,-4.4,10.6,10.4,'#5a3a2240',2.4);box(c,-5.4,-5.2,10.6,10.4,'#a8682f',2.6);box(c,-4.2,-4,8.2,8,'#e2ae66',1.8);box(c,-1.9,-1.8,3.6,3.2,'#fbe48e',.8);c.restore();}
function cheese(c,x,y,a,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);shape(c,[[-5,4.4],[6,1.4],[6,3.6],[-5,6.6]],'#cf8f1f');shape(c,[[-5,-4.4],[6,1.4],[-5,4.4]],'#f6c945');dot(c,-2.6,-.6,1.1,'#dda22c');dot(c,.6,1.3,.8,'#dda22c');dot(c,-3,2.5,.7,'#dda22c');c.restore();}
function sausage(c,x,y,a,l=11){c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';line(c,-l/2,.7,l/2,.7,'#54291a',5);line(c,-l/2,0,l/2,0,'#96512f',4.3);line(c,-l/2+1,-1,l/2-2,-1,'#c98556',1.1);for(const u of [-2.4,.4,3.2])line(c,u,-1.4,u+1,1.2,'#5d2f1c',.8);c.restore();}
function cutlery(c,x,y,a,r=20){c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';line(c,-7,-r,5,-r,'#aab4b9',1.5);for(const v of [-1.3,0,1.3])line(c,5,-r+v,8.6,-r+v,'#aab4b9',.7);line(c,-7,r,1,r,'#8d979d',1.7);line(c,1,r,8.6,r,'#dfe6e9',2.1);c.restore();}
function sundayLunch(c){
 const {x,y,w,h}=SPREAD,X=x+w/2,Y=y+h/2;box(c,270,253,218,166,'#c3b3a8',5);c.strokeStyle='#dccfc4';c.lineWidth=2;c.strokeRect(276,259,206,154);
 for(const [u,v,a] of [[348,266,0],[410,266,0],[379,404,0],[279,335,1],[479,335,1]]){const k=a?[15,30]:[30,15];box(c,u-k[0]/2,v-k[1]/2,k[0],k[1],'#8f7f84',4);box(c,u-k[0]/2+2,v-k[1]/2+2,k[0]-4,k[1]-4,'#a99aa0',3);}
 box(c,x+4,y+7,w,h,'#3a2c2838',10);box(c,x,y,w,h,'#8d7469',9);box(c,x+2,y+2,w-4,h-5,'#a98d80',8);box(c,x+8,y+7,w-16,h-15,'#efe4d2',5);c.strokeStyle='#c9757a';c.lineWidth=1.4;c.strokeRect(x+11.500,y+10.500,w-23,h-22);
 // Charlie: a ribeye, and something cold to go with it.
 const A={x:x+29,y:Y+1},B={x:348,y:y+27},C={x:410,y:y+27},D={x:x+w-29,y:Y+1},E={x:X,y:y+h-26};
 cutlery(c,A.x,A.y,0,20.5);plate(c,A.x,A.y,17);picture(c,'lunch-ribeye',A.x,A.y-1,33);picture(c,'coke',A.x+3,A.y+33,25);
 // Lewis and Isaac: the works, with cheese.
 for(const [P,s] of [[B,1],[C,-1]]){plate(c,P.x,P.y,17);egg(c,P.x-5*s,P.y-5);egg(c,P.x+4.500*s,P.y-7,.92);bacon(c,P.x-5*s,P.y+4.500,.25*s,14);bacon(c,P.x-3*s,P.y+9,.12*s,13);toast(c,P.x+8*s,P.y+4,.3*s,.95);cheese(c,P.x+24*s,P.y-8,s>0?-.3:PI+.3,.85);}
 // Dad: everything else, and a cup of tea.
 cutlery(c,D.x,D.y,PI,20.5);plate(c,D.x,D.y,17);c.save();c.beginPath();c.ellipse(D.x+4,D.y+7.500,8,5.400,-.2,0,TAU);c.fillStyle='#c2501f';c.fill();for(let i=0;i<17;i++){const n=hash(i,7),a=n%628/100,r=Math.sqrt((n>>>9)%100/100);oval(c,D.x+4+Math.cos(a)*r*6.600,D.y+7.500+Math.sin(a)*r*4,1.500,1,i%3?'#e2803f':'#eb9a58',a);}c.restore();
 sausage(c,D.x-6,D.y+4,1.35);sausage(c,D.x-11,D.y+1,1.5);egg(c,D.x+6,D.y-5);bacon(c,D.x-4,D.y-9,-.2,13);
 {const m={x:D.x+12,y:D.y-32};oval(c,m.x+1,m.y+1.800,8,8,'#3a2c2838');dot(c,m.x,m.y,8,'#e9e2d4');dot(c,m.x,m.y,6.400,'#d3cab9');c.strokeStyle='#3f78a8';c.lineWidth=2.200;c.beginPath();c.arc(m.x+6.400,m.y+1,3,-1.4,1.7);c.stroke();dot(c,m.x,m.y,5.200,'#3f78a8');dot(c,m.x,m.y,4,'#a9703f');dot(c,m.x-1,m.y-1,1.300,'#c99463');}
 // Grandma: a little sandwich and a glass of water. She has had a big week.
 plate(c,E.x,E.y,16);for(const [u,v,a] of [[-4.500,.5,0],[5,1,.35]]){c.save();c.translate(E.x+u,E.y+v);c.rotate(a);shape(c,[[-6,5],[6,5.600],[0,-5]],'#7c4f2a');shape(c,[[-6,3.800],[6,4.200],[0,-6]],'#b9803f');shape(c,[[-4.600,3],[4.600,3.300],[0,-4.500]],'#f3e2bd');line(c,-5.600,4.500,5.600,4.900,'#6fa052',1.200);line(c,-5,5.700,5,6,'#e39a9d',.9);c.restore();}
 {const m={x:E.x+28,y:E.y+2};oval(c,m.x+1,m.y+1.600,5.600,5.600,'#3a2c2830');dot(c,m.x,m.y,5.600,'#dfeff4');dot(c,m.x,m.y,4.500,'#a9d3e2');dot(c,m.x-1.300,m.y-1.400,1.500,'#ffffffd0');c.strokeStyle='#ffffff';c.lineWidth=.8;c.beginPath();c.arc(m.x,m.y,5.300,0,TAU);c.stroke();}
 // In the middle, for anybody still hungry.
 {const m={x:X,y:Y-4};box(c,m.x-15,m.y-6,30,15,'#7b5a3850',3);box(c,m.x-16,m.y-8,30,15,'#b98c57',3);for(let i=0;i<4;i++)toast(c,m.x-11+i*5.600,m.y-.5,.08*(i%2?1:-1),.82);}
}
const FOODS=[(c,s,k)=>{dot(c,0,0,4*s,k);dot(c,-1.4*s,-1.2*s,1.5*s,'#ffffff80');},(c,s,k)=>{box(c,-6*s,-2.4*s,12*s,4.8*s,k,2.4*s);line(c,-4*s,-1*s,4*s,-1*s,'#ffffff66',1);},(c,s,k)=>{for(const [x,y] of [[-3,0],[2,-2],[2,3],[-1,-3]])dot(c,x*s,y*s,2*s,k);},(c,s,k)=>{shape(c,[[-5*s,-3*s],[3*s,-5*s],[6*s,2*s],[-2*s,5*s]],k);}];
// Between the furniture and Grandma: a couple of dozen people and their dinners.
export function drawRiot(c,g,person,time){
 const q=mine(g),r=q?.riot;if(!r||g.interior!=='prison')return;const on=p=>p.x>c.riotView.l&&p.x<c.riotView.r&&p.y>c.riotView.t&&p.y<c.riotView.b;
 for(const s of r.splats)if(on(s)){c.save();c.translate(s.x,s.y);c.rotate(s.a);c.scale(s.size,s.size*.8);dot(c,0,0,7,s.colour);for(let i=0;i<7;i++){const h=hash(i,s.n),a=h%628/100,d=6+(h>>>6)%9;dot(c,Math.cos(a)*d,Math.sin(a)*d,1.2+(h>>>10)%26/10,s.colour);}dot(c,-2,-2,2.2,'#ffffff55');c.restore();}
 if(r.black==='floor')dot(c,POOL.x+POOL.w/2+44,POOL.y+POOL.h+24,4,'#23282e');
 for(const p of r.people.slice().sort((a,b)=>a.y-b.y)){if(!on(p))continue;const s=p.big||1.04;
  if((p===r.p1||p===r.p2)&&p.mode!=='run'){const k=(p.cue||0)*9;c.save();c.translate(p.x,p.y);c.rotate(p.a+(p.mode==='brawl'?Math.sin(time*11+p.x)*.9:0));line(c,-8+k,9,46+k,5,'#d9b98a',2.6);dot(c,46+k,5,1.6,'#5fa6c8');c.restore();}
  person(c,p,p.color,s,p.trim);
  if(p.kit==='guard'&&q.red>.3&&!['plead','wrestle','brawl'].includes(p.mode))handTorch(c,p,128,q.red*.75);
  if(p.munch&&p.mode==='home'&&r.diners.includes(p))dot(c,p.x,p.y-13-Math.max(0,Math.sin(p.munch*3+p.x))*0,1.6,'#c9d0d2');
  if(p.kit==='guard'&&['plead','wrestle'].includes(p.mode))for(const u of [-1,1])line(c,p.x+Math.cos(p.a+u*.8)*8,p.y+Math.sin(p.a+u*.8)*8-(p.lift||0),p.x+Math.cos(p.a+u*.45)*19,p.y+Math.sin(p.a+u*.45)*19-(p.lift||0)-2,'#34465a',4.6);
  if(p.mode==='brawl'||p.mode==='wrestle')for(const u of [-1,1]){const k=Math.max(0,Math.sin(time*13+u+p.x*.3))*8;dot(c,p.x+Math.cos(p.a+u*.5)*(9+k),p.y+Math.sin(p.a+u*.5)*(9+k)-(p.lift||0),3.1,'#d5b28a');}
  c.save();c.translate(p.x,p.y-(p.lift||0));c.rotate(p.a);for(const m of p.mess){const drip=Math.min(5,m.age*1.2);oval(c,m.u-drip*.4,m.v,m.r*1.1,m.r*.8,m.colour);dot(c,m.u-drip,m.v,m.r*.45,m.colour);}c.restore();}
 for(const s of r.puffs)if(on(s)){c.globalAlpha=clamp(s.life)*.5;dot(c,s.x,s.y,s.r,'#e4e0d6');dot(c,s.x+s.r*.5,s.y-s.r*.3,s.r*.7,'#cfcabd');}c.globalAlpha=1;
}
export function drawRiotOver(c,g,time){
 const q=mine(g),r=q?.riot;if(!r||g.interior!=='prison')return;const me=g.player;
 if(r.holding){c.save();c.translate(me.x+Math.cos(me.a)*15-Math.sin(me.a)*7,me.y+Math.sin(me.a)*15+Math.cos(me.a)*7);FOODS[0](c,1.5,r.holding);c.restore();const t=r.target(me);if(t){c.save();c.strokeStyle='#ff9fc4';c.lineWidth=2.4;c.setLineDash([6,6]);c.beginPath();c.arc(t.x,t.y,20+Math.sin(time*6)*1.5,time*2,time*2+TAU);c.stroke();c.restore();}}
 if(r.black==='her'){const x=me.x+Math.cos(me.a)*13+Math.sin(me.a)*6,y=me.y+Math.sin(me.a)*13-Math.cos(me.a)*6;dot(c,x,y,4.2,'#15181c');dot(c,x-.8,y-.8,1.7,'#fff');}
 if(r.black==='pocket'&&r.mark){const m=r.mark;dot(c,m.x-Math.cos(m.a)*5+Math.sin(m.a)*11,m.y-Math.sin(m.a)*5-Math.cos(m.a)*11,4.2,'#15181c');}
 for(const f of r.food){c.save();c.globalAlpha=.3;oval(c,f.x+4,f.y+4,4,2.6,'#000');c.globalAlpha=1;c.translate(f.x,f.y-f.z);c.rotate(f.spin+f.t*9);FOODS[f.kind%4](c,1.25,f.colour);c.restore();}
 for(const s of r.stars){c.save();c.globalAlpha=clamp(s.life*1.6);c.translate(s.x,s.y);c.rotate(s.life*4);c.fillStyle=['#ffe27a','#ffb0c8','#fff'][s.n%3];c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,d=i%2?2.3:5.4;c.lineTo(Math.cos(a)*d,Math.sin(a)*d);}c.fill();c.restore();}
}
export {words};
