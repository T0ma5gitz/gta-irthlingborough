// Everything "Don't Lie, Larry" needs drawing: a yard full of things to drive
// through, the slowest vehicles in Northamptonshire, and one portaloo too many.
import {box,dot,line,oval,words,hash,about,shade} from './east-kit.mjs?v=139';
import {cover} from './season.mjs?v=112';
import {STACKS} from './stacks-art.mjs?v=139';
import {drawForklift} from './lorry-art.mjs?v=151';
import {digger} from './larry-art.mjs?v=151';
import {SAND,SIGN,GATES,BOSS_CAR,MARK,LARRY_SAT} from './larry-job-plan.mjs?v=148';
import {drawJobRing,jobDone,jobWaiting} from './odd-jobs-two.mjs?v=145';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const SHADOW='#14233255',WHEEL='#22282d',PAINT='#efb52f',DARK='#b9801a';
const snow=(c,x,y,w,h,r=4,k=.9)=>{if(cover.depth<.12)return;c.save();c.globalAlpha*=Math.min(k,cover.depth);box(c,x,y,w,h,'#f3f8fb',r);c.restore();};
// ---- Lying about ------------------------------------------------------------------
function barrel(c,x,y,colour){dot(c,x+3,y+5,10.4,'#1d282f45');dot(c,x,y,10.4,shade(colour,-.35));dot(c,x,y,8.8,colour);dot(c,x,y,6.6,shade(colour,-.14));dot(c,x+3,y-3,1.7,'#e9eef0');if(cover.depth>.12){c.save();c.globalAlpha*=Math.min(.85,cover.depth);dot(c,x-.6,y-.6,7.4,'#f3f8fb');c.restore();}}
function pile(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);
 if(p.kind==='pallets')STACKS.pallets(c,{x:0,y:0,w:42,h:36});
 else if(p.kind==='pipes')STACKS.pipes(c,{x:0,y:0,w:54,h:30});
 else if(p.kind==='planks'){box(c,-24,-13,54,34,'#1d282f45',2);for(const u of [-17,14])box(c,u,-17,5,34,'#6d4a2b',1);for(let i=0;i<6;i++)box(c,-27+hash(i,p.id)%5,-15+i*5.2,50+hash(i,p.id+9)%5,4.6,['#c79c66','#b98d58','#d0a873'][i%3],1);snow(c,-23,-12,46,22,3);}
 else for(const [x,y,i] of [[-10,-9,0],[11,-7,1],[1,11,2]])barrel(c,x,y,['#3f86b5','#c9483c','#efb52f'][(i+p.id)%3]);
 c.restore();
}
function sand(c,p,i){
 oval(c,p.x+5,p.y+8,p.r+6,p.r*.86,'#1d282f38');for(const [k,colour] of [[1.08,'#b98f52'],[.92,'#d0a766'],[.66,'#dfbb7e'],[.36,'#ecd09a']]){c.fillStyle=colour;c.beginPath();for(let n=0;n<=18;n++){const a=n/18*TAU,r=p.r*k*(1+Math.sin(n*2.3+i)*.05);c.lineTo(p.x+Math.cos(a)*r-(1-k)*5,p.y+Math.sin(a)*r*.84-(1-k)*9);}c.closePath();c.fill();}
 for(let n=0;n<16;n++){const h=hash(n,i+3),a=h%628/100,r=p.r*(.4+(h>>>9)%60/100);dot(c,p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.84,1.3,h%2?'#a97f45':'#f3deb0');}
 if(cover.depth>.12){c.save();c.globalAlpha*=Math.min(.75,cover.depth);oval(c,p.x-5,p.y-9,p.r*.42,p.r*.3,'#f3f8fb');c.restore();}
}
function loo(c,p){
 if(!p.down){box(c,p.x-11,p.y-9,32,34,'#1d282f45',3);box(c,p.x-16,p.y-17,32,33,'#1f6f9e',3);box(c,p.x-14,p.y-15,28,20,'#3b9bd0',3);box(c,p.x-10,p.y-12,20,12,'#67b9e3',2);dot(c,p.x+9,p.y-11,2.6,'#e8eef0');box(c,p.x-13,p.y+7,26,8,'#2a83b6',1);box(c,p.x-8,p.y+8,16,6,'#e9eef0',1);words(c,'WC',p.x,p.y+11.2,5,'#1f5f86',14);dot(c,p.x+11,p.y+11,1.4,'#d23b3b');snow(c,p.x-12,p.y-14,24,13,3);return;}
 const {a,t}=p.down,f=ease(t/.32),bounce=t>.32&&t<.6?Math.sin((t-.32)/.28*PI)*2.4:0;c.save();c.translate(p.x+Math.cos(a)*24*f,p.y+Math.sin(a)*24*f-bounce);c.rotate(a);
 const w=32+22*f;box(c,-w/2+5,-11,w,32,'#1d282f45',3);box(c,-w/2,-16,w,32,'#1f6f9e',3);box(c,-w/2+2,-14,w-4,28,'#3b9bd0',2);if(f>.5){box(c,-w/2+7,-11,w-15,22,'#143c55',2);box(c,-w/2+11,-7,13,14,'#e9eef0',3);oval(c,-w/2+18,0,4,5,'#39515f');c.save();c.translate(w/2-8,-11);c.rotate(-.5-f);box(c,-30,-3,32,5,'#67b9e3',2);c.restore();}c.restore();
}
function wet(c,list){for(const w of list){if(w.t<0)continue;const k=ease(w.t/.5),fade=w.t>70?clamp(1-(w.t-70)/10):1;if(!fade)continue;c.save();c.globalAlpha*=.62*fade;oval(c,w.x,w.y,w.r*(.3+.7*k)*1.25,w.r*(.3+.7*k)*.9,'#2f8fc6');c.globalAlpha*=.6;oval(c,w.x-w.r*.25,w.y-w.r*.22,w.r*.5*k,w.r*.24*k,'#a9e2f7');c.restore();}}
function bit(c,b){
 const fade=b.drop?1:clamp((b.life-b.age)/1.2);c.save();c.globalAlpha*=fade;if(b.z>2){c.save();c.globalAlpha*=.25;dot(c,b.x+b.z*.15,b.y+3,Math.max(2,b.w*.3),'#10181c');c.restore();}
 if(b.drop){dot(c,b.x,b.y-b.z,b.w/2,b.color);c.restore();return;}c.translate(b.x,b.y-b.z);c.rotate(b.a);if(b.drum){box(c,-11,-8.5,22,17,shade(b.color,-.35),4);box(c,-10,-7.5,20,15,b.color,3);box(c,-5,-7.5,2,15,shade(b.color,-.25),0);box(c,3,-7.5,2,15,shade(b.color,-.25),0);box(c,-9,-5.5,18,2.4,'#ffffff40',1);}
 else{box(c,-b.w/2,-b.h/2,b.w,b.h,b.color,b.pipe?3:1);box(c,-b.w/2+1,-b.h/2+.6,b.w-2,b.h*.24,'#ffffff3a',1);}c.restore();
}
function sign(c){
 const {x,y}=SIGN;for(const u of [-46,46])box(c,x+u-3,y+4,6,40,'#6d4a2b',1);box(c,x-63,y-27,130,58,'#1d282f45',4);box(c,x-66,y-32,132,58,'#a8372c',5);box(c,x-63,y-29,126,52,'#f6f1e2',3);
 words(c,'NO VEHICLES.',x,y-14,16,'#a8372c',116);words(c,'BECAUSE OF LARRY.',x,y+8,11.5,'#26303a',116);snow(c,x-66,y-35,132,5,2);
}
function bay(c){
 const {x,y}=BOSS_CAR;c.save();box(c,x-50,y-93,100,165,'#cfc3ae',7);box(c,x-45,y-88,90,166,'#5b6076',4);c.globalAlpha*=.9;c.strokeStyle='#f1ede0';c.lineWidth=3;c.beginPath();c.moveTo(x-36,y+58);c.lineTo(x-36,y-54);c.lineTo(x+36,y-54);c.lineTo(x+36,y+58);c.stroke();words(c,'RESERVED.',x,y-77,11,'#f1ede0',76);words(c,'BOSS.',x,y-63,13,'#f1ede0',76);c.restore();
}
// ---- Plant and machinery -------------------------------------------------------------
const lamp=(c,x,y,time,n)=>{const on=Math.sin(time*11+n*2)>0;dot(c,x,y,4.6,'#7a3f0a');dot(c,x,y,3.6,on?'#ffd27a':'#e07a1c');};
function driver(c,x,y,kind){oval(c,x,y,6.5,9.5,'#eb8b39');const h=kind==='boss'?['#b9c0c2','#fbfbf7','#ffffff']:['#c98f1c','#f7c83c','#fbe08a'];dot(c,x+2,y,7.2,h[0]);dot(c,x+1.6,y,6.2,h[1]);box(c,x-4,y-1,12,2,h[2],1);}
const tread=(c,x,y,w,h,roll)=>{box(c,x,y,w,h,WHEEL,3);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const o=((roll||0)%6+6)%6;for(let u=x-6+o;u<x+w;u+=6)line(c,u,y+1,u,y+h-1,'#454e55',1.6);c.restore();};
function dumper(c,m){
 const sunk=m.sunk?clamp(m.sunk/.35):0,shiver=sunk&&m.sunk<9?Math.sin(m.sunk*46)*.8:0;c.save();c.translate(m.x+Math.cos(m.a)*sunk*8,m.y+Math.sin(m.a)*sunk*8+shiver);c.rotate(m.a);c.scale(1-sunk*.1,1);
 box(c,-40,-18,88,46,SHADOW,8);for(const s of [-1,1]){tread(c,14,s*21-7,26,14,m.roll);tread(c,-40,s*19-6,22,12,m.roll);}
 box(c,-44,-15,44,30,DARK,5);box(c,-42,-13,40,26,PAINT,4);box(c,-41,-9,11,18,'#30393f',2);for(let v=-6;v<=6;v+=4)line(c,-40,v,-32,v,'#59666e',1.4);box(c,-24,-9,13,18,'#262e33',3);
 if(!m.empty)driver(c,-18,0,m.driver);c.strokeStyle='#30393f';c.lineWidth=2.6;c.beginPath();c.moveTo(-28,-14);c.lineTo(-28,14);c.stroke();dot(c,-7,0,4.6,'#30393f');dot(c,-7,0,2.8,PAINT);
 // The skip on the front, and whatever is in it.
 c.fillStyle=DARK;c.beginPath();c.moveTo(-2,-20);c.lineTo(38,-24);c.lineTo(46,-13);c.lineTo(46,13);c.lineTo(38,24);c.lineTo(-2,20);c.closePath();c.fill();c.fillStyle='#f6c744';c.beginPath();c.moveTo(0,-17.5);c.lineTo(37,-21);c.lineTo(43,-12);c.lineTo(43,12);c.lineTo(37,21);c.lineTo(0,17.5);c.closePath();c.fill();box(c,5,-14,32,28,'#6b5130',5);for(let i=0;i<11;i++){const h=hash(i,61);dot(c,9+h%24,-10+(h>>>8)%20,2+h%3,['#8a6a42','#a58355','#75582f'][h%3]);}
 if(!m.sunk)snow(c,9,-9,20,14,5,.6);lamp(c,-31,11,m.clock||0,1);c.restore();
 if(sunk){c.save();c.globalAlpha*=sunk;for(let i=0;i<15;i++){const h=hash(i,17),u=26+h%34,v=(h>>>7)%52-26;dot(c,m.x+Math.cos(m.a)*(u+6)-Math.sin(m.a)*v,m.y+Math.sin(m.a)*(u+6)+Math.cos(m.a)*v,5+h%7,['#d0a766','#c1965a','#dfbb7e'][h%3]);}c.restore();}
}
function roller(c,m){
 c.save();c.translate(m.x,m.y);c.rotate(m.a);box(c,-37,-16,82,44,SHADOW,8);
 const drum=(x,w)=>{box(c,x,-23,w,46,'#4b555b',5);box(c,x+1.5,-21.5,w-3,43,'#9aa7ad',4);const o=((m.roll||0)*.7%w+w)%w;c.save();c.beginPath();c.rect(x+1.5,-21.5,w-3,43);c.clip();for(const k of [0,.5])box(c,x+(o+k*w)%w,-21.5,3,43,'#c9d3d7',0);c.restore();box(c,x+1.5,-21.5,w-3,8,'#ffffff30',3);};
 drum(16,27);drum(-43,24);box(c,-22,-16,42,32,DARK,5);box(c,-20,-14,38,28,PAINT,4);box(c,8,-11,8,22,'#30393f',2);box(c,-14,-9,13,18,'#262e33',3);if(!m.empty)driver(c,-8,0,m.driver);
 box(c,38,-24,6,48,DARK,2);c.strokeStyle='#30393f';c.lineWidth=2.4;c.strokeRect(-17,-13,20,26);lamp(c,-18,10,m.clock||0,3);c.restore();
}
function crane(c,m){
 c.save();c.translate(m.x,m.y);c.rotate(m.a);box(c,-57,-19,122,50,SHADOW,8);for(const s of [-1,1])for(const x of [-52,-24,24,46])tread(c,x-9,s*22-6,20,12,m.roll);
 box(c,-62,-21,124,42,'#9b6f17',6);box(c,-60,-19,120,38,'#e7a72b',5);for(let u=-54;u<20;u+=12)line(c,u,-17,u+6,-17,'#30393f',2.4);
 box(c,34,-18,26,20,'#39485a',4);box(c,42,-15.5,15,15,'#9fc6cf',3);line(c,44,-13,54,-5,'#dff0f3',2);if(!m.empty)driver(c,40,-8,m.driver);
 dot(c,-14,2,18,'#9b6f17');dot(c,-14,2,15,'#f2be3c');box(c,-46,-9,40,22,'#c98f1c',4);box(c,-44,-7,12,18,'#59646c',2);
 // The boom, over the cab and out in front of him.
 box(c,-20,1,100,13,'#1d282f30',2);box(c,-22,-4,98,12,'#9b6f17',2);box(c,-20,-2.4,94,8.8,'#ffd257',2);c.strokeStyle='#9b6f17';c.lineWidth=1.8;c.beginPath();for(let u=-18;u<70;u+=12){c.moveTo(u,6);c.lineTo(u+6,-2);c.lineTo(u+12,6);}c.stroke();dot(c,76,2,5,'#30393f');box(c,72,-4,8,12,'#c8412f',3);
 snow(c,-58,-17,30,8,3);lamp(c,-56,13,m.clock||0,5);lamp(c,28,13,m.clock||0,6);c.restore();
}
function machine(c,m,time){
 m.clock=time;if(m.kind==='dumper')dumper(c,m);else if(m.kind==='roller')roller(c,m);else if(m.kind==='crane')crane(c,m);
 else if(m.kind==='digger'){digger(c,{x:m.x,y:m.y,a:m.a});c.save();c.translate(m.x,m.y);c.rotate(m.a);if(!m.empty)driver(c,-3,-6,m.driver);lamp(c,-30,11,time,2);c.restore();}
 else{drawForklift(c,{...m,driver:m.driver||'hand'});c.save();c.translate(m.x,m.y);c.rotate(m.a);lamp(c,-20,8,time,4);c.restore();}
 const lit=!m.empty&&Math.sin(time*11+m.x)>0;if(lit){c.save();c.globalAlpha*=.16;dot(c,m.x,m.y,54,'#ffa53a');c.restore();c.night?.point(m.x,m.y,190,'#ffa53a',.55);}
}
// ---- Gates --------------------------------------------------------------------------
function gates(c,s){
 const {x0,x1,y}=GATES,w=x1-x0,k=s.shut;for(const x of [x0,x1]){box(c,x-6,y-7,18,26,'#1d282f45',2);box(c,x-9,y-13,18,26,'#59646c',2);box(c,x-7,y-11,14,14,'#8b989f',2);dot(c,x,y-4,3.4,k>.02&&k<.98&&Math.sin(s.clock*13)>0?'#ffcf70':'#d2571c');}
 const reach=14+(w-20)*k,n=11,step=reach/n;c.save();c.lineCap='round';for(const [o,colour,width] of [[5,'#1d282f40',4],[0,'#3a454d',4],[0,'#b8c3c8',1.8]]){c.strokeStyle=colour;c.lineWidth=width;c.beginPath();for(let i=0;i<n;i++){const x=x0+8+i*step;c.moveTo(x+o*.6,y-10+o);c.lineTo(x+step+o*.6,y+10+o);c.moveTo(x+o*.6,y+10+o);c.lineTo(x+step+o*.6,y-10+o);}c.stroke();}
 for(let i=0;i<=n;i++){const x=x0+8+i*step;line(c,x,y-11,x,y+11,'#59646c',2.6);if(i%2)dot(c,x,y+11,2.6,'#22282d');}
 if(k>.96){box(c,x0+w/2-34,y-9,68,19,'#a8372c',3);words(c,'SHUT',x0+w/2,y+1,13,'#fff4e2',60);}c.restore();
}
export function drawOutfit(c,p,t=9){
 const u=ease(t/.45),x=p.x+(p.to.x-p.x)*u,y=p.y+(p.to.y-p.y)*u-Math.sin(u*PI)*20;c.save();c.translate(x,y);c.rotate(.5+u*2.2);box(c,-12,-9,30,22,'#1d282f40',5);c.fillStyle='#eb8b39';c.beginPath();c.moveTo(-14,-9);c.lineTo(4,-12);c.lineTo(15,-4);c.lineTo(12,10);c.lineTo(-6,12);c.lineTo(-16,4);c.closePath();c.fill();line(c,-9,-9,-6,11,'#eef3e6',3.4);line(c,3,-11,5,11,'#eef3e6',3.4);c.restore();
 const h=ease(t/.6);const hx=p.x+(p.to.x+20-p.x)*h,hy=p.y+(p.to.y-8-p.y)*h-Math.sin(h*PI)*26;dot(c,hx+2,hy+3,8.4,'#1d282f40');dot(c,hx,hy,8.4,'#c98f1c');dot(c,hx-.6,hy-.6,7.2,'#f7c83c');line(c,hx-7,hy,hx+7,hy,'#fbe08a',2.2);
}
// ---- Who is about -------------------------------------------------------------------
function arm(c,p,k,side=1){const a=(p.a||0)+side*(1.05-k*.55),r=13+k*3,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r-(p.lift||0)-4*k;line(c,p.x+Math.cos((p.a||0)+side*1.5)*8,p.y+Math.sin((p.a||0)+side*1.5)*8-(p.lift||0),x,y,p.color||'#eb8b39',5);dot(c,x,y,3.4,'#d5b28a');}
function folk(c,p,person,time){
 if(p.visible===false)return;c.save();c.globalAlpha*=p.opacity??1;person(c,p,p.color,p.foreman?1.2:1.1,p.trim);
 if(p.fist)arm(c,p,p.fist);if(p.waves>0||p.waving)arm(c,{...p,a:p.a+Math.sin(time*9)*.35},1,-1);if(p.paper&&p.lift>10)for(let i=1;i<4;i++)box(c,p.x-Math.cos(p.a)*i*8,p.y-p.lift-i*6,7,5,'#f7f6f0',1);c.restore();
}
export function drawJobGround(c,g,area,time=0){
 const two=g.story?.two,s=two?.site;if(!s||g.interior||area.right<5400||area.left>8000||area.bottom<3300||area.top>5700)return;
 sign(c);bay(c);SAND.forEach((p,i)=>{if(about(p,area,70))sand(c,p,i);});wet(c,s.wet);
 for(const p of s.piles)if(!p.gone&&about(p,area,60))pile(c,p);for(const p of s.loos)if(p.down&&about(p,area,90))loo(c,p);
 for(const b of s.bits)if(b.z<=2&&about(b,area,40))bit(c,b);if(s.litter)drawOutfit(c,s.litter,s.litter.t);
 const q=two.quest;if(q?.id==='larryjob'&&q.pulse>0&&s.fork){const f=s.fork,k=q.pulse;c.save();c.translate(f.x,f.y);c.rotate(f.a);c.strokeStyle='#ffd65a';c.globalAlpha=clamp(.3+k*.7);c.lineWidth=4+k*3;const o=9+k*9;c.beginPath();c.roundRect(-28-o,-17-o,78+o*2,34+o*2,14);c.stroke();c.restore();}
}
export function drawJobActors(c,g,person,drawCar,time=0){
 const two=g.story?.two;if(!two||g.interior)return;const s=two.site,q=two.quest?.id==='larryjob'?two.quest:null,l=q?.larry;
 if(s){
  gates(c,s);if(!s.car.crushed&&s.car.visible!==false)drawCar(c,s.car);
  if(s.fork&&!g.access.cars.includes(s.fork))drawForklift(c,{...s.fork,empty:true});
  for(const m of s.machines)machine(c,m,time);for(const p of s.loos)if(!p.down)loo(c,p);
  for(const p of [...s.people].sort((a,b)=>a.y-b.y))folk(c,p,person,time);if(s.over&&s.larry)folk(c,Object.assign(s.larry,{waving:s.wave>0||two.happy.wave>0}),person,time);
 }else if(jobDone(two,'larry'))folk(c,Object.assign(two.happy.larry,{waving:two.happy.wave>0}),person,time);
 if(l&&!l.passenger&&!l.interior&&!s?.over)folk(c,Object.assign(l,{waving:q.phase==='out'&&s.shut<.2}),person,time);
}
export function drawJobOver(c,g){const s=g.story?.two?.site;if(!s||g.interior)return;for(const b of s.bits)if(b.z>2)bit(c,b);}
// ---- In the truck stop: a man, a mug, and a very long face ------------------------------
export function drawSadLarry(c,g,person,time=0){
 const two=g.story?.two;if(!two||g.interior!=='truck-stop')return;const q=two.quest?.id==='larryjob'?two.quest:null,l=q?q.larry:jobWaiting(two,'larry')?two.sad.larry:null;if(!l||l.interior!=='truck-stop'||l.passenger)return;
 if(!q)drawJobRing(c,l,time);const {x,y}=LARRY_SAT;oval(c,x+3,y-31,7,6,'#0000002c');dot(c,x+2,y-34,5.4,'#e9e4d6');dot(c,x+2,y-34,4,'#5b3a25');dot(c,x+8.4,y-34,2,'#e9e4d6');
 c.save();c.globalAlpha=.35;for(let i=0;i<2;i++){const t=(time*.4+i*.5)%1;oval(c,x+2+Math.sin(time+i*3)*3,y-40-t*16,3+t*3,2+t*2,'#ffffff');}c.restore();
 c.save();c.globalAlpha*=l.opacity??1;person(c,l,l.color,1.1,l.trim);c.restore();
 if(!q||q.phase==='cafe'){const t=(time*.7)%1;c.save();c.globalAlpha=Math.sin(t*PI);dot(c,x+4,y-6-t*2+t*t*12,2,'#8fd0ee');c.restore();}
}
export {MARK};
