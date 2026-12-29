// Three vehicles that only turn up for one evening at Santa Pod, and what
// Gertrude looks like when she comes home from it.
import {box,dot} from './effect-draw.mjs?v=95';
import {lens} from './vehicle-lights.mjs?v=95';
const TAU=Math.PI*2;
const shape=(c,p,k)=>{c.fillStyle=k;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill();};
const line=(c,x,y,a,b,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();};
const oval=(c,x,y,u,v,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,u,v,0,0,TAU);c.fill();};
const words=(c,t,x,y,size,k,font='900')=>{c.save();c.font=font+' '+size+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;c.fillText(t,x,y);c.restore();};
// The Podfather's: low, white and very expensive.
export function drawSupercar(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);const L=42,W=20,paint=p.color||'#f4f5f3';
 if(!c.night)box(c,-L+5,-W+7,84,40,'#14271d50',9);
 for(const [x,l] of [[-26,17],[25,14]])for(const s of [-1,1])box(c,x-l/2,s*(W-1)-2.6,l,5.2,'#15191d',2);
 // Pinched at the waist, wide at the back.
 c.beginPath();c.moveTo(-L,-W+3);c.quadraticCurveTo(-L+4,-W-.5,-24,-W);c.quadraticCurveTo(-6,-W+3.4,8,-W+2.6);c.quadraticCurveTo(28,-W-.5,36,-W+4);c.quadraticCurveTo(L+1,-10,L,0);c.quadraticCurveTo(L+1,10,36,W-4);c.quadraticCurveTo(28,W+.5,8,W-2.6);c.quadraticCurveTo(-6,W-3.4,-24,W);c.quadraticCurveTo(-L+4,W+.5,-L,W-3);c.closePath();c.fillStyle='#b9bfc1';c.fill();c.save();c.clip();c.translate(-.6,-1.2);c.fillStyle=paint;c.fillRect(-L,-W,84,38);c.restore();c.strokeStyle='#59636a';c.lineWidth=1;c.stroke();
 shape(c,[[-20,-13],[2,-15],[19,-10],[21,0],[19,10],[2,15],[-20,13]],'#1c262e');shape(c,[[5,-13],[17,-9],[19,0],[17,9],[5,13],[8,0]],'#3d5866');box(c,-13,-10,17,20,paint,6);line(c,-11,-7,1,-7,'#ffffff',1.4);
 for(const s of [-1,1]){shape(c,[[-24,s*17],[-10,s*14.5],[-13,s*12],[-25,s*13.6]],'#1c262e');shape(c,[[25,s*5],[37,s*3.4],[36,s*9],[27,s*10.5]],'#22292e');line(c,22,s*13,33,s*12,'#d9dede',1.2);shape(c,[[31,s*16.5],[37.5,s*13],[35,s*10.8],[29,s*13.6]],lens(p,1,s,'#fff8dc'));box(c,-L+1.2,s*10-4,3,8,lens(p,-1,s,'#ff4c3b'),1);}
 for(let i=0;i<4;i++)box(c,-34+i*3.6,-7,2,14,'#2a3238',1);box(c,-L-1.5,-17,4.4,34,'#242b30',1.5);box(c,-L-.8,-17,1.2,34,'#69757c',0);for(const s of [-1,1])dot(c,-L+1.5,s*3,1.6,'#0e1114');
 if(p.podfather){shape(c,[[-30,-1.6],[38,-1.6],[38,1.6],[-30,1.6]],'#c9a24a');words(c,'P',-4.5,.4,9,'#c9a24a','italic 900');}
 c.restore();
}
// It was built to sell 99s. It is enormous, slow to turn, and very hard to hurt.
export function drawIceCreamVan(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);const x=47,y=22;if(!c.night)box(c,-x+5,-y+8,94,44,'#14271d50',8);
 for(const u of [-28,29])for(const s of [-1,1])box(c,u-9,s*y-3.5,18,7,'#1b2024',2);
 box(c,-x,-y,94,44,'#9c241e',9);box(c,-x+1.5,-y+1.5,91,41,p.color||'#d8382e',8);box(c,-x+3,-y+3,62,38,'#f4efe2',5);box(c,-x+3,-y+3,62,3,'#ffffff',2);
 // Pink and white stripes down both edges, like an awning.
 for(let i=0;i<8;i++)for(const s of [-1,1])box(c,-x+4+i*7.6,s*(y-5.5)-2.5,7.6,5,i%2?'#f6a9c0':'#ffffff',0);
 shape(c,[[21,-y+5],[33,-y+7],[35,0],[33,y-7],[21,y-5],[23,0]],'#30434f');line(c,24,-y+8,31,-y+9,'#8fb3c2',1.6);
 box(c,36,-13,8,26,'#c23027',3);
 // The cone on the roof has seen better days.
 const k=1-(p.hp??100)/100;c.save();c.translate(-12,0);c.rotate(k*.9*Math.sin(3+k*4));oval(c,4,3,26,11,'#00000026');shape(c,[[26,0],[-4,-10],[-4,10]],'#d9a05a');for(let i=0;i<4;i++){line(c,-2+i*6,-9+i*2,2+i*6,9-i*2-1,'#b57f3e',1);line(c,-2+i*6,9-i*2,2+i*6,-9+i*2+1,'#b57f3e',1);}dot(c,-8,0,11.5,'#e9e0d0');dot(c,-9,-1,10.6,'#fffaf0');dot(c,-13,-2,6.4,'#f6a9c0');if(k<.55)box(c,-16,2,15,3.4,'#6b4029',1);c.restore();
 for(const s of [-1,1]){box(c,41,s*14-3.4,4.6,6.8,lens(p,1,s,'#fff1c6'),1.5);box(c,-x+.6,s*15-3,3,6,lens(p,-1,s,'#ff5642'),1);}
 box(c,-x-.8,-6,2.6,12,'#ecd088',0);c.restore();
}
// A farm pickup: cab at the front, a flat bed with things sliding about in it.
export function drawPickup(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);const paint=p.color||'#4f6f8c';if(!c.night)box(c,-43+5,-19+7,86,38,'#14271d50',7);
 for(const u of [-27,27])for(const s of [-1,1])box(c,u-9,s*18-3.4,18,6.8,'#15191d',2);
 box(c,-43,-19,86,38,'#26323b',6);box(c,-42,-18,84,36,paint,5);box(c,-40,-15,37,30,'#2b3136',2);for(let i=0;i<5;i++)line(c,-38,-12+i*6,-5,-12+i*6,'#454e55',1.4);
 // A hay bale, a spare wheel and somebody's shovel.
 box(c,-37,-12,16,12,'#d8b75e',1.5);line(c,-33,-12,-33,0,'#a98a3b',1.2);line(c,-26,-12,-26,0,'#a98a3b',1.2);dot(c,-14,6,7.4,'#17191d');dot(c,-14,6,3.4,'#8b979f');line(c,-37,10,-21,7,'#8a6239',2);
 shape(c,[[12,-15],[21,-13],[23,0],[21,13],[12,15],[14,0]],'#2f4552');shape(c,[[-1,-14],[-4,-12],[-4,12],[-1,14]],'#2f4552');box(c,-1,-14,14,28,paint,3);line(c,1,-11,11,-11,'#ffffff66',1.4);
 for(const s of [-1,1]){line(c,-41,s*16.6,-4,s*16.6,'#ffffff55',1.2);box(c,38,s*12.5-3.4,4.4,6.8,lens(p,1,s,'#fff1c6'),1);box(c,-42.6,s*14-2.6,2.6,5.2,lens(p,-1,s,'#ff5642'),1);}
 box(c,40,-9,4,18,'#c9d0d4',1);for(let i=-2;i<3;i++)line(c,41,i*3.2,43.4,i*3.2,'#3a444b',1);c.restore();
}
// The other thing he owns. American, black, loud, and covered in his own name,
// with a snow plough on the front because it is that sort of evening.
export function drawMuscle(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);const gold='#e2b23f',dark='#17191e';if(!c.night)box(c,-50+5,-21+8,100,42,'#14271d58',9);
 // Fat at the back, slightly less fat at the front, gold rims all round.
 for(const [u,l,w] of [[-29,23,22.4],[22,19,21.2]])for(const s of [-1,1]){box(c,u-l/2,s*w-4,l,8,'#0d0f12',2.4);box(c,u-l/2+5,s*w-1.6,l-10,3.2,gold,1);}
 // The plough, on two stout arms.
 for(const s of [-1,1])line(c,36,s*10,45,s*11,'#4a545b',4);
 shape(c,[[41,-24],[45,-25],[54,-3],[54,3],[45,25],[41,24],[47,2],[47,-2]],'#8a6a1c');shape(c,[[42.6,-22.6],[45,-23],[52.6,-2.6],[52.6,2.6],[45,23],[42.6,22.6],[48.6,2],[48.6,-2]],'#f2c230');
 for(const s of [-1,1])for(const k of [.18,.44,.7]){const x=44+k*8,y=s*(22-k*20);shape(c,[[x-1.6,y+s*2.4],[x+2,y+s*1.4],[x+3.6,y-s*2],[x,y-s*1]],'#1b1d22');}
 // Coke-bottle sides and a long, long bonnet.
 const body=()=>{c.beginPath();c.moveTo(-50,-16);c.quadraticCurveTo(-49,-20.5,-40,-20.8);c.quadraticCurveTo(-24,-22,-12,-19.4);c.quadraticCurveTo(6,-17.8,20,-19.4);c.quadraticCurveTo(34,-20,39,-16);c.quadraticCurveTo(41.6,-8,41.6,0);c.quadraticCurveTo(41.6,8,39,16);c.quadraticCurveTo(34,20,20,19.4);c.quadraticCurveTo(6,17.8,-12,19.4);c.quadraticCurveTo(-24,22,-40,20.8);c.quadraticCurveTo(-49,20.5,-50,16);c.closePath();};
 body();c.fillStyle='#050607';c.fill();c.save();c.clip();c.translate(-.5,-1);c.fillStyle=p.color||dark;c.fillRect(-50,-21,92,42);
 // Flames licking back from the grille: red, then orange, then gold.
 for(const [k,col] of [[1,'#c9281f'],[.8,'#f0742a'],[.56,'#ffd257']])for(const s of [-1,1]){c.fillStyle=col;c.beginPath();c.moveTo(42,s*4);c.quadraticCurveTo(28,s*5,42-34*k,s*7);c.quadraticCurveTo(28,s*8.6,42-24*k,s*11);c.quadraticCurveTo(26,s*11.6,42-52*k,s*15.4);c.quadraticCurveTo(24,s*15.6,42-30*k,s*19);c.lineTo(42,s*20);c.closePath();c.fill();}
 for(const s of [-1,1]){box(c,-50,s*4.6-1.5,38,3,gold,0);}c.restore();body();c.strokeStyle=gold;c.lineWidth=1.1;c.stroke();
 // Glass, and a roof with his initial on it.
 shape(c,[[10,-15],[-1,-13.4],[-4,0],[-1,13.4],[10,15],[13.6,0]],'#0c1116');shape(c,[[8.6,-13],[1,-11.6],[-1.4,0],[1,11.6],[8.6,13],[11.6,0]],'#40606e');line(c,3,-9,8,-10,'#a9cdd6',1.2);
 shape(c,[[-23,-13],[-33,-15],[-35,0],[-33,15],[-23,13]],'#0c1116');shape(c,[[-25,-11],[-32,-12.6],[-33.4,0],[-32,12.6],[-25,11]],'#2f4752');
 box(c,-24,-13.4,23,26.8,p.color||dark,5);box(c,-24,-13.4,23,26.8,'#ffffff0e',5);dot(c,-12.5,0,9.8,gold);dot(c,-12.5,0,8.2,'#17191e');c.save();c.translate(-12.5,0);c.rotate(Math.PI/2);words(c,'P',0,1.8,12,gold,'italic 900');shape(c,[[-4.6,-4.2],[-4.6,-7.6],[-2.2,-5.6],[0,-8.4],[2.2,-5.6],[4.6,-7.6],[4.6,-4.2]],'#ffe08a');c.restore();
 // Chrome lungs coming up through the bonnet.
 box(c,17,-7,17,14,'#2a2f34',2);box(c,18,-6,15,12,'#aeb8bd',2);for(let i=0;i<4;i++)line(c,20+i*3.4,-5,20+i*3.4,5,'#5d686e',1.2);box(c,29.6,-5.2,4.4,10.4,'#c9281f',1.4);line(c,19,-4.6,31,-4.6,'#f2f6f7',1);
 // Side pipes, a wing, and his name for whoever is behind him.
 for(const s of [-1,1]){line(c,-20,s*20.4,14,s*18.6,'#59646b',3.4);line(c,-20,s*20.2,14,s*18.4,'#dfe6e8',1.5);box(c,38.4,s*11.5-3.4,3.4,6.8,lens(p,1,s,'#fff1c6'),1.4);box(c,-50.4,s*12-4.4,2.8,8.8,lens(p,-1,s,'#ff4632'),1);}
 box(c,-51,-21,7.4,42,'#0a0c0f',2);box(c,-50.4,-20.4,6,40.8,gold,1.6);c.save();c.translate(-47.4,0);c.rotate(Math.PI/2);words(c,'PODFATHER',0,.3,5,'#17191e');c.restore();
 c.restore();
}
// Somebody has had this on hire since Friday.
export function drawBoxVan(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);const paint=p.color||'#e7e2d3';if(!c.night)box(c,-59+6,-24+9,118,48,'#14271d58',5);
 for(const [u,l] of [[-38,20],[40,18]])for(const s of [-1,1])box(c,u-l/2,s*22-3.6,l,7.2,'#15191d',2);
 box(c,30,-20,29,40,'#7e8a90',6);box(c,31,-19,27,38,'#f3efe6',6);shape(c,[[42,-15],[51,-13],[53,0],[51,13],[42,15],[44,0]],'#2f4552');line(c,45,-11,50,-10,'#8fb3c2',1.5);
 box(c,-59,-24,90,48,'#9a968a',2);box(c,-58,-23,88,46,paint,2);box(c,-58,-23,88,3,'#ffffff88',1);for(let i=1;i<6;i++)line(c,-58+i*14.6,-22,-58+i*14.6,22,'#c9c3b2',1);
 c.save();c.translate(-14,0);box(c,-31,-10,62,20,'#1f6f5c',2);words(c,'NENE REMOVALS',0,-2.4,6.4,'#fff');words(c,'WE MOVE ANYTHING',0,5,4.6,'#ffd257');c.restore();
 for(const s of [-1,1]){box(c,54,s*14-3.6,4.4,7.2,lens(p,1,s,'#fff1c6'),1);box(c,-59.4,s*18-2.8,2.6,5.6,lens(p,-1,s,'#ff5642'),1);line(c,44,s*20,47,s*25,'#23292e',2.4);}
 line(c,-59,0,-56,0,'#6f6b60',1.6);c.restore();
}
// It has been to Hunstanton eleven times. This is not one of those times.
export function drawCaravan(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);if(!c.night)box(c,-38+5,-22+8,76,44,'#14271d50',8);if(p.on)line(c,36,0,48,0,'#59636a',3.4);else line(c,36,0,45,5,'#59636a',3.4);
 for(const s of [-1,1])box(c,-9,s*21-3.4,17,6.8,'#15191d',2);const hurt=1-(p.hp??60)/60;
 box(c,-38,-22,76,44,'#a9a390',10);box(c,-37,-21,74,42,p.color||'#efe9da',9);box(c,-37,9,74,5,'#c7793b',1);box(c,-37,-14,74,5,'#c7793b',1);box(c,-37,-8.4,74,2,'#7a4a26',0);
 box(c,-12,-7,20,14,'#d6d0bf',2);box(c,-10,-5,16,10,'#8fb3c2',1.5);line(c,-8,-3,0,-3,'#dff0f5',1.4);shape(c,[[27,-16],[33,-13],[35,0],[33,13],[27,16],[29,0]],'#3d5866');box(c,18,-17,6,6,'#8b979f',1);
 dot(c,-25,0,5,'#d6d0bf');dot(c,-25,0,3.4,'#9aa4aa');if(hurt>.3){shape(c,[[-37,-20],[-22,-18],[-28,-9],[-38,-7]],'#4a3c2e');line(c,-30,14,-14,17,'#5a4a38',2);}if(!p.on){shape(c,[[8,-21],[24,-12],[14,-5],[5,-14]],'#3b2f25');shape(c,[[-20,12],[-6,7],[-2,20],[-18,21]],'#3b2f25');box(c,-4,24,12,6,'#c7d7dd',1);box(c,14,-30,10,8,'#b8433c',1);}
 for(const s of [-1,1])box(c,-38.4,s*16-2.6,2.4,5.2,'#ff5642',1);c.restore();
}
// Their numbers, sprayed on the roof an hour ago.
export function roofNumber(c,p){c.save();c.translate(p.x,p.y);c.rotate(p.a);const x={pickup:6,boxvan:20,van:6}[p.model]??-4;dot(c,x,0,8.6,'#f3efe2');c.translate(x,0);c.rotate(Math.PI/2);words(c,String(p.no),0,.6,10,'#1b2024');c.restore();}
// ---- Gertrude 2.0 -------------------------------------------------------------
function tyre(c,x,y,turn){
 c.save();c.translate(x,y);c.rotate(turn);box(c,-17,-8.6,34,17.2,'#0c0f11',4);box(c,-16,-7.6,32,15.2,'#1d2226',3.5);
 // Knobbles: two rows of blocks, and big lugs over the shoulder.
 for(let i=0;i<6;i++){box(c,-15+i*5.2,-6+(i%2)*1.4,3.6,5,'#353d43',1);box(c,-15+i*5.2,.6+(i%2)*1.4,3.6,5,'#353d43',1);for(const s of [-1,1])box(c,-15.4+i*5.2,s*8.6-1.4,3.4,2.8,'#2a3136',.8);}
 box(c,-16,-1,32,1.6,'#0c0f11',0);c.restore();
}
const pipe=(c,pts,w=3.4)=>{const run=k=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();};c.lineCap=c.lineJoin='round';c.strokeStyle='#14181b';c.lineWidth=w+1.8;run();c.strokeStyle='#4c565e';c.lineWidth=w;run();c.save();c.translate(-.5,-.8);c.strokeStyle='#97a3ab';c.lineWidth=w*.3;run();c.restore();};
// body paints the ordinary Gertrude at the origin; everything else goes under
// and over her. lamps runs from 0 to 1.
export function drawBeast(c,p,body,{lamps=0,steer=0,shadow=true}={}){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);if(shadow){c.save();c.globalAlpha*=.42;box(c,-44+9,-31+13,92,62,'#0f1a1f',14);c.restore();}
 // Axles and springs, because there is now daylight underneath her.
 for(const x of [-27,27]){line(c,x,-24,x,24,'#30383e',5);for(const s of [-1,1])for(let i=0;i<3;i++)line(c,x-4,s*(15+i*2.2),x+4,s*(16+i*2.2),'#e0b133',1.4);}
 for(const x of [-27,27])for(const s of [-1,1])tyre(c,x,s*25.5,x>0?steer:0);
 c.save();c.scale(1.02,1.04);body(c,{x:0,y:0,a:0});c.restore();
 // Arches wide enough to park under.
 for(const x of [-27,27])for(const s of [-1,1]){c.save();c.translate(x,s*18);c.scale(1,s);shape(c,[[-17,-2.4],[-14,4.4],[-8,6.6],[8,6.6],[14,4.4],[17,-2.4]],'#1f2529');line(c,-13.4,4,-8,5.8,'#6a757c',1);line(c,-8,5.8,8,5.8,'#6a757c',1);for(const u of [-11,-4,4,11])dot(c,u,1.6,1,'#98a4ab');c.restore();}
 // A ram on the front and the cage around the lot.
 shape(c,[[42,-18],[51,-12],[53,0],[51,12],[42,18],[45,0]],'#20272b');shape(c,[[43.6,-15],[49.6,-10],[51.2,0],[49.6,10],[43.6,15],[46,0]],'#48535a');for(const y of [-10,-3.4,3.4,10])line(c,46,y,50.4-Math.abs(y)*.1,y,'#8d99a0',1.3);
 for(const s of [-1,1]){pipe(c,[[45,s*13],[33,s*20.5],[-34,s*20.5],[-43,s*13]]);pipe(c,[[33,s*20.5],[19,s*13.5],[-22,s*13.5],[-34,s*20.5]],2.8);pipe(c,[[4,s*20.5],[4,s*13.5]],2.8);pipe(c,[[45,s*7],[19,s*9]],2.6);}
 pipe(c,[[-43,-13],[-43,13]]);pipe(c,[[-22,-13.5],[-22,13.5]],2.8);pipe(c,[[4,-13.5],[4,13.5]],2.8);pipe(c,[[-22,-13.5],[4,13.5]],2.4);pipe(c,[[-22,13.5],[4,-13.5]],2.4);
 for(const [x,y] of [[33,20.5],[-34,20.5],[19,13.5],[-22,13.5],[4,20.5],[4,13.5]])for(const s of [-1,1]){dot(c,x,s*y,2.7,'#14181b');dot(c,x-.3,s*y-.4,1.7,'#a86a3a');}
 // The row of off-road floodlights, right across the roof.
 box(c,16,-20,5.4,40,'#14181b',2);for(let i=0;i<6;i++){const y=-16.5+i*6.6;dot(c,20.5,y,3.7,'#0f1214');dot(c,20.9,y,2.9,lamps>.05?'#fffbe6':'#cdb35a');if(lamps<=.05){line(c,19.6,y-1.4,22,y+1.4,'#f3e3a0',.8);}}
 if(lamps>.02){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=lamps;for(let i=0;i<6;i++){const y=-16.5+i*6.6,g=c.createRadialGradient(22,y,0,22,y,17);g.addColorStop(0,'rgba(255,250,224,.95)');g.addColorStop(.3,'rgba(255,236,170,.4)');g.addColorStop(1,'rgba(255,224,140,0)');c.fillStyle=g;c.beginPath();c.arc(22,y,17,0,TAU);c.fill();}
  const beam=c.createLinearGradient(24,0,330,0);beam.addColorStop(0,'rgba(255,246,210,.42)');beam.addColorStop(.35,'rgba(255,244,205,.17)');beam.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=beam;c.beginPath();c.moveTo(24,-19);c.lineTo(330,-128);c.lineTo(330,128);c.lineTo(24,19);c.closePath();c.fill();c.restore();}
 c.restore();
}
// Under a big sheet. You would never guess.
export function drawSheet(c,x,y,a=Math.PI/2){
 c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#00000034';c.beginPath();c.ellipse(5,6,57,37,0,0,TAU);c.fill();
 const edge=[];for(let i=0;i<=40;i++){const t=i/40*TAU,q=Math.cos(t),r=Math.sin(t),k=1+Math.sin(i*2.1)*.022+Math.sin(i*5.3)*.014;edge.push([Math.sign(q)*Math.abs(q)**.5*54*k,Math.sign(r)*Math.abs(r)**.5*33*k]);}
 shape(c,edge,'#8d8776');c.save();c.scale(.965,.95);shape(c,edge,'#cfc8b4');c.restore();
 // What is underneath is trying to be recognised: four wheels, a cage, a row of lamps.
 c.save();c.globalAlpha=.6;for(const u of [-27,27])for(const s of [-1,1]){oval(c,u,s*23,17,8,'#e2dcca');oval(c,u+2,s*23+3,14,4,'#aca590');}box(c,-32,-17,54,34,'#ddd6c4',9);box(c,-20,-13,24,26,'#e9e3d3',6);for(let i=0;i<6;i++)dot(c,18,-16.5+i*6.6,3.7,'#f1ecdf');c.restore();
 c.strokeStyle='#a39c88';c.lineWidth=1.5;c.lineCap='round';for(const [q,r,u,v,n,m] of [[-48,-20,-36,-10,-30,-22],[-46,18,-34,12,-26,24],[12,-26,2,-16,-6,-26],[34,-14,44,-4,48,-18],[38,24,30,12,44,8],[-12,26,-8,16,4,24],[24,0,32,4,46,2],[-50,2,-40,0,-34,5]]){c.beginPath();c.moveTo(q,r);c.quadraticCurveTo(u,v,n,m);c.stroke();}
 c.restore();
}
