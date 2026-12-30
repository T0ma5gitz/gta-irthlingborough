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
 if(!c.night&&!p.bodyOnly)box(c,-L+5,-W+7,84,40,'#14271d50',9);
 if(!p.bodyOnly)for(const [x,l] of [[-26,17],[25,14]])for(const s of [-1,1])box(c,x-l/2,s*(W-1)-2.6,l,5.2,'#15191d',2);
 // Pinched at the waist, wide at the back.
 c.beginPath();c.moveTo(-L,-W+3);c.quadraticCurveTo(-L+4,-W-.5,-24,-W);c.quadraticCurveTo(-6,-W+3.4,8,-W+2.6);c.quadraticCurveTo(28,-W-.5,36,-W+4);c.quadraticCurveTo(L+1,-10,L,0);c.quadraticCurveTo(L+1,10,36,W-4);c.quadraticCurveTo(28,W+.5,8,W-2.6);c.quadraticCurveTo(-6,W-3.4,-24,W);c.quadraticCurveTo(-L+4,W+.5,-L,W-3);c.closePath();c.fillStyle='#b9bfc1';c.fill();c.save();c.clip();c.translate(-.6,-1.2);c.fillStyle=paint;c.fillRect(-L,-W,84,38);c.restore();c.strokeStyle='#59636a';c.lineWidth=1;c.stroke();
 shape(c,[[-20,-13],[2,-15],[19,-10],[21,0],[19,10],[2,15],[-20,13]],'#1c262e');shape(c,[[5,-13],[17,-9],[19,0],[17,9],[5,13],[8,0]],'#3d5866');box(c,-13,-10,17,20,paint,6);line(c,-11,-7,1,-7,'#ffffff',1.4);
 for(const s of [-1,1]){shape(c,[[-24,s*17],[-10,s*14.5],[-13,s*12],[-25,s*13.6]],'#1c262e');shape(c,[[25,s*5],[37,s*3.4],[36,s*9],[27,s*10.5]],'#22292e');line(c,22,s*13,33,s*12,'#d9dede',1.2);shape(c,[[31,s*16.5],[37.5,s*13],[35,s*10.8],[29,s*13.6]],lens(p,1,s,'#fff8dc'));box(c,-L+1.2,s*10-4,3,8,lens(p,-1,s,'#ff4c3b'),1);}
 for(let i=0;i<4;i++)box(c,-34+i*3.6,-7,2,14,'#2a3238',1);if(!p.bodyOnly){box(c,-L-1.5,-17,4.4,34,'#242b30',1.5);box(c,-L-.8,-17,1.2,34,'#69757c',0);}for(const s of [-1,1])dot(c,-L+1.5,s*3,1.6,'#0e1114');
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
const muscleOutline=c=>{c.beginPath();c.moveTo(-50,-16);c.quadraticCurveTo(-49,-20.5,-40,-20.8);c.quadraticCurveTo(-24,-22,-12,-19.4);c.quadraticCurveTo(6,-17.8,20,-19.4);c.quadraticCurveTo(34,-20,39,-16);c.quadraticCurveTo(41.6,-8,41.6,0);c.quadraticCurveTo(41.6,8,39,16);c.quadraticCurveTo(34,20,20,19.4);c.quadraticCurveTo(6,17.8,-12,19.4);c.quadraticCurveTo(-24,22,-40,20.8);c.quadraticCurveTo(-49,20.5,-50,16);c.closePath();};
const GOLD='#e2b23f',BLACK='#17191e';
// The plough, on two stout arms.
function plough(c){
 for(const s of [-1,1])line(c,36,s*10,45,s*11,'#4a545b',4);
 shape(c,[[41,-24],[45,-25],[54,-3],[54,3],[45,25],[41,24],[47,2],[47,-2]],'#8a6a1c');shape(c,[[42.6,-22.6],[45,-23],[52.6,-2.6],[52.6,2.6],[45,23],[42.6,22.6],[48.6,2],[48.6,-2]],'#f2c230');
 for(const s of [-1,1])for(const k of [.18,.44,.7]){const x=44+k*8,y=s*(22-k*20);shape(c,[[x-1.6,y+s*2.4],[x+2,y+s*1.4],[x+3.6,y-s*2],[x,y-s*1]],'#1b1d22');}
}
// Coke-bottle sides, a long, long bonnet, and flames licking back from the grille.
function muscleBody(c,p){
 muscleOutline(c);c.fillStyle='#050607';c.fill();c.save();c.clip();c.translate(-.5,-1);c.fillStyle=p.color||BLACK;c.fillRect(-50,-21,92,42);
 for(const [k,col] of [[1,'#c9281f'],[.8,'#f0742a'],[.56,'#ffd257']])for(const s of [-1,1]){c.fillStyle=col;c.beginPath();c.moveTo(42,s*4);c.quadraticCurveTo(28,s*5,42-34*k,s*7);c.quadraticCurveTo(28,s*8.6,42-24*k,s*11);c.quadraticCurveTo(26,s*11.6,42-52*k,s*15.4);c.quadraticCurveTo(24,s*15.6,42-30*k,s*19);c.lineTo(42,s*20);c.closePath();c.fill();}
 for(const s of [-1,1]){box(c,-50,s*4.6-1.5,38,3,GOLD,0);}c.restore();muscleOutline(c);c.strokeStyle=GOLD;c.lineWidth=1.1;c.stroke();
 // Glass, and a roof with his initial on it.
 shape(c,[[10,-15],[-1,-13.4],[-4,0],[-1,13.4],[10,15],[13.6,0]],'#0c1116');shape(c,[[8.6,-13],[1,-11.6],[-1.4,0],[1,11.6],[8.6,13],[11.6,0]],'#40606e');line(c,3,-9,8,-10,'#a9cdd6',1.2);
 shape(c,[[-23,-13],[-33,-15],[-35,0],[-33,15],[-23,13]],'#0c1116');shape(c,[[-25,-11],[-32,-12.6],[-33.4,0],[-32,12.6],[-25,11]],'#2f4752');
 box(c,-24,-13.4,23,26.8,p.color||BLACK,5);box(c,-24,-13.4,23,26.8,'#ffffff0e',5);dot(c,-12.5,0,9.8,GOLD);dot(c,-12.5,0,8.2,'#17191e');c.save();c.translate(-12.5,0);c.rotate(Math.PI/2);words(c,'P',0,1.8,12,GOLD,'italic 900');shape(c,[[-4.6,-4.2],[-4.6,-7.6],[-2.2,-5.6],[0,-8.4],[2.2,-5.6],[4.6,-7.6],[4.6,-4.2]],'#ffe08a');c.restore();
}
// Chrome lungs coming up through the bonnet.
function lungs(c){box(c,17,-7,17,14,'#2a2f34',2);box(c,18,-6,15,12,'#aeb8bd',2);for(let i=0;i<4;i++)line(c,20+i*3.4,-5,20+i*3.4,5,'#5d686e',1.2);box(c,29.6,-5.2,4.4,10.4,'#c9281f',1.4);line(c,19,-4.6,31,-4.6,'#f2f6f7',1);}
function muscleLamps(c,p){for(const s of [-1,1]){box(c,38.4,s*11.5-3.4,3.4,6.8,lens(p,1,s,'#fff1c6'),1.4);box(c,-50.4,s*12-4.4,2.8,8.8,lens(p,-1,s,'#ff4632'),1);}}
function plate(c,text){c.save();c.translate(-47.4,0);c.rotate(Math.PI/2);words(c,text,0,.3,5,'#17191e');c.restore();}
export function drawMuscle(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);if(!c.night)box(c,-50+5,-21+8,100,42,'#14271d58',9);
 // Fat at the back, slightly less fat at the front, gold rims all round.
 for(const [u,l,w] of [[-29,23,22.4],[22,19,21.2]])for(const s of [-1,1]){box(c,u-l/2,s*w-4,l,8,'#0d0f12',2.4);box(c,u-l/2+5,s*w-1.6,l-10,3.2,GOLD,1);}
 plough(c);muscleBody(c,p);lungs(c);
 // Side pipes, a wing, and his name for whoever is behind him.
 for(const s of [-1,1]){line(c,-20,s*20.4,14,s*18.6,'#59646b',3.4);line(c,-20,s*20.2,14,s*18.4,'#dfe6e8',1.5);}muscleLamps(c,p);
 box(c,-51,-21,7.4,42,'#0a0c0f',2);box(c,-50.4,-20.4,6,40.8,GOLD,1.6);plate(c,'PODFATHER');
 c.restore();
}
// ---- The Podmobile: both of them, one inside the other ---------------------------------
// When each part goes on, out of a whole change. Coming back they go in reverse.
export const POD_PARTS={drop:[0,.1],rear:[.07,.23],front:[.17,.33],skin:[.3,.7],pipes:[.5,.64],lungs:[.6,.74],wing:[.68,.85],plough:[.77,.96]};
const stage=(k,id)=>{const [a,b]=POD_PARTS[id],u=Math.max(0,Math.min(1,(k-a)/(b-a)));return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,past=u=>u<=0||u>=1?u:u+Math.sin(u*Math.PI)*.34*u;
export function drawPodmobile(c,p,k=0){
 const q={...p,color:undefined,podfather:true};if(k<=0){drawSupercar(c,q);return;}
 const f=Object.fromEntries(Object.keys(POD_PARTS).map(id=>[id,stage(k,id)]));c.save();c.translate(p.x,p.y);c.rotate(p.a);
 if(!c.night)box(c,mix(-37,-45,f.skin),mix(-13,-13,f.skin),mix(84,100,f.skin),mix(40,42,f.skin),'#14271d54',9);
 // Out they come: long, fat, and gold in the middle.
 for(const [id,x0,x1,l0,l1,w1] of [['rear',-26,-29,17,23,22.4],['front',25,22,14,19,21.2]])for(const s of [-1,1]){const u=past(f[id]),x=mix(x0,x1,u),l=mix(l0,l1,u),w=mix(19,w1,u),h=mix(5.2,8,u);box(c,x-l/2,s*w-h/2,l,h,'#0d0f12',2.4);if(f[id]>.3)box(c,x-l/2+5,s*w-1.6*f[id],l-10,3.2*f[id],GOLD,1);}
 if(f.plough>0){c.save();c.translate(-(1-past(f.plough))*24,0);plough(c);c.restore();}
 // One coat gives way to the other, nose first, a panel at a time.
 const seam=mix(58,-68,f.skin),bare=f.skin<=0,done=f.skin>=1;
 if(!done){c.save();if(!bare){c.beginPath();c.rect(-90,-60,seam+90,120);c.clip();}drawSupercar(c,{...q,x:0,y:0,a:0,bodyOnly:true});c.restore();}
 if(!bare){c.save();if(!done){c.beginPath();c.rect(seam,-60,200,120);c.clip();}muscleBody(c,q);muscleLamps(c,q);c.restore();}
 if(!bare&&!done){
  c.save();muscleOutline(c);c.clip();
  for(let i=0;i<4;i++)for(let n=0;n<7;n++){const at=seam-7+i*6.4,turn=Math.max(0,Math.min(1,(i+.5)/4+Math.sin(n*2.3+i)*.16)),w=5.8*Math.abs(Math.cos(turn*Math.PI)),y=-21+n*6;box(c,at-w/2,y+.3,w,5.4,turn>.5?(Math.abs(y+3)<9&&seam>0?'#d9572a':'#24272e'):'#eceae4',.6);line(c,at-w/2,y+.6,at-w/2,y+5.4,GOLD,.8);}
  line(c,seam+18,-21,seam+18,21,'#ffe7a0aa',1.6);c.restore();
 }
 if(f.pipes>0)for(const s of [-1,1]){const u=f.pipes,a=mix(-3,-20,u),b=mix(-3,14,u);line(c,a,s*20.4,b,s*18.6,'#59646b',3.4);line(c,a,s*20.2,b,s*18.4,'#dfe6e8',1.5);}
 if(f.lungs>0){const u=past(f.lungs);c.save();c.translate(25.5,0);c.scale(u,u);c.translate(-25.5,0);lungs(c);c.restore();}
 // The wing: back a little, then out at both ends.
 const w=f.wing,wide=mix(17,21,Math.max(0,w*1.6-.6)),x=mix(-43.5,-51,Math.max(0,Math.min(1,(f.skin-.72)/.28)));if(w<1)for(const s of [-1,1])line(c,-41,s*9,x+3,s*9,'#59646b',2);
 box(c,x,-wide,mix(4.4,7.4,w),wide*2,'#0a0c0f',2);if(w>0){c.save();c.globalAlpha*=w;box(c,x+.6,-wide+.6,mix(3.2,6,w),wide*2-1.2,GOLD,1.6);if(w>=1)plate(c,'PODMOBILE');c.restore();}
 c.restore();
}
// ---- The Podillac. The other two are gone, and a man in his position needs a car -------
// Long bonnet, separate wings, white walls, sixteen pipes and something on the roof.
export function drawPodillac(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);const wine=p.color||'#6d1426',dark='#3c0a15',cream='#f1e6cc',gold='#d9ae4b';if(!c.night)box(c,-53+5,-20+8,106,40,'#14271d58',12);
 // White walls, all the way round, and one more on the back.
 for(const u of [-31,31])for(const s of [-1,1]){box(c,u-10,s*19.4-3.6,20,7.2,'#101214',2.6);box(c,u-8,s*21.2-.8,16,1.6,'#f7f3e8',.8);}
 // Running boards.
 for(const s of [-1,1]){box(c,-20,s*17.6-2.8,40,5.6,'#1b1d21',1);for(let i=0;i<4;i++)line(c,-17,s*(15.8+i*1.2),17,s*(15.8+i*1.2),'#8f999e',.5);}
 // The wings: a big sweep over each wheel.
 for(const s of [-1,1]){for(const [k,u] of [[dark,0],[wine,1]]){c.fillStyle=k;c.beginPath();c.moveTo(51-u,s*9);c.bezierCurveTo(52-u,s*(19-u),40,s*(21.6-u),27,s*(21-u));c.quadraticCurveTo(14,s*(19.6-u),9,s*14);c.lineTo(24,s*9);c.closePath();c.fill();c.beginPath();c.moveTo(-12,s*13);c.bezierCurveTo(-16,s*(21-u),-28,s*(22.4-u),-38,s*(20.6-u));c.quadraticCurveTo(-48,s*(17-u),-49+u,s*9);c.lineTo(-20,s*8);c.closePath();c.fill();}line(c,44,s*15.4,26,s*18.2,'#ffffff55',1.4);line(c,-24,s*18.6,-38,s*17.4,'#ffffff44',1.4);}
 // A bonnet you could land something on.
 shape(c,[[4,-13.4],[46,-8],[50,-6],[50,6],[46,8],[4,13.4]],dark);shape(c,[[4,-12.4],[45,-7],[49,-5],[49,5],[45,7],[4,12.4]],wine);
 // Boot, and the spare on top of it.
 shape(c,[[-30,-13],[-46,-10.5],[-52.5,-6],[-52.5,6],[-46,10.5],[-30,13]],dark);shape(c,[[-30,-12],[-45.4,-9.6],[-51.4,-5.4],[-51.4,5.4],[-45.4,9.6],[-30,12]],wine);
 dot(c,-42.6,0,8.4,'#101214');dot(c,-42.6,0,6.4,'#f7f3e8');dot(c,-42.6,0,4.2,wine);dot(c,-42.6,0,1.9,gold);
 // Eight a side, and none of them quiet.
 for(const s of [-1,1])for(let i=0;i<8;i++){const x=16+i*3.5;line(c,x,s*4.4,x-3,s*(12.4-i*.35),'#5d686e',2.4);line(c,x,s*4.4,x-3,s*(12.4-i*.35),'#e4eaec',1.2);dot(c,x-3.2,s*(12.9-i*.35),1.3,'#15181b');}
 box(c,13,-5,31,10,'#30363b',2);box(c,14,-4,29,8,'#b9c2c6',1.6);for(let i=0;i<8;i++)line(c,16+i*3.5,-3.4,16+i*3.5,3.4,'#6a757b',1);box(c,24,-3.4,11,6.8,gold,1.6);line(c,26,0,33,0,'#7a5b17',1.4);
 // The cabin: cream roof, narrow glass, no questions.
 box(c,-32,-14,39,28,dark,7);box(c,-31,-13.2,37,26.4,wine,6.4);shape(c,[[-1,-12],[6.4,-9.6],[7.6,0],[6.4,9.6],[-1,12],[1,0]],'#0f1519');shape(c,[[1,-10],[5.2,-8.4],[6.2,-.7],[1.8,-.7]],'#557684');shape(c,[[1,10],[5.2,8.4],[6.2,.7],[1.8,.7]],'#557684');
 for(const s of [-1,1])for(const [a,b] of [[-25,-15],[-13,-3]])box(c,a,s*12-1,b-a,2,'#0f1519',.8);oval(c,-30,0,1.7,5,'#0f1519');box(c,-27.4,-10,26,20,cream,5);box(c,-27.4,-10,26,2,'#fffaf0',2);
 // A violin. He doesn't play.
 for(const s of [-1,1])line(c,-23,s*7.6,-5,s*7.6,'#8f999e',1);for(const x of [-21,-8])line(c,x,-7.6,x,7.6,'#8f999e',1);
 const violin=(k,g)=>{c.fillStyle=k;c.beginPath();c.moveTo(-3.4+g,-1.7-g);c.lineTo(-10,-2.2-g);c.quadraticCurveTo(-12,-5-g,-14.4,-3.6-g);c.quadraticCurveTo(-16,-2.6-g,-17.4,-4.2-g);c.quadraticCurveTo(-22,-7-g,-23.6-g,-1);c.lineTo(-23.6-g,1);c.quadraticCurveTo(-22,7+g,-17.4,4.2+g);c.quadraticCurveTo(-16,2.6+g,-14.4,3.6+g);c.quadraticCurveTo(-12,5+g,-10,2.2+g);c.lineTo(-3.4+g,1.7+g);c.closePath();c.fill();};violin('#00000030',1.2);violin('#1a1b1e',.4);violin('#2b2d31',-.5);line(c,-16.4,-1,-14.6,-1,gold,1.2);line(c,-16.4,1,-14.6,1,gold,1.2);line(c,-9.4,0,-5.4,0,'#6d747a',.9);
 // Grille, bumpers, two lamps the size of dinner plates, and a pinstripe.
 box(c,46.6,-5.6,5,11.2,gold,1.6);for(let i=-2;i<3;i++)line(c,47.4,i*2,51,i*2,'#7a5b17',.9);box(c,51.4,-17,3,34,'#6d787e',1.4);box(c,52,-16.6,1.4,33.2,'#eef3f4',.7);box(c,-54.6,-14,2.6,28,'#cfd7da',1.2);
 for(const s of [-1,1]){dot(c,42.6,s*9.4,4.1,'#6d787e');dot(c,43,s*9.4,3.3,lens(p,1,s,'#fff1c6'));dot(c,-49.6,s*11.4,2,lens(p,-1,s,'#ff4632'));line(c,8,s*11,44,s*6.2,gold,.7);}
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
const part=(k,a,b)=>{const f=Math.max(0,Math.min(1,(k-a)/(b-a)));return f*f*(3-2*f);},pop=f=>f<=0?0:f>=1?1:1+2.4*(f-1)**3+1.4*(f-1)**2;
// Everything that turns an ordinary Gertrude into the other one, in the order it
// comes out: rear tyres, front tyres, cage, lights. k runs from 0 to 1.
export const FITTING={rear:[.02,.2],front:[.17,.37],cage:[.38,.8],bar:[.78,1]};
export const fitted=k=>k>=1?WHOLE:{rear:Math.max(0,Math.min(1,(k-.02)/.18)),front:Math.max(0,Math.min(1,(k-.17)/.2)),cage:part(k,...FITTING.cage),bar:Math.max(0,Math.min(1,(k-.78)/.22))};
const WHOLE={rear:1,front:1,cage:1,bar:1};
// A drum seen from above. The knobbles come up at the back, over the top and
// down at the front; fast enough, and nobody can tell one from the next.
const ROWS=14,STEP=TAU/ROWS,R=16.4;
function tyre(c,x,y,turn,roll=0,blur=0,k=1){
 if(k<=0)return;c.save();c.translate(x,y);c.rotate(turn);c.scale(k,k);box(c,-17,-8.6,34,17.2,'#0c0f11',4);box(c,-16,-7.6,32,15.2,'#1d2226',3.5);
 if(blur<1){c.save();c.globalAlpha*=1-blur;const first=((roll/R)%STEP+STEP)%STEP,n=Math.floor(roll/R/STEP);
  for(let i=-4;i<=3;i++){const a=first+i*STEP,m=Math.cos(a);if(m<.12)continue;const u=Math.sin(a)*R,l=5*m,odd=((i-n)%2+2)%2,lit=m>.86?'#434d54':m>.5?'#353d43':'#282f34';
   box(c,u-l/2,-6+odd*1.4,l,5,lit,1);box(c,u-l/2,.6+odd*1.4,l,5,lit,1);for(const s of [-1,1])box(c,u-l/2,s*8.6-1.4,l,2.8,m>.6?'#2f373c':'#23292d',.8);}
  c.restore();}
 if(blur>0){c.save();c.globalAlpha*=blur;box(c,-15.6,-9.6,31.2,19.2,'#1a1f23',4);for(const [v,h,col] of [[-7.4,2,'#2b3237'],[-4,3,'#343c42'],[2.4,3,'#343c42'],[6.4,2,'#2b3237']])box(c,-14.6,v-h/2+1,29.2,h,col,1);
  // A shimmer, so it still looks as if it is going somewhere.
  c.globalAlpha*=.5;const s=(roll*.37%26+26)%26-13;box(c,s-4,-6.4,8,12.8,'#4a545b',3);box(c,(s+26)%26-13-2,-5,4,10,'#0f1316',2);c.restore();}
 box(c,-16,-1,32,1.6,'#0c0f11',0);c.restore();
}
const along=(pts,k)=>{if(k>=1)return pts;let total=0;for(let i=1;i<pts.length;i++)total+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);let left=total*k;const out=[pts[0]];for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(left>=l){out.push(b);left-=l;continue;}out.push([a[0]+(b[0]-a[0])*left/l,a[1]+(b[1]-a[1])*left/l]);break;}return out;};
const pipe=(c,all,w=3.4,k=1)=>{if(k<=0)return;const pts=along(all,k),run=()=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();};c.lineCap=c.lineJoin='round';c.strokeStyle='#14181b';c.lineWidth=w+1.8;run();c.strokeStyle='#4c565e';c.lineWidth=w;run();c.save();c.translate(-.5,-.8);c.strokeStyle='#97a3ab';c.lineWidth=w*.3;run();c.restore();
 // Still on its way: the end of it is a bright bit of bare steel.
 if(k<1){const e=pts.at(-1);dot(c,e[0],e[1],w*.9,'#14181b');dot(c,e[0],e[1],w*.62,'#e8c27a');}};
// body paints the ordinary Gertrude at the origin, dents and all; everything else
// goes under and over her, and nothing ever happens to any of that. lamps runs
// from 0 to 1, roll is how far the wheels have been, blur is how fast.
export function drawBeast(c,p,body,{lamps=0,steer=0,shadow=true,roll=0,blur=0,fit=WHOLE}={}){
 const {rear,front,cage,bar}=fit,up=(rear+front)/2;
 c.save();c.translate(p.x,p.y);c.rotate(p.a);if(shadow&&up>0){c.save();c.globalAlpha*=.42*up;box(c,-44+9,-31+13,92,62,'#0f1a1f',14);c.restore();}
 // Axles and springs, because there is now daylight underneath her. The tyres
 // start life tucked under the arches, and do not stay there.
 for(const [x,k] of [[-27,rear],[27,front]]){if(k<=0)continue;const o=pop(k);line(c,x,-24*o,x,24*o,'#30383e',5);for(const s of [-1,1])for(let i=0;i<3;i++)line(c,x-4,s*(15+i*2.2)*o,x+4,s*(16+i*2.2)*o,'#e0b133',1.4);for(const s of [-1,1])tyre(c,x,s*(9+16.5*o),x>0?steer:0,roll,blur,.55+.45*o);}
 c.save();c.scale(1+.02*up,1+.04*up);body(c,{x:0,y:0,a:0});c.restore();
 // Arches wide enough to park under.
 for(const [x,q] of [[-27,rear],[27,front]])for(const s of [-1,1]){const k=part(q,.35,1);if(k<=0)continue;c.save();c.translate(x,s*18);c.scale(.6+.4*k,s*k);shape(c,[[-17,-2.4],[-14,4.4],[-8,6.6],[8,6.6],[14,4.4],[17,-2.4]],'#1f2529');line(c,-13.4,4,-8,5.8,'#6a757c',1);line(c,-8,5.8,8,5.8,'#6a757c',1);for(const u of [-11,-4,4,11])dot(c,u,1.6,1,'#98a4ab');c.restore();}
 // A ram on the front, and the cage unwrapping from it, back over the lot of her.
 if(cage>0){
  const ram=part(cage,0,.2),K=(a,b)=>part(cage,a,b);c.save();c.translate(42-10*(1-ram),0);c.scale(ram,.5+.5*ram);c.translate(-42,0);shape(c,[[42,-18],[51,-12],[53,0],[51,12],[42,18],[45,0]],'#20272b');shape(c,[[43.6,-15],[49.6,-10],[51.2,0],[49.6,10],[43.6,15],[46,0]],'#48535a');for(const y of [-10,-3.4,3.4,10])line(c,46,y,50.4-Math.abs(y)*.1,y,'#8d99a0',1.3);c.restore();
  for(const s of [-1,1]){pipe(c,[[45,s*13],[33,s*20.5],[-34,s*20.5],[-43,s*13]],3.4,K(.1,.7));pipe(c,[[33,s*20.5],[19,s*13.5],[-22,s*13.5],[-34,s*20.5]],2.8,K(.25,.8));pipe(c,[[4,s*20.5],[4,s*13.5]],2.8,K(.5,.66));pipe(c,[[45,s*7],[19,s*9]],2.6,K(.12,.35));}
  pipe(c,[[-43,-13],[-43,13]],3.4,K(.66,.86));pipe(c,[[-22,-13.5],[-22,13.5]],2.8,K(.7,.88));pipe(c,[[4,-13.5],[4,13.5]],2.8,K(.6,.8));pipe(c,[[-22,-13.5],[4,13.5]],2.4,K(.78,1));pipe(c,[[-22,13.5],[4,-13.5]],2.4,K(.78,1));
  for(const [x,y,at] of [[33,20.5,.3],[-34,20.5,.66],[19,13.5,.42],[-22,13.5,.72],[4,20.5,.5],[4,13.5,.62]]){const k=K(at,at+.12);if(k>0)for(const s of [-1,1]){dot(c,x,s*y,2.7*k,'#14181b');dot(c,x-.3,s*y-.4,1.7*k,'#a86a3a');}}
 }
 // The row of off-road floodlights, right across the roof.
 if(bar>0){const w=40*part(bar,0,.4);box(c,16,-w/2,5.4,w,'#14181b',2);for(let i=0;i<6;i++){const y=-16.5+i*6.6,k=bar>=1?1:pop(Math.max(0,Math.min(1,(bar-.35-i*.075)/.26)));if(k<=0)continue;dot(c,20.5,y,3.7*k,'#0f1214');dot(c,20.9,y,2.9*k,lamps>.05?'#fffbe6':'#cdb35a');if(lamps<=.05)line(c,19.6,y-1.4*k,22,y+1.4*k,'#f3e3a0',.8);}}
 if(lamps>.02&&bar>=1){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=lamps;for(let i=0;i<6;i++){const y=-16.5+i*6.6,g=c.createRadialGradient(22,y,0,22,y,17);g.addColorStop(0,'rgba(255,250,224,.95)');g.addColorStop(.3,'rgba(255,236,170,.4)');g.addColorStop(1,'rgba(255,224,140,0)');c.fillStyle=g;c.beginPath();c.arc(22,y,17,0,TAU);c.fill();}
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
