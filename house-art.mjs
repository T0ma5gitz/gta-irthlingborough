import {tone} from './season.mjs?v=103';
// Photo-inspired compound footprints. Coordinates remain shared with collision
// sampling; projecting bays and the attached garage link are real geometry.
export function houseParts(b){
 if(b.id==='home')return [{x:b.x,y:b.y,w:165,h:190},{x:b.x+165,y:b.y,w:58,h:150},{x:b.x+53,y:b.y+184,w:43,h:30}];
 if(b.id==='grandma')return [{x:b.x,y:b.y,w:b.w,h:b.h},{x:b.x+b.w-4,y:b.y+88,w:64,h:67}];
 return [{x:b.x,y:b.y,w:b.w,h:b.h}];
}
const box=(c,x,y,w,h,color,r=1)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const line=(c,p,color,w=2)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
const poly=(c,p,color)=>{c.fillStyle=color;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
function roof(c,x,y,w,h,axis='y',light='#6e6559',dark='#514e48'){
 box(c,x-4,y-4,w+8,h+8,'#343e41',2);box(c,x,y,w,h,light,1);
 if(axis==='y')poly(c,[[x+w/2,y],[x+w,y],[x+w,y+h],[x+w/2,y+h]],dark);else box(c,x,y+h/2,w,h/2,dark);
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let yy=y+4,row=0;yy<y+h;yy+=8,row++){line(c,[[x,yy],[x+w,yy]],'#383b3a65',1.2);for(let xx=x+(row%2)*6;xx<x+w;xx+=12)line(c,[[xx,yy-6],[xx+2,yy]],'#b2a28b3b',.8);}
 c.restore();line(c,axis==='y'?[[x+w/2,y],[x+w/2,y+h]]:[[x,y+h/2],[x+w,y+h/2]],'#9a8a73',3);
}
function brick(c,x,y,w,h,color){box(c,x,y,w,h,color);for(let yy=y+5,row=0;yy<y+h;yy+=6,row++){line(c,[[x,yy],[x+w,yy]],'#d4b39150',.8);for(let xx=x+(row%2)*6;xx<x+w;xx+=12)line(c,[[xx,yy-5],[xx,yy]],'#d4b39144',.7);}}
function window(c,x,y,w,h,panes=2){box(c,x-2,y-2,w+4,h+4,'#46515a');box(c,x,y,w,h,'#eee9d6');box(c,x+3,y+3,w-6,h-6,'#7d9eaa');for(let i=1;i<panes;i++)box(c,x+w*i/panes-1,y+1,2,h-2,'#eee9d6');line(c,[[x+5,y+5],[x+w-6,y+h-5]],'#d1dfd677',1);box(c,x-3,y+h,w+6,3,'#d6d4c0');}
function shrub(c,x,y,r,berry=false){for(const [dx,dy,k] of [[-9,0,.8],[8,-1,.85],[0,-9,1]]){c.fillStyle=dy<0?'#72957c':'#476f65';c.beginPath();c.arc(x+dx,y+dy,r*k,0,Math.PI*2);c.fill();}if(berry)for(let i=0;i<13;i++){c.fillStyle=i%2?'#a35f58':'#c37661';c.beginPath();c.arc(x+Math.sin(i*7)*r*.9,y-7+Math.cos(i*3)*r*.7,1.6,0,Math.PI*2);c.fill();}}
function tree(c,x,y){line(c,[[x,y+15],[x,y-18]],'#7a6c5d',4);for(let i=0;i<12;i++){const a=i*2.4,dx=Math.cos(a)*23,dy=Math.sin(a)*20;line(c,[[x,y],[x+dx,y+dy]],'#8a786a',1.5);c.fillStyle=i%2?'#c6c6ac':'#ded5b7';c.beginPath();c.arc(x+dx,y+dy,8+i%3,0,Math.PI*2);c.fill();}}
function dish(c,x,y){c.fillStyle='#39434c';c.beginPath();c.ellipse(x,y,9,7,-.4,0,Math.PI*2);c.fill();line(c,[[x,y],[x+9,y+7]],'#6e7980',1.5);}
export function drawFamilyHouse(c,b){
 if(!['home','grandma','homeGarage','grandmaGarage'].includes(b.id))return false;
 const {x,y,w,h}=b;c.save();
 for(const part of houseParts(b))box(c,part.x+10,part.y+12,part.w+4,part.h+4,'#34424c35',3);
 if(b.id.endsWith('Garage')){
  brick(c,x,y,w,h,'#89755f');roof(c,x,y,w,h-33,'x',b.id==='grandmaGarage'?'#716657':'#706656','#544f46');box(c,x+9,y+h-32,w-18,32,'#d4d5c8',2);for(let yy=y+h-28;yy<y+h;yy+=5)line(c,[[x+12,yy],[x+w-12,yy]],'#899791',1);box(c,x+w/2-8,y+h-13,16,3,'#43565d');
 }else if(b.id==='home'){
  box(c,x-22,y-23,w+44,h+99,tone('#94a88e'),4);
  // The narrow entrance wing now aligns with the main roof at the back.
  brick(c,x,y,165,190,'#a06750');brick(c,x+165,y,58,150,'#a16a52');roof(c,x,y,165,151,'y');roof(c,x+165,y,58,101,'y','#7b715e','#5d5a4e');
  poly(c,[[x-1,y+169],[x+82,y+121],[x+166,y+169]],'#e0dcc4');line(c,[[x-1,y+169],[x+82,y+121],[x+166,y+169]],'#333e3d',5);line(c,[[x+82,y+122],[x+82,y+169],[x+35,y+147],[x+82,y+169],[x+133,y+145]],'#34413e',3);
  poly(c,[[x+164,y+128],[x+194,y+100],[x+224,y+128]],'#dfdbc3');line(c,[[x+164,y+128],[x+194,y+100],[x+224,y+128]],'#35413e',4);line(c,[[x+194,y+101],[x+194,y+128],[x+170,y+122]],'#35413e',3);
  // A projecting white oriel with its own tiny tiled roof and side pane.
  roof(c,x+51,y+168,46,18,'x','#817b6c','#62655c');box(c,x+52,y+184,44,29,'#ede8d4',2);window(c,x+57,y+185,34,22,3);poly(c,[[x+96,y+186],[x+104,y+182],[x+104,y+205],[x+96,y+211]],'#c0d2cb');
  window(c,x+20,y+168,30,20,3);window(c,x+121,y+168,25,20,2);
  const doorX=195;roof(c,x+doorX-24,y+126,50,19,'x','#7c7562','#5a5c50');box(c,x+doorX-12,y+146,25,23,'#eee8d5',2);c.fillStyle='#839b9d';c.beginPath();c.ellipse(x+doorX,y+156,5,7,0,0,Math.PI*2);c.fill();box(c,x+doorX+8,y+161,2,2,'#b9a77c');box(c,x+doorX-8,y+166,16,2,'#b6b6a2');box(c,x+doorX-24,y+171,50,8,'#ad9682',1);
  line(c,[[x-20,y+237],[x-20,y+271],[x+doorX-31,y+271]],'#887c68',4);box(c,x+doorX-17,y+179,34,92,'#c6b399');
  for(let xx=x-4;xx<x+doorX-35;xx+=22)shrub(c,xx,y+258,13);shrub(c,x+230,y+205,11);dish(c,x+216,y+91);box(c,x+7,y+17,12,19,'#a4836b');line(c,[[x+13,y+17],[x+13,y+5]],'#d1ccc0',3);
 }else{
  box(c,x-22,y-24,w+44,h+95,tone('#9eac91'),4);brick(c,x,y,w,h,'#8d8067');roof(c,x,y,w,h-58,'x','#7b715f','#5c594d');
  // Brown brick facade, narrow window groups and the little pitched porch.
  window(c,x+31,y+h-52,19,20,1);window(c,x+83,y+h-52,18,20,1);window(c,x+166,y+h-52,52,22,3);
  window(c,x+26,y+h-24,20,22,1);window(c,x+188,y+h-23,27,21,2);roof(c,x+106,y+h-35,48,24,'y','#756f5c','#514f45');box(c,x+122,y+h-9,17,13,'#deddd0',1);box(c,x+126,y+h-7,9,11,'#5e7b7d');box(c,x+108,y+h+8,43,9,'#c8b99f');
  // Low roof physically connects to the garage on the right.
  brick(c,x+w-4,y+88,64,67,'#8b7d64');roof(c,x+w-4,y+88,64,67,'x','#7b715f','#565347');
  shrub(c,x+224,y+h+6,27,true);shrub(c,x+254,y+h+6,24,true);shrub(c,x+7,y+h+31,10);box(c,x+13,y+h+19,33,10,'#496879',2);dish(c,x+w-17,y+41);dish(c,x+w-19,y+79);box(c,x+w-38,y+11,14,22,'#9b8a71');line(c,[[x+w-31,y+12],[x+w-31,y-1]],'#b7b6a6',2);
  line(c,[[x-22,y+h+55],[x+100,y+h+55]],'#d6ccb6',3);line(c,[[x+158,y+h+55],[x+w+22,y+h+55],[x+w+22,y+h+26]],'#d6ccb6',3);box(c,x+112,y+h+17,36,41,'#d4c5ae');
 }
 c.restore();return true;
}
export function drawFamilyFoliage(c,b){if(b.id!=='home')return;tree(c,b.x+30,b.y+227);tree(c,b.x+147,b.y+229);}
