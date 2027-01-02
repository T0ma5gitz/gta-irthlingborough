import {policeActors} from './audi-art.mjs?v=114';
import {drawCellTunnel} from './cell-tunnel.mjs?v=169';
import {CELL_BED,CELL_DOOR} from './custody.mjs?v=71';
import {POLICE_DOOR} from './borough-layout.mjs?v=148';
export const POLICE_ROOM={name:'Borough Police',door:POLICE_DOOR,width:700,height:540,entry:{x:350,y:442},exit:{x:350,y:497},walls:[{x:510,y:48,w:8,h:170,barred:true},{x:510,y:48,w:140,h:8,barred:true},{x:642,y:48,w:8,h:170,barred:true},{x:510,y:210,w:38,h:8,barred:true},{x:598,y:210,w:52,h:8,barred:true}],furniture:[{kind:'desk',x:65,y:70,w:105,h:48},{kind:'checkout',x:214,y:155,w:274,h:56},{kind:'bench',x:72,y:350,w:140,h:24},{kind:'bench',x:527,y:337,w:100,h:24},CELL_BED],spots:[{id:'police',x:350,y:248,label:'SPEAK TO CLERK'}],rugs:[{x:243,y:385,w:214,h:74,color:'#82939e'}],actors:[{x:350,y:131,a:Math.PI/2,name:'Clerk'},{x:105,y:157,a:-Math.PI/2,name:'Officer'},{id:'release-officer',x:554,y:303,a:Math.PI,name:'Officer'}]};
const box=(c,x,y,w,h,color,r=1)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
function photo(c,x,y,w=15,h=13){box(c,x,y,w,h,'#78645e');box(c,x+2,y+2,w-4,h-4,'#abc4c2');for(const [dx,dy,col] of [[5,6,'#bd927b'],[10,7,'#e3c0a3']]){dot(c,x+dx,y+dy,2.2,col);box(c,x+dx-2,y+dy+2,4,3,'#9e839e');}}
// A biscuit tin in the shape of a London bus, on the worktop by the hob.
function londonBus(c,x,y){
 box(c,x+2,y+3,29,17,'#3b2a3344',2);box(c,x,y,29,18,'#8d1420',2);box(c,x+.8,y+.6,27.4,6,'#e8404a',2);box(c,x+3,y+2,18,1.6,'#ff8c8c',1);
 box(c,x+.8,y+6.4,27.4,10.4,'#cf2029',1);for(let i=0;i<5;i++)box(c,x+2.4+i*5.1,y+7.4,3.8,2.6,'#cfe3ee',.5);box(c,x+.8,y+10.6,27.4,1.3,'#f4c531',0);
 for(let i=0;i<4;i++)box(c,x+2.4+i*5.1,y+12.6,3.8,2.4,'#cfe3ee',.5);box(c,x+23,y+12.6,3.4,4.2,'#6e0f18',.5);for(const d of[6.5,20]){dot(c,x+d,y+17.4,2.3,'#17181c');dot(c,x+d,y+17.4,.9,'#a9adb3');}
}
export function drawGrandmaDetails(c){
 // Small family possessions stay on existing surfaces; no new collision,
 // prompt, highlight or marker accompanies the radio before story completion.
 londonBus(c,424,57);photo(c,148,380,17,14);photo(c,170,382,13,12);photo(c,506,333,17,14);
 box(c,531,344,9,10,'#96afac',3);for(const [dx,dy,color] of [[-4,-6,'#dfa0b8'],[3,-9,'#d8b6cc'],[7,-4,'#ead2bd']]){c.strokeStyle='#7d927b';c.lineWidth=1;c.beginPath();c.moveTo(535,347);c.lineTo(535+dx,340+dy);c.stroke();dot(c,535+dx,340+dy,3,color);}
 for(const [x,y] of [[552,340],[544,357]]){dot(c,x+2,y+5,4,'#9c8a83');box(c,x,y,4,8,'#ead8bc');dot(c,x+2,y,1.3,'#edc88e');}
 box(c,190,381,17,15,'#e7d5c7');c.fillStyle='#956f91';c.font='700 3.6px Arial';c.textAlign='center';c.fillText('HAPPY',198,386);c.fillText('RETIREMENT',198,391);drawRadio(c,213,381);
 photo(c,225,41,25,22);
}
export function drawRadio(c,x,y){box(c,x,y,7,12,'#252933',1);box(c,x+1,y+3,4,3,'#575d60',0);box(c,x+1,y-2,1,4,'#252933',0);box(c,x+5,y-6,1,7,'#252933',0);for(let i=0;i<3;i++)box(c,x+1,y+8+i,4,.4,'#6a6c6c',0);}
export function drawPoliceDetails(c,room,person,g){
 box(c,48,24,165,28,'#40516c',2);c.fillStyle='#e8dcc5';c.font='700 10px Arial';c.textAlign='center';c.fillText('BOROUGH POLICE',130,41);box(c,249,48,200,37,'#a99583',2);for(let i=0;i<6;i++)box(c,257+i*31,55,24,23,['#e3d1b6','#a5b6b7','#c4a6b1'][i%3]);
 const bed=CELL_BED;box(c,bed.x,bed.y,bed.w,bed.h,'#52616b',1);box(c,bed.x+3,bed.y+3,bed.w-6,bed.h-6,'#9aa6a5',1);box(c,bed.x+5,bed.y+5,16,18,'#d4d0bc',1);box(c,621,173,14,13,'#adb5b8',4);dot(c,628,176,5,'#d8ddda');drawCellTunnel(c);
 for(const original of room.actors){const scene=policeActors(g),p=scene&&original.name==='Officer'&&!original.id?{...scene.officer,a:scene.examining?scene.officer.a+Math.sin(scene.elapsed*2)*.13:scene.officer.a}:original;person(c,p,p.name==='Clerk'?'#7998ad':'#354b69',1.02,'#263b55');dot(c,p.x+5,p.y-5,1.8,'#d5c189');}
 // The empty cell is closed, with a locked barred front and a basic bed.
 for(const wall of room.walls){box(c,wall.x,wall.y,wall.w,wall.h,'#52697b');if(wall.w>wall.h){for(let x=wall.x+5;x<wall.x+wall.w;x+=10)box(c,x,wall.y-12,2,21,'#a5b7bd');}else for(let y=wall.y+4;y<wall.y+wall.h;y+=10)box(c,wall.x-4,y,15,2,'#9baeb7');}
 c.save();c.translate(CELL_DOOR.x,CELL_DOOR.y);c.rotate((g?.custody.open||0)*Math.PI/2);box(c,0,0,50,8,'#475a6c');for(let x=3;x<48;x+=7)box(c,x,-9,2,21,'#afbdc1');box(c,44,1,4,6,'#d2be8f');c.restore();
 box(c,289,164,61,22,'#f0dfc6');c.fillStyle='#5e6678';c.font='700 6px Arial';c.textAlign='center';c.fillText('FRONT DESK',320,177);
}
