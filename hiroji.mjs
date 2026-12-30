import {environmentAmbientBusy} from './environment-eggs.mjs?v=151';
import {sayAmbient,ageAmbient} from './speech.mjs?v=149';
import {SOFA,drawSofa} from './heroji-sofa.mjs?v=149';
import {BUILDINGS} from './borough-plan.mjs?v=148';
const building=BUILDINGS.find(b=>b.id==='pub');
export const HIROJI_DOOR={x:building.x+building.w/2,y:building.y+building.h+24};
const furniture=(kind,x,y,w,h)=>({kind,x,y,w,h});
export const HIROJI_ROOM={name:'Heroji',door:HIROJI_DOOR,width:640,height:520,entry:{x:320,y:422},exit:{x:320,y:477},walls:[],furniture:[furniture('sideboard',70,45,500,40),furniture('bar',100,125,440,48),{...SOFA},...[[438,245],[438,380]].map(([x,y])=>furniture('bistro',x,y,126,90))],spots:[{x:320,y:205,id:'hiroji',label:'TALK TO RAVI'}],rugs:[{x:244,y:234,w:152,h:220,color:'#b0777b'}],tiles:{x:28,y:28,w:584,h:163}};
const colours=['#c593a4','#b09fc0'];
export class Hiroji {
 constructor(){this.staff={id:'ravi',name:'Ravi',x:320,y:104,a:Math.PI/2,color:'#c89472',bark:'',barkTime:0};this.diners=HIROJI_ROOM.furniture.filter(f=>f.kind==='bistro').flatMap((f,i)=>[-1,1].map(side=>({id:'diner-'+i+'-'+side,x:f.x+f.w/2,y:side<0?f.y+9:f.y+f.h-9,a:side<0?Math.PI/2:-Math.PI/2,color:colours[i],bark:'',barkTime:0})));this.clock=9;this.index=0;this.chatIndex=0;}
 get actors(){return [this.staff,...this.diners];}
 chat(){this.clock=32;this.staff.barkTime=0;return this.chatIndex++%2===0?[['Ravi','HEROJI','Back again, Charlie?'],['Charlie','','Just checking the naan is still bigger than my plate.']]:[['Ravi','HEROJI','Fancy another madras?'],['Charlie','','If Dad asks, I ordered something mild.']];}
 update(dt,g){for(const p of this.actors)ageAmbient(p,dt,g);if(g.interior!=='hiroji')return;this.clock=Math.max(0,this.clock-dt);if(g.speech?.blocked||environmentAmbientBusy(g)||g.speech?.voices(g).length||this.clock||Math.hypot(g.player.x-this.staff.x,g.player.y-this.staff.y)>235)return;const text=['Back again, Charlie?','Fancy another madras?','The usual? I’ll hide the extra chilli.'][this.index++%3];sayAmbient(this.staff,text);this.clock=32+this.index%3*5;}
}
const box=(c,x,y,w,h,col,r=2)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
export function drawHiroji(c,g,time,person){
 const room=HIROJI_ROOM;c.save();
 c.textAlign='center';c.textBaseline='middle';c.font='bold 20px Arial';c.fillStyle='#f3d8b3';c.fillText('HEROJI',320,23);c.font='bold 11px Arial';c.fillStyle='#73505d';c.fillText('INDIAN KITCHEN · ALWAYS A FAMILIAR FACE',320,190);
 drawSofa(c,time);for(const x of [595]){box(c,x-5,210,10,110,'#a47b83');box(c,x-3,214,6,102,'#91b8b8');dot(c,x,355,14,'#638d7d');dot(c,x-5,349,8,'#94b49a');box(c,x-7,365,14,12,'#a56f73');}
 const bar=room.furniture.find(f=>f.kind==='bar');box(c,bar.x+4,bar.y+5,bar.w,bar.h,'#44334238',4);box(c,bar.x,bar.y,bar.w,bar.h,'#6f4e5c',5);box(c,bar.x+5,bar.y+5,bar.w-10,bar.h-12,'#bd8c6c',4);box(c,bar.x+8,bar.y+7,bar.w-16,7,'#e7c79c',2);
 for(const x of [128,155,182,445,472,499]){dot(c,x,149,7,'#eee0c4');dot(c,x,149,4,'#a77853');}box(c,350,140,45,22,'#465965',3);box(c,356,144,31,11,'#a5c9ba',1);
 person(c,g.hiroji.staff,g.hiroji.staff.color,1);box(c,312,107,16,10,'#ede1c9',2);
 room.furniture.filter(f=>f.kind==='bistro').forEach((f,i)=>{for(const side of [-1,1]){const p=g.hiroji.diners[i*2+(side>0?1:0)],fy=side<0?f.y+33:f.y+f.h-33;person(c,p,p.color,.9);
  dot(c,p.x,fy,13,'#f8ecd7');dot(c,p.x-4,fy,6,'#eee0b4');for(let j=0;j<8;j++)dot(c,p.x-7+j%3*3,fy-4+Math.floor(j/3)*3,.9,'#fff3d5');dot(c,p.x+6,fy+1,6.5,'#af784d');dot(c,p.x+6,fy,5,'#b6603f');dot(c,p.x+7,fy-1,1.7,'#e4a46a');dot(c,p.x+4,fy+2,1.3,'#6a8c66');
  c.fillStyle='#e0bc85';c.beginPath();c.ellipse(f.x+25,fy,8,5,.4,0,Math.PI*2);c.fill();for(const dx of [-3,2])dot(c,f.x+25+dx,fy,1.2,'#a98159');const reach=1+Math.sin(time*1.8+i+side)*.7;dot(c,p.x+10,p.y+(side<0?9:-9)*reach,2.7,'#d7b091');}
 });c.restore();
}

export function drawHerojiEntrance(c){
 const p=HIROJI_DOOR;c.save();box(c,p.x-29,p.y-13,58,15,'#d8c5aa',2);box(c,p.x-23,p.y-51,46,40,'#4d5864',3);box(c,p.x-17,p.y-46,34,31,'#8cbdbb',2);box(c,p.x-2,p.y-45,3,30,'#d3b995');box(c,p.x+9,p.y-29,3,7,'#f1d8ad',1);box(c,p.x-33,p.y-55,66,6,'#cba68c',1);c.font='bold 8px Arial';c.textAlign='center';c.fillStyle='#faf0d8';c.fillText('OPEN',p.x,p.y-34);c.restore();
}
