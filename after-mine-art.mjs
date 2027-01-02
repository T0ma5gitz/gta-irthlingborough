// What was left below ground. The same rules as the town's: seen from above,
// painted once, and the same every time.
import {ART,box,dot,oval,ln,pl,blob,fillBlob,stain,words,goop,veins,sacs,hand,GOO} from './after-art.mjs?v=169';
import {rng} from './after-plan.mjs?v=169';
const TAU=Math.PI*2,SH='#07060588',WOOD=['#7a5d3e','#6a5036','#866a48','#5b452f'],IRON=['#6b665f','#57524c','#7b756c'],RUST=['#7a4a2c','#935a33','#5f3a26'],ORE=['#8a5a35','#6e452b','#a06c40','#54382a','#7c6a58'];
// A thing with a height: its shadow, its front, and its top.
const slab=(c,x,y,w,h,top,front,d=6,r=2)=>{box(c,x+3,y+4,w,h+d,SH,r+1);box(c,x,y+d,w,h,front,r);box(c,x,y,w,h,top,r);};
const grain=(c,x,y,w,h,r,col='#2a1d1244')=>{const n=Math.max(2,Math.round(Math.min(w,h)/4));for(let i=1;i<n;i++)w>h?ln(c,[x+2+r()*w*.2,y+h*i/n,x+w-2-r()*w*.2,y+h*i/n+(r()-.5)],col,.8):ln(c,[x+w*i/n,y+2+r()*h*.2,x+w*i/n+(r()-.5),y+h-2-r()*h*.2],col,.8);};
const plank=(c,l,w,r,col=WOOD[Math.floor(r()*4)])=>{box(c,-l/2+2,-w/2+3,l,w,SH,1);box(c,-l/2,-w/2,l,w,col,1);box(c,-l/2,-w/2,l,1.4,'#c9a77440',0);grain(c,-l/2,-w/2,l,w,r);};
export const rock=(c,q,seed,col=ORE)=>{const r=rng(seed),n=6+Math.floor(r()*3),p=[],t=r()*TAU;for(let i=0;i<n;i++){const a=t+i/n*TAU,k=q*(.78+r()*.4);p.push(Math.cos(a)*k,Math.sin(a)*k*.82);}c.save();c.translate(q*.16,q*.34);pl(c,p,SH);c.restore();const base=col[Math.floor(r()*col.length)];pl(c,p,base);
 // One lit facet and one in shade, which is all a stone needs.
 c.save();c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.clip();pl(c,[-q*1.3,-q*1.2,q*1.1,-q*1.2,q*.3,-q*.15,-q*.5,-q*.05],'#ffe2b02e');pl(c,[q*1.3,q*1.3,-q*.8,q*1.3,-q*.3,q*.3,q*.5,q*.1,q*1.3,-q*.5],'#1206022e');ln(c,[-q*.5,-q*.05,q*.3,-q*.15,q*.5,q*.1],'#ffe2b033',.9);c.restore();};
const helmet=(c,col='#8d8a7c')=>{oval(c,1.5,2.5,8,6.6,SH);oval(c,0,0,8,6.8,'#3c3a33');oval(c,0,-.6,6.8,5.8,col);oval(c,-1,-2,3.4,2.4,'#ffffff26');box(c,4.6,-2.2,4,4,'#2a2926',1);dot(c,8,-.2,1.7,'#cfc9a8');};
const mug=(c,x,y,col='#b9b4a2')=>{dot(c,x+.8,y+1,3.5,SH);dot(c,x,y,3.3,col);dot(c,x,y,2.3,'#3a2a1c');c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.arc(x+3.7,y,1.8,-1.6,1.6);c.stroke();};
const boot=(c,x,y,a)=>{c.save();c.translate(x,y);c.rotate(a);box(c,-4,-1.8,12,5,SH,2.4);box(c,-5,-2.8,12,5,'#2c2620',2.4);oval(c,-3,-.3,2.4,1.9,'#0f0c0a');ln(c,[0,-1.5,0,1],'#6b5d48',.7);ln(c,[2,-1.5,2,1],'#6b5d48',.7);c.restore();};
const tub=(c,r,load)=>{box(c,-30,-14,66,36,SH,4);for(const x of [-20,14])for(const y of [-18,13])box(c,x,y,9,6,'#1c1815',2);box(c,-35,-2.4,70,5,'#3a322b',1);box(c,-31,-16,62,32,RUST[2],4);box(c,-31,-16,62,30,RUST[0],4);box(c,-27,-12.5,54,24,'#21160f',3);for(let i=0;i<9;i++)oval(c,-28+r()*56,-15+r()*30,2+r()*4,1.5+r()*3,['#a8683a33','#3a231855'][i%2]);
 if(load)for(let i=0;i<22;i++){c.save();c.translate(-21+r()*42,-8+r()*15);rock(c,4+r()*5,Math.floor(r()*1e6));c.restore();}c.strokeStyle='#b57d4c66';c.lineWidth=1.2;c.beginPath();c.roundRect(-30,-15,60,28,4);c.stroke();for(const x of [-30,30])dot(c,x,-1,2.2,'#1b1512');};
const jacket=(c,col)=>{pl(c,[-7,0,-3,-3,3,-3,7,0,8,22,-7.5,22.5],SH);pl(c,[-8,-2,-3,-5,3,-5,7,-2,7,20,-8,20],col);ln(c,[0,-4,-.5,20],'#00000055',1);ln(c,[-5,2,-5,18],'#ffffff18',1);ln(c,[5,2,5,18],'#00000033',1.4);};
const bed=(c,r,t)=>{
 // Two bunks high, so the top one hides most of the bottom one.
 box(c,-42,-16,90,44,SH,3);box(c,-46,-15,92,38,'#2b2119',2);box(c,-42,13,84,8,'#4b453a',1);box(c,-46,-19,92,34,WOOD[1],2);box(c,-43,-16,86,28,'#8d8873',2);
 box(c,-41,-13,18,22,'#b5b09a',5);ln(c,[-37,-7,-28,4],'#8c876f',1);const col=['#5b5345','#4d5650','#6b4a3a','#54505c'][t.n%4];if(t.bare){for(let x=-20;x<42;x+=8)ln(c,[x,-15,x,11],'#6f6a58',1);oval(c,12,-2,14,7,'#5b513a66');}else{pl(c,[-18,-16,43,-16,43,12,-8,12,-15,4],col);pl(c,[-18,-16,-9,-16,0,12,-8,12,-15,4],'#a7a28b');for(let i=0;i<4;i++)ln(c,[4+i*10,-15,1+i*10+r()*6,11],'#00000030',1.3);if(t.n%3===0)pl(c,[16,12,38,12,34,25,20,23],col);}
 for(const x of [-46,42])for(const y of [-19,11])box(c,x,y,5,5,WOOD[2],1);
 // A ladder up the side.
 for(const x of [18,28])ln(c,[x,13,x,24],WOOD[2],2);ln(c,[18,17,28,17],WOOD[2],1.6);ln(c,[18,21,28,21],WOOD[2],1.6);
};
const sign=(c,w,h,lines,bg='#b9a25a',fg='#1d1a12')=>{box(c,-w/2+2,-h/2+3,w,h,SH);box(c,-w/2,-h/2,w,h,bg,1);c.strokeStyle=fg;c.lineWidth=1.2;c.strokeRect(-w/2+2,-h/2+2,w-4,h-4);lines.forEach(([s,y,q])=>words(c,s,0,y,q,fg));for(const x of [-1,1])dot(c,x*(w/2-4),-h/2+4,1,'#4a4030');const r=rng(w*7+h);for(let i=0;i<6;i++)oval(c,(r()-.5)*w,(r()-.5)*h,2+r()*6,1+r()*3,'#6e3d2044',r()*3);};
export const MINE={
 // ---- rock and timber
 rock(c,t){rock(c,t.size,t.n,t.col);},
 scree(c,t){const r=rng(t.n);for(let i=0;i<(t.count||16);i++){const a=r()*TAU,d=Math.sqrt(r())*t.size;c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.7);rock(c,1.4+r()*r()*6,t.n+i*31,t.col);c.restore();}},
 plank(c,t){c.rotate(t.a);plank(c,t.size||46,t.wide||9,rng(t.n));if(t.snap){const s=(t.size||46)/2;pl(c,[s-2,-5,s+9,-3,s+1,-1,s+11,2,s-1,5],WOOD[2]);}},
 // The roof came down on purpose. Nothing bigger than a rat is getting through.
 collapse(c,t){
  const r=rng(t.n),g=c.createRadialGradient(0,40,10,0,20,150);g.addColorStop(0,'#0b0908dd');g.addColorStop(.6,'#0b090877');g.addColorStop(1,'#0b090800');c.fillStyle=g;c.fillRect(-150,-130,300,300);
  for(let i=0;i<9;i++){const a=.35+i/8*(Math.PI-.7);ln(c,[Math.cos(a)*40,40+Math.sin(a)*30,Math.cos(a)*(96+r()*40),40+Math.sin(a)*(88+r()*40)],'#0907066a',3+r()*6);}
  const l=[];for(let i=0;i<120;i++){const v=r(),y=-100+v*150,w=92-v*6;l.push([(r()-.5)*2*w,y+(r()-.5)*16,7+r()*r()*27*(1.15-v*.55),i]);}for(let i=0;i<46;i++){const a=r()*Math.PI;l.push([Math.cos(a)*(40+r()*70),48+Math.sin(a)*(r()*54),2+r()*8,i+200]);}l.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,q,i] of l){c.save();c.translate(x,y);rock(c,q,t.n+i*17);c.restore();if(i===40||i===77||i===101){c.save();c.translate(x,y);c.rotate([.5,-.72,.16][i%3]);plank(c,118,13,r,WOOD[i%4]);pl(c,[57,-7,70,-4,60,-1,74,3,57,7],WOOD[2]);c.restore();}}
  // One rail, bent like a paper clip, and the crossbeam that gave way first.
  c.lineCap='round';for(const [o,w,col] of [[3,5,SH],[0,4.4,'#4b3a2d'],[-1,1.6,'#9a8672']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-14+o,118+o);c.bezierCurveTo(-16+o,70+o,-40+o,46+o,-64+o,22+o);c.stroke();}
  c.save();c.translate(22,54);c.rotate(-.24);plank(c,150,15,r,WOOD[1]);pl(c,[73,-8,88,-5,76,-1,92,3,73,8],WOOD[2]);for(const x of [-50,20])dot(c,x,0,2,'#2b2620');c.restore();
  const d=c.createRadialGradient(0,60,0,0,60,130);d.addColorStop(0,'#c2a88222');d.addColorStop(1,'#c2a88200');c.fillStyle=d;c.fillRect(-130,-60,260,250);
 },
 water(c,t){c.rotate(t.a);const q=t.size;fillBlob(c,q+6,q*.5+6,t.n,'#1d130c44',15,.14);fillBlob(c,q+2,q*.5+2,t.n,'#32281f88',15,.14);c.save();blob(c,q,q*.5,t.n,15,.14);c.clip();const g=c.createLinearGradient(0,-q*.5,0,q*.5);g.addColorStop(0,'#3a3129cc');g.addColorStop(1,'#6d6254aa');c.fillStyle=g;c.fillRect(-q*1.3,-q,q*2.6,q*2);c.lineCap='round';for(const [x,y,l,w] of [[-.42,-.14,.5,2.6],[-.2,-.02,.72,1.6],[.1,.16,.42,2.2],[-.5,.14,.22,1.4]])ln(c,[q*x,q*y,q*(x+l),q*y-1],'#c9bda655',w);c.restore();},
 // ---- getting about
 tub(c,t){c.rotate(t.a);tub(c,rng(t.n),t.load);},
 tipped(c,t){c.rotate(t.a);const r=rng(t.n);box(c,-28,-10,64,34,SH,4);box(c,-32,-15,62,26,'#3d2618',3);box(c,-32,-15,62,7,RUST[1],3);box(c,-27,-7,52,15,'#170f0a',2);for(const x of [-21,12])for(const y of [-19]){dot(c,x+4,y,6,'#1c1815');dot(c,x+4,y,3.4,'#57524c');}for(let i=0;i<30;i++){c.save();c.translate(-34+r()*66,10+r()*r()*44);rock(c,3+r()*7,t.n+i*7);c.restore();}},
 barrow(c,t){c.rotate(t.a);box(c,-14,-8,34,22,SH,4);ln(c,[-32,-9,4,-7],WOOD[2],2.6);ln(c,[-32,9,4,7],WOOD[2],2.6);pl(c,[-14,-11,14,-9,18,0,14,9,-14,11],'#4b443c');pl(c,[-11,-8,11,-6,13,0,11,6,-11,8],'#1e1814');for(let i=0;i<6;i++){c.save();c.translate(-7+i*3,(i%3-1)*3);rock(c,4,t.n+i);c.restore();}oval(c,22,0,6,2.6,'#1c1815');},
 // ---- tools and small things
 pick(c,t){c.rotate(t.a);ln(c,[-20,2.6,16,2.6],SH,3);ln(c,[-22,0,14,0],WOOD[2],3);ln(c,[-20,-.8,12,-.8],'#c9a77455',1);c.lineCap='round';for(const [o,w,col] of [[2,4.6,SH],[0,4.4,'#4a4742'],[-.8,1.4,'#a29c90']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(9+o,-17);c.quadraticCurveTo(20+o,0,9+o,17);c.stroke();}},
 shovel(c,t){c.rotate(t.a);ln(c,[-20,3,12,3],SH,3);ln(c,[-22,0,10,0],WOOD[0],3);box(c,-26,-5,4,10,WOOD[1],1.5);pl(c,[9,-7,22,-7,27,0,22,7,9,7],'#5d5953');pl(c,[10,-5,21,-5,24,0,10,0],'#8b857b');},
 drill(c,t){c.rotate(t.a);c.lineCap='round';c.strokeStyle=SH;c.lineWidth=5;c.beginPath();c.moveTo(-18,3);c.bezierCurveTo(-46,10,-38,40,-72,34);c.stroke();c.strokeStyle='#201d1b';c.lineWidth=4.4;c.beginPath();c.moveTo(-18,0);c.bezierCurveTo(-46,7,-38,37,-72,31);c.stroke();c.strokeStyle='#4f4a45';c.lineWidth=1;c.stroke();box(c,-18,-5,34,14,SH,3);box(c,-20,-6,32,12,'#5d6a62',3);box(c,-20,-6,32,4,'#8b9a8f',2);box(c,-24,-11,6,22,'#3a3733',2);for(const x of [-8,-1,6])box(c,x,-6,2,12,'#2f3833',0);ln(c,[12,0,46,0],'#8a847a',3.4);ln(c,[12,-1,46,-1],'#c0b9ac',1);pl(c,[45,-3.4,51,0,45,3.4],'#5d5953');},
 helmet(c,t){c.rotate(t.a);helmet(c,['#8d8a7c','#a78a3a','#7d4a34','#6d7670'][t.n%4]);},
 boots(c,t){c.rotate(t.a);boot(c,0,-4,0);boot(c,2,4,.3);},
 lantern(c,t){oval(c,2,4,7,6,SH);dot(c,0,0,6,'#4a3f30');dot(c,0,0,4,t.lit?'#ffdf9c':'#77705c');ln(c,[-6,0,6,0],'#8a7a5c',1.3);c.strokeStyle='#8a7a5c';c.lineWidth=1;c.beginPath();c.arc(0,-3,6.5,Math.PI,0);c.stroke();},
 rope(c,t){oval(c,2,4,15,12,SH);for(let i=0;i<4;i++){c.strokeStyle=i%2?'#8b744c':'#a38a5c';c.lineWidth=2.6;c.beginPath();c.ellipse((i%2)*1.5,i%3,13-i*2.4,10.5-i*2,0,0,TAU);c.stroke();}ln(c,[11,4,24,12,38,8],'#a38a5c',2.6);},
 barrel(c,t){oval(c,3,6,15,13,SH);dot(c,0,4,14,t.red?'#4f211c':'#40352a');dot(c,0,0,14,t.red?'#8a3a31':WOOD[1]);dot(c,0,0,11.5,t.red?'#a04639':WOOD[0]);if(t.red)dot(c,0,0,9.5,'#a08a5e');else{for(let i=-2;i<3;i++)ln(c,[i*4.4,-10,i*4.4,10],'#2a1d1266',1);}c.strokeStyle='#3a342c';c.lineWidth=1.6;c.beginPath();c.arc(0,0,12.6,0,TAU);c.stroke();},
 powder(c,t){c.rotate(t.a);slab(c,-19,-13,38,24,WOOD[2],WOOD[3],6);grain(c,-19,-13,38,24,rng(t.n));if(t.open){box(c,-16,-10,32,18,'#1e1610');for(let i=0;i<4;i++)if(i!==1)box(c,-13+i*7,-8,5,14,'#9c3f2e',2);}else{box(c,-16,-6,32,10,'#a8392c',0);words(c,'DANGER',0,-.6,7.4,'#e6d6ae');}},
 crate(c,t){c.rotate(t.a);slab(c,-17,-13,34,24,WOOD[0],WOOD[3],6);ln(c,[-17,-5,17,-5],'#2a1d1277',1);ln(c,[-17,3,17,3],'#2a1d1277',1);for(const x of [-15,11])box(c,x,-13,4,24,WOOD[2],0);if(t.word)words(c,t.word,0,-1,7,'#2a1d12cc');},
 bucket(c,t){oval(c,2,4,9,8,SH);dot(c,0,0,8,'#8a3a31');dot(c,0,0,6.4,'#b09a6c');c.strokeStyle='#4a4742';c.lineWidth=1.2;c.beginPath();c.arc(0,0,9,.4,2.7);c.stroke();},
 bulb(c,t){const a=t.a||0;c.rotate(a);dot(c,1.5,3,7,SH);box(c,-4,-8,8,6,'#3a3733',1);dot(c,0,0,5.6,'#6d6a58');dot(c,-1.5,-1.6,1.8,'#a5a08a');c.strokeStyle='#2a2825';c.lineWidth=1;c.beginPath();c.arc(0,0,6.3,0,TAU);c.moveTo(-6,0);c.lineTo(6,0);c.moveTo(0,-6);c.lineTo(0,6);c.stroke();},
 worklamp(c,t){c.rotate(t.a);for(const a of [.5,2.6,4.7])ln(c,[2,3,Math.cos(a)*17+2,Math.sin(a)*13+3],SH,3);for(const a of [.5,2.6,4.7])ln(c,[0,0,Math.cos(a)*17,Math.sin(a)*13],'#57524c',2.4);box(c,-10,-8,20,13,'#3a3733',2);box(c,-8,-6,16,9,'#8d8a72',1);ln(c,[-4,-6,1,-1,-2,3],'#201d1a',.9);},
 compressor(c,t){c.rotate(t.a);box(c,-42,-18,96,52,SH,8);for(const x of [-30,26])for(const y of [-25,19])box(c,x,y,14,8,'#1c1815',2);box(c,-46,-17,92,40,'#39463e',12);box(c,-46,-21,92,36,'#5b6e60',12);box(c,-46,-21,92,11,'#7f9483',9);for(const x of [-30,0,28])box(c,x,-21,3,38,'#39463e',0);dot(c,-14,-2,6.5,'#2a2825');dot(c,-14,-2,5,'#c9c2a6');ln(c,[-14,-2,-11,-5],'#8a2a20',1.2);ln(c,[46,-2,62,-2],'#2f2b27',5);for(let i=0;i<8;i++)oval(c,-40+i*11,-14+(i*7)%24,5,3,'#8a512f55',i);words(c,'AIR',13,-2,11,'#c9c2a699');},
 // ---- on the walls
 phone(c){
  // The box is off its screws. The rest of it is drawn live, because it swings.
  box(c,-27,-37,56,40,SH,2);box(c,-29,-40,56,40,WOOD[3],1);box(c,-27,-38,52,36,WOOD[1],1);grain(c,-27,-38,52,36,rng(5));for(const [x,y] of [[-24,-35],[21,-35],[-24,-6],[21,-6]])dot(c,x,y,1.3,'#2b2620');box(c,-15,-30,26,24,'#3b2c1e',1);
  c.strokeStyle='#2b2724';c.lineWidth=2.4;c.beginPath();c.moveTo(-4,-40);c.lineTo(-4,-31);c.stroke();for(const [x,y] of [[-12,-27],[8,-27],[-12,-9]])dot(c,x,y,1.2,'#a39a88');
 },
 sign(c,t){c.rotate(t.a||0);sign(c,t.w,t.h,t.text,t.bg,t.fg);},
 rack(c){box(c,-52,-27,108,8,SH);box(c,-54,-30,108,7,WOOD[1],1);for(let i=0;i<9;i++)box(c,-50+i*12,-25,3,5,'#3a3733');for(const [x,k] of [[-42,0],[-27,1],[-4,0],[20,1],[44,0]]){ln(c,[x+2,-22,x+2,3],SH,3);ln(c,[x,-26,x,1],WOOD[2],2.8);if(k)pl(c,[x-6,-38,x+6,-38,x+6,-27,x,-23,x-6,-27],'#6b665f');else{c.strokeStyle='#57524c';c.lineWidth=4;c.beginPath();c.moveTo(x-13,-29);c.quadraticCurveTo(x,-37,x+13,-29);c.stroke();}}},
 tallies(c,t){const r=rng(t.n);box(c,-29,-36,62,34,SH);box(c,-31,-38,62,34,'#4c3a29',1);box(c,-28,-35,56,7,'#2a2018');words(c,'BELOW',0,-31.3,6,'#c9b07a');for(let j=0;j<3;j++)for(let i=0;i<8;i++){const x=-24+i*7,y=-23+j*7;dot(c,x,y-1,.7,'#cabf9c');if(r()<.74){dot(c,x+.5,y+2.3,2.6,SH);dot(c,x,y+1.7,2.5,'#b08c3e');dot(c,x-.6,y+1,.8,'#e8cf86');}}},
 aid(c){box(c,-13,-31,30,26,SH,2);box(c,-15,-34,30,26,'#8f948a',2);box(c,-13,-32,26,22,'#b9bcae',1);box(c,-2.6,-30,5.2,16,'#8a2f27');box(c,-8,-24.6,16,5.2,'#8a2f27');pl(c,[15,-34,27,-29,27,-5,15,-8],'#a3a89d');},
 notices(c,t){const r=rng(t.n);box(c,-38,-35,80,33,SH);box(c,-40,-38,80,33,WOOD[1],1);box(c,-37,-35,74,27,'#6f5638');for(let i=0;i<9;i++){c.save();c.translate(-29+i%5*14.5,-29+Math.floor(i/5)*13);c.rotate((r()-.5)*.3);box(c,-5,-5,11,11,['#b5ae93','#a79d7e','#c0baa2'][i%3]);for(let j=0;j<3;j++)ln(c,[-3,-2+j*2.6,4,-2+j*2.6],'#4a443699',.7);dot(c,0,-4,.9,'#8a2f27');c.restore();}},
 coats(c,t){const r=rng(t.n),w=t.w||120;box(c,-w/2+2,-32,w,7,SH);box(c,-w/2,-35,w,6,WOOD[1],1);for(let x=-w/2+12,i=0;x<w/2-6;x+=19,i++){dot(c,x,-30,1.6,'#a39a88');const k=r();if(k<.62){c.save();c.translate(x,-26);jacket(c,['#3b4652','#4a3b2d','#39413a','#5b4a2e'][Math.floor(r()*4)]);c.restore();}else if(k<.86){c.save();c.translate(x,-25);helmet(c,['#8d8a7c','#a78a3a'][i%2]);c.restore();}}},
 // ---- where they slept and ate
 bunk(c,t){c.rotate(t.a);bed(c,rng(t.n),t);},
 table(c,t){const r=rng(t.n);slab(c,-78,-28,156,50,WOOD[0],WOOD[3],8);for(let i=1;i<5;i++)ln(c,[-76,-28+i*10,76,-28+i*10],'#2a1d1266',1.1);grain(c,-78,-28,156,50,r);
  mug(c,-60,-14);mug(c,-38,10,'#7d8a8c');mug(c,30,-16,'#a86f4a');mug(c,58,8);for(const [x,y] of [[-52,6],[-14,-15],[46,-10],[14,11]]){dot(c,x+1,y+1.5,8.6,SH);dot(c,x,y,8.2,'#a39f8c');dot(c,x,y,5.8,'#8a8674');oval(c,x+1,y,3,2,'#57432c');}
  // The hand of cards they were in the middle of.
  for(let i=0;i<5;i++){c.save();c.translate(-7+i*4,-1+i%2*2);c.rotate(-.5+i*.24);box(c,-3,-4.4,6,8.8,'#cfc8ad',1);dot(c,0,0,1.2,i%2?'#8a2f27':'#22201c');c.restore();}box(c,-26,-3,7,9,'#7b3b35',1);box(c,68,-18,8,20,'#3b4f45',2);},
 bench(c,t){c.rotate(t.a||0);slab(c,-64,-7,128,13,WOOD[2],WOOD[3],5);grain(c,-64,-7,128,13,rng(t.n));if(t.coat)fillBlob(c,11,7,4,'#39413a',10,.3);},
 range(c){
  // Cast iron, and still with a pan on it.
  box(c,-42,-28,94,52,SH,3);box(c,-46,-22,92,40,'#1b1a19',2);box(c,-46,-30,92,34,'#3a3836',2);box(c,-46,-30,92,3,'#6b665f',1);for(const [x,y] of [[-28,-14],[2,-14]]){dot(c,x,y,12.5,'#222120');dot(c,x,y,9.5,'#2f2d2b');}box(c,-40,7,24,9,'#2c2a28',1);box(c,-10,7,24,9,'#2c2a28',1);ln(c,[-36,9,-20,9],'#8a847a',1.4);ln(c,[-6,9,10,9],'#8a847a',1.4);
  dot(c,-27,-12,11,SH);dot(c,-28,-15,10.5,'#6b665f');dot(c,-28,-15,8.6,'#40382b');oval(c,-29,-16,5,3.4,'#6a5636');ln(c,[-18,-15,-3,-9],'#57524c',3);
  dot(c,3,-12,10,SH);dot(c,2,-15,9,'#4c5f5a');dot(c,2,-15,3,'#2b3835');ln(c,[10,-19,16,-23],'#4c5f5a',3.6);c.strokeStyle='#2b2724';c.lineWidth=1.6;c.beginPath();c.arc(2,-15,7,2.2,4.6);c.stroke();
  box(c,25,-56,17,44,SH,2);box(c,22,-60,17,46,'#2b2a29',2);box(c,24,-60,4,46,'#57524c',0);for(const y of [-50,-30])box(c,21,y,19,3,'#1b1a19',0);
 },
 shelf(c,t){const r=rng(t.n);for(const y of [-34,-17]){box(c,-44,y+3,92,8,SH);for(let x=-44;x<42;){const w=6+r()*5;if(r()<.82)box(c,x,y-10+r()*2,w,10,['#8a3a33','#5f7b58','#a98a45','#56708a','#8d8873','#6b5a42'][Math.floor(r()*6)],1.5);if(r()<.5)box(c,x+1,y-6,w-2,3,'#cfc8ad99',0);x+=w+1.5;}box(c,-46,y,92,5,WOOD[1],1);}},
 locker(c,t){for(let i=0;i<t.count;i++){const x=i*22-t.count*11;box(c,x+3,-13,20,32,SH,1);box(c,x,-16,21,30,'#37423f',1);box(c,x,-16,21,24,'#52615b',1);ln(c,[x+4,-11,x+17,-11],'#37423f',1.2);ln(c,[x+4,-8,x+17,-8],'#37423f',1.2);if(t.open?.includes(i)){box(c,x+2,8,17,7,'#0f1211');c.save();c.translate(x,14);c.rotate(1.9);box(c,0,-2,20,3.4,'#52615b');c.restore();}}},
 easy(c,t){c.rotate(t.a);box(c,-18,-16,42,42,SH,8);box(c,-21,-20,42,40,t.col||'#5b4436',9);box(c,-21,-20,11,40,'#463328',7);box(c,-10,-20,28,8,'#4e3a2d',4);box(c,-10,12,28,8,'#4e3a2d',4);box(c,-8,-11,26,22,'#6f5544',4);pl(c,[2,-3,8,-6,11,0,6,4],'#b5a888');ln(c,[3,-1,10,-1],'#6b5d48',1);},
 wireless(c,t){slab(c,-22,-13,44,22,WOOD[1],WOOD[3],6);box(c,-16,-10,32,16,'#54402c',4);box(c,-14,-8,17,12,'#8a7a58',2);for(let i=0;i<5;i++)ln(c,[-12+i*3.3,-7,-12+i*3.3,3],'#4b3d28',1);box(c,5,-8,9,5,'#c9b685',1);dot(c,7,1,1.9,'#c9b685');dot(c,12,1,1.9,'#c9b685');},
 books(c,t){c.rotate(t.a);for(let i=0;i<3;i++){c.save();c.rotate(i*.2-.2);box(c,-7+i,-5+i*-1.4,15,11,i?['','#3f5668','#7d4a34'][i]:'#4d5b45',1);c.restore();}ln(c,[-4,-5,6,-5],'#cfc8ad66',1);},
 basin(c){slab(c,-24,-15,48,26,'#b0ada0','#7d7a6e',7,4);box(c,-19,-11,38,18,'#6f6d62',5);box(c,-17,-9,34,14,'#4b4a41',4);dot(c,0,-1,2,'#201d1a');ln(c,[0,-20,0,-10],'#a39a88',3);ln(c,[-5,-19,5,-19],'#a39a88',2);ln(c,[-14,2,-4,5],'#8a512f88',2);},
 crib(c,t){c.rotate(t.a);box(c,-4,-2,12,8,SH,2);box(c,-6,-5,12,8,'#8b8f86',2);ln(c,[-6,-1,6,-1],'#57524c',.9);},
 // ---- the yellow
 // Coming down a wall: threads, each with a bead at the end, and a pool below.
 drape(c,t){const r=rng(t.n),w=t.w,h=t.h;c.lineCap='round';const l=[];for(let x=-w/2;x<w/2;x+=6+r()*r()*17)l.push([x+r()*3,h*(.2+r()*r()*1.15)*(1-Math.abs(x/w)*.7),2.2+r()*r()*8.5]);for(const [o,k,col] of [[1.8,1.5,'#1f220a66'],[0,1.25,'#5b6007'],[0,.95,GOO.edge],[-.5,.5,GOO.body]])for(const [x,y,q] of l){c.strokeStyle=c.fillStyle=col;c.lineWidth=q*k;c.beginPath();c.moveTo(x+o,-h);c.quadraticCurveTo(x+o+Math.sin(x*3)*3,-h+y*.5,x+o,-h+y);c.stroke();c.beginPath();c.ellipse(x+o,-h+y,q*.72*k,q*.95*k,0,0,TAU);c.fill();}for(const [x,y,q] of l){ln(c,[x-q*.2,-h+3,x-q*.2,-h+y*.8],GOO.light,q*.18);dot(c,x-q*.18,-h+y-.5,q*.2,GOO.shine);}for(const [o,q,col] of [[2,8,'#1f220a66'],[0,7,'#5b6007'],[-.5,5,GOO.edge],[-1.5,2.4,GOO.body]]){c.strokeStyle=col;c.lineWidth=q;c.beginPath();c.moveTo(-w/2,-h+o);c.quadraticCurveTo(-w*.2,-h+4+o,0,-h+o+1);c.quadraticCurveTo(w*.25,-h-3+o,w/2,-h+2+o);c.stroke();}},
 goop(c,t){c.rotate(t.n%6);goop(c,t.size,t.n,{thin:t.thin});},
 sacs(c,t){sacs(c,t.size,t.n);},
 veins(c,t){c.rotate(t.a);veins(c,t.size,t.n);},
 hand(c,t){c.globalAlpha=t.al||.85;hand(c,0,0,t.a,t.s||1);},
 // Five fingers that did not want to let go.
 clawed(c,t){c.rotate(t.a);hand(c,0,0,Math.PI/2,1.1);const r=rng(t.n);c.lineCap='round';for(let i=0;i<5;i++){const y=-4.6+i*2.3;for(const [q,al] of [[1,.75],[.66,.55]]){c.globalAlpha=al;ln(c,[3,y,t.len*q*(.8+r()*.2),y*1.5+(r()-.5)*5],i%2?GOO.edge:GOO.body,2*q);}}c.globalAlpha=1;},
 feet(c,t){c.rotate(t.a);for(let i=0;i<t.count;i++){c.globalAlpha=.9*(1-i/t.count)**.8;c.save();c.translate(i*17,(i%2?5:-5)+Math.sin(i*1.3)*2);oval(c,1.6,0,4.4,2.6,GOO.edge);oval(c,-4,0,2.2,1.9,GOO.edge);for(let j=0;j<4;j++)dot(c,7,-2.3+j*1.5,.9,GOO.edge);c.restore();}c.globalAlpha=1;},
 // Where it all started.
 source(c,t){
  const s=t.size,r=rng(t.n);for(let i=0;i<20;i++){const a=i/20*TAU+r()*.2;if(Math.sin(a)>.55)continue;c.save();c.translate(Math.cos(a)*s*.5,-s*.66+Math.sin(a)*s*.34);c.rotate(a);veins(c,s*(.7+r()*.8),t.n+i);c.restore();}
  // The split in the rock that one man put a pick through.
  const L=[[-8,-1.28],[-20,-1.16],[-13,-1.05],[-34,-.93],[-26,-.8],[-46,-.68],[-33,-.56],[-54,-.42],[-40,-.3],[-50,-.16]],R=[[46,-.14],[34,-.27],[52,-.4],[30,-.52],[40,-.66],[20,-.78],[29,-.92],[9,-1.02],[14,-1.17],[0,-1.3]],p=[...L,...R].flatMap(([x,y])=>[x,y*s]),line=()=>{c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.closePath();};
  c.lineJoin='round';for(const [w,col] of [[26,'#0d080555'],[15,'#1c110aaa'],[8,'#3f2717']]){line();c.strokeStyle=col;c.lineWidth=w;c.stroke();}
  for(const [x,y,u,v] of [[-34,-.93,-92,-1.06],[-46,-.68,-118,-.64],[20,-.78,84,-.98],[52,-.4,122,-.5],[-20,-1.16,-48,-1.36],[14,-1.17,50,-1.36]]){let a=x,b=y*s;for(let i=1;i<5;i++){const m=x+(u-x)*i/4+(r()-.5)*12,n=(y+(v-y)*i/4)*s+(r()-.5)*12;ln(c,[a,b,m,n],'#0b0704',5-i);ln(c,[a,b,m,n],GOO.edge+'cc',2.4-i*.5);a=m;b=n;}}
  c.save();line();c.clip();const g=c.createLinearGradient(0,-s*1.3,0,0);g.addColorStop(0,'#55590a');g.addColorStop(.3,'#d9d827');g.addColorStop(.62,'#fdfcb4');g.addColorStop(1,'#e6e432');c.fillStyle=g;c.fillRect(-90,-s*1.4,180,s*1.5);for(let i=0;i<13;i++){const x=-50+i*8+r()*5;ln(c,[x*.3,-s*(1.1-r()*.3),x*.7+(r()-.5)*9,-s*.6,x*1.1,-s*.1],['#8f940caa','#fffee0aa','#b9ba14aa'][i%3],1.5+r()*4);}c.restore();line();c.strokeStyle='#150c06';c.lineWidth=3;c.stroke();c.save();c.translate(-1.5,-1.5);line();c.strokeStyle='#a06c4077';c.lineWidth=1.3;c.stroke();c.restore();
  // Over the lip of it, where it is still hot enough to hurt to look at.
  const q=c.createRadialGradient(0,-s*.12,4,0,-s*.04,s*.62);q.addColorStop(0,'#fffdd0ee');q.addColorStop(.3,'#f4f25a99');q.addColorStop(1,'#e8e81000');c.save();c.scale(1,.8);c.fillStyle=q;c.fillRect(-s,-s*.5,s*2,s*1.3);c.restore();
  for(const [x,y,q] of [[-s*.86,-s*.42,19],[s*.9,-s*.38,22],[-s*.52,-s*.8,12],[s*.56,-s*.78,14],[s*1.16,s*.3,15],[-s*1.14,s*.34,17]]){c.save();c.translate(x,y);sacs(c,q,t.n+Math.round(x));c.restore();}
 },
 // ---- Grandma's way out
 // The hole she came up through, or the one she started from.
 hole(c,t){const s=t.s||1,r=rng(t.n||3);c.rotate(t.a||0);c.scale(s,s);for(let i=0;i<60;i++){const a=r()*TAU,d=29+r()*28;dot(c,Math.cos(a)*d*.86,Math.sin(a)*d,1.6+r()*4.6,['#6b4e3a','#8a6a50','#57402f','#9b7d61'][i%4]);}c.fillStyle='#3a271c';c.beginPath();c.ellipse(4,0,30,35,0,0,TAU);c.fill();const g=c.createRadialGradient(12,0,3,6,0,32);g.addColorStop(0,'#030202');g.addColorStop(.6,'#0b0705');g.addColorStop(1,'#2a1a12');c.fillStyle=g;c.beginPath();c.ellipse(7,0,25,30,0,0,TAU);c.fill();c.strokeStyle='#a98a69';c.lineWidth=2.5;c.beginPath();c.ellipse(4,0,30,35,0,1.9,4.4);c.stroke();},
 // A dinner tray, a chair leg and a bed sheet.
 tray(c,t){c.rotate(t.a);box(c,-20,-1,46,6,SH,2);box(c,-22,-2.4,34,4.8,'#7d522f',2);box(c,-22,-2.4,34,1.6,'#a0703f',1);box(c,8,-9,17,18,'#6f7d85',3);box(c,9.5,-7.5,14,15,'#b7c2c8',2);box(c,11.5,-5.5,10,11,'#ccd5d9',1.5);box(c,6,-4.5,7,9,'#d8d2bf',1);ln(c,[13,-4,20,3],'#7f898f',.8);},
 slat(c,t){c.rotate(t.a);const l=t.size||96;box(c,-l/2+3,-3,l,12,SH,2);box(c,-l/2,-6,l,11,'#a07b50',2);box(c,-l/2+1,-6,l-2,3,'#c29a68',1);for(const x of [-l/2+6,l/2-6])dot(c,x,-.5,1.6,'#4d3a28');if(t.snap){pl(c,[l/2-1,-6,l/2+10,-4,l/2+1,-1,l/2+13,3,l/2-1,5],'#c29a68');}},
 root(c,t){const r=rng(t.n);c.lineCap='round';for(let i=0;i<3;i++){let x=(r()-.5)*14,y=0,a=t.a+(r()-.5)*.9,w=2.6-i*.5;for(let j=0;j<5;j++){const u=x+Math.cos(a)*8,v=y+Math.sin(a)*8;ln(c,[x+1,y+1.5,u+1,v+1.5],SH,w);ln(c,[x,y,u,v],['#6d5138','#54402c','#836545'][i],w);x=u;y=v;w*=.8;a+=(r()-.5)*.8;}}},
 // The floor gave way under somebody, and this is what was underneath.
 breach(c,t){
  const s=t.size,r=rng(t.n);stain(c,s*1.9,s*1.5,t.n,'18,12,6',.7);
  for(let i=0;i<9;i++){let a=i/9*TAU+r()*.4,x=Math.cos(a)*s*.9,y=Math.sin(a)*s*.72;for(let j=0;j<4;j++){const u=x+Math.cos(a)*(10+r()*9),v=y+Math.sin(a)*(8+r()*7);ln(c,[x,y,u,v],'#120b07',3.4-j*.7);x=u;y=v;a+=(r()-.5)*.9;}}
  fillBlob(c,s*1.1,s*.86,t.n,'#2a1a10',19,.2);c.save();c.translate(-2,-4);fillBlob(c,s*1.08,s*.84,t.n,'#a07d58',19,.2);c.restore();fillBlob(c,s*1.02,s*.79,t.n,'#5a3d28',19,.2);fillBlob(c,s*.95,s*.73,t.n,'#1d120b',19,.2);
  c.save();blob(c,s*.93,s*.71,t.n,19,.2);c.clip();c.fillStyle='#0c0907';c.fillRect(-s*1.3,-s,s*2.6,s*2);
  // A long way down: rails, and something giving off its own light.
  c.save();c.translate(-4,8);c.rotate(.5);for(let x=-s;x<s;x+=9)box(c,x,-9,4,18,'#2c2117',0);for(const y of [-6,5])box(c,-s,y,s*2,1.6,'#54473a',0);c.restore();c.save();c.translate(-s*.3,s*.14);goop(c,s*.24,t.n+2,{thin:true});c.restore();c.save();c.translate(s*.4,-s*.16);goop(c,s*.17,t.n+4,{thin:true});c.restore();c.fillStyle='#0b080655';c.fillRect(-s*1.3,-s,s*2.6,s*2);const g=c.createRadialGradient(-s*.1,s*.2,0,0,s*.1,s);g.addColorStop(0,'rgba(226,228,60,.62)');g.addColorStop(.6,'rgba(160,162,28,.24)');g.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=g;c.fillRect(-s*1.3,-s,s*2.6,s*2);
  // Layers in the far side: soil, clay, ironstone.
  for(const [o,col] of [[30,'#0a0704'],[23,'#4a2a18'],[16,'#6e452b'],[9,'#8a6a45'],[3,'#6a4c34']]){c.save();c.beginPath();c.rect(-s*2,-s*2,s*4,s*4);const q=rng(t.n),n=19,l=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=1+(Math.sin(a*3+o)*.03);l.push([Math.cos(a)*s*.96*k,Math.sin(a)*s*.72*k+o]);}l.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip('evenodd');c.fillStyle=col;c.fillRect(-s*1.3,-s,s*2.6,s*1.15);c.restore();}
  c.restore();for(let i=0;i<30;i++){const a=Math.PI+r()*Math.PI,d=.86+r()*.1;c.save();c.translate(Math.cos(a)*s*d,Math.sin(a)*s*d*.76);rock(c,2.5+r()*4,t.n+i);c.restore();}
  for(let i=0;i<34;i++){const a=r()*TAU,d=1.08+r()*.5;c.save();c.translate(Math.cos(a)*s*d,Math.sin(a)*s*d*.78);rock(c,2+r()*r()*10,t.n+i*3+90,i%3?ORE:['#6b4e3a','#8a6a50']);c.restore();}
  for(const [x,y,a,l] of [[-s*.7,-s*.5,.9,58],[s*.74,-s*.34,-.7,64],[s*.2,s*.74,.2,52]]){c.save();c.translate(x,y);c.rotate(a);box(c,-l/2+3,-3,l,12,SH,2);box(c,-l/2,-6,l,11,'#a07b50',2);box(c,-l/2,-6,l,3,'#c29a68',1);pl(c,[l/2-1,-6,l/2+10,-4,l/2+1,-1,l/2+13,3,l/2-1,5],'#c29a68');c.restore();}
 },
 // The same place from underneath: soil that came down with the roof, and a way up it.
 landslip(c,t){const r=rng(t.n);c.rotate(t.a||0);for(let i=0;i<6;i++){const k=1-i*.13;c.save();c.translate(i*9,-i*2);fillBlob(c,98*k,62*k,t.n+i,['#2c1d13','#3d2a1c','#4b3424','#5a402d','#6a4e38','#785a41'][i],17,.22);c.restore();}for(let i=0;i<80;i++){const a=r()*TAU,d=Math.sqrt(r())*96;dot(c,Math.cos(a)*d,Math.sin(a)*d*.66,.8+r()*2.6,['#8f7156','#57402f','#a88b6c','#3a281d'][i%4]);}for(let i=0;i<20;i++){const a=Math.PI*.5+r()*Math.PI,d=70+r()*56;c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.7);rock(c,3+r()*9,t.n+i*9,i%3?ORE:['#6b4e3a','#8a6a50']);c.restore();}
  // Where the light comes in, and where he can get his feet.
  c.save();c.translate(58,-10);fillBlob(c,44,40,t.n+3,'#1a100a',15,.16);fillBlob(c,38,34,t.n+3,'#070403',15,.16);c.restore();for(let i=0;i<5;i++){c.save();c.translate(18-i*17,2+(i%2?5:-5));c.rotate((r()-.5)*.5);box(c,-6,-14,11,30,SH,2);box(c,-7,-16,11,30,i%2?'#a07b50':'#8d6a45',2);box(c,-7,-16,3,30,'#c29a68',1);c.restore();}},
 steps(c){for(let i=0;i<6;i++){box(c,-22,-47+i*9,46,7,SH,1);box(c,-23,-48+i*9,46,4,'#b5a48a',1);}box(c,-22,-50,4,60,SH,1);box(c,-24,-52,4,60,'#bfae92',1);box(c,23,-50,4,60,SH,1);box(c,21,-52,4,60,'#bfae92',1);words(c,'↑ TOWN',0,27,11,'#bfae92');}
};
// The phone itself, off the wall by one screw, and the handset at the end of its flex.
export function phone(c,t,still){
 const q=still?.16:.16+.035*Math.sin(t*.9),h=still?.1:.13*Math.sin(t*1.25)+.03*Math.sin(t*2.9);
 c.save();c.translate(-10,-27);c.rotate(q);box(c,-3,0,28,34,SH,3);box(c,-5,-2,28,34,'#16171a',3);box(c,-5,-2,28,30,'#2b2d31',3);box(c,-2,1,22,6,'#8a8266',1);words(c,'SURFACE',9,4.2,4.2,'#1d1a12');dot(c,9,17,8.2,'#121316');dot(c,9,17,7,'#7a766a');for(let i=0;i<10;i++){const a=i/10*5.2+.5;dot(c,9+Math.cos(a)*5,17+Math.sin(a)*5,1.05,'#121316');}dot(c,9,17,2,'#b9b29a');for(const y of [4,18]){box(c,23,y,4,4,'#4a4c52',1);}c.restore();
 const x=17,y=-3,l=42,u=x+Math.sin(h)*l,v=y+Math.cos(h)*l;c.lineCap='round';c.strokeStyle=SH;c.lineWidth=2;c.beginPath();c.moveTo(x+3,y+3);c.quadraticCurveTo(x+5+Math.sin(h)*12,y+l*.5,u+3,v+3);c.stroke();
 // A coiled flex, stretched nearly straight.
 c.strokeStyle='#1d1e21';c.lineWidth=1.7;c.beginPath();c.moveTo(x,y);for(let i=1;i<=26;i++){const k=i/26;c.lineTo(x+(u-x)*k+Math.sin(i*Math.PI/2)*2.2,y+(v-y)*k);}c.stroke();
 c.save();c.translate(u,v);c.rotate(-h*1.3);box(c,-3,0,10,27,SH,4);box(c,-3.4,2,6.4,20,'#2b2d31',3);box(c,-5,-1,10,7.5,'#1c1d20',3);box(c,-5,18,10,7.5,'#1c1d20',3);box(c,-2.4,4,1.6,15,'#5b5e66',1);c.restore();
}
// Overhead, between the walls: a beam he walks under, or a few strands of it.
export function beam(c,t,mine){const l=t.l;c.save();c.translate(t.x,t.y);c.rotate(t.a);if(mine){box(c,-l/2+4,-3,l,18,'#05040466',2);box(c,-l/2,-7.5,l,15,'#4d3925',1);box(c,-l/2,-7.5,l,11,WOOD[t.n%4],1);box(c,-l/2,-7.5,l,2,'#c9a77455',0);ln(c,[-l/2+8,-2,l/2-12,-1.4],'#2a1d1255',1);ln(c,[-l/2+20,1.4,l/2-6,1],'#2a1d1255',1);for(const s of [-1,1]){dot(c,s*(l/2-8),-2,2.6,'#2b2620');dot(c,s*(l/2-8)-.5,-2.6,1,'#8a847a');}}else{box(c,-l/2+3,-2,l,14,'#05040455',2);box(c,-l/2,-6,l,11,'#8f6d46',2);box(c,-l/2+1,-6,l-2,3,'#b08a5b',1);ln(c,[-l/2+6,1.4,l/2-9,1],'#4d3a2855',1);}c.restore();}
export function web(c,t,time){
 c.save();c.translate(t.x,t.y);c.rotate(t.a);const r=rng(t.n+3),sway=Math.sin(time*.7+t.n)*2;
 // Thick where it holds on, and hardly there in the middle.
 const strand=(x,y,u,v,q,b)=>{for(const [o,k,col] of [[1.6,1.3,'#1f210455'],[0,1,'#7f840b'],[-.5,.45,GOO.light]]){c.fillStyle=col;const m=(x+u)/2+b+sway,n=(y+v)/2,w=q*.16*k;c.beginPath();c.moveTo(x-q*2.2*k+o,y);c.bezierCurveTo(x-q*.3*k+o,y+(n-y)*.3,m-w+o,y+(n-y)*.6,m-w+o,n);c.bezierCurveTo(m-w+o,n+(v-n)*.4,u-q*.3*k+o,n+(v-n)*.7,u-q*2*k+o,v);c.lineTo(u+q*2*k+o,v);c.bezierCurveTo(u+q*.3*k+o,n+(v-n)*.7,m+w+o,n+(v-n)*.4,m+w+o,n);c.bezierCurveTo(m+w+o,y+(n-y)*.6,x+q*.3*k+o,y+(n-y)*.3,x+q*2.2*k+o,y);c.closePath();c.fill();}};
 const n=2+Math.floor(r()*2);for(let i=0;i<n;i++){const x=(r()-.5)*t.w*1.3,u=x+(r()-.5)*t.w,q=2.4+r()*3.4,b=(r()<.5?-1:1)*(9+r()*19);strand(x,-t.l/2,u,t.l/2,q,b);const X=(x+u)/2+b+sway,Y=(r()-.5)*14;oval(c,X+1,Y+1.6,2.5+q*.2,4,'#4c5006');oval(c,X,Y,2+q*.2,3.5,GOO.body);dot(c,X-.6,Y-1.2,.8,GOO.shine);}
 c.restore();
}
// Police tape, after somebody came up through the middle of it.
export function tornTape(c,x,y){
 const strip=(a,b,n,d)=>{const r=rng(n),l=14+r()*9;c.save();c.translate(a,b);c.rotate(d);box(c,2,0,l,6,'#0000003c',0);c.beginPath();c.moveTo(0,-3);c.lineTo(l,-3);c.lineTo(l-3,-1);c.lineTo(l+2,.6);c.lineTo(l-4,1.8);c.lineTo(l,3);c.lineTo(0,3);c.closePath();c.fillStyle='#d9ae20';c.fill();c.save();c.clip();for(let i=-4;i<l+6;i+=9)ln(c,[i,3.5,i+6,-3.5],'#1b1c20',3.6);c.restore();dot(c,0,0,2.2,'#d9dde0');dot(c,0,0,1,'#7f898f');c.restore();};
 strip(x-20,y-19,3,-.35);strip(x+19,y+20,5,2.2);strip(x+19,y-19,8,-1.1);strip(x-20,y+19,11,2.75);
 // The middle bit, thrown across the cell.
 c.save();c.translate(x+52,y+38);c.rotate(.5);c.beginPath();c.moveTo(-15,-3);c.quadraticCurveTo(0,-8,15,-2);c.lineTo(12,1);c.lineTo(16,4);c.quadraticCurveTo(0,-2,-14,3);c.closePath();c.fillStyle='#d9ae20';c.fill();c.clip();for(let i=-18;i<18;i+=9)ln(c,[i,6,i+6,-9],'#1b1c20',3.6);c.restore();
}
