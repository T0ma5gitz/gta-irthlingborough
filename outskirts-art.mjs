import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {tone} from './season.mjs?v=112';
import {meadow} from './season-art.mjs?v=112';
import {polishBuilding} from './building-exteriors.mjs?v=1';
import {RIM_HEIGHT} from './sports.mjs?v=161';
import {signText} from './text-legibility.mjs?v=161';
import {COURT,FARM,CROP_FIELDS,PADDOCK,WORKS,WORKS_GROUND,OUTSKIRT_BUILDINGS,OUTSKIRT_PAVING,PARK_BENCHES,CONTAINERS,TYRE_ISLANDS,OUTSKIRT_SIGNS,COURT_FENCES,PADDOCK_FENCES,WORKS_FENCES} from './outskirts-plan.mjs?v=142';
const TAU=Math.PI*2;
const box=(c,x,y,w,h,fill,r=2)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const line=(c,a,b,color,width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();};
const circle=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
const label=(c,s,x,y,size,color)=>{c.font=`800 ${size}px Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);};
const polygon=(c,points,fill)=>{c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
function parkLawn(c,color){
 c.fillStyle=color;c.beginPath();c.moveTo(240,430);c.bezierCurveTo(240,90,1000,85,1540,180);c.bezierCurveTo(2200,70,2460,720,2290,1420);c.bezierCurveTo(2360,1960,2550,2590,2110,2780);c.bezierCurveTo(1450,2910,510,2870,240,2370);c.bezierCurveTo(80,1710,100,890,240,430);c.closePath();c.fill();
}
function patchPath(c,p,inset=1){
 c.beginPath();if(p.points){const mx=p.x+p.w/2,my=p.y+p.h/2;p.points.forEach((v,i)=>{const x=mx+(v.x-mx)*inset,y=my+(v.y-my)*inset;i?c.lineTo(x,y):c.moveTo(x,y);});c.closePath();}else c.roundRect(p.x,p.y,p.w,p.h,8);
}
export function drawOutskirtsGround(c,area={left:0,top:0,right:8000,bottom:7200}){
 // The enlarged park is a continuous lawn with varied meadow edges.
 parkLawn(c,tone('#92c16c'));
 for(const [x,y,rx,ry] of [[660,480,430,260],[1940,510,350,250],[500,2210,390,370],[1740,2630,430,130]]){c.save();c.translate(x,y);c.scale(rx,ry);const shade=c.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,tone('#83a78d80'));shade.addColorStop(1,tone('#83a78d00'));c.fillStyle=shade;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore();}
 meadow(c,area);
 // Crop rows and meadow parcels lend the western outskirts a rural identity.
 for(const f of CROP_FIELDS){if(f.x+f.w<area.left||f.y+f.h<area.top||f.x>area.right||f.y>area.bottom)continue;box(c,f.x,f.y,f.w,f.h,f.color,35);for(let yy=f.y+22;yy<f.y+f.h;yy+=24)line(c,{x:f.x+14,y:yy},{x:f.x+f.w-14,y:yy-5},'#899c7947',4);}
 for(const b of OUTSKIRT_BUILDINGS.filter(b=>b.id.startsWith('farm-')))box(c,b.x-20,b.y-20,b.w+40,b.h+45,tone('#98ac8c'),12);
 box(c,PADDOCK.x,PADDOCK.y,PADDOCK.w,PADDOCK.h,tone('#91ad86'),8);for(let i=0;i<25;i++){const x=PADDOCK.x+40+(i*83)%450,y=PADDOCK.y+40+(i*127)%520;circle(c,x,y,9+i%4,tone('#a3b58e'));}
 // Allotments: beds, sheds, bean frames, water butts and a little scarecrow.
 box(c,280,3010,630,370,'#b8ae8b',20);
 for(let row=0;row<2;row++)for(let col=0;col<4;col++){
  const x=305+col*150,y=3040+row*158;box(c,x,y,125,125,'#7f7760',3);box(c,x+5,y+5,115,115,row?'#927b60':'#7d8363',1);
  for(let k=0;k<4;k++)for(let j=0;j<5;j++){const xx=x+15+k*28,yy=y+18+j*22;circle(c,xx,yy,5.5,col%2?tone('#628570'):tone('#77996c'));if((j+k)%3===0)circle(c,xx+1,yy-1,2.4,row?'#b28c6c':'#b8ad76');}
  box(c,x+6,y-13,39,25,'#746861',3);line(c,{x:x+9,y:y-9},{x:x+42,y:y+7},'#b7a080',2);circle(c,x+105,y-9,10,'#617b7b');circle(c,x+105,y-9,6,'#7f9890');
 }
 line(c,{x:875,y:3060},{x:875,y:3110},'#8b715c',4);line(c,{x:856,y:3080},{x:894,y:3080},'#8b715c',4);box(c,864,3070,22,27,'#bd9274');circle(c,875,3060,10,'#d5c08b');box(c,858,3053,34,5,'#8d775d');
 // Dusty aggregate contrasts with town lawns; the painted concrete aprons
 // below retain tarmac grip while the loose yard uses normal dirt handling.
 polygon(c,WORKS_GROUND.map(p=>[p.x,p.y]),'#a8a697');
 for(let i=0;i<120;i++){const x=5540+(i*197)%2310,y=3620+(i*347)%1870;line(c,{x,y},{x:x+12+(i%5)*9,y:y+9},i%2?'#767d7532':'#bec0a242',1.5);}
 // Flat oil stains, windblown scraps and encroaching weeds age the yard without
 // disguising solid obstacles or putting invisible hazards in the driving lines.
 for(const [x,y,r] of [[6110,4490,34],[7480,4400,29],[6310,5010,23],[7500,3850,18]]){c.save();c.translate(x,y);c.rotate(.3);c.scale(1,.5);circle(c,0,0,r,'#54615d32');circle(c,12,3,r*.55,'#58675b24');c.restore();}
 for(const [x,y] of [[5600,4080],[7780,4400],[5700,5350],[7780,5200],[6580,3690]])for(let i=0;i<6;i++){const xx=x+i*11,yy=y+Math.sin(i*7)*9;line(c,{x:xx-3,y:yy+7},{x:xx+3,y:yy-8},'#728778',2);if(i%2)box(c,xx+4,yy,7,4,'#d0bd9680',0);}
 for(const p of OUTSKIRT_PAVING.filter(p=>p.id.startsWith('works'))){patchPath(c,p);c.fillStyle='#a6a293';c.fill();}
 // Painted loading chevrons and faded drift circles stay on the ground.
 c.save();const pad=OUTSKIRT_PAVING.find(p=>p.id==='works-skidpad');c.strokeStyle='#e6c283';c.lineWidth=4;c.lineJoin='round';c.setLineDash([16,12]);patchPath(c,pad,.93);c.stroke();c.setLineDash([]);patchPath(c,pad);c.clip();c.strokeStyle='#717c7760';c.lineWidth=3;c.beginPath();c.ellipse(6270,4480,85,95,-.2,0,TAU);c.stroke();c.restore();
 for(let x=7300;x<7610;x+=28)line(c,{x,y:4234},{x:x+42,y:4276},'#d1bb79',7);label(c,'KEEP CLEAR',7460,4303,18,'#dcc28b');
}
function building(c,b){
 const {x,y,w,h,kind,color}=b;box(c,x,y,w,h,color,4);box(c,x+5,y+5,w-10,h-25,kind==='foundry'?'#74675f':kind==='cottage'?'#877a69':'#6b7b7e',3);
 line(c,{x:x+w/2,y:y+7},{x:x+w/2,y:y+h-28},'#ad9f8b',4);for(let xx=x+15;xx<x+w-10;xx+=17)line(c,{x:xx,y:y+12},{x:xx,y:y+h-30},'#d7cfb52b',2);
 polishBuilding(c,b);
 if(kind==='foundry'){box(c,x+22,y+15,45,45,'#8d7365');box(c,x+18,y+10,53,15,'#aa8a73');}
 else if(kind==='cottage'){box(c,x+w/2-12,y+h-29,24,29,'#c2b291');}
 else {const dw=Math.min(90,w-30);box(c,x+w/2-dw/2,y+h-32,dw,32,'#536672',1);for(let yy=y+h-27;yy<y+h;yy+=6)line(c,{x:x+w/2-dw/2+3,y:yy},{x:x+w/2+dw/2-3,y:yy},'#97a6a0',1);}
}
export function drawOutskirtsStructures(c,visible=()=>true){
 for(const b of OUTSKIRT_BUILDINGS)if(visible(b))building(c,b);
 for(const b of CONTAINERS.filter(b=>b.id!=='skyline-vault'&&visible(b))){box(c,b.x+6,b.y+8,b.w,b.h,'#3f454737',3);box(c,b.x,b.y,b.w,b.h,b.color,2);const tall=b.h>b.w;for(let n=8;n<(tall?b.h:b.w)-5;n+=12){line(c,{x:b.x+(tall?4:n),y:b.y+(tall?n:4)},{x:b.x+(tall?b.w-4:n),y:b.y+(tall?n:b.h-4)},'#e7ccb64a',2);if(n%3===2)box(c,b.x+(tall?5:n),b.y+(tall?n:5),tall?10:4,tall?4:14,'#8b59496b',1);}box(c,b.x+8,b.y+b.h-19,Math.min(31,b.w-16),8,'#d2c8ae9c',1);}
 for(const t of TYRE_ISLANDS)for(let i=0;i<9;i++){const a=i*2.4,r=Math.sqrt(i)*9,x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r;circle(c,x+3,y+4,11,'#3d444849');circle(c,x,y,11,'#303d45');circle(c,x,y,7,'#68777a');circle(c,x,y,4,'#25333c');}
 const p=COURT;box(c,p.x-6,p.y-6,p.w+12,p.h+12,'#d7c3aa',5);box(c,p.x,p.y,p.w,p.h,'#7a9e9f',3);box(c,p.x,p.y,p.w/2,p.h,'#b78f91',3);
 c.strokeStyle='#f1dcc0';c.lineWidth=3;c.strokeRect(p.x+15,p.y+15,p.w-30,p.h-30);line(c,{x:p.x+p.w/2,y:p.y+15},{x:p.x+p.w/2,y:p.y+p.h-15},'#f1dcc0',3);c.beginPath();c.arc(p.x+p.w/2,p.y+p.h/2,58,0,TAU);c.stroke();
 for(const side of [0,1]){const x=p.x+(side?p.w-30:30),y=p.y+p.h/2,sign=side?-1:1;c.strokeRect(side?x-110:x,y-70,110,140);c.beginPath();c.arc(x+sign*110,y,70,side?Math.PI/2:-Math.PI/2,side?Math.PI*1.5:Math.PI/2);c.stroke();line(c,{x,y},{x,y:y-RIM_HEIGHT},'#536675',5);circle(c,x+sign*18,y,13,'#263d3f30');line(c,{x,y:y-RIM_HEIGHT-25},{x,y:y-RIM_HEIGHT+25},'#dfc7bc',7);c.strokeStyle='#e5a172';c.lineWidth=3;c.beginPath();c.arc(x+sign*18,y-RIM_HEIGHT,11,0,TAU);c.stroke();for(const off of [-7,0,7])line(c,{x:x+sign*18+off,y:y-RIM_HEIGHT+5},{x:x+sign*18+off*.6,y:y-RIM_HEIGHT+17},'#eee2ccaa',1);}
 for(const b of PARK_BENCHES)if(b.id==='rec-west-fork')drawParkBench(c,b);
}
function sign(c,x,y,w,title,subtitle,industrial=false){
 for(const dx of [15,w-23]){box(c,x+dx,y+53,8,30,'#536669');box(c,x+dx-4,y+79,16,5,'#6d7a71');}
 box(c,x,y,w,60,industrial?'#d7b776':'#d2c39c',4);box(c,x+4,y+4,w-8,52,industrial?'#48575f':'#537267',2);
 if(industrial)for(let k=0;k<5;k++)polygon(c,[[x+6+k*15,y+5],[x+14+k*15,y+5],[x+6+k*15,y+22]],'#deb976');
 signText(c,title,x+w/2,y+21,industrial?27:22,industrial?'#fff0d4':'#fff0da','Arial,sans-serif',w-18);signText(c,subtitle,x+w/2,y+45,10,industrial?'#ffebcb':'#e6f4df','Arial,sans-serif',w-18);
}
function fence(c,s,style,camera,w,h){
 const left=camera?camera.x-w/(2*camera.zoom)-35:-Infinity,right=camera?camera.x+w/(2*camera.zoom)+35:Infinity,top=camera?camera.y-h/(2*camera.zoom)-35:-Infinity,bottom=camera?camera.y+h/(2*camera.zoom)+35:Infinity;
 if(Math.max(s.a.x,s.b.x)<left||Math.min(s.a.x,s.b.x)>right||Math.max(s.a.y,s.b.y)<top||Math.min(s.a.y,s.b.y)>bottom)return;
 const mesh=style==='mesh',len=Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y),dx=(s.b.x-s.a.x)/len,dy=(s.b.y-s.a.y)/len;
 line(c,{x:s.a.x+3,y:s.a.y+7},{x:s.b.x+3,y:s.b.y+7},'#31464b36',6);line(c,s.a,s.b,mesh?'#647c7e':'#7a8068',mesh?5:7);
 for(let d=0;d<=len;d+=mesh?28:54){const x=s.a.x+dx*d,y=s.a.y+dy*d;if(x<left||x>right||y<top||y>bottom)continue;box(c,x-3,y-9,6,20,mesh?'#8b9c98':'#ab9f80',1);if(mesh){line(c,{x:x-9,y:y-5},{x:x+9,y:y+8},'#b6c4b285',1);line(c,{x:x-9,y:y+8},{x:x+9,y:y-5},'#b6c4b285',1);}}
}
export function drawOutskirtsForeground(c,g,camera=null,w=0,h=0){
 if(g.interior||g.circuit.active)return;
 for(const s of COURT_FENCES)fence(c,s,'mesh',camera,w,h);for(const s of PADDOCK_FENCES)fence(c,s,'wood',camera,w,h);for(const s of WORKS_FENCES)fence(c,s,'mesh',camera,w,h);
 const gate=COURT.gate;for(const x of [gate.x-gate.width/2,gate.x+gate.width/2])box(c,x-4,gate.y-10,8,24,'#d9c28f',2);
 for(const s of OUTSKIRT_SIGNS)sceneryLayer(c,g.scenery,s,c=>sign(c,s.x,s.y,s.w,s.title,s.subtitle,s.industrial));
 for(const b of OUTSKIRT_BUILDINGS)if(b.kind==='foundry'){box(c,b.x+50,b.y+b.h-48,b.w-100,34,'#3f4e56',2);label(c,'NENE METALWORKS',b.x+b.w/2,b.y+b.h-31,21,'#e2c18f');}
}
export function drawOutskirtsMap(c){
 parkLawn(c,tone('#72937b'));box(c,FARM.x,FARM.y,FARM.w,FARM.h,tone('#84977b'),100);box(c,WORKS.x,WORKS.y,WORKS.w,WORKS.h,'#7c8179',70);
 box(c,COURT.x,COURT.y,COURT.w,COURT.h,'#b4c3b4',1);for(const p of OUTSKIRT_PAVING.filter(p=>p.id.startsWith('works'))){patchPath(c,p);c.fillStyle='#a5a69b';c.fill();}
 for(const b of [...OUTSKIRT_BUILDINGS,...CONTAINERS])box(c,b.x,b.y,b.w,b.h,b.kind?'#c7b6ac':'#b99d84',1);
}
export function drawHorse(c,a){
 c.save();c.translate(a.x,a.y);c.rotate(a.a);c.fillStyle='#2a3f3b33';c.beginPath();c.ellipse(2,5,30,15,0,0,TAU);c.fill();
 const body=a.coat,walk=Math.sin(a.age*3)*3;
 for(const side of [-1,1])for(const x of [-16,13]){box(c,x-3,side*10+(x<0?walk:-walk),9,8,body,3);box(c,x-2,side*13+(x<0?walk:-walk),7,5,'#50504b',2);}
 c.fillStyle=body;c.beginPath();c.ellipse(-2,0,26,13,0,0,TAU);c.fill();c.beginPath();c.ellipse(22,0,17,8,-.1,0,TAU);c.fill();box(c,31,-6,12,12,a.kind==='horse'&&a.id==='horse1'?'#c8bba5':'#b99d81',4);
 c.strokeStyle=a.mane;c.lineWidth=5;c.beginPath();c.moveTo(-24,0);c.quadraticCurveTo(-35,5+Math.sin(a.age*1.5)*3,-39,0);c.moveTo(4,-8);c.lineTo(25,-5);c.stroke();
 for(const y of [-6,6])polygon(c,[[25,y],[32,y*1.7],[35,y*.7]],body);circle(c,31,-4,1.4,'#2e4143');if(a.id==='horse1')box(c,24,-2,12,3,'#e4d6bd',1);c.restore();
}

export function drawParkBench(c,b){c.save();c.translate(b.x,b.y);c.rotate(b.a);box(c,-37,-8,77,23,'#3c51483a',4);for(const x of [-28,25])box(c,x,-11,5,27,'#586e70',2);box(c,-37,-9,75,6,'#8c7d70',2);box(c,-37,-1,75,7,'#a28b71',2);box(c,-37,8,75,6,'#8c7d70',2);line(c,{x:-32,y:-6},{x:32,y:-6},'#c0aa87',1.5);c.restore();}
