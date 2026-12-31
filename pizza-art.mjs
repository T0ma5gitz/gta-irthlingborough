// The chef in his hatch, the pizzeria doing what it does, and lunch.
import {PIZZA,SHOW} from './pod-plan.mjs?v=148';
import {HATCH,PIZZA_TABLE} from './pizza-plan.mjs?v=148';
import {pizza,pizzaSign} from './pod-art.mjs?v=161';
import {pizzaBox,drawWasp} from './east-wildlife-art.mjs?v=155';
import {LOOKS} from './brother-look.mjs?v=131';
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const oval=(c,x,y,rx,ry,k,a=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill();};
const box=(c,x,y,w,h,k,r=1)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
function chef(c,p,t){
 const {x,y,w,h}=HATCH;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalAlpha*=clamp(p.show*1.3);c.translate(p.x,p.y);oval(c,2,4,12,9,'#0000004a');c.rotate(p.a);
 box(c,-7,-10,14,20,'#f1efe8',6);for(const s of [-1,1]){oval(c,1,s*5,1,1,'#b9b4a8');}box(c,4,-4,5,8,'#c8322a',2);if(p.box){for(const s of [-1,1])box(c,4,s*9-2.500,12,5,'#f1efe8',2.500);}
 oval(c,4,0,6.600,6.400,'#d8a57c');oval(c,8.600,0,2.600,3.600,'#3b2a20');oval(c,1,0,7.400,7.200,'#cfd3d3');oval(c,.4,0,6.800,6.600,'#ffffff');for(const k of [0,1,2,3,4])oval(c,.4+Math.cos(k*TAU/5)*3,Math.sin(k*TAU/5)*3,2.900,2.700,k%2?'#f4f4f1':'#e9eae7');c.restore();
}
function counter(c){const {x,y}=PIZZA;box(c,x+12,y+78,104,6,'#d9b98a',1);for(let i=0;i<4;i++){oval(c,x+30+i*22,y+74,6,6,'#e0a457');oval(c,x+30+i*22,y+74,4.600,4.600,'#f3cf6d');oval(c,x+28+i*22,y+73,1.300,1.300,'#b8342b');oval(c,x+33+i*22,y+75,1.300,1.300,'#b8342b');}for(let u=x+16;u<x+112;u+=12)box(c,u,y+52,12,7,(u-x-16)/12%2?'#fff':'#c8322a',1);}
function flames(c,q,t){
 const f=q.flame;if(f<=.02)return;c.save();c.globalCompositeOperation='lighter';
 const tongue=(x,y,h,w,i)=>{const s=Math.sin(t*19+i*2.4)*w*.35;for(const [k,z,a] of [['#ff5a1f',1,.55],['#ff9a2b',.72,.6],['#ffe27a',.42,.75]]){c.globalAlpha=a*f;c.fillStyle=k;c.beginPath();c.moveTo(x-w*z,y);c.quadraticCurveTo(x-w*z*1.100,y-h*z*.5,x+s,y-h*z);c.quadraticCurveTo(x+w*z*1.100,y-h*z*.5,x+w*z,y);c.closePath();c.fill();}};
 for(let i=0;i<7;i++)tongue(HATCH.x+9+i*13,HATCH.y+21,(17+Math.abs(Math.sin(t*13+i*1.700))*17)*f,7,i);for(let i=0;i<3;i++)tongue(HATCH.x+122+i*7,HATCH.y-74,(22+Math.abs(Math.sin(t*11+i))*22)*f,8,i+9);c.restore();
 c.night?.point(HATCH.x+48,HATCH.y+14,190*f,'#ff9b39',.95);
}
export function drawPizzaActors(c,g,area){
 if(g.interior||!area||area.right<PIZZA.x-200||area.left>PIZZA.x+400||area.bottom<PIZZA.y-160||area.top>PIZZA.y+420)return;
 const two=g.story.two,q=two?.quest?.pizza?two.quest:null,t=c.still?0:g.time;if(!two)return;
 if(q&&!SHOW.pizza){const e=q.state.elapsed,r=c.still?0:q.rock;c.save();c.translate(PIZZA.x+88,PIZZA.y+90);c.rotate(Math.sin(e*19)*.045*r);c.scale(1+Math.sin(e*27)*.018*r,1+Math.sin(e*27+2)*.035*r);c.translate(-PIZZA.x-88+Math.sin(e*19)*4*r,-PIZZA.y-90);
  // Chimney pipe, only noticed now that there is something coming out of it.
  pizza(c);if(q.flame<.05||e<1.700)chef(c,two.pizzeria.chef,t);counter(c);flames(c,q,e);pizzaSign(c);c.restore();}
 else{chef(c,two.pizzeria.chef,t);counter(c);}
 if(q?.chef.box&&q.phase==='cook')pizzaBox(c,PIZZA.x+64,PIZZA.y+79,{open:0,s:.86});
 if(q?.down)pizzaBox(c,PIZZA_TABLE.x,PIZZA_TABLE.y,{open:q.lid,slices:['eat','hop'].includes(q.phase)?7:8});
}
// Over the top of whoever ordered it: arms, a slice, a wasp and some steam.
export function drawPizzaOver(c,g){
 const q=g.story?.two?.quest;if(!q?.pizza||g.interior)return;const p=g.player,look=LOOKS[g.family.active]||LOOKS.charlie;
 const arm=(s,x,y)=>{c.lineCap='round';c.strokeStyle='#2a333a55';c.lineWidth=7;c.beginPath();c.moveTo(1,s*9);c.quadraticCurveTo(8,s*11,x,y);c.stroke();c.strokeStyle=look.color;c.lineWidth=5.400;c.beginPath();c.moveTo(1,s*9);c.quadraticCurveTo(8,s*11,x,y);c.stroke();oval(c,x+1,y,3,2.800,'#d5b28a');};
 c.save();c.translate(p.x,p.y-(p.lift||0));c.scale(1.1,1.1);c.rotate(p.a||0);
 if(q.hold){arm(-1,13,-8);arm(1,13,8);c.save();c.translate(17,0);c.rotate(PI/2);pizzaBox(c,0,0,{open:0,s:.8});c.restore();}
 else if(q.phase==='eat'){
  const bob=q.bite*4,k=q.slice;c.save();c.translate(17-bob,3);c.rotate(-.16+Math.sin(g.time*1.300)*.05);c.fillStyle='#c98a3e';c.beginPath();c.roundRect(11*k+2,-5.600,4,11.200,2);c.fill();c.fillStyle='#f6c53f';c.beginPath();c.moveTo(11*k+3,-5);c.lineTo(11*k+3,5);c.lineTo(2-3*k,1.100+(1-k)*3);c.lineTo(2-3*k,-1.100-(1-k)*3);c.closePath();c.fill();oval(c,7*k,-1,1.500,1.100,'#ffe58a');c.strokeStyle='#ffd95a';c.lineWidth=1.100;c.beginPath();c.moveTo(2-3*k,0);c.quadraticCurveTo(-3+bob,2.500,-6+bob,.5);c.stroke();c.restore();arm(1,17+11*k-bob,6);
  if(q.wave>.02){const v=Math.sin(q.state.elapsed*15)*.95*q.wave;arm(-1,Math.cos(-.55+v)*21*q.wave+6*(1-q.wave),Math.sin(-.55+v)*21*q.wave-8);}
 }
 c.restore();
 for(const s of q.puffs){const u=s.age/s.life;c.globalAlpha=s.op*(1-u)*Math.min(1,s.age*7);oval(c,s.x,s.y,s.r,s.r*.9,s.k);}c.globalAlpha=1;
 if(q.phase==='hop'&&q.fall){const u=clamp(q.state.elapsed/.4);c.save();c.translate(PIZZA_TABLE.x+22,PIZZA_TABLE.y+16-(1-u)*14);c.rotate(1.2+u*2);c.fillStyle='#c98a3e';c.fillRect(4,-3,3,6);c.fillStyle='#f6c53f';c.beginPath();c.moveTo(4,-3);c.lineTo(4,3);c.lineTo(-1,1);c.lineTo(-1,-1);c.closePath();c.fill();c.restore();}
 if(q.wasp){const a=q.wasp;c.globalAlpha=.28;oval(c,a.x+1,a.y+4,4,2,'#101a26');c.globalAlpha=1;drawWasp(c,a.x,a.y-a.z,a.a,q.clock,1.250);}
}
