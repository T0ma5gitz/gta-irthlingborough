import {OPTIONAL_INTERIORS} from './optional-interiors.mjs?v=144';
import {FARM_OFFICE_DOOR} from './farm-plan.mjs?v=71';
import {CELL_DOOR} from './custody.mjs?v=71';
import {HOME,GRANDMA_DOOR,SCHOOL_DOOR,CHURCH_DOOR,SUB_DOOR,MARKET_DOOR,WILDWARD_DOOR,CROSS} from './borough-layout.mjs?v=144';
import {HIROJI_ROOM} from './hiroji.mjs?v=144';
import {HOME_ARMCHAIR} from './home-scene.mjs?v=130';
import {POLICE_ROOM} from './mission-rooms.mjs?v=144';
import {POWER_ROOMS} from './power-rooms.mjs?v=137';
import {FARM_SHOP_ROOMS} from './farm-shop-room.mjs?v=141';
import {STOP_ROOMS} from './stop-rooms.mjs?v=141';
import {PRISON_ROOMS} from './prison-rooms.mjs?v=128';
import {winter} from './season.mjs?v=112';
import {BASE_ROOMS} from './base-room.mjs?v=125';
export const INTERIOR_LAYOUT='cozy-1',INTERACT_REACH=56,EXIT_REACH=45;
const wall=(x,y,w,h)=>({x,y,w,h}),f=(kind,x,y,w,h,color)=>({kind,x,y,w,h,color});
export const INTERIORS={
 ...OPTIONAL_INTERIORS,...POWER_ROOMS,...PRISON_ROOMS,...STOP_ROOMS,...FARM_SHOP_ROOMS,...BASE_ROOMS,
 hiroji:HIROJI_ROOM,
 police:POLICE_ROOM,
 'farm-office':{name:'Farm office',door:FARM_OFFICE_DOOR,width:500,height:450,entry:{x:250,y:340},exit:{x:250,y:407},walls:[],furniture:[f('gang-desk',185,100,225,50),f('gang-cabinet',45,245,90,55),f('gang-locker',408,350,40,48),f('wall-chalkboard',43,46,130,148),f('wall-planning-board',332,188,132,147)],spots:[],rugs:[]},
 home:{name:'Home',door:HOME,width:650,height:500,entry:{x:340,y:398},exit:{x:340,y:457},storyPoint:{x:340,y:390},walls:[wall(285,28,10,152),wall(285,270,10,170),wall(295,240,105,10),wall(490,240,132,10)],furniture:[{...HOME_ARMCHAIR},f('sofa',62,65,160,65,'#729da6'),f('coffee',105,167,90,42),f('tv',42,290,55,90),f('bookcase',165,392,90,35),f('counter',350,48,255,55),f('fridge',555,120,50,73),f('table',355,310,115,70),f('piano',510,315,105,72)],spots:[{x:530,y:155,id:'fridge',label:'OPEN FRIDGE'},{x:122,y:335,id:'home-tv',label:'WATCH TELEVISION'},{x:562,y:414,id:'piano',label:'PLAY PIANO'}],rugs:[{x:45,y:53,w:202,h:191,color:'#b9a2b5'},{x:320,y:282,w:170,h:123,color:'#d2bfa6'}],tiles:{x:300,y:28,w:322,h:211}},
 grandma:{name:'Grandma’s house',door:GRANDMA_DOOR,width:620,height:480,entry:{x:310,y:380},exit:{x:310,y:437},walls:[wall(260,28,10,152),wall(260,270,10,143),wall(270,230,55,10),wall(415,230,177,10)],furniture:[f('sofa',57,62,155,65,'#b791a4'),f('coffee',94,162,90,42),f('tv',38,290,55,85),f('bookcase',145,378,90,35),f('counter',290,48,270,55),f('fridge',540,115,35,75),f('table',325,300,110,68),f('sideboard',500,330,65,46)],spots:[{x:430,y:172,id:'grandma',label:'TALK TO GRANDMA'}],rugs:[{x:42,y:48,w:192,h:185,color:'#c4a7b3'},{x:303,y:276,w:158,h:116,color:'#c1b4a5'}],tiles:{x:275,y:28,w:317,h:201}},
 church:{name:'St Peter’s Church',door:CHURCH_DOOR,width:600,height:650,entry:{x:300,y:549},exit:{x:300,y:607},walls:[],furniture:[...Array.from({length:4},(_,i)=>[f('pew',55,245+i*75,190,30),f('pew',355,245+i*75,190,30)]).flat(),f('altar',205,90,190,60)],spots:[{x:300,y:194,id:'church',label:'TAKE A MOMENT'}]},
 subshop:{name:'2sub2way',door:SUB_DOOR,width:440,height:340,entry:{x:220,y:248},exit:{x:220,y:297},walls:[],furniture:[f('subcounter',72,110,296,52),f('sideboard',42,195,65,40)],spots:[{x:220,y:190,id:'sub',label:'COLLECT TOASTED SUB'}]},
 market:{name:'Aldi',door:MARKET_DOOR,width:620,height:480,entry:{x:310,y:380},exit:{x:310,y:437},walls:[],furniture:[f('fridgeRow',58,50,320,55),f('shelf',110,140,60,190),f('shelf',270,140,60,190),f('produce',440,70,135,65),f('checkout',425,300,140,50)],spots:[{x:480,y:391,id:'market',label:'TALK TO SHOPKEEPER'}]},
 school:{name:'Huxlow',door:SCHOOL_DOOR,width:740,height:540,entry:{x:370,y:440},exit:{x:370,y:497},walls:[wall(294,28,10,152),wall(294,250,10,125),wall(436,28,10,152),wall(436,250,10,125),wall(28,365,150,10),wall(250,365,44,10),wall(446,365,44,10),wall(562,365,150,10)],furniture:[...Array.from({length:3},(_,r)=>[f('desk',62,110+r*78,75,40),f('desk',181,110+r*78,75,40),f('desk',485,110+r*78,75,40),f('desk',604,110+r*78,75,40)]).flat(),f('stage',60,400,190,30),f('bench',75,477,110,18),f('bench',555,477,110,18)],spots:[{x:370,y:152,id:'school',label:'READ NOTICEBOARD'}]},
 cave:{name:'Beneath the Cross',door:{x:CROSS.x,y:CROSS.y+85},width:760,height:680,entry:{x:380,y:565},exit:{x:380,y:625},pathRadius:52,walls:[],furniture:[],spots:[],paths:[[{x:380,y:625},{x:380,y:455},{x:210,y:350},{x:150,y:170}],[{x:380,y:455},{x:590,y:340},{x:610,y:155}],[{x:210,y:350},{x:380,y:245},{x:590,y:340}]]},
 wildward:{name:'Wildward',door:WILDWARD_DOOR,width:560,height:500,entry:{x:280,y:395},exit:{x:280,y:457},walls:[],furniture:[f('counter',55,45,290,52),f('fridge',365,43,42,60),f('service',65,112,330,40),f('bistro',65,205,125,90),f('bistro',370,205,125,90),f('bistro',65,345,125,90),f('bistro',370,345,125,90)],spots:[{x:280,y:179,id:'wildward',label:'TALK TO HOST'}],rugs:[{x:224,y:197,w:112,h:239,color:'#ab7e8b'}],tiles:{x:28,y:28,w:504,h:133}}
};
export const roomSpot=(id,spot)=>INTERIORS[id].spots.find(s=>s.id===spot)||INTERIORS[id].entry;
const overlap=(p,r,o)=>p.x+r>o.x&&p.x-r<o.x+o.w&&p.y+r>o.y&&p.y-r<o.y+o.h;
function segmentDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);}
// The family tree, in the corner by the front window, and nobody walks through it.
export const HOME_TREE={x:64,y:462,block:{x:26,y:404,w:70,h:76}};
export function interiorBlocked(id,x,y,r=11,doorOpen=0){const a=INTERIORS[id];if(!a)return true;if(x<28+r||x>a.width-28-r||y<28+r||y>a.height-24-r)return true;if(a.paths)return !a.paths.some(path=>path.some((b,i)=>i&&segmentDistance({x,y},path[i-1],b)<a.pathRadius-r));if(winter&&id==='home'&&overlap({x,y},r,HOME_TREE.block))return true;if(id==='police'&&doorOpen<.96&&overlap({x,y},r,CELL_DOOR))return true;return [...a.walls,...a.furniture].some(o=>overlap({x,y},r,o));}
export function doorNear(p){return Object.entries(INTERIORS).find(([,a])=>!a.secret&&Math.hypot(p.x-a.door.x,p.y-a.door.y)<76)?.[0]||null;}
export function spotNear(id,p){const a=INTERIORS[id];return a?.spots.find(s=>{const d=Math.hypot(p.x-s.x,p.y-s.y);if(d>INTERACT_REACH)return false;for(let i=1;i<d/8;i++){const q={x:p.x+(s.x-p.x)*i/(d/8),y:p.y+(s.y-p.y)*i/(d/8)};if(a.walls.some(w=>overlap(q,0,w)))return false;}return true;})||null;}
