// The boys' board: a big wooden-framed thing on castors. One painter draws it
// close up while Lewis writes, and small at the back of the garage.
import {portraitOf} from './brother-look.mjs?v=131';
export const BOARD={w:1000,h:600};
const TAU=Math.PI*2,FONT='"Village Hand","Comic Sans MS",cursive';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const box=(c,x,y,w,h,k,r=3)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
// Handwriting, letter by letter. Returns where the pen is while it is moving.
function write(c,text,x,y,size,color,f,{align='center'}={}){
 if(f<=0)return null;c.save();c.font='700 '+size+'px '+FONT;c.textAlign='left';c.textBaseline='middle';c.fillStyle=color;
 const widths=[...text].map((_,i)=>c.measureText(text.slice(0,i+1)).width),total=widths.at(-1),x0=align==='center'?x-total/2:x,at=f*text.length,n=Math.floor(at);let pen=null;
 for(let i=0;i<text.length&&i<=n;i++){
  const from=i?widths[i-1]:0,part=i<n?1:at-n,dy=Math.sin(i*2.3)*size*.035,turn=Math.sin(i*1.7)*.025;if(part<=0)break;
  c.save();c.translate(x0+from,y+dy);c.rotate(turn);const w=widths[i]-from;
  if(part<1){c.beginPath();c.rect(-6,-size,w*part+7,size*2);c.clip();pen={x:x0+from+w*part,y:y+dy+Math.sin(part*Math.PI*5)*size*.32};}
  c.fillText(text[i],0,0);c.restore();
 }
 c.restore();return pen;
}
// A line drawn along its points, up to f of the way. Also gives the pen.
function ink(c,pts,f,color='#2b3c66',width=5){
 if(f<=0)return null;let total=0;for(let i=1;i<pts.length;i++)total+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
 let left=total*clamp(f),x=pts[0][0],y=pts[0][1];c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x,y);
 for(let i=1;i<pts.length&&left>0;i++){const [a,b]=pts[i],d=Math.hypot(a-x,b-y),k=Math.min(1,left/(d||1));const nx=x+(a-x)*k,ny=y+(b-y)*k;c.lineTo(nx,ny);left-=d;x=nx;y=ny;}
 c.stroke();return f<1?{x,y}:null;
}
const ring=(x,y,rx,ry=rx,n=18,wob=.06)=>Array.from({length:n+2},(_,i)=>{const a=i/n*TAU-1.4,k=1+Math.sin(i*2.7)*wob;return [x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k];});
const zig=(x,y,w,h,n)=>Array.from({length:n+1},(_,i)=>[x+w*i/n,y+(i%2?h:0)]);
// The three terrible drawings, each a list of [points, colour, width].
const DRAWINGS=[
 [ // 1. The power station, with the lights going out
  [[[20,128],[34,84],[38,58],[34,34],[92,34],[88,58],[92,84],[106,128],[20,128]]],[[[96,128],[108,88],[111,66],[108,46],[156,46],[153,66],[157,88],[168,128]]],
  [ring(62,18,16,9),'#6b7280',4],[ring(84,8,11,7),'#6b7280',4],[[[196,40],[176,82],[196,80],[180,122],[222,66],[202,68],[214,40],[196,40]],'#d99a00',5],[[[232,30],[172,128]],'#d23b3b',7],[[[172,30],[232,128]],'#d23b3b',7],[[[8,130],[238,130]],'#2b3c66',4]],
 [ // 2. The gates, and Gertrude coming through them
  [[[122,14],[122,130]]],[[[230,14],[230,130]]],[[[122,16],[172,30],[166,64],[182,92],[170,130]]],[[[230,16],[192,34],[200,66],[190,96],[198,130]]],
  [[[8,104],[14,82],[40,78],[54,56],[98,56],[112,78],[140,84],[142,106],[8,106],[8,104]],'#d23b3b',6],[ring(36,108,13),'#23262e',6],[ring(112,108,13),'#23262e',6],
  [zig(136,44,44,26,6),'#e88a1a',5],[[[60,74],[60,60],[94,60],[102,76],[60,76]],'#2b3c66',3],[[[2,40],[26,46]],'#6b7280',4],[[[0,58],[24,62]],'#6b7280',4]],
 [ // 3. The bridge. Lewis enjoyed this one
  [[[2,96],[74,92],[84,130]]],[[[238,96],[172,92],[160,130]]],[[[14,96],[14,132]]],[[[226,96],[226,132]]],[[[40,92],[72,72],[72,92]],'#8a5a2b',5],
  [[[92,44],[98,28],[116,24],[126,10],[152,14],[160,30],[178,38],[174,50],[92,46]],'#d23b3b',6],[ring(110,52,9),'#23262e',5],[ring(158,56,9),'#23262e',5],
  [[[122,130],[108,104],[90,108],[104,90],[88,74],[112,82],[122,62],[134,84],[158,74],[144,92],[162,108],[138,104],[122,130]],'#e88a1a',6],[ring(123,98,12),'#f2c230',6],[[[60,60],[78,48]],'#6b7280',4],[[[52,48],[72,38]],'#6b7280',4]]
];
const LABELS=['1. POWER OFF','2. SMASH','3. KABOOM'];
// Each card goes up under the drawing it belongs to.
const CARDS=[['isaac','ISAAC','Get into the','power station.'],['charlie','CHARLIE','Get Gertrude','ready.'],['lewis','LEWIS','Get a ramp.','Get the fireworks.']];
const faces={};
function face(id){if(typeof Image==='undefined')return null;if(!faces[id]){faces[id]=new Image();faces[id].src=portraitOf(id)+'?v=112';}return faces[id].complete&&faces[id].naturalWidth?faces[id]:null;}
export function warmBoard(){for(const [id] of CARDS)face(id);if(typeof document!=='undefined')document.fonts?.load('60px "Village Hand"').catch(()=>{});}
// What Lewis added when he got back. It did not need to be this big.
const star=(x,y,r,k,n,turn=0)=>Array.from({length:n*2+1},(_,i)=>{const a=i/n*Math.PI+turn,q=(i%2?k:1)*r*(1+Math.sin(i*4.3)*.12);return [x+Math.cos(a)*q*1.2,y+Math.sin(a)*q];});
const BOOM=[[star(822,272,160,.56,11,.1),'#d23b3b',11],[star(822,272,112,.55,10,.3),'#e88a1a',11],[star(822,272,64,.5,8,.2),'#f2c230',12],...[[640,150,592,96],[1000,170,966,92],[650,376,600,402],[985,390,984,440],[820,92,826,48]].map(([a,b,x,y])=>[[[a,b],[(a+x)/2+9,(b+y)/2],[x,y]],'#e88a1a',9]),[ring(664,196,15),'#23262e',6],[ring(966,226,13),'#23262e',6]];
// And what he did to Gertrude. Drawn over the card, and a good way past the edge of it.
const G=pts=>pts.map(([x,y])=>[378+x,250+y]),knobs=(x,y,r)=>Array.from({length:29},(_,i)=>{const a=i/28*TAU,q=i%2?r+7:r-1;return [x+Math.cos(a)*q,y+Math.sin(a)*q];}),ray=(x,y,a,l)=>G([[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]]);
const BEAST=[[G(knobs(34,116,27)),'#23262e',9],[G(ring(34,116,12)),'#6b7280',6],[G(knobs(116,116,27)),'#23262e',9],[G(ring(116,116,12)),'#6b7280',6],
 [G([[2,96],[8,62],[44,30],[108,30],[132,62],[148,92]]),'#e88a1a',8],[G([[44,30],[52,76]]),'#e88a1a',7],[G([[108,30],[98,76]]),'#e88a1a',7],[G([[46,34],[100,74]]),'#e88a1a',5],[G([[104,34],[52,74]]),'#e88a1a',5],
 [G([[142,60],[164,66],[166,112],[144,116]]),'#23262e',8],...[52,70,88,106].map(x=>[G(ring(x,17,8)),'#d99a00',6]),...[[52,-1.9],[70,-1.65],[88,-1.35],[112,-1],[118,-.55],[122,-.1]].map(([x,a])=>[ray(x+Math.cos(a)*13,15+Math.sin(a)*13,a,30),'#f2b51e',7]),
 [G([[-4,92],[-30,82],[-20,96],[-44,100],[-20,106],[-32,120],[-2,108]]),'#d23b3b',7],[G([[-6,98],[-18,99],[-6,103]]),'#f2c230',6]];
export function beastPen(c,f){let pen=null;const k=f*BEAST.length;BEAST.forEach(([pts,color,width],i)=>{const q=ink(c,pts,clamp(k-i),color,width);if(q)pen=q;});return pen;}
export const BLANK={words:0,title:0,cross:0,plan:[0,0,0],cards:0,done:[]};
export const WRITTEN={...BLANK,words:1},TITLED={...WRITTEN,title:1},PLANNED={words:1,title:1,cross:1,plan:[1,1,1],cards:3,done:[]};
export function boomPen(c,f){let pen=null;const k=f*BOOM.length;BOOM.forEach(([pts,color,width],i)=>{const q=ink(c,pts,clamp(k-i),color,width);if(q)pen=q;});return pen;}
// c is in board units. Returns the tip of the pen, if anything is being written.
export function paintBoard(c,s){
 const {w,h}=BOARD;let pen=null;const p=q=>{if(q)pen=q;};
 box(c,-26,-26,w+52,h+52,'#5c3d22',12);box(c,-22,-24,w+44,h+44,'#8d6137',10);
 c.strokeStyle='#6f4827';c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-14+i*2,-18+i*4);c.lineTo(w+14-i*3,-17+i*4);c.moveTo(-14,h+6+i*3);c.lineTo(w+12,h+5+i*3);c.stroke();}
 box(c,0,0,w,h,'#efe9da',4);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fffdf4');g.addColorStop(.55,'#f3eddf');g.addColorStop(1,'#ded5c1');c.fillStyle=g;c.fillRect(6,6,w-12,h-12);
 c.strokeStyle='#cfc5ae';c.lineWidth=1.4;for(const y of [150,300,450]){c.beginPath();c.moveTo(6,y);c.lineTo(w-6,y+1);c.stroke();}
 for(const [x,y] of [[14,14],[w-14,14],[14,h-14],[w-14,h-14]])dot(c,x,y,5,'#9a8a6c');
 p(write(c,'BIG WALLS. NO DIGGING.',w/2,158,74,'#27375f',s.words));
 // The words, then a moment to move the pen across, then the line under them.
 const under=[[250,112],[500,107],[752,113]];p(write(c,'GET GRANDMA OUT',w/2,68,92,'#c22f3d',clamp(s.title/.76)));if(s.title>.76&&s.title<1)pen={x:250,y:112};p(ink(c,under,clamp((s.title-.88)/.12),'#c22f3d',6));
 p(ink(c,[[150,166],[420,150],[860,160],[830,170],[480,160],[140,174],[300,146],[870,172]],s.cross,'#c22f3d',8));
 s.plan.forEach((f,i)=>{if(f<=0)return;
  const x=48+i*312,y=204;c.save();c.translate(x+140,y+92);c.rotate([-.022,.014,-.01][i]);c.translate(-140,-92);
  box(c,4,6,280,190,'#0000001f',2);box(c,0,0,280,190,['#fdf6d8','#f6f8ff','#fdeee6'][i],2);c.fillStyle='#e9d9a0b8';for(const q of [22,212]){c.save();c.translate(q,-6);c.rotate(q>100?.12:-.1);c.fillRect(0,0,46,17);c.restore();}
  const list=DRAWINGS[i],k=f*(list.length+2.2),scale=c.getTransform().inverse?c.getTransform():null;let mine=write(c,LABELS[i],140,24,34,'#27375f',clamp(k/2.2));
  c.translate(18,46);list.forEach(([pts,color,width],n)=>{const q=ink(c,pts,clamp(k-2.2-n),color,width);if(q)mine={x:q.x+18,y:q.y+46};});c.restore();if(mine&&f<1)pen={x:x+mine.x,y:y+mine.y};});
 for(let i=0;i<Math.ceil(s.cards);i++){
  const f=clamp(s.cards-i),[id,name,a,b]=CARDS[i],x=48+i*312,y=414,drop=1-f;c.save();c.globalAlpha=clamp(f*3);c.translate(x+140,y+80);c.scale(1+drop*.5,1+drop*.5);c.rotate([.018,-.014,.01][i]+drop*.2);c.translate(-140,-80);
  box(c,4,7,280,160,'#00000026',4);box(c,0,0,280,160,'#fffefa',4);box(c,0,0,280,9,{lewis:'#3b6fc0',isaac:'#3f8f56',charlie:'#ea7429'}[id],3);
  c.save();c.beginPath();c.arc(54,84,40,0,TAU);c.clip();dot(c,54,84,40,'#cfd8dc');const im=face(id);if(im)c.drawImage(im,14,44,80,80);c.restore();c.strokeStyle='#27375f';c.lineWidth=2.5;c.beginPath();c.arc(54,84,40,0,TAU);c.stroke();
  write(c,name,106,42,38,'#c22f3d',1,{align:'left'});write(c,a,106,84,29,'#27375f',1,{align:'left'});write(c,b,106,118,29,'#27375f',1,{align:'left'});
  if(s.done?.includes(id)){const q=ink(c,[[222,100],[241,124],[272,64]],s.tick?.[id]??1,'#2f9e57',10);if(q)pen={x:x+q.x,y:y+q.y};}
  dot(c,140,8,9,'#a32a30');dot(c,137,5,3,'#f0a0a0');c.restore();
 }
 if(s.boom>0){c.save();c.globalAlpha=.92;p(boomPen(c,s.boom));if(s.boom>.96){c.globalAlpha=clamp((s.boom-.96)/.04);c.translate(822,272);c.rotate(-.12);c.font='700 74px '+FONT;c.textAlign='center';c.textBaseline='middle';c.lineWidth=12;c.lineJoin='round';c.strokeStyle='#fff8e4';c.strokeText('BOOM!',0,4);c.fillStyle='#c22f3d';c.fillText('BOOM!',0,4);}c.restore();}
 if(s.beast>0){c.save();c.globalAlpha=.95;p(beastPen(c,s.beast));if(s.beast>.96){c.globalAlpha=clamp((s.beast-.96)/.04);c.translate(606,224);c.rotate(.12);c.font='700 54px '+FONT;c.textAlign='center';c.textBaseline='middle';c.lineWidth=12;c.lineJoin='round';c.strokeStyle='#fff8e4';c.strokeText('2.0!',0,4);c.fillStyle='#c22f3d';c.fillText('2.0!',0,4);}c.restore();}
 return pen;
}
// Seen across the garage: the same board on its stand, w units wide.
let small=null,smallKey='';
export function drawBoard(c,x,y,w,s,lean=0){
 const k=w/BOARD.w;c.save();c.translate(x,y);c.rotate(lean);
 c.fillStyle='#00000033';c.beginPath();c.ellipse(w/2,BOARD.h*k+17,w*.52,8,0,0,TAU);c.fill();
 for(const u of [.12,.88]){box(c,w*u-2.5,BOARD.h*k-4,5,18,'#6f4827',1);box(c,w*u-10,BOARD.h*k+11,20,4,'#5c3d22',1);dot(c,w*u-7,BOARD.h*k+17,3,'#24272d');dot(c,w*u+7,BOARD.h*k+17,3,'#24272d');}
 const key=JSON.stringify(s)+CARDS.map(([id])=>face(id)?1:0)+(typeof document!=='undefined'&&document.fonts?.check?.('60px "Village Hand"'));
 if(typeof document!=='undefined'){if(!small||key!==smallKey){small??=document.createElement('canvas');small.width=660;small.height=408;const q=small.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,660,408);q.scale(.625,.625);q.translate(28,28);paintBoard(q,s);smallKey=key;}c.drawImage(small,-28*k,-28*k,1056*k,652.8*k);}
 c.restore();
}
