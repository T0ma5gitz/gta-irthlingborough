import {drawPegs,drawCrew} from './larry-art.mjs?v=139';
import {crowdOffset} from './crowd-hop.mjs?v=139';
import {drawObjectiveRing} from './objective-rings.mjs?v=135';
import {OPTIONAL_INTERIORS} from './optional-interiors.mjs?v=135';
import {contentActors,optionalWorldActors} from './optional-content.mjs?v=139';
const box=(c,x,y,w,h,col,r=2)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const disk=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
const line=(c,pts,col,w=2)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
const text=(c,s,x,y,size=12,col='#e9d8b9')=>{c.fillStyle=col;c.font=`bold ${size}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);};
const metal=(c,x,y,w,h)=>{box(c,x+3,y+5,w,h,'#3d494a40');box(c,x,y,w,h,'#667e80');box(c,x+4,y+4,w-8,h-12,'#adb8ac');line(c,[[x+6,y+7],[x+w-7,y+7]],'#d2d4be',2);};
function till(c,x,y){box(c,x,y,29,22,'#4f5d69');box(c,x+4,y+3,20,10,'#8db6af');for(let i=0;i<4;i++)box(c,x+4+i*5,y+16,3,3,'#d1d2bc',0);}
function bottles(c,x,y){for(let i=0;i<5;i++){box(c,x+i*14,y,8,17,['#a45e55','#9a8657','#d9d5ba','#9e6759','#d0b790'][i],2);box(c,x+2+i*14,y-3,4,4,'#e3dbbc',1);}}
function books(c,x,y,w,h){box(c,x,y,w,h,'#8b7567');box(c,x+4,y+4,w-8,h-8,'#665a54');for(let yy=y+7;yy<y+h-5;yy+=21)for(let xx=x+7,i=0;xx<x+w-8;xx+=9,i++){box(c,xx,yy,6,14,['#9a7082','#88a49b','#c5ab79','#6f8c9b'][i%4],0);line(c,[[xx+1,yy+4],[xx+5,yy+4]],'#e7d5ae',1);} }
function pastries(c,x,y,w){for(let i=0;i<Math.floor(w/34);i++){const xx=x+i*34;box(c,xx,y,27,19,'#d7d0b8');if(i%3===0){box(c,xx+4,y+5,20,9,'#bd8c59',4);line(c,[[xx+9,y+6],[xx+12,y+12],[xx+15,y+6]],'#ead0a1',1);}else{disk(c,xx+13,y+10,8,i%2?'#c9975b':'#d3b590');if(i%2===0)disk(c,xx+13,y+9,5,'#b17d83');}}}
function tyre(c,x,y,r=13){disk(c,x,y,r,'#364750');disk(c,x,y,r*.67,'#84969b');disk(c,x,y,r*.3,'#3e555c');for(let i=0;i<5;i++){const a=i*Math.PI*2/5;line(c,[[x+Math.cos(a)*r*.3,y+Math.sin(a)*r*.3],[x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58]],'#c2cbc0',1);}}
function tool(c,x,y,angle=0){c.save();c.translate(x,y);c.rotate(angle);line(c,[[-10,0],[10,0]],'#d3d5c4',3);c.strokeStyle='#d3d5c4';c.beginPath();c.arc(10,0,4,-1.8,1.8);c.stroke();c.restore();}
function furniture(c,f,time){const {x,y,w,h,kind}=f;
 if(['fryer','prep','fish-counter','pastry-case','lending','checkout','workbench','heavy-bench','toolbench','hair-station'].includes(kind)){
  metal(c,x,y,w,h);
  if(kind==='fryer'){for(let i=0;i<3;i++){box(c,x+13+i*73,y+12,58,37,'#65716a');box(c,x+18+i*73,y+16,48,27,'#b59853');for(let j=0;j<7;j++)box(c,x+22+i*73+j*5,y+19+(j%3)*5,3,12,'#dbbb76',1);line(c,[[x+39+i*73,y+44],[x+39+i*73,y+61]],'#42535a',3);}}
  else if(kind==='fish-counter'){box(c,x+8,y+7,w-85,h-18,'#8baead');for(let i=0;i<5;i++){box(c,x+20+i*65,y+14,55,29,'#e8dbb9');box(c,x+25+i*65,y+22,43,13,'#bd945c',6);line(c,[[x+28+i*65,y+18],[x+67+i*65,y+36]],'#f6e8c67a',1);}till(c,x+w-58,y+13);bottles(c,x+w-155,y+37);}
  else if(kind==='pastry-case'){box(c,x+7,y+6,w-68,h-13,'#8bb0ad');pastries(c,x+14,y+13,w-90);line(c,[[x+12,y+10],[x+w-80,y+h-14]],'#f1e9cd88',2);till(c,x+w-50,y+14);}
  else if(kind==='hair-station'){box(c,x+5,y-10,w-10,27,'#dad6c2');box(c,x+10,y-6,w-20,18,'#91b6b6');bottles(c,x+10,y+25);tool(c,x+w-26,y+31,.3);}
  else if(kind==='lending'||kind==='checkout'){till(c,x+w-48,y+9);if(kind==='lending'){books(c,x+12,y+9,66,30);box(c,x+90,y+12,37,25,'#dfd6b9');}}
  else if(kind==='prep'){pastries(c,x+9,y+12,w-15);}
  else {for(let i=0;i<4;i++)tool(c,x+22+i*35,y+23,i*.6);box(c,x+w-51,y+12,32,27,'#6a7274');for(let i=0;i<3;i++)disk(c,x+w-43+i*9,y+23,3,'#d5ccad');}
 }else if(kind==='menu'){box(c,x,y-18,w,h+28,'#3f5d5b');text(c,'COD & DISORDER',x+w/2,y-8,10);text(c,'FISH · CHIPS · SCRAPS',x+w/2,y+6,8);}
 else if(kind==='bread-shelf'){box(c,x,y,w,h,'#94735a');pastries(c,x+8,y+8,w-12);for(let xx=x+14;xx<x+w-12;xx+=43){box(c,xx,y+27,30,14,'#c39861',7);line(c,[[xx+8,y+30],[xx+13,y+38]],'#edcc97',2);}}
 else if(kind==='oven'){metal(c,x,y,w,h);for(let i=0;i<3;i++){box(c,x+9+i*64,y+24,57,43,'#4b5960');box(c,x+14+i*64,y+30,47,25,'#bc8b5e');line(c,[[x+16+i*64,y+61],[x+54+i*64,y+61]],'#d8d3bd',3);}for(let i=0;i<5;i++)disk(c,x+18+i*35,y+12,3,'#e2d4ae');}
 else if(kind==='flour'){for(let i=0;i<3;i++){box(c,x+(i%2)*30,y+Math.floor(i/2)*36,30,39,'#d9c8a5',5);text(c,'FLOUR',x+15+(i%2)*30,y+20+Math.floor(i/2)*36,7,'#947b68');}}
 else if(kind==='books'){books(c,x,y,w,h);}
 else if(kind==='reading'){box(c,x,y,w,h,'#a98c71');for(let i=0;i<3;i++){box(c,x+12+i*59,y+18,42,30,'#e8d9b8');line(c,[[x+33+i*59,y+20],[x+33+i*59,y+45]],'#ae9d88',1);}for(const xx of [x+22,x+w-45])box(c,xx,y+h+6,28,22,'#7f9a94');}
 else if(kind==='computer'){box(c,x,y,w,h,'#9d8e7f');box(c,x+23,y+8,65,30,'#4a626d');box(c,x+29,y+12,53,20,'#98b9b6');box(c,x+25,y+43,60,13,'#c1c3b4');for(let i=0;i<9;i++)line(c,[[x+29+i*6,y+45],[x+29+i*6,y+53]],'#8c9c9a',1);}
 else if(kind==='notice'){box(c,x,y-12,w,40,'#9a7c63');for(let i=0;i<3;i++)box(c,x+6+i*21,y-5,16,23,['#e6d4ae','#c9b1b4','#adc3b9'][i]);}
 else if(kind==='barber-chair'){box(c,x+4,y+7,w-8,h,'#3e4a5735');box(c,x,y,w,h,'#536b78',8);box(c,x+8,y+9,w-16,h-24,'#9a6573',5);for(const xx of [x-4,x+w-4])box(c,xx,y+20,8,39,'#b7bdb6');box(c,x+9,y+h+2,w-18,8,'#a9b7b3');}
 else if(kind==='waiting'){for(let yy=y;yy<y+h-18;yy+=34){box(c,x,yy,w,25,'#8c8997',5);line(c,[[x+3,yy+5],[x+w-3,yy+5]],'#baadb5',3);}}
 else if(kind==='reception'){box(c,x,y,w,h,'#ad8b7d');till(c,x+15,y+10);bottles(c,x+w-76,y+16);}
 else if(kind==='groceries'){box(c,x,y,w,h,'#8d8d80');const vertical=h>w;for(let i=0;i<(vertical?h:w)-17;i+=21)for(let j=0;j<2;j++){const xx=x+(vertical?8+j*23:i+6),yy=y+(vertical?i+7:7+j*21);box(c,xx,yy,15,16,['#c48b72','#acbba0','#d1ba76','#849aa4'][(i+j)%4]);box(c,xx+3,yy+6,9,4,'#e5dbbd');}}
 else if(kind==='drinks'){metal(c,x,y,w,h);for(let i=0;i<3;i++){box(c,x+5+i*(w-10)/3,y+5,(w-16)/3,h-10,'#89aaa7');for(let j=0;j<6;j++)box(c,x+12+i*(w-10)/3+(j%3)*12,y+14+Math.floor(j/3)*22,7,17,['#a6736c','#779a8a','#c2b576'][j%3]);}}
 else if(kind==='news'){box(c,x,y,w,h,'#b39b81');for(let i=0;i<4;i++){box(c,x+7+i*28,y+6,22,35,'#e7d9bb');text(c,i%2?'NEWS':'TV',x+18+i*28,y+15,7,'#626b69');line(c,[[x+10+i*28,y+24],[x+25+i*28,y+24]],'#9e9f93',2);}}
 else if(kind==='lift'){
  box(c,x+20,y+25,w-20,h-20,'#344b5559',12);for(const dx of [16,w-40])box(c,x+dx,y+14,24,h-28,'#627b88');for(const dy of [12,h-32])box(c,x+11,y+dy,w-22,19,'#bc8b60');
  const cx=x+w/2,cy=y+h/2;box(c,cx-45,cy-101,90,202,'#527785',21);box(c,cx-34,cy-50,68,84,'#aac1bc',13);box(c,cx-31,cy-88,62,27,'#3e5f6b',5);box(c,cx-30,cy+54,60,30,'#3e5f6b',6);line(c,[[cx-37,cy-60],[cx+37,cy-60]],'#9eb4ad',3);
  // Four exposed discs: wheels are removed, not merely hidden behind the lift.
  for(const dx of [-49,49])for(const dy of [-68,68]){disk(c,cx+dx,cy+dy,11,'#d4cdb5');disk(c,cx+dx,cy+dy,7,'#829298');disk(c,cx+dx,cy+dy,3,'#51626b');box(c,cx+dx-3,cy+dy-10,6,5,'#b16e60');}for(const dx of [4,w-24])for(const dy of [0,h-24]){box(c,x+dx,y+dy,20,24,'#4d6978');box(c,x+dx+4,y+dy+3,12,12,'#b8bdb0');}text(c,'4 POST · 3.5T',cx,y+h-12,9,'#e7c9a0');
 }else if(kind==='toolbox'){box(c,x,y,w,h,'#a66c6e');for(let yy=y+12;yy<y+h;yy+=15){line(c,[[x+5,yy],[x+w-5,yy]],'#624f58',2);line(c,[[x+w/2-8,yy-5],[x+w/2+8,yy-5]],'#d5cbb5',2);}}
 else if(kind==='tyres'){for(let i=0;i<6;i++)tyre(c,x+20+(i%2)*35,y+17+Math.floor(i/2)*39);}
 else if(kind==='parts-rack'||kind==='steel-rack'){box(c,x,y,w,h,'#6b7a7d');for(let yy=y+8;yy<y+h-10;yy+=24){line(c,[[x+5,yy+15],[x+w-5,yy+15]],'#b0b8a7',3);for(let xx=x+14;xx<x+w-10;xx+=26)box(c,xx,yy,19,12,kind==='steel-rack'?'#9ba9a6':'#807768');}}
 else if(kind==='engine'){metal(c,x,y,w,h);for(let i=0;i<4;i++){disk(c,x+25+i*23,y+33,10,'#5a6769');disk(c,x+25+i*23,y+33,5,'#c8c8b0');}line(c,[[x+10,y+67],[x+w-10,y+67]],'#515e66',7);}
 else if(kind==='jack'){box(c,x,y,w,h,'#a26b62');for(const xx of [x+7,x+w-11])disk(c,xx,y+h,6,'#4d5d65');line(c,[[x+w-10,y+4],[x+w+13,y-32]],'#9aa8a5',4);}
 else if(kind==='furnace'){
  metal(c,x,y,w,h);box(c,x+18,y+20,w-36,h-38,'#7d6458');box(c,x+40,y+43,w-80,h-81,'#9d6752');const glow=.55+Math.sin(time*2)*.07;c.fillStyle=`rgba(238,163,79,${glow})`;c.fillRect(x+46,y+49,w-92,h-93);for(let i=0;i<5;i++)box(c,x+50+i*25,y+56,12,h-110,'#efc181');text(c,'HOT · KEEP CLEAR',x+w/2,y+h-17,12,'#e8d099');
 }else if(kind==='press'||kind==='lathe'){
  metal(c,x,y,w,h);box(c,x+20,y+20,w-40,h-45,'#5b7978');line(c,[[x+35,y+38],[x+w-35,y+38]],'#c0c6b5',12);for(let i=0;i<3;i++)disk(c,x+38+i*37,y+h-29,6,['#b58566','#91b197','#b8b377'][i]);box(c,x+w-34,y+24,10,30,'#d1c8a9');line(c,[[x+35,y+62],[x+w-40,y+62]],'#c5b99c',3);
 }else if(kind==='steel'){for(let i=0;i<7;i++){box(c,x+i*4,y+i*20,w-22,13,'#8d9e9e',1);line(c,[[x+4+i*4,y+3+i*20],[x+w-26+i*4,y+3+i*20]],'#c1c6b6',2);}}
 else if(kind==='controls'){metal(c,x,y,w,h);for(let i=0;i<6;i++)disk(c,x+17+(i%2)*23,y+18+Math.floor(i/2)*18,4,['#bd7f68','#a3b486'][i%2]);}
}
function poster(c,x,y){box(c,x,y,98,67,'#6e656c');box(c,x+4,y+4,90,59,'#d0ad96');text(c,'SUMMER ’89',x+49,y+12,9,'#6e5766');for(let i=0;i<3;i++){const xx=x+20+i*29;disk(c,xx,y+27,5,'#cfad8d');box(c,xx-6,y+32,12,17,'#d2b18f',5);box(c,xx-6,y+35,12,5,['#986f83','#708e9e','#927a9c'][i],2);box(c,xx-5,y+44,10,4,'#8a6c7f',2);line(c,[[xx-3,y+48],[xx-5,y+59]],'#c7a383',3);line(c,[[xx+3,y+48],[xx+5,y+59]],'#c7a383',3);}}
export function drawOptionalInterior(c,g,time,person){
 const room=OPTIONAL_INTERIORS[g.interior];if(!room)return false;const {width:w,height:h}=room,work=['ward-workshop','nene-metalworks'].includes(g.interior);
 c.save();box(c,5,9,w,h,'#182d3b55',6);box(c,0,0,w,h,'#666675',4);box(c,22,22,w-44,h-44,work?'#9a9d91':g.interior==='borough-bakery'?'#c7ac8f':g.interior==='public-library'?'#b7aa96':'#c3b6a4');
 c.save();c.beginPath();c.rect(28,28,w-56,h-56);c.clip();for(let yy=30;yy<h-25;yy+=work?65:32){line(c,[[28,yy],[w-28,yy]],work?'#65757444':'#8b8c8150',1);for(let xx=30;xx<w-28;xx+=work?100:64)line(c,[[xx,yy],[xx,yy+(work?65:32)]],'#8d938444',1);}
 if(work){for(let i=0;i<14;i++){const x=70+(i*137)%(w-150),y=110+(i*83)%(h-220);c.fillStyle='#56675b35';c.beginPath();c.ellipse(x,y,12+i%4*5,6+i%3*4,.3,0,Math.PI*2);c.fill();}for(const xx of [80,w-95]){box(c,xx,30,10,150,'#6b7777');for(let yy=45;yy<170;yy+=26)box(c,xx-3,yy,16,6,'#a7ada0');}}
 for(const f of room.furniture)furniture(c,f,time);
 
 if(g.interior==='ward-workshop'){poster(c,285,35);for(const [x,y]of [[105,175],[760,160],[805,565]]){box(c,x,y,13,22,'#817c62');box(c,x+3,y-3,6,5,'#d3c5a2');}for(const xx of [110,420,760]){box(c,xx,40,70,7,'#e0dcc0');line(c,[[xx+4,44],[xx+65,44]],'#f4ebcc',2);}}
 if(g.interior==='nene-metalworks'){
  for(const xx of [70,390,720]){box(c,xx,45,130,12,'#616f72');for(let i=0;i<7;i++)line(c,[[xx+7+i*17,46],[xx+7+i*17,56]],'#a9b1a4',2);}
  drawPegs(c,g,time);
  box(c,735,190,180,45,'#ceb375');text(c,'EYE PROTECTION',825,204,12,'#49595b');text(c,'MUST BE WORN',825,222,10,'#49595b');
  // Finite decorative sparks/steam, clipped and skipped outside the visible canvas.
  const t=c.getTransform(),visible=(x,y)=>{const p=t.transformPoint({x,y});return p.x>-30&&p.y>-30&&p.x<c.canvas.width+30&&p.y<c.canvas.height+30;};
  if(visible(650,439))for(let i=0;i<6;i++){const phase=(time*1.3+i*.17)%2;if(phase<.35){const a=i*1.1;line(c,[[650+Math.cos(a)*phase*30,439+Math.sin(a)*phase*25],[650+Math.cos(a)*phase*42,439+Math.sin(a)*phase*37]],'#efd29b',1.5);}}
  if(visible(265,100))for(let i=0;i<3;i++){const p=(time*.27+i/3)%1;disk(c,265+Math.sin(time+i)*6,100-p*45,4+p*8,`rgba(220,218,195,${(1-p)*.18})`);}
 }
 if(g.interior==='cross-cuts'){for(let i=0;i<19;i++){const x=110+(i*73)%390,y=210+(i*17)%48;line(c,[[x,y],[x+4,y+3]],'#6b605c',1);}if(g.speech){const yy=183+Math.sin(time*3)*3;line(c,[[188,yy],[161,yy-3]],'#cfac91',3);tool(c,158,yy-5,Math.sin(time*3)*.3);}}
 if(g.interior==='mot-shop'){box(c,340,130,185,28,'#d7c38c');text(c,'LOCAL SHOP · BIG DEALS',432,144,11,'#5d655e');}
 c.restore();text(c,room.name.toUpperCase(),w/2,13,13,'#f0dec1');
 // Only decorative NPCs: not registered with physics/navigation. Charlie draws last.
 if(g.speech)for(const [i,p]of contentActors(g).entries()){person(c,p,p.color,.95);const o=crowdOffset(p);c.save();c.translate(o.x,o.y-o.lift);if(p.id==='blind'){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle='#624735';c.beginPath();c.moveTo(0,-5);for(const [x,y]of [[4,-7],[5,-5],[9,-6],[9,-2],[12,0],[9,2],[10,5],[5,5],[2,7],[0,3]])c.lineTo(x,y);c.closePath();c.fill();c.restore();}if(i===0&&['cod-disorder','borough-bakery'].includes(g.interior))box(c,p.x-7,p.y-8,14,6,'#eee0c3');if(work){disk(c,p.x+Math.cos(p.a)*5,p.y+Math.sin(p.a)*5,5,'#d4bd76');line(c,[[p.x-4,p.y-8],[p.x-4,p.y+8]],'#e1d2a2',2);}c.restore();}
 drawCrew(c,g,person);
 const e=room.exit;box(c,e.x-27,h-29,54,11,'#a68e79');box(c,e.x-22,h-26,44,6,'#ddc8a8');text(c,'↓',e.x,h-17,14);person(c,g.player,'#73d3d3',1.1);c.restore();return true;
}
export function drawOptionalDoors(c){for(const room of Object.values(OPTIONAL_INTERIORS)){const p=room.door,x=p.x,y=p.y-18;c.save();box(c,x-12,y-32,24,32,'#495f69');box(c,x-9,y-29,18,27,'#88aaa9');line(c,[[x-7,y-27],[x+6,y-27]],'#c6c8b3',2);disk(c,x+5,y-12,1.5,'#e4c28c');c.restore();}}
export function drawKylian(c,p,time){c.save();c.translate(p.x,p.y);c.rotate(p.a||0);c.fillStyle='#32473b30';c.beginPath();c.ellipse(1,4,16,9,0,0,Math.PI*2);c.fill();const walk=p.sitting?0:Math.sin(p.walk||0)*2;for(const dy of [-7,7])for(const dx of [-7,6])box(c,dx-2,dy+walk*(dx<0?1:-1),5,4,'#493b31',2);c.fillStyle='#66503b';c.beginPath();c.ellipse(-2,0,p.sitting?10:13,7,0,0,Math.PI*2);c.fill();disk(c,10,0,7,'#7b5c40');for(const dy of [-6,6]){c.fillStyle='#493b32';c.beginPath();c.ellipse(6,dy,6,3,dy<0?-.5:.5,0,Math.PI*2);c.fill();}box(c,12,-3,8,6,'#9a7956',3);disk(c,20,0,2.5,'#303b38');disk(c,12,-3,1.1,'#211f20');disk(c,12,3,1.1,'#211f20');line(c,[[5,-5],[5,5]],'#a37b6d',2);line(c,[[-12,0],[-20,Math.sin(time*(p.sitting?7:3))*5]],'#765b41',4);c.restore();}
export function drawOptionalWorld(c,g,time,person){if(g.interior||g.circuit.active)return;const {owner,dog}=optionalWorldActors(g);if(g.adventure.data.kylianState!=='home'&&!g.adventure.data.oddJobsAccepted.includes('kylian'))drawObjectiveRing(c,{...owner,radius:37,color:'#8de7d8',extra:true},time);if(Math.hypot(g.actor.x-owner.x,g.actor.y-owner.y)<1500){if(dog?.sitting)line(c,[[owner.x+8,owner.y+6],[dog.x-5,dog.y]],'#a6957d',1.6);person(c,owner,owner.color,1);const o=crowdOffset(owner);c.save();c.translate(o.x,o.y-o.lift);disk(c,owner.x+5,owner.y-1,5.5,'#c3c2b0');disk(c,owner.x+7,owner.y,2.8,'#d5b28a');for(const dy of [-7,7]){line(c,[[owner.x+2,owner.y+dy],[owner.x+15,owner.y+dy],[owner.x+19,owner.y+dy+3]],'#586975',4);}c.restore();}
 if(dog&&Math.hypot(g.actor.x-dog.x,g.actor.y-dog.y)<1500)drawKylian(c,dog,time);
}
