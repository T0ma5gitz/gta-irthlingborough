// What Isaac's visit to the power station needs drawing: him in a vent, what
// the vents do to him, the mess in the control room, and the van home.
import {drawTableRing,drawModelTools} from './model-town.mjs?v=145';
import {box,dot,line,oval,words,hash,about} from './east-kit.mjs?v=139';
import {drawPowerVan} from './power-art.mjs?v=145';
import {VENT_END,VENT_FAN,WEAK_VENTS,LEVER} from './power-rooms.mjs?v=137';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mine=g=>{const q=g.story?.two?.quest;return q?.id==='isaac'?q:null;};
const mark=(c,p)=>{c.save();c.translate(p.x,p.y-36);words(c,'!',0,0,28,'#ff5a4c',40);c.restore();};
// ---- In the vents ----------------------------------------------------------------
// The last section, when it starts to go.
export function ventShift(c,q){
 if(q.phase!=='creak')return;const e=q.state.elapsed,k=e<.75?Math.max(0,.5-e)*2:e<1.35?.5+Math.max(0,1.15-e):2+(e-1.35)*9,still=c.still?0:1;
 c.translate(VENT_END.x,VENT_END.y);c.rotate((e>.75?.02:0)+(e>1.35?(e-1.35)*.34:0)+Math.sin(e*61)*.006*k*still);c.translate(-VENT_END.x+Math.sin(e*83)*1.4*k*still,-VENT_END.y+(e>1.35?(e-1.35)**2*140:0));
}
// A big slow fan with daylight behind it, chopping the beam into slices.
export function drawFan(c,q,t){
 c.save();if(q)ventShift(c,q);const f=VENT_FAN,z=VENT_END,turn=c.still?.4:t*.62,len=f.y-z.y;
 for(const [k,w] of [['#0e1418',84],['#46535b',72],['#77868e',62],['#8f9da4',50]])box(c,z.x-w/2,z.y-2,w,len-8,k,0);
 box(c,f.x-60,f.y-52,120,104,'#0e1418',5);box(c,f.x-53,f.y-45,106,90,'#4c5a62',4);
 dot(c,f.x,f.y,41,'#dcefe6');dot(c,f.x,f.y,30,'#f6fff8');
 // The light coming up the duct, and the blades crossing it.
 c.save();c.beginPath();c.moveTo(f.x-30,f.y-20);c.lineTo(z.x-31,z.y-64);c.lineTo(z.x+31,z.y-64);c.lineTo(f.x+30,f.y-20);c.closePath();c.clip();const g=c.createLinearGradient(0,f.y-20,0,z.y-64);g.addColorStop(0,'rgba(236,255,244,.8)');g.addColorStop(1,'rgba(236,255,244,0)');c.fillStyle=g;c.fillRect(f.x-60,z.y-70,120,len+60);
 for(let i=0;i<4;i++){const a=turn+i*TAU/4,u=Math.cos(a);if(Math.sin(a)>.25)continue;c.globalAlpha=.42*(1-Math.max(0,Math.sin(a))*3);c.fillStyle='#26323a';c.beginPath();c.moveTo(f.x+u*24-7,f.y-20);c.lineTo(z.x+u*30-13,z.y-64);c.lineTo(z.x+u*30+11,z.y-64);c.lineTo(f.x+u*24+7,f.y-20);c.fill();}c.restore();
 c.save();c.translate(f.x,f.y);c.rotate(turn);for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4);c.fillStyle='#2f3b43';c.beginPath();c.moveTo(4,-5);c.quadraticCurveTo(24,-19,37,-13);c.lineTo(38,4);c.quadraticCurveTo(20,4,5,5);c.closePath();c.fill();line(c,7,-6,35,-13,'#7d8c94',1.6);c.restore();}c.restore();
 dot(c,f.x,f.y,8,'#59666e');dot(c,f.x-1,f.y-1,4,'#c9d2d5');c.strokeStyle='#5d6b73';c.lineWidth=5;c.beginPath();c.arc(f.x,f.y,41,0,TAU);c.stroke();for(const s of [-1,1])for(const v of [-1,1])dot(c,f.x+s*46,f.y+v*38,2.4,'#a9b6bc');c.restore();
}
export function drawVentScene(c,g,t){
 const q=mine(g);if(!q)return;
 // Sheets that have had enough of him show it.
 WEAK_VENTS.forEach((p,i)=>{
  const k=clamp((q.strain[i]||0)/1.95);if(q.hurt?.vent===i){const a=clamp((g.incident?.elapsed??0)/.12);box(c,p.x-26,p.y-22,52,44,'#050709',2);c.strokeStyle='#5d6b73';c.lineWidth=3;c.strokeRect(p.x-26,p.y-22,52,44);c.save();c.translate(p.x,p.y+10*a);c.rotate(.4+a*1.2);c.globalAlpha=1-a*.8;box(c,-20*(1-a*.5),-15*(1-a*.5),40*(1-a*.5),30*(1-a*.5),'#6c7a82',1);c.restore();return;}
  if(k<=.02)return;const n=c.still?0:Math.sin(t*46)*1.8*k;c.save();c.translate(p.x+n,p.y+Math.cos(t*39)*1.2*k);c.rotate(.05+n*.02);box(c,-25,-21,50,42,'#1b2227',1);box(c,-24+k*3,-20+k*3,48-k*6,40-k*6,'#93a2a9',1);c.strokeStyle='#1c2328';c.lineWidth=1.8+k*2.6;c.beginPath();c.moveTo(-22,-14);c.lineTo(-6,-4);c.lineTo(-10,8);c.lineTo(7,17);c.moveTo(-6,-4);c.lineTo(12,-12);c.lineTo(22,-4);c.stroke();c.restore();
 });
 if(q.phase==='creak'&&q.state.elapsed>.6){const e=q.state.elapsed-.6;for(let i=0;i<16;i++){const n=hash(i,7),r=8+(n%30)+e*36;c.globalAlpha=clamp(1.2-e)*.7;dot(c,VENT_END.x+Math.cos(n)*r,VENT_END.y+Math.sin(n)*r*.8,1.4+n%3,'#c7d0d3');}c.globalAlpha=1;}
}
export function drawVentIsaac(c,g,person,time){
 const q=mine(g),p=g.player,h=q?.hurt,e=g.incident?.elapsed??0;let s=1;if(h?.kind==='fall')s=clamp(1-e*2.6);if(q?.phase==='creak'&&q.state.elapsed>1.35)s=clamp(1-(q.state.elapsed-1.35)*1.3,.4);if(s<=.02)return;
 c.save();if(q?.phase==='creak')ventShift(c,q);c.translate(p.x,p.y);c.scale(s,s);
 // On his hands and knees: legs out behind, hands going one after the other.
 c.save();c.rotate(p.a);const k=Math.sin(p.walk*1.6)*4.5;c.lineCap='round';for(const d of [-1,1]){const u=d*k;line(c,-6,d*4.5,-19+u*.7,d*6,'#2f3a4e',6);dot(c,-21+u*.7,d*6,3.2,'#e9e4d6');line(c,3,d*8,12-u,d*7.5,'#2f7f52',5);dot(c,15-u,d*7.2,3.1,'#f0cba6');}c.restore();
 c.translate(-p.x,-p.y);const {walk,lift}=p;p.walk=0;p.lift=0;person(c,p,'#73d3d3',.92);p.walk=walk;p.lift=lift;c.restore();
 if(h?.kind==='burn'){for(let i=0;i<11;i++){const n=hash(i,61),a=clamp(e*3-i*.05),y=p.y-a*(30+n%26);c.globalAlpha=(1-a)*.75;dot(c,p.x-14+n%28,y,4+a*9,i%3?'#d9d5cf':'#ff9a4a');}c.globalAlpha=clamp(1-e*2.2)*.6;const w=c.createRadialGradient(p.x,p.y,4,p.x,p.y,90);w.addColorStop(0,'#ffcf6a');w.addColorStop(1,'#ff5a1f00');c.fillStyle=w;c.fillRect(p.x-90,p.y-90,180,180);c.globalAlpha=1;}
}
// ---- In the control room -----------------------------------------------------------
// Everybody up there, and whatever he has just done to the place.
export function drawFound(c,g,person,time){
 const q=mine(g),m=g.story?.two?.model,all=[...(q?q.crew.filter(p=>p.visible!==false):[]),...(m?.crew||[])];if(m?.ringed(g))drawTableRing(c,time);if(m)drawModelTools(c,m);
 for(const p of [...all,g.player].sort((a,b)=>a.y-b.y)){if(p===g.player){person(c,p,'#73d3d3',1.1);continue;}person(c,p,p.color,1.1,p.trim);if(p.alert)mark(c,p);}
 if(!q)return;const e=q.state.elapsed;
 if(q.phase==='landed'&&e<3){
  const x=1090,y=236;for(let i=0;i<26;i++){const n=hash(i,19),a=n%628/100,k=1-(1-clamp(e/1.6))**3,r=(18+n%70)*k;c.globalAlpha=clamp(1-e/2.4)*.55;dot(c,x+Math.cos(a)*r*1.3,y+Math.sin(a)*r-e*9,9+n%13+e*9,i%3?'#cfc9bd':'#a9a79f');}
  c.lineCap='round';for(let i=0;i<18;i++){const n=hash(i,29),d=(n%9)*.06,u=(e-d)/.6;if(u<0||u>1)continue;const a=n%628/100,r=u*(46+n%60);c.globalAlpha=1-u;line(c,x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8+u*u*30,x+Math.cos(a)*r,y+Math.sin(a)*r+u*u*36,i%2?'#ffe08a':'#fff6d2',2.2);}c.globalAlpha=1;
 }
 // Everything dips. Only the lever's own lamp stays on.
 if(q.dark>0){c.fillStyle='#04060d';c.globalAlpha=clamp(q.dark);c.fillRect(-900,-900,3200,2900);c.globalAlpha=clamp(q.dark)*.5;const w=c.createRadialGradient(LEVER.x,80,4,LEVER.x,80,120);w.addColorStop(0,'#ff5b46');w.addColorStop(1,'#ff5b4600');c.fillStyle=w;c.fillRect(LEVER.x-120,-40,240,240);c.globalAlpha=1;}
}
// ---- The van home ---------------------------------------------------------------------
export function drawIsaacActors(c,g){
 const q=mine(g),v=q?.van;if(!v||v.off||g.interior)return;
 drawPowerVan(c,v,q.clock*1.5,true);
 const e=q.state.elapsed-10;if(e>0&&e<.85&&(e%.3)<.16)for(const s of [-1,1]){const x=v.x+Math.cos(v.a)*42-Math.sin(v.a)*13*s,y=v.y+Math.sin(v.a)*42+Math.cos(v.a)*13*s;dot(c,x,y,9,'#fff3bb70');dot(c,x,y,4,'#fffbe6');c.night?.point(x,y,120,'#fff0b8',.8);}
}
