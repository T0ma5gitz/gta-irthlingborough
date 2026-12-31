import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {signText} from './text-legibility.mjs?v=161';
import {POLICE_YARD,CLUB_GATE,SCHOOL_FIELD,REPAIR} from './borough-layout.mjs?v=148';
const TAU=Math.PI*2;
const rect=(c,x,y,w,h,color,r=3)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const circle=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
const text=(c,s,x,y,size,color='#fff0dc',font='Arial,sans-serif')=>signText(c,s,x,y,size,color,font);
export const churchSignBounds=b=>({x:b.x+19,y:b.y+b.h-105,w:b.w-38,h:62});
function panel(c,x,y,w,h,{color='#33485b',trim='#90d8cd',posts=false}={}){
 rect(c,x+5,y+7,w,h,'#283e4838',5);
 if(posts)for(const px of [x+19,x+w-26]){rect(c,px,y+h-5,7,31,'#576971',1);rect(c,px-4,y+h+23,15,5,'#647e76',1);}
 rect(c,x,y,w,h,trim,5);rect(c,x+3,y+3,w-6,h-6,color,3);
 for(const px of [x+8,x+w-8])for(const py of [y+8,y+h-8])circle(c,px,py,1.6,'#e8d9c6');
}
function book(c,x,y){c.strokeStyle='#f2dfb9';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y+13);c.lineTo(x-16,y+7);c.lineTo(x-16,y-12);c.lineTo(x,y-7);c.lineTo(x+16,y-12);c.lineTo(x+16,y+7);c.closePath();c.moveTo(x,y-7);c.lineTo(x,y+13);c.stroke();}
function wheel(c,x,y){circle(c,x,y,17,'#202e40');circle(c,x,y,11,'#a3b8b9');circle(c,x,y,6,'#405b6c');for(let i=0;i<5;i++){const a=i*TAU/5;c.strokeStyle='#e4d2ba';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*9,y+Math.sin(a)*9);c.stroke();}}
function spanner(c,x,y){c.save();c.translate(x,y);c.rotate(-.65);rect(c,-4,-14,8,32,'#d9d7c4',2);circle(c,0,-14,10,'#d9d7c4');rect(c,-5,-25,10,15,'#3d556a',1);circle(c,0,18,6,'#d9d7c4');circle(c,0,18,2,'#3d556a');c.restore();}
export function drawBuildingSign(c,b){
 const {x,y,w,h,type,id}=b;c.save();
 if(type==='school'){
  const main=id==='school',sw=main?w-48:w-18,sh=main?72:44,sx=x+(w-sw)/2,sy=y+h-sh-39;
  panel(c,sx,sy,sw,sh,{color:'#315969',trim:'#e1c6a7'});
  if(main){circle(c,sx+39,sy+34,25,'#46767d');book(c,sx+39,sy+33);text(c,'HUXLOW',sx+sw/2+20,sy+29,37);text(c,'SCHOOL  ·  AIM HIGH',sx+sw/2+20,sy+56,11,'#a9e1d5');}
  else {text(c,b.label,sx+sw/2,sy+19,Math.min(18,sw/12));rect(c,sx+21,sy+33,sw-42,2,'#92ccbf',0);}
 }else if(type==='garage'){
  const sx=x+18,sy=y+53,sw=w-36;panel(c,sx,sy,sw,82,{color:'#3d556a',trim:'#f0bd90'});
  wheel(c,sx+32,sy+46);spanner(c,sx+67,sy+42);text(c,'WARD AUTOS',sx+sw*.64,sy+31,29,'#fff0d6');text(c,'REPAIRS · RECOVERY',sx+sw*.61,sy+61,9,'#a6e4d5');
 }else if(type==='civic'){
  panel(c,x+14,y+h-103,w-28,63,{color:'#4d566e',trim:'#ddb5c6'});book(c,x+44,y+h-73);text(c,'LIBRARY',x+w*.60,y+h-78,22);text(c,'IRTHLINGBOROUGH',x+w*.60,y+h-57,9,'#c6e0d7');
 }else if(type==='home'||type==='grandma'){
  const sw=type==='home'?160:220,sx=x+(w-sw)/2,sy=y+h-63;panel(c,sx,sy,sw,43,{color:type==='home'?'#526575':'#71616c',trim:'#dfc5a3'});text(c,type==='home'?'HOME':'GRANDMA’S HOUSE',x+w/2,sy+22,type==='home'?19:16);
 }else if(type==='church'){
  const sign=churchSignBounds(b),sx=sign.x,sy=sign.y;panel(c,sx,sy,sign.w,sign.h,{color:'#526b6d',trim:'#d7c8a6'});text(c,'✦',sx+23,sy+22,22,'#f1d0a3');text(c,'ST PETER’S',sx+122,sy+31,26);
 }
 c.restore();
}
export const ROAD_NAMES=[{text:'HIGH STREET',x:4480,y:1733,size:29},{text:'CROSS WAY',x:2820,y:5203,size:23},{text:'EXPRESS CLOSE',x:4715,y:4823,size:22}];
export function drawRoadNames(c){
 c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 for(const s of ROAD_NAMES){c.font=`800 ${s.size}px Arial,sans-serif`;c.strokeStyle='#656b80';c.lineWidth=6;c.strokeText(s.text,s.x,s.y);c.fillStyle='#e9d9c5c7';c.fillText(s.text,s.x,s.y);}
 c.restore();
}
export const REC_SIGN={x:2450,y:1670,w:180,h:68};
export function drawParkSigns(c,g){
 const {x,y}=REC_SIGN;sceneryLayer(c,g?.scenery,REC_SIGN,c=>{panel(c,x,y,180,68,{color:'#4d7265',trim:'#cfceb0',posts:true});text(c,'THE REC',x+90,y+24,25);text(c,'ROOM TO ROAM',x+90,y+51,9,'#c7e2c0');});
 const f=SCHOOL_FIELD;panel(c,f.x+f.w/2-127,f.y+7,254,46,{color:'#456b6a',trim:'#c4d3b5'});text(c,'HUXLOW PLAYING FIELD',f.x+f.w/2,f.y+30,15,'#e8e3cb');
 const rx=REPAIR.x+225,ry=REPAIR.y-34;panel(c,rx,ry,132,57,{color:'#3d556a',trim:'#efc393',posts:true});text(c,'REPAIR BAY',rx+66,ry+29,18);
}
export function drawClubSign(c,g){
 const x=CLUB_GATE.x-480,y=CLUB_GATE.y-40,w=328,h=108;
 c.save();panel(c,x,y,w,h,{color:'#30394f',trim:'#f1c8d5',posts:true});
 for(let col=0;col<2;col++)for(let row=0;row<10;row++)rect(c,x+8+col*9,y+8+row*9,9,9,(col+row)%2?'#35495c':'#f4ddca',0);
 text(c,'WHILTON MILL',x+w/2+14,y+48,34);rect(c,x+43,y+78,w-58,3,'#ed8dae',0);c.restore();
}
export function drawImpoundKiosk(c){
 const k=POLICE_YARD.kiosk,x=k.x,y=k.y,w=k.w,h=k.h;c.save();
 rect(c,x+7,y+9,w,h,'#2c414947',5);rect(c,x,y,w,h,'#637c8c',5);rect(c,x+6,y+7,w-12,h-14,'#d5c4b1',2);
 // The open hatch leaves the attendant visible beneath the shallow back roof.
 rect(c,x+13,y+57,w-26,h-68,'#3a5268',2);circle(c,POLICE_YARD.clerk.x,POLICE_YARD.clerk.y+4,17,'#294255');rect(c,POLICE_YARD.clerk.x-14,POLICE_YARD.clerk.y-4,28,18,'#577a93',6);circle(c,POLICE_YARD.clerk.x,POLICE_YARD.clerk.y+4,9,'#d7b190');rect(c,POLICE_YARD.clerk.x-10,POLICE_YARD.clerk.y-5,20,5,'#283c54',2);circle(c,POLICE_YARD.clerk.x+10,POLICE_YARD.clerk.y+9,2,'#eed5a7');
 rect(c,x-4,y-4,w+8,58,'#3d536a',5);rect(c,x+5,y+5,w-10,40,'#7196a1',2);text(c,'VEHICLE',x+w/2,y+17,22);text(c,'RELEASE',x+w/2,y+38,22,'#e4fff0');
 rect(c,x-5,y+h-26,w+10,27,'#d5b799',3);rect(c,x+4,y+h-24,w-8,6,'#f0d6b4',1);rect(c,x+17,y+h-19,29,15,'#ece0c1',1);text(c,'KEYS',x+w-54,y+h-10,9,'#476176');circle(c,x+w-25,y+h-14,3,'#e6c57d');rect(c,x+w-26,y+h-12,2,9,'#e6c57d',0);c.restore();
}
