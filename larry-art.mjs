// Everything Lewis's day at work needs drawing: things to hide behind, what the
// workers can see, the loading yard, and the transporter left at the bridge.
import {box,dot,line,oval,words,hash,about} from './east-kit.mjs?v=119';
import {drawTraffic} from './traffic-art.mjs?v=120';
import {VIEW,COVER,BLOCKADE,BLOCKADE_CONES,GATE,ROOM,ICE,CRANE,hookAt,CRATES,SHUTTER,FOOT,PARKED,CONES,SIGN,HOOK,sightLine} from './larry-plan.mjs?v=121';
import {cover} from './season.mjs?v=112';
const TAU=Math.PI*2,PI=Math.PI;
const snowOn=(c,x,y,w,h,r=4)=>{if(cover.depth<.12)return;c.save();c.globalAlpha*=Math.min(.95,cover.depth*1.1);box(c,x+2,y+2,w-4,h-4,'#f3f8fb',r);c.restore();};
// ---- Stacks -----------------------------------------------------------------
function pallets(c,b){
 const {x,y,w,h}=b,L=x-w/2,T=y-h/2;box(c,L+5,T+8,w,h,'#1d282f45',3);box(c,L,T,w,h,'#7a5733',2);
 for(let v=T+2;v<T+h-3;v+=8)box(c,L+1.5,v,w-3,6,hash(v|0,x|0)%2?'#b98d58':'#c79c66',1);
 for(const u of [.16,.5,.84])box(c,L+w*u-2,T+1,4,h-2,'#8d683f80',0);
 snowOn(c,L,T,w,h,3);
}
function pipes(c,b){
 const {x,y,w,h}=b,long=w>h,L=x-w/2,T=y-h/2,n=Math.max(3,Math.round((long?h:w)/12)),step=(long?h:w)/n;box(c,L+5,T+8,w,h,'#1d282f45',4);
 for(let i=0;i<n;i++){const o=i*step,colour=['#8b99a0','#7e8d95','#98a5aa'][i%3];
  if(long){box(c,L,T+o,w,step-1,colour,4);box(c,L+2,T+o+2,w-4,2.4,'#dbe4e680',1);}else{box(c,L+o,T,step-1,h,colour,4);box(c,L+o+2,T+2,2.4,h-4,'#dbe4e680',1);}}
 for(const k of [.16,.84])long?box(c,L+w*k-3,T-3,6,h+6,'#d99a2b',1):box(c,L-3,T+h*k-3,w+6,6,'#d99a2b',1);
 if(cover.depth>.12)for(let i=0;i<n;i++){c.save();c.globalAlpha*=Math.min(.9,cover.depth);const o=i*step+step*.28;long?box(c,L+3,T+o,w-6,step*.44,'#f3f8fb',3):box(c,L+o,T+3,step*.44,h-6,'#f3f8fb',3);c.restore();}
}
function skip(c,b){
 const {x,y,w,h}=b,L=x-w/2,T=y-h/2;box(c,L+5,T+8,w,h,'#1d282f45',5);box(c,L,T,w,h,'#a86a1c',5);box(c,L+3,T+3,w-6,h-6,'#e3a13a',4);box(c,L+7,T+7,w-14,h-14,'#4b4138',3);
 for(let i=0;i<9;i++){const n=hash(i,x|0);c.save();c.translate(L+11+n%(w-24),T+11+(n>>>7)%(h-22));c.rotate(n%6);box(c,-8,-2.4,16,4.8,['#8a99a0','#a87c4e','#75655a','#b7b0a2'][n%4],1);c.restore();}
 if(cover.depth>.2)snowOn(c,L+8,T+8,w-16,h-16,8);
}
function barrier(c,b){
 const long=b.w>b.h,L=b.x-b.w/2,T=b.y-b.h/2,n=Math.max(1,Math.round((long?b.w:b.h)/40)),s=(long?b.w:b.h)/n;box(c,L+3,T+6,b.w,b.h,'#1d282f40',2);
 for(let i=0;i<n;i++){const o=i*s;for(let k=0;k<4;k++){const u=o+k*s/4+.5,q=s/4;long?box(c,L+u,T,q-.6,b.h,k%2?'#f1ece0':'#d3452f',1):box(c,L,T+u,b.w,q-.6,k%2?'#f1ece0':'#d3452f',1);}}
 if(cover.depth>.2){c.save();c.globalAlpha*=cover.depth*.8;long?box(c,L+1,T,b.w-2,b.h*.4,'#f6fafc',2):box(c,L+1,T+1,b.w*.45,b.h-2,'#f6fafc',2);c.restore();}
}
const STACKS={pallets,pipes,skip,barrier};
const near=(a,b,pad=24)=>b.x+b.w/2+pad>a.left&&b.x-b.w/2-pad<a.right&&b.y+b.h/2+pad>a.top&&b.y-b.h/2-pad<a.bottom;
function ice(c,time){
 c.save();c.translate(ICE.x,ICE.y);const outline=k=>{c.beginPath();for(let i=0;i<=26;i++){const a=i/26*TAU,r=k*(1+Math.sin(i*2.4)*.05+Math.sin(i*5.1)*.03);c.lineTo(Math.cos(a)*ICE.rx*r,Math.sin(a)*ICE.ry*r);}c.closePath();};
 outline(1.05);c.fillStyle='#e9f5fa66';c.fill();outline(1);c.fillStyle='#a9d3e4d9';c.fill();outline(.8);c.fillStyle='#c5e5f0b8';c.fill();c.clip();
 c.strokeStyle='#f6fdff';c.lineCap='round';for(let i=0;i<9;i++){const n=hash(i,77);c.globalAlpha=.35+.35*Math.abs(Math.sin(time*.7+i));c.lineWidth=1.4+n%2;const x=-54+n%100,y=-44+(n>>>8)%84;c.beginPath();c.moveTo(x,y);c.lineTo(x+16+n%18,y-9-n%9);c.stroke();}
 c.globalAlpha=.5;c.lineWidth=1;c.strokeStyle='#7fb2c6';c.beginPath();c.moveTo(-30,-20);c.lineTo(-8,-2);c.lineTo(-14,20);c.moveTo(-8,-2);c.lineTo(24,8);c.lineTo(38,-6);c.stroke();c.restore();
}
export function crateArt(c,x,y,a=0,shadow=true){
 c.save();c.translate(x,y);c.rotate(a);if(shadow)box(c,-14,-12,36,38,'#1d282f50',3);box(c,-18,-19,36,38,'#6d4522',2);for(let i=0;i<4;i++)box(c,-16.5+i*8.5,-17.5,7.4,35,i%2?'#c98f4e':'#bb8243',1);
 box(c,-18,-15,36,5,'#8b5a2d',1);box(c,-18,10,36,5,'#8b5a2d',1);box(c,-11,-8,22,16,'#d23b3b',2);
 c.fillStyle='#ffd65a';c.beginPath();for(let i=0;i<16;i++){const q=i/16*TAU,r=i%2?2.6:6.6;c.lineTo(Math.cos(q)*r,Math.sin(q)*r);}c.closePath();c.fill();dot(c,0,0,1.8,'#fff7d8');
 for(const [u,v,k] of [[-14,-17.5,'#e86a9a'],[14,-17.5,'#5bb5e0'],[-14,17.5,'#8ed06a'],[14,17.5,'#f0a53a']])dot(c,u,v,2,k);c.restore();
}
// ---- What a worker can see ------------------------------------------------------
function sight(c,w,hot){
 const far=w.range||VIEW.range,n=22,edge=[];for(let i=0;i<=n;i++){const a=w.a-VIEW.half+VIEW.half*2*i/n,r=sightLine(w.x,w.y,a,far,w.covers);edge.push([w.x+Math.cos(a)*r,w.y+Math.sin(a)*r]);}
 const g=c.createRadialGradient(w.x,w.y,10,w.x,w.y,far),k=hot?'255,96,84':'255,214,102';g.addColorStop(0,`rgba(${k},.52)`);g.addColorStop(.7,`rgba(${k},.3)`);g.addColorStop(1,`rgba(${k},.1)`);
 c.fillStyle=g;c.beginPath();c.moveTo(w.x,w.y);for(const p of edge)c.lineTo(...p);c.closePath();c.fill();c.strokeStyle=`rgba(${k},.75)`;c.lineWidth=1.6;c.stroke();
}
const WATCHED=new Set(['approach','failed','muse','sneak','caught']);
const hot=(q,w)=>q.phase==='caught'&&w===q.by||q.seen>0&&w.sees;
// After dark they carry torches, so what they can see is still plain to see.
export function drawLarryTorches(c,g,area){
 const q=g.story?.two?.quest,dark=g.clock.light.dark;if(!q||g.interior||dark<.15||!WATCHED.has(q.phase))return;
 c.save();c.globalAlpha=Math.min(1,dark*1.15);for(const w of q.actors)if(about(w,area,220)){sight(c,w,hot(q,w));dot(c,w.x+Math.cos(w.a)*11,w.y+Math.sin(w.a)*11,3.4,'#fff7d2');}c.restore();
}
// Parked across the gate, nose to tail, with room for one small boy.
function digger(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);box(c,-46,-20,104,52,'#14233255',6);for(const s of [-1,1]){box(c,-46,s*19-7.5,78,15,'#2b3038',6);for(let u=-41;u<28;u+=8.5)line(c,u,s*19-6.5,u,s*19+6.5,'#4b525c',2);}
 box(c,-40,-17,58,34,'#b9801a',6);box(c,-38,-15.5,54,31,'#efb52f',5);box(c,-36,-11,11,22,'#a8731a',3);for(let v=-8;v<=8;v+=4)line(c,-34,v,-27,v,'#6f4c12',1.4);
 box(c,-14,-15,26,17,'#39485a',4);box(c,-11,-12.5,20,12,'#9fc6cf',3);line(c,-9,-10,3,-3,'#dff0f3',2);
 line(c,8,8,40,9,'#8b5f14',12);line(c,8,8,40,8,'#f2be3c',8);line(c,18,8,36,8,'#c8ced2',2.4);line(c,40,8,34,-2,'#8b5f14',9);line(c,40,8,34,-2,'#f2be3c',6);
 box(c,34,-15,18,22,'#4b535b',4);box(c,37,-12,11,16,'#6d7780',3);for(let v=-13;v<6;v+=6)box(c,50,v,5,3.4,'#b9c1c6',1);
 if(cover.depth>.12){c.globalAlpha*=Math.min(.9,cover.depth);box(c,-36,4,40,9,'#f3f8fb',4);box(c,-24,-14,8,14,'#f3f8fb',3);}c.restore();
}
function blockade(c,area){
 if(area.right<6850||area.left>7300||area.bottom<3440||area.top>3700)return;
 for(const b of BLOCKADE){if(b.kind==='digger'){digger(c,b);continue;}
  drawTraffic(c,{type:'traffic',model:'van',speed:0,x:b.x,y:b.y,a:b.a,color:b.color});
  c.save();c.translate(b.x,b.y);c.rotate(b.a);box(c,8,-9,5,18,'#8a4a12',2);box(c,8.6,-7.6,3.8,6,'#ffb13b',2);box(c,8.6,1.6,3.8,6,'#ffb13b',2);if(Math.abs(b.a)>1)c.rotate(PI);words(c,'NENE WORKS',Math.abs(b.a)>1?16:-16,0,8,'#22333c',46);c.restore();}
 for(const p of BLOCKADE_CONES)roadCone(c,p);
}
// The way through, faintly marked, until he has found it.
function wayIn(c,time){c.save();const wave=.5+.5*Math.sin(time*4);c.globalAlpha=.4+.35*wave;c.strokeStyle='#ffd65a';c.lineWidth=4;c.lineCap=c.lineJoin='round';for(let i=0;i<2;i++){const y=GATE.y-74+i*15+wave*5;c.beginPath();c.moveTo(GATE.x-10,y-7);c.lineTo(GATE.x,y+3);c.lineTo(GATE.x+10,y-7);c.stroke();}c.restore();}
function roadCone(c,p){oval(c,p.x+3,p.y+4,9,5,'#20283240');box(c,p.x-8,p.y-5,16,11,'#c9541f',2);dot(c,p.x,p.y-2,5.5,'#ef6d2c');dot(c,p.x,p.y-4,3.6,'#fff4e6');dot(c,p.x,p.y-6,2.2,'#ef6d2c');}
function worksSign(c,p){
 oval(c,p.x+4,p.y+7,38,6,'#20283240');for(const u of [-22,22]){line(c,p.x+u,p.y+7,p.x+u,p.y-10,'#4d5a63',3);box(c,p.x+u-6,p.y+4,12,5,'#39454d',1);}
 box(c,p.x-37,p.y-37,74,31,'#26313a',4);box(c,p.x-35,p.y-35,70,27,'#f1b52f',3);words(c,'BRIDGE',p.x,p.y-27.5,11,'#22282c',64);words(c,'WORKS',p.x,p.y-15.5,11,'#22282c',64);
}
const parkedCab={type:'traffic',model:'lorry',color:'#2f6f8f',speed:0},parkedBed={type:'traffic',model:'trailer',color:'#5d6a72',speed:0,flat:true,load:3,ramp:1,sheet:true};
// ---- On the ground, under everybody -----------------------------------------------
export function drawLarryGround(c,g,area,time=0){
 const two=g.story?.two;if(!two)return;const q=two.quest;
 for(const b of COVER)if(near(area,b))STACKS[b.kind](c,b);
 if(two.parked&&area.right>PARKED.cab.x-200&&area.top<1100){
  drawTraffic(c,Object.assign(parkedBed,PARKED.bed));drawTraffic(c,Object.assign(parkedCab,PARKED.cab));const n=q?.phase==='park'?q.arranged:3;if(n>0)roadCone(c,CONES[0]);if(n>1)roadCone(c,CONES[1]);worksSign(c,SIGN);
 }
 if(two.sealed)blockade(c,area);
 if(!q||g.interior)return;
 if(q.phase==='approach'&&!g.riding&&g.player.y<GATE.y)wayIn(c,time);
 if(WATCHED.has(q.phase))for(const w of q.actors)if(about(w,area,220))sight(c,w,hot(q,w));
 if(!q.yardUp||area.right<6600||area.bottom<4500)return;
 ice(c,time);for(const b of q.clutter)if(near(area,b))STACKS[b.kind](c,b);
 const s=q.state,on=['crate','next'].includes(q.phase);
 for(let i=s.loaded;i<3;i++){if(on&&q.phase==='crate'&&i===s.loaded&&q.carrying)continue;const p=CRATES[i].crate;if(about(p,area,60))crateArt(c,p.x,p.y,PI/2);}
 // The big shutter, on its way up.
 if(q.shutter>0){const {x,y,w,h}=SHUTTER,up=h*q.shutter;c.save();const k=c.createLinearGradient(0,y,0,y+h);k.addColorStop(0,'#0d1216');k.addColorStop(1,'#2b343a');c.fillStyle=k;c.fillRect(x,y+h-up,w,up);if(up<h-2)box(c,x,y+h-up-3,w,4,'#c4a13a',1);c.restore();}
 if(on&&q.carrying&&!q.aboard){const wave=.5+.5*Math.sin(time*5);c.save();c.globalAlpha=.55+.35*wave;c.strokeStyle='#ffd65a';c.lineWidth=5;c.lineCap=c.lineJoin='round';for(let i=0;i<3;i++){const x=FOOT.x+46+i*17-wave*6;c.beginPath();c.moveTo(x+8,FOOT.y-13);c.lineTo(x-4,FOOT.y);c.lineTo(x+8,FOOT.y+13);c.stroke();}c.restore();}
}
// The people, and the lorry while it is still coming out of the building.
export function drawLarryActors(c,g,person,drawCar){
 const q=g.story?.two?.quest;if(!q||g.interior)return;
 if(q.phase==='reveal'&&q.rig){const inside=q.rig.trailer.y<5210;c.save();if(inside){c.beginPath();c.rect(SHUTTER.x+1,SHUTTER.y+SHUTTER.h*(1-q.shutter),SHUTTER.w-2,SHUTTER.h+2);c.rect(SHUTTER.x-900,SHUTTER.y+SHUTTER.h,1500,700);c.clip();}drawCar(c,q.rig.trailer);drawCar(c,q.rig);c.restore();}
 for(const p of q.actors)if(p.visible!==false){person(c,p,p.color,p.foreman?1.2:1.1,p.trim);if(p.alert){c.save();c.translate(p.x,p.y-34);words(c,'!',0,0,26,'#ff5a4c',40);c.restore();}}
}
// ---- Overhead: the hook, the keys and anything that has gone off -----------------
export function drawLarryOver(c,g,time=0){
 const q=g.story?.two?.quest;if(!q||g.interior)return;
 if(q.yardUp){
  const h=hookAt(q.clock),still=q.state.loaded>=3&&q.phase!=='crate';const x=still?CRANE.x:h.x,y=CRANE.y,top=y-150;
  // Where it is hanging, plain on the ground, then the thing itself.
  c.save();oval(c,x+2,y+3,20,15,'#10181c5c');for(const u of [-1,1]){const px=CRANE.x+u*150;box(c,px-6,top-6,12,150,'#1d282f30',2);}
  for(const u of [-1,1]){const px=CRANE.x+u*150;box(c,px-7,top-16,14,26,'#b9861e',2);box(c,px-5,top-14,10,22,'#efb52f',2);}
  box(c,CRANE.x-158,top-9,316,18,'#b9861e',2);box(c,CRANE.x-156,top-7,312,14,'#efb52f',2);c.strokeStyle='#9b6f17';c.lineWidth=2;c.beginPath();for(let u=-150;u<150;u+=24){c.moveTo(CRANE.x+u,top+6);c.lineTo(CRANE.x+u+12,top-6);c.lineTo(CRANE.x+u+24,top+6);}c.stroke();
  box(c,x-14,top-12,28,24,'#39454d',3);box(c,x-10,top-8,20,16,'#5b6a73',2);c.strokeStyle='#2b343a';c.lineWidth=2;c.beginPath();c.moveTo(x-5,top+10);c.lineTo(x-4,y-20);c.moveTo(x+5,top+10);c.lineTo(x+4,y-20);c.stroke();
  box(c,x-11,y-24,22,20,'#c8412f',4);box(c,x-11,y-17,22,5,'#f4efe4',0);c.strokeStyle='#222b31';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(x,y+3,8,-PI*.5,PI*.85);c.stroke();c.restore();
 }
 if(q.flying){const f=q.flying;c.save();oval(c,f.x,f.y+6,5,3,'#10181c50');c.translate(f.x,f.y-f.z-8);c.rotate(f.a);c.strokeStyle='#f6d568';c.lineWidth=2;c.beginPath();c.arc(-4,0,4,0,TAU);c.stroke();box(c,0,-1.2,9,2.4,'#cfd8dc',1);box(c,-2,1,3,8,'#d23b3b',1);c.restore();}
 for(const r of q.rockets)rocket(c,r);
 if(g.destroyed&&(g.incident?.kind==='wasted'||g.destroyed.age<3))fireworks(c,g.destroyed.pose,g.destroyed.age);
}
function rocket(c,r){
 if(r.age<0)return;const t=r.age,d=Math.min(1,t/.7),x=r.x+Math.cos(r.a)*250*d,y=r.y+Math.sin(r.a)*250*d;c.save();c.lineCap='round';
 if(t<.7){for(let i=1;i<7;i++){const k=Math.max(0,d-i*.045);c.globalAlpha=1-i/7;dot(c,r.x+Math.cos(r.a)*250*k,r.y+Math.sin(r.a)*250*k,3.4-i*.35,i%2?'#ffd98a':'#ff8a4a');}c.globalAlpha=1;dot(c,x,y,3.4,'#fff6d2');c.night?.point(x,y,140,'#ffd98a',.7);}
 else burst(c,x,y,(t-.7)/1.1,r.hue,1);c.restore();
}
// Night lighting only understands plain hex colours.
const GLOW={350:'#ff7a94',45:'#ffdc7a',42:'#ffd97a',190:'#7adfff',285:'#e07aff',120:'#8aff8a',18:'#ffa27a'};
function burst(c,x,y,t,hue,size){
 if(t<0||t>1)return;const r=(1-(1-t)**3)*92*size;c.save();c.globalAlpha=Math.min(1,(1-t)*1.7);c.lineCap='round';c.night?.point(x,y,250*size,GLOW[hue]||'#ffd98a',(1-t)*.9);
 for(let i=0;i<22;i++){const a=i/22*TAU+hue,k=i%2?1:.66,u=Math.cos(a)*r*k,v=Math.sin(a)*r*k+t*t*26;c.strokeStyle=i%3?`hsl(${hue} 95% 66%)`:'#fff4c6';c.lineWidth=(1-t)*4*size+.6;c.beginPath();c.moveTo(x+u*.72,y+v*.72);c.lineTo(x+u,y+v);c.stroke();}
 if(t<.2){c.globalAlpha=1-t*5;dot(c,x,y,26*size,'#fffbe6');}c.restore();
}
// The slow motion is running, so the display is spread over very little time.
export function fireworks(c,p,age){for(let i=0;i<13;i++){const n=hash(i,41),a=n%628/100,d=24+n%170;burst(c,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.8-24,(age-i*.055)/.75,[350,42,190,285,120,18][i%6],.72+n%5*.12);}}
// ---- The hook by the door in the steelworks -----------------------------------------
export function drawPegs(c,g,time=0){
 const two=g.story?.two;if(!two||g.interior!==ROOM)return;if(two.quest&&WATCHED.has(two.quest.phase))for(const w of two.quest.crew)sight(c,w,hot(two.quest,w));const {x,y}=HOOK,taken=!!two.quest?.dressed;
 box(c,x-32,y-14,64,7,'#6d4a2b',2);for(const u of [-20,0,20]){line(c,x+u,y-9,x+u,y-3,'#30393f',3);dot(c,x+u,y-2,2.4,'#30393f');}
 if(taken)return;
 c.save();c.translate(x-10,y+12);box(c,-12,-9,27,34,'#1d282f45',4);c.fillStyle='#eb8b39';c.beginPath();c.moveTo(-8,-13);c.lineTo(8,-13);c.lineTo(14,-3);c.lineTo(12,22);c.lineTo(-12,22);c.lineTo(-14,-3);c.closePath();c.fill();c.strokeStyle='#a85a1b';c.lineWidth=1.4;c.stroke();box(c,-12.5,4,25,4.5,'#eef3e6',0);box(c,-12,13,24,4.5,'#eef3e6',0);line(c,0,-12,0,22,'#a85a1b',1.4);c.restore();
 dot(c,x+21,y+7,10,'#1d282f40');dot(c,x+20,y+4,10,'#c98f1c');dot(c,x+19.5,y+3,8.8,'#f7c83c');line(c,x+20,y-5,x+20,y+11,'#fbe08a',2.6);
 if(two.quest?.phase==='sneak'){c.save();c.globalAlpha=.35+.3*Math.sin(time*4);c.strokeStyle='#ffd65a';c.lineWidth=2.5;c.beginPath();c.roundRect(x-34,y-18,68,58,10);c.stroke();c.restore();}
}
// The crew in there, drawn with everybody else.
export function drawCrew(c,g,person){const q=g.story?.two?.quest;if(q&&g.interior===ROOM)for(const p of q.crew)person(c,p,p.color,1.05,p.trim);}
