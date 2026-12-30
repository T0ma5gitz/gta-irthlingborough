// The magnet crane at work: what is lying in the yard, what is hanging in the
// air, and one very small ice cream van.
import {box,dot,line,oval,shape,words,hash,about,shade} from './east-kit.mjs?v=139';
import {cover} from './season.mjs?v=112';
import {CRANE,CRUSHER,RIG,cubeArt} from './yards-plan.mjs?v=141';
import {festoon} from './pod-art.mjs?v=142';
import {ICECREAM} from './pod-plan.mjs?v=142';
import {drawJobRing,jobWaiting} from './odd-jobs-two.mjs?v=141';
import {MATTRESS,OUTLET,PIT,PITCH,PLUG,KENNEL,HOME_SPOT,CAB,TOUCH} from './crane-plan.mjs?v=141';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),SHADE='#1f242845',GOOD='#8dffb0',BAD='#ff6a55',GOLD='#ffd65a';
const snow=(c,x,y,w,h,r=4,k=.9)=>{if(cover.depth<.12)return;c.save();c.globalAlpha*=Math.min(k,cover.depth);box(c,x,y,w,h,'#f3f8fb',r);c.restore();};
const turned=(c,x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);f();c.restore();};
// ---- One wreck -----------------------------------------------------------------------
function item(c,g,i,x,y,a,drawCar,time){
 if(i.junk){junk(c,i.junk.kind,x,y,a);return;}
 // One lasting copy each, so the smoke knows whose it is.
 if(i.vehicle){drawCar(c,i.view=Object.assign(i.view||{},i.vehicle,{x,y,a,speed:0,transported:!!i.shut}),i.vehicle.type==='rs3');return;}
 const k=i.squash>0?Math.sin(i.squash*38)*i.squash*.32:0;c.save();c.translate(x,y);c.scale(1+k,1-k);c.rotate(i.rock||0);c.translate(-x,-y);
 drawCar(c,i.view=Object.assign(i.view||{},i,{x,y,a,rolling:false,transported:!!i.shut,view:null}));
 // The number plate and the snow plough: it could only be one man's.
 if(i.podfather)turned(c,x,y,a,()=>{box(c,49,-24,7,48,'#8b979f',2);box(c,53,-24,3,48,'#e0b133',1);line(c,-30,-16,-8,-10,'#59646c',2.4);line(c,-22,9,2,16,'#59646c',2.4);});
 if(i.hulk){c.globalAlpha*=.42;turned(c,x,y,a,()=>{oval(c,-18,-6,11,6,'#8f4f2c');oval(c,16,8,13,6,'#8f4f2c');oval(c,4,-11,8,4,'#6d4028');});}
 c.restore();
}
function junk(c,kind,x,y,a){
 turned(c,x,y,a,()=>{
  if(kind==='wheel'){dot(c,1.5,3,10,SHADE);dot(c,0,0,10,'#20252a');dot(c,0,0,5.6,'#a9b3b7');dot(c,0,0,2,'#59646c');for(let k=0;k<5;k++)line(c,0,0,Math.cos(k*TAU/5)*5,Math.sin(k*TAU/5)*5,'#6f7b82',1.2);}
  else if(kind==='bin'){box(c,-10,-11,23,27,SHADE,4);box(c,-12,-14,24,28,'#35543f',4);box(c,-12,-14,24,9,'#47725a',4);line(c,-9,-6,9,-6,'#233a2b',1.6);box(c,-5,1,10,7,'#e8ecec',1);dot(c,-9,13,2.6,'#20252a');dot(c,9,13,2.6,'#20252a');}
  else if(kind==='trolley'){box(c,-14,-8,31,21,SHADE,2);c.strokeStyle='#c3ccd0';c.lineWidth=1.5;c.strokeRect(-15,-10,28,20);for(let u=-10;u<12;u+=4.6)line(c,u,-10,u,10,'#a5b1b6',1);for(let v=-5;v<9;v+=5)line(c,-15,v,13,v,'#a5b1b6',1);line(c,-19,-10,-19,10,'#c8322a',3.4);for(const s of [-1,1])dot(c,11*s,11,2.4,'#20252a');}
  else if(kind==='bath'){box(c,-20,-9,45,25,SHADE,11);box(c,-23,-13,46,26,'#cfd6d8',12);box(c,-20,-10,40,20,'#f7fafa',9);box(c,-16,-7,32,14,'#dfe8ea',7);dot(c,-17,0,1.8,'#7d8b92');for(const s of [-1,1])dot(c,18,s*4,2.2,'#d9b04a');}
  else if(kind==='washer'){box(c,-12,-11,29,31,SHADE,2);box(c,-14,-15,28,30,'#e9ecea',2);box(c,-14,-15,28,7,'#cfd6d6',2);dot(c,0,3,9,'#59646c');dot(c,0,3,7,'#9fc6cf');dot(c,-2,1,2.6,'#e8f6f8');dot(c,9,-11.5,1.8,'#c8322a');}
  else if(kind==='bike'){for(const u of [-13,13]){c.strokeStyle='#20252a';c.lineWidth=2.4;c.beginPath();c.arc(u,3,8.5,0,TAU);c.stroke();}line(c,-13,3,-4,-8,'#c8322a',2.6);line(c,-4,-8,8,-8,'#c8322a',2.6);line(c,8,-8,0,4,'#c8322a',2.6);line(c,0,4,-13,3,'#c8322a',2.6);line(c,8,-8,13,3,'#c8322a',2.6);line(c,5,-12,11,-12,'#20252a',2.4);line(c,-7,-10,-1,-10,'#20252a',3);}
  else if(kind==='drum'){box(c,-11,-7,26,18,SHADE,4);box(c,-14,-10,28,20,'#8a4a24',4);box(c,-13,-9,26,18,'#c86d32',3);for(const u of [-5,5])box(c,u-1,-9,2.4,18,'#8a4a24',0);box(c,-11,-7,22,3,'#ffffff40',1);}
  else{box(c,-24,-1,52,8,SHADE,3);box(c,-27,-4,54,8,'#7d8a90',3);box(c,-27,-3,54,2.4,'#c3ccd0',1);dot(c,26,0,3.4,'#39434b');}
 });
}
function boots(c,x,y){for(const s of [-1,1]){box(c,x+s*6-4.5,y-6,9,13,'#6b4a2b',3);box(c,x+s*6-5,y-8,10,6,'#8b5f36',2);box(c,x+s*6-4.5,y-9,9,2.6,'#c9d2d6',1);}}
// Hanging by the toecaps, seen from the side, not enjoying it.
function dangling(c,x,y,time,worry=1){
 const s=Math.sin(time*3.1)*.13,w=Math.sin(time*13)*worry;turned(c,x,y,s,()=>{
  boots(c,0,2);for(const k of [-1,1]){line(c,k*6,8,k*5,26,'#2c3b36',6.4);line(c,k*5,25,k*3,31,'#2c3b36',6.4);}
  // Jumper gone up, or down, depending who is asking.
  box(c,-8,28,16,6,'#e4bd95',2);box(c,-10,32,20,23,'#c9641d',5);box(c,-9,32,18,22,'#eb8b39',5);box(c,-9,38,18,2.6,'#e9efe4',0);box(c,-9,46,18,2.6,'#e9efe4',0);
  for(const k of [-1,1]){const a=k*(1.05+.35*w*k);line(c,k*8,51,k*8+Math.sin(a)*13,51+Math.cos(a)*11,'#eb8b39',5.4);dot(c,k*8+Math.sin(a)*16,51+Math.cos(a)*13.5,3.4,'#e4bd95');}
  dot(c,0,61,7.6,'#c99d72');dot(c,0,61,6.8,'#e4bd95');for(const k of [-1,0,1])line(c,k*3.4,66.5,k*4.4,71+Math.abs(w),'#6d4a33',2.4);for(const k of [-1,1]){dot(c,k*2.6,60,1.7,'#fff');dot(c,k*2.6,60.5,.9,'#23282e');}oval(c,0,56.6,2,1.7,'#7a3a30');
 });
}
// Fast asleep on somebody's bonnet, forty feet up.
function dog(c,x,y,a,time,bonnet=false){
 turned(c,x,y,a,()=>{if(bonnet){shape(c,[[-27,-11],[24,-13],[30,-6],[30,12],[23,17],[-27,14]],'#7a2f28');shape(c,[[-25,-10],[23,-12],[28,-6],[28,9],[22,14],[-25,12]],'#b8433c');line(c,-18,-7,18,-8,'#d9746c',2);line(c,-20,8,20,10,'#8d332c',2);}
  const b=1+Math.sin(time*1.8)*.03;c.scale(b,b);oval(c,0,0,16,9.5,'#5a4030');oval(c,-3,-2,11,6,'#7a5a42');dot(c,14,1,6.6,'#5a4030');oval(c,19,2,4.6,3.4,'#a98a6a');dot(c,22.4,1.6,1.4,'#1b1e22');oval(c,12,-4,4,2.4,'#3a2a20',.6);oval(c,12,6,4,2.4,'#3a2a20',-.6);c.strokeStyle='#5a4030';c.lineWidth=3.4;c.beginPath();c.moveTo(-14,2);c.quadraticCurveTo(-22,4+Math.sin(time*3)*3,-20,11);c.stroke();box(c,9,-4.6,2.6,11,'#c8322a',1);});
 c.save();for(let k=0;k<2;k++){const z=(time*.35+k*.5)%1;c.globalAlpha=(1-z)*.9;words(c,'z',x+20+z*10,y-8-z*20,8+z*5,'#fff');}c.restore();
}
// ---- What is left of the ice cream van ---------------------------------------------------
export function vanCube(c,x,y,time=0,notes=[],s=1){
 const k=notes.some(n=>n.t<.16)?1:0;c.save();c.translate(x,y);c.scale(s*(1+k*.045),s*(1-k*.05));
 oval(c,3,12,20,8,'#1f242850');box(c,-17,-23,34,24,'#a72720',3);box(c,-15.5,-21.5,31,21,'#d8382e',2);box(c,-17,-1,34,17,'#8d211b',2);
 // A bit of everything: stripes, a window, a headlight, and half a cone.
 for(const [u,w] of [[-13,5],[-3,5],[8,5]])shape(c,[[u,-21],[u+w,-21],[u+w-1.6,-.6],[u-1,-.6]],'#f4efe2');box(c,-15,1.5,14,9,'#9fc6cf',1);line(c,-13,9,-5,2,'#e8f6f8',1.6);line(c,-9,1.6,-6,10.4,'#39515f',1);dot(c,10.5,7,3.7,'#c9d2d6');dot(c,10.5,7,2.6,'#ffe9a8');
 for(let i=0;i<5;i++)line(c,-15,2.6+i*3,15,3.4+i*2.7+(i%2),'#6d1712',.9);words(c,'ICE',-3,13,5.6,'#ffd98a',18);
 line(c,-14,-17,6,-12,'#a72720',1.4);line(c,2,-20,14,-6,'#b9b1a0',1.3);
 turned(c,6,-20,.5,()=>{shape(c,[[-5,-5],[5,-5],[0,10]],'#d9a05a');line(c,-3,-3,1,5,'#b57f3f',1);line(c,3,-3,-1,5,'#b57f3f',1);dot(c,0,-7,5.4,'#fff7ea');dot(c,2.4,-11,3.4,'#f6a9c0');line(c,-3,-9,-8,-16,'#8b5a35',2.6);});
 c.restore();for(const n of notes){const u=n.t/1.7;c.save();c.globalAlpha=Math.sin(Math.min(1,u*4)*PI/2)*(1-u);words(c,n.k?'♪':'♫',n.x+Math.sin(n.t*4+n.s*3)*6,n.y-6-u*42,13+u*4,'#1f2a33');words(c,n.k?'♪':'♫',n.x-1+Math.sin(n.t*4+n.s*3)*6,n.y-7-u*42,13+u*4,'#ffd8e6');c.restore();}
}
function bigCube(c,x,y,color){
 box(c,x-25,y-14,58,40,SHADE,3);box(c,x-29,y-31,58,32,shade(color,.1),3);box(c,x-29,y+1,58,20,shade(color,-.28),2);const P=['#7c8f5a','#8d5f93','#4f6f8c','#a5553f','#e7e2d3','#c2a24a','#35543f'];
 for(let k=0;k<22;k++){const n=hash(k,77);turned(c,x-24+n%49,y-27+(n>>>7)%25,(n>>>3)%6,()=>box(c,-6,-2.4,8+n%7,4.6,P[k%7],1));}for(let k=0;k<5;k++)line(c,x-27,y+4+k*3.6,x+27,y+5+k*3.4,shade(P[k%7],-.2),1.5);
 dot(c,x-15,y-19,5.4,'#20252a');dot(c,x-15,y-19,2.6,'#a9b3b7');box(c,x+9,y-27,11,8,'#f4f8f8',2);boots(c,x+6,y-8);snow(c,x-26,y-30,50,14,3,.55);
}
// ---- Flat on the ground --------------------------------------------------------------------
const outline=(c,i,k,colour=GOLD)=>turned(c,i.x,i.y,i.a,()=>{const o=6+k*7;c.save();c.strokeStyle='#23282e';c.globalAlpha*=.35+.3*k;c.lineWidth=7+k*2;c.beginPath();c.roundRect(-i.L/2-o,-i.W/2-o,i.L+o*2,i.W+o*2,14);c.stroke();c.strokeStyle=colour;c.globalAlpha=clamp(.45+k*.55);c.lineWidth=3.4+k*2;c.stroke();c.restore();});
function pad(c,x,y,w,h,a,k,colour=GOOD,text=''){
 turned(c,x,y,a,()=>{c.save();c.globalAlpha=.13+.1*k;box(c,-w/2,-h/2,w,h,colour,10);c.globalAlpha=.65+.35*k;c.strokeStyle='#23282e88';c.lineWidth=6;c.setLineDash([15,9]);c.lineDashOffset=-k*12;c.beginPath();c.roundRect(-w/2,-h/2,w,h,10);c.stroke();c.strokeStyle=colour;c.lineWidth=3;c.stroke();c.setLineDash([]);if(text)words(c,text,0,0,13,colour,w-16);c.restore();});
}
function rollers(c){
 const x=CRUSHER.x+CRUSHER.w-2,y=OUTLET.y;box(c,x+4,y-13,50,36,SHADE,2);box(c,x,y-18,50,36,'#59646c',2);for(let u=x+5;u<x+47;u+=7){box(c,u,y-15,4.6,30,'#a9b3b7',2);line(c,u+1.4,y-14,u+1.4,y+14,'#dfe6e8',1);}for(const s of [-1,1])box(c,x,y+s*17-2,50,4,'#e0b133',1);
}
function mattress(c){
 const {x,y}=MATTRESS;box(c,x-32,y-18,78,50,SHADE,7);for(const [u,v,a,k] of [[3,5,.08,'#c9c3b2'],[-4,1,-.07,'#dfe3e1'],[1,-5,.03,'#f1eee4']])turned(c,x+u,y+v,a,()=>{box(c,-37,-22,74,44,shade(k,-.2),8);box(c,-35,-20,70,39,k,7);for(let i=-28;i<=28;i+=14)for(const q of [-11,0,11])dot(c,i,q,1.2,shade(k,-.24));for(const q of [-14,-3,8])line(c,-33,q,33,q,k==='#f1eee4'?'#a9c3d6':'#c5b9c9',1);});
 oval(c,x+14,y-3,9,6,'#b79a6655');snow(c,x-32,y-22,64,24,8,.5);
}
function plug(c,y,g){
 const {x:px,y:py}=PLUG,out=y.plug;c.save();c.lineCap='round';for(const [k,w] of [['#1f242860',7],['#d8782a',3.6],['#f3a55a',1.2]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(px-10-out*26,py+3+out*9);c.bezierCurveTo(px-60,py+44,px-84,py-22,CRANE.x+52,CRANE.y+14);c.stroke();}c.restore();
 box(c,px-10,py-6,28,22,SHADE,2);box(c,px-13,py-14,26,26,'#39434b',3);box(c,px-11,py-12,22,17,'#59646c',2);shape(c,[[px,py-11],[px+6,py-1],[px-6,py-1]],'#ffd257');line(c,px+1,py-8,px-1.4,py-4.6,'#23282e',1.6);line(c,px-1.4,py-4.6,px+1.4,py-4.4,'#23282e',1.4);line(c,px+1.4,py-4.4,px-.4,py-1.6,'#23282e',1.6);dot(c,px+7,py+8,2.2,y.power>.5?'#54e07a':'#c8322a');
 if(out)box(c,px-42,py+8,11,8,'#d8782a',2)
}
function pitch(c,y,time,g){
 if(!y.item('caravan')?.home)return;const x=PITCH.x,v=PITCH.y;
 // Awning, kettle, one chair, and lights. He has been here an hour.
 c.save();c.globalAlpha*=.92;box(c,x-20,v+20,62,40,SHADE,3);for(let i=0;i<6;i++)box(c,x-26+i*10,v+20,10,34,i%2?'#f4efe2':'#6f86a8',0);box(c,x-26,v+52,60,4,'#dfe3e1',1);c.restore();for(const u of [-25,33])line(c,x+u,v+54,x+u,v+64,'#8b979f',2.6);
 box(c,x-54,v+36,18,17,SHADE,2);box(c,x-57,v+32,18,17,'#8a5a35',2);dot(c,x-51,v+38,4.4,'#c9d2d6');dot(c,x-51,v+38,2.4,'#59646c');line(c,x-47,v+38,x-43,v+36,'#c9d2d6',2);dot(c,x-44,v+44,2.6,'#f4efe2');
 for(let k=0;k<3;k++){const t=(time*.5+k/3)%1;c.save();c.globalAlpha=(1-t)*.5;dot(c,x-51+Math.sin(t*6+k)*3,v+32-t*22,2+t*4,'#ffffff');c.restore();}
 box(c,x+50,v+34,17,17,'#3b6a8f',4);box(c,x+52,v+36,13,11,'#4f86ad',3);box(c,x+48,v+30,21,5,'#2d5270',2);
}
export function shadowOf(c,y,on){
 // Where it will land, and whether it can.
 const r=y.rig,p=r.load,i=r.held,near=1-clamp((r.lift-14)/140);if(y.jam>0||y.stuck){c.save();c.globalAlpha=.2+.12*near;oval(c,p.x,p.y+6,96*Math.max(.3,y.jam||1),62*Math.max(.3,y.jam||1),'#12171b');c.restore();if(on)cross(c,p,y.inPit(p)?GOOD:'#ffffff');return;}
 if(!i){c.save();c.globalAlpha=.28+.2*near;oval(c,p.x,p.y+3,23,15,'#12171b');c.restore();if(on)cross(c,p,'#ffffff');return;}
 const pit=y.inPit(p),rim=!pit&&y.overCrusher(p,20),bad=rim||!pit&&y.okay===false;turned(c,i.x,i.y,i.a,()=>{c.save();c.globalAlpha=.24+.16*near;box(c,-i.L/2,-i.W/2,i.L,i.W,bad?'#7a1c14':'#12171b',9);if(on){c.globalAlpha=.85;c.strokeStyle=pit?GOOD:bad?BAD:'#ffffff';c.lineWidth=2.4;c.beginPath();c.roundRect(-i.L/2,-i.W/2,i.L,i.W,9);c.stroke();}c.restore();});if(on)cross(c,p,pit?GOOD:bad?BAD:'#ffffff');
}
function cross(c,p,k){c.save();c.globalAlpha=.9;for(const [col,w] of [['#23282e88',4],[k,1.9]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(p.x,p.y,13,10,0,0,TAU);for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){c.moveTo(p.x+u*8,p.y+v*6);c.lineTo(p.x+u*18,p.y+v*14);}c.stroke();}c.restore();}
const bitArt=(c,b)=>{const fade=clamp((b.life-b.age)/.7);c.save();c.globalAlpha*=fade;if(b.z>3&&!b.glow){c.save();c.globalAlpha*=.25;dot(c,b.x,b.y+2,b.w*.35,'#10181c');c.restore();}c.translate(b.x,b.y-b.z);c.rotate(b.a);box(c,-b.w/2,-b.h/2,b.w,b.h,b.color,1);c.restore();};
const quest=g=>{const q=g.story?.two?.quest;return ['cranejob','craneplay'].includes(q?.id)?q:null;};
const seenYard=a=>!(a.right<8780||a.left>9800||a.bottom<4500||a.top>5400);
export function drawCraneGround(c,g,area,time=0){
 const two=g.story?.two;if(!two||g.interior)return;stallGround(c,two,area);const y=two.yard;if(!y||!seenYard(area)){RIG.load=RIG.pitArt=null;return;}
 const q=quest(g),k=.5+.5*Math.sin(time*4.6);rollers(c);mattress(c);if(y.n<6||y.boots)plug(c,y,g);
 if(jobWaiting(two,'crane'))drawJobRing(c,y.boss,time);
 if(!q&&two.state.jobs.crane.done&&!two.duty)drawJobRing(c,CAB,time);
 for(const b of y.bits)if(b.z<=2)bitArt(c,b);
 if(q&&q.cab&&!q.locked){
  const r=y.rig,p=q.phase,t=q.id==='cranejob'?y.item(p):null;if(t&&!r.held&&t.state==='ground')outline(c,t,k);
  if(q.id==='craneplay'&&!r.held)drawJobRing(c,HOME_SPOT,time);
  if(r.held?.id==='caravan')pad(c,PITCH.x,PITCH.y,96,54,0,k,GOOD);
  if(p==='boots'&&q.marks.loose==null)pad(c,MATTRESS.x,MATTRESS.y,92,64,0,k);if(p==='dog'&&q.marks.loose==null)pad(c,KENNEL.x+4,KENNEL.y,72,46,0,k);if(p==='own'&&q.marks.loose==null)pad(c,9502,4838,108,54,0,k);
  if(r.held&&r.held.id!=='caravan'&&(q.id==='craneplay'||t===r.held)||p==='when')pad(c,PIT.x,PIT.y-1,PIT.w,PIT.h,0,k);
 }
}
function pitContents(c,y,drawCar,g,time){
 // Inside the walls of the thing, getting shorter.
 const p=y.pit,x=CRUSHER.x+30,v=CRUSHER.y+16,W=CRUSHER.w-60;c.save();c.beginPath();c.rect(x,v,W,54);c.clip();
 const k=p?p.k<1?p.k*p.k*(3-2*p.k):1:0,left=x+k*(W-46),wide=x+W-left;
 const squash=f=>{c.save();c.translate(x+W,0);c.scale(wide/W,1);c.translate(-(x+W),0);f();c.restore();};
 if(y.pile&&(!p||!p.done))squash(()=>{for(const s of y.pile)if(s.i||s.junk||s.pair){if(s.i&&k>.02)s.i.shut=true;s.pair?boots(c,s.x,s.y):item(c,g,s.junk?{junk:s.junk}:s.i,s.x,s.y,s.ang,drawCar,time);}});
 else if(p&&p.i.L&&!p.i.list&&!p.done){const i=p.i;i.shut=k>.02;squash(()=>{const f=clamp(p.t/.3);item(c,g,i,p.from.x+(PIT.x-p.from.x)*f,p.from.y+(PIT.y-p.from.y)*f-(p.t<.3?Math.sin(f*PI)*3:0),i.a,drawCar,time);});if(k>.08){c.save();c.globalAlpha=k*.55;for(let n=0;n<14;n++){const h=hash(n,41);line(c,left+h%Math.max(8,wide|0),v+4+(h>>>6)%46,left+(h>>>9)%Math.max(8,wide|0),v+4+(h>>>12)%46,n%3?'#1b1f23':'#dfe6e8',1.8);}c.restore();}}
 c.restore();
}
// The big things still in the air over the crusher, dropping in one go.
const falling=y=>y.pile&&y.pile.some(s=>Math.hypot(s.x-s.to.x,s.y-s.to.y)>2);
export function drawCraneActors(c,g,person,drawCar,time=0){
 const two=g.story?.two;if(!two||g.interior)return;stallActors(c,two,person,time);const y=two.yard;if(!y)return;const q=quest(g);
 RIG.dogUp=!!(y.dogUp||y.dog);RIG.pitArt=y.pit||y.pile?d=>pitContents(d,y,drawCar,g,time):null;RIG.load=d=>load(d,g,y,drawCar,time);RIG.driver=y.driver;RIG.manned=!!q;
 pitch(c,y,time,g);for(const j of y.junk)if(!j.gone)junk(c,j.kind,j.x,j.y,j.a);
 for(const q of y.cubes)if(q.big&&!q.from)bigCube(c,q.x,q.y,q.color);for(const q of y.cubes)if(!q.big&&!q.from)cubeArt.draw?.(c,q.x,q.y,q.color);
 for(const i of [...y.items].filter(i=>i.state==='ground').sort((a,b)=>a.y-b.y))item(c,g,i,i.x,i.y,i.a,drawCar,time);
 barrow(c,y);if(y.song&&!y.song.on)vanCube(c,y.song.x,y.song.y-y.song.z,time,y.singing?y.tune.notes:[]);
 for(const d of y.dust){c.save();c.globalAlpha=(1-d.t/d.life)*.5;dot(c,d.x,d.y,d.r,d.color);c.restore();}
 for(const p of y.folk.sort((a,b)=>a.y-b.y))if(!p.falling&&!aloft(y,p)){if(p.socks){p.trim='#efe7d2';}c.save();c.globalAlpha*=p.opacity??1;person(c,p,p.color,p===y.boss?1.2:1.1,p.trim);c.restore();if(p===y.man&&(p.home&&Math.hypot(p.x-p.home.x,p.y-p.home.y)<8))mug(c,p);}
 shadowOf(c,y,!!q&&q.cab&&!q.locked);
}
const mug=(c,p)=>{const x=p.x+Math.cos(p.a+.5)*13,v=p.y+Math.sin(p.a+.5)*13;dot(c,x,v,3.4,'#e9e4d6');dot(c,x,v,2.1,'#7a5133');};
const aloft=(y,p)=>y.stuck?.some(s=>s.p===p);
function barrow(c,y){
 const b=y.barrow;if(!b)return;const a=b.a??0;turned(c,b.x,b.y,a,()=>{box(c,-15,-9,33,24,SHADE,3);line(c,-20,-8,14,-8,'#c8573a',3);line(c,-20,8,14,8,'#c8573a',3);for(const u of [-8,3])line(c,u,-8,u,8,'#a03f28',2.4);box(c,11,-12,6,24,'#59646c',1);for(const s of [-1,1])box(c,3,s*13-2.5,10,5,'#20252a',2);line(c,-20,-8,-25,-6,'#20252a',3.4);line(c,-20,8,-25,6,'#20252a',3.4);});
 if(y.song?.on)vanCube(c,b.x,b.y-7,0,y.singing?y.tune.notes:[],.94);
}
// Everything off the ground, painted with the crane itself so that the rope and
// the arm go in front of it.
function load(c,g,y,drawCar,time){
 const r=y.rig,h=r.held;if(h)item(c,g,h,h.x,h.y-(r.lift-TOUCH),h.a,drawCar,time);
 for(const s of [...(y.stuck||[])].sort((a,b)=>(!!a.small)-(!!b.small)||a.v-b.v)){if(s.dog)dog(c,s.x,s.y,s.ang||0,time,true);else if(s.p)dangling(c,s.x,s.y,time,g.story.two.quest?.phase==='boots'?1.4:1);else item(c,g,s.junk?{junk:s.junk}:s.i,s.x,s.y,s.ang,drawCar,time);}
 if(y.bootsUp&&!y.pile)boots(c,r.load.x+y.bootsUp.u,r.load.y-r.lift+y.bootsUp.v);
}
export function drawCraneOver(c,g,person,drawCar,time=0){
 const y=g.story?.two?.yard;if(!y||g.interior||y.sleeping)return;
 if(y.pile&&falling(y)&&!y.pit)for(const s of y.pile)if(s.y<PIT.y-24)s.pair?boots(c,s.x,s.y):item(c,g,s.junk?{junk:s.junk}:s.i,s.x,s.y,s.ang,drawCar,time);
 for(const i of [...y.items,g.story.two.quest?.ride].filter(Boolean))if(i.state==='falling')item(c,g,i,i.x,i.y-(i.z||0),i.a,drawCar,time);
 if(y.dog){c.save();c.globalAlpha=.25;oval(c,y.dog.x,y.dog.y+y.dog.z,24,12,'#12171b');c.restore();dog(c,y.dog.x,y.dog.y,y.dog.a,time,true);}
 const p=y.hands.find(p=>p.falling);if(p){c.save();c.globalAlpha=.3;oval(c,p.x,p.y+4,14,8,'#12171b');c.restore();c.save();c.translate(p.x,p.y-(p.lift||0));c.rotate(p.spin||0);for(const k of [-1,1]){line(c,k*5,-6,k*6,-18,'#2c3b36',6);dot(c,k*6,-21,4,'#efe7d2');const a=Math.sin(time*17+k)*.5;line(c,k*8,8,k*(17+a*4),4+a*9,'#eb8b39',5);dot(c,k*(19+a*4),4+a*10,3.3,'#e4bd95');}box(c,-9,-9,18,20,'#eb8b39',5);box(c,-9,-3,18,2.6,'#e9efe4',0);box(c,-9,4,18,2.6,'#e9efe4',0);dot(c,0,16,7,'#e4bd95');for(const k of [-1,1])dot(c,k*2.5,16,1.3,'#23282e');oval(c,0,20,2,1.6,'#7a3a30');c.restore();}
 for(const q of y.cubes)if(q.from)turned(c,q.x,q.y-q.z,q.spin||0,()=>q.big?bigCube(c,0,6,q.color):cubeArt.draw?.(c,0,2,q.color));for(const b of y.bits)if(b.z>2)bitArt(c,b);
}
export function craneLights(n,g,area,time){
 const two=g.story?.two,y=two?.yard;if(y&&seenYard(area)&&!g.interior){const q=quest(g),p=y.rig.load;if(q)n.point(p.x,p.y,230,'#fff0cf',.85);if(y.n>=3)n.point(PITCH.x+4,PITCH.y+46,120,'#ffd08a',.8);if(q&&!q.cab)n.point(y.boss.x,y.boss.y,190,'#fff0cf',.7);if(y.singing)n.point(y.singing.x,y.singing.y,90,'#ffc3d8',.7);if(q){n.point(PIT.x,PIT.y,170,'#fff0cf',.7);n.point(9360,4860,260,'#fff0cf',.6);}}
 if(two?.stall?.on)n.point(ICECREAM.x+50,ICECREAM.y+34,130,'#ffd08a',.8);
}
// ---- Where the van used to be ----------------------------------------------------------------
const stallNear=a=>about({x:ICECREAM.x+50,y:ICECREAM.y+26},a,110);
function trestle(c,x,y,w){box(c,x+4,y+4,w,28,SHADE,2);for(const u of [8,w-12])line(c,x+u,y+18,x+u+2,y+29,'#6d4a2b',3.4);box(c,x,y,w,20,'#f4efe2',2);for(let i=0;i<w-4;i+=12)for(const v of [0,10])box(c,x+2+i+(v?6:0),y+v,6,10,'#e79ab3',0);box(c,x,y+19,w,5,'#d57e9a',1);}
function stallGround(c,two,area){
 if(two.selling===undefined||two.selling===null||!stallNear(area))return;const {x,y,w}=ICECREAM;
 // Two dry patches and a drip tray, where something large used to be parked.
 c.save();c.globalAlpha=.2;box(c,x+4,y+4,w-8,44,'#3a332c',8);c.restore();if(two.selling)return;
 trestle(c,x+8,y+20,w-38);box(c,x+w-26,y+8,24,40,SHADE,2);box(c,x+w-28,y+4,24,38,'#8a5a35',2);box(c,x+w-26,y+6,20,33,'#23282e',1);words(c,'BACK',x+w-16,y+17,7,'#fff',18);words(c,'SOON',x+w-16,y+26,7,'#fff',18);words(c,'(ISH)',x+w-16,y+34,5,'#f6a9c0',18);
 box(c,x+16,y+22,13,10,'#dfe8ea',2);shape(c,[[x+42,y+22],[x+50,y+22],[x+46,y+35]],'#d9a05a');snow(c,x+9,y+20,w-40,16,2,.7);
}
function stallActors(c,two,person,time){
 const s=two.stall;if(!s||!s.on)return;const {x,y,w}=ICECREAM;
 for(const u of [6,w-34])line(c,x+u,y+30,x+u,y-20,'#8b979f',3);person(c,s.man,s.man.color,1.1,s.man.trim);
 trestle(c,x+4,y+28,w-34);for(let k=0;k<3;k++){const u=x+14+k*9;shape(c,[[u-3,y+30],[u+3,y+30],[u,y+41]],'#d9a05a');dot(c,u,y+28,3.8,['#fff7ea','#f6a9c0','#c9e6c4'][k]);}box(c,x+44,y+26,18,13,'#dfe8ea',2);box(c,x+46,y+28,14,8,'#fff',1);
 // She has her own table now.
 const q=s.cube;box(c,q.x-14,q.y+8,34,20,SHADE,2);box(c,q.x-17,q.y+3,34,18,'#8a5a35',2);box(c,q.x-15,q.y+4,30,5,'#a8703f',1);vanCube(c,q.x,q.y-2,time,s.tune.notes);
 for(let i=0;i<7;i++)box(c,x-2+i*11,y-26,11,22,i%2?'#f4efe2':'#d8382e',0);for(let i=0;i<7;i++)oval(c,x+3.5+i*11,y-4,5.5,4,i%2?'#f4efe2':'#d8382e');box(c,x+10,y-24,55,13,'#23282e',2);words(c,'SHE STILL WORKS',x+37.5,y-17.4,6.4,'#ffd98a',50);snow(c,x-2,y-28,77,7,2,.9);
 festoon(c,x+75,y-22,x+w+8,y-10,8,time,true);line(c,x+w+8,y+16,x+w+8,y-10,'#8b979f',2.6);
}
