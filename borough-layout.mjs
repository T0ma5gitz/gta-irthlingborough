import {SKYLINE_SPAWN} from './treasure-plan.mjs?v=71';
import {outskirtsDistrict} from './outskirts-plan.mjs?v=142';
import {WORLD_EAST,eastDistrict} from './east-plan.mjs?v=145';
// Phase one geography, based on Tom's second paper map. North is up.
export const WORLD_LAYOUT='ward-borough-2';
export const SIZE={width:WORLD_EAST,height:7200};
export const HOME={x:2880,y:4950};
export const BICYCLE_HOME={x:3285,y:4915,a:Math.PI/2};
export const MOTOCROSS_HOME={x:6820,y:5940,a:Math.PI};
export const HOME_ROAD_GATE={x:3330,y:5350};
export const GRANDMA_FRONTAGE={x:4450,y:4800};
export const GRANDMA_DOOR={x:4730,y:4595};
export const SCHOOL_DOOR={x:3480,y:990};
export const CHURCH_DOOR={x:5020,y:3230};
export const SUB_DOOR={x:4370,y:2070};
export const MARKET_DOOR={x:7050,y:3050};
export const WILDWARD_DOOR={x:550,y:6800};
export const CROSS={x:5200,y:1900};
export const REC={x:1730,y:1950};
export const REC_PITCH={x:1380,y:1660,w:600,h:430};
export const SCHOOL_FIELD={x:4470,y:350,w:510,h:500};
export const LAKES_ENTRY={x:3300,y:5740};
export const NATURE={top:5740,entrance:LAKES_ENTRY,bridge:{x:3300,y:6220,w:58,h:280},west:1000,east:5500,
 // The reserve and its fence stop at the river.
 fenceEnd:8310};
export const POLICE_YARD={release:{x:5720,y:2520},desk:{x:6055,y:2482},bay:{x:5940,y:2540,a:Math.PI/2},kiosk:{x:5980,y:2295,w:150,h:150},clerk:{x:6055,y:2391,a:Math.PI/2}};
export const POLICE_DOOR={x:5760,y:2435};
export const REPAIR_BAY={x:3980,y:2585,w:180,h:160};
export const REPAIR={x:REPAIR_BAY.x+REPAIR_BAY.w/2,y:REPAIR_BAY.y+REPAIR_BAY.h/2};
export const LEWIS={x:3650,y:1080};
export const ISAAC={x:3520,y:5960};
export const CAR_SPAWNS={skyline:SKYLINE_SPAWN,rs3:{x:3160,y:5020,a:Math.PI/2},clio:{x:4990,y:4615,a:Math.PI/2},f1:{x:7580,y:430,a:Math.PI/2},panda:{x:200,y:3290,a:Math.PI/2}};
export const POOKIE_POINT={x:4860,y:6650};
export const FLOWER_POINT={x:1470,y:1010};
export const CAMPUS={x:6470,y:170,w:1000,h:690};
export const CLUB_GATE={x:6970,y:955};
export const CANOPY={x:150,y:3210,w:100,h:80};
// Circuit-local coordinates for the concealed kart shed.
export const KART_HIDE={x:2260,y:172,w:170,h:133,spawn:{x:2345,y:282,a:Math.PI/2}};
// Removed homes stay reserved, so settling other parcels cannot refill them.
export const REMOVED_HOUSE_IDS=['house3','house7','house8','house9','house4','house14'];
export const REWILD_PLOTS=[{id:'lakes-copse',x:3686,y:5264,w:260,h:252},{id:'school-copse',x:5006,y:624,w:292,h:252}];
export const OPEN_PLOTS=[{x:1476,y:3774,w:228,h:277},{x:4621,y:3999,w:260,h:277},{x:1158,y:5325,w:292,h:252},{x:1161,y:4821,w:228,h:277},...REWILD_PLOTS];
export const PAVING=[
 {id:'home-drive',material:'brick',x:3090,y:4925,w:140,h:255},
 {id:'grandma-drive',material:'brick',x:4910,y:4495,w:160,h:305},
 {id:'grandma-walk',material:'stone',x:4712,y:4590,w:36,h:210},
 {id:'repair-apron',x:3898,y:2562,w:450,h:215},
 {id:'police-yard',points:[{x:5520,y:2400},{x:6120,y:2400},{x:6120,y:2640},{x:5880,y:2630},{x:5670,y:2560},{x:5520,y:2480}]},
 {id:'market-parking',x:6870,y:3010,w:360,h:250},
 {id:'market-entry',x:6440,y:3120,w:430,h:90},
 {id:'school-court',x:2840,y:710,w:240,h:290},
 {id:'school-field',...SCHOOL_FIELD},
 {id:'wildward-terrace',x:360,y:6760,w:380,h:130}
];
export const homes=[];
function house(id,x,y,w=180,h=150){const colors=['#b9a5ab','#c5b49e','#b1aaa2','#c5a9b9','#a6b8af','#c7ad91'];homes.push({id,x,y,w,h,type:'house',label:'',color:colors[homes.length%colors.length]});}
export const BUILDINGS=[
 {id:'home',x:2685,y:4770,w:223,h:214,type:'home',label:'HOME',color:'#a56950'},
 {id:'homeGarage',x:3090,y:4780,w:140,h:155,type:'garageSmall',label:''},
 {id:'grandma',x:4600,y:4350,w:260,h:205,type:'grandma',label:'GRANDMA’S HOUSE',color:'#bba4b6'},
 {id:'grandmaGarage',x:4920,y:4350,w:140,h:155,type:'garageSmall',label:''},
 {id:'school',x:3220,y:670,w:520,h:280,type:'school',label:'HUXLOW',color:'#b6a0a9'},
 {id:'schoolWing',x:3800,y:580,w:320,h:210,type:'school',label:'SCIENCE & ART'},
 {id:'schoolHall',x:2850,y:450,w:300,h:190,type:'school',label:'SPORTS HALL'},
 {id:'church',x:4900,y:2850,w:240,h:340,type:'church',label:'ST PETER’S'},
 {id:'subShop',x:4230,y:1820,w:280,h:215,type:'subshop',label:'2sub2way',color:'#ac678f'},
 {id:'bakery',x:3880,y:1840,w:300,h:195,type:'shop',label:'BAKERY',color:'#c38a78'},
 {id:'library',x:4230,y:1420,w:280,h:200,type:'civic',label:'IRTHLINGBOROUGH LIBRARY'},
 {id:'chippy',x:4560,y:1820,w:270,h:215,type:'shop',label:'COD & DISORDER',color:'#649b9c'},
 {id:'barber',x:3880,y:1450,w:300,h:170,type:'shop',label:'CROSS CUTS',color:'#758ba1'},
 {id:'pub',x:4560,y:1420,w:270,h:200,type:'pub',label:'HEROJI',color:'#728d83'},
 {id:'market',x:6870,y:2740,w:360,h:270,type:'supermarket',label:'ALDI',color:'#6f9b8d'},
 {id:'police',x:5580,y:2130,w:360,h:270,type:'police',label:'BOROUGH POLICE'},
 {id:'garage',x:3850,y:2350,w:390,h:225,type:'garage',label:'WARD AUTOS'},
 {id:'nightMarket',x:3200,y:2800,w:300,h:180,type:'market',label:'MOT',color:'#b8929d'},
 {id:'wildward',x:390,y:6530,w:320,h:230,type:'restaurant',label:'WILDWARD',color:'#a46582'}
];
for(const [i,x,y] of [[0,2070,4330],[1,1860,4770],[2,2150,5200],[3,1500,3800],[4,3500,5290],[5,3690,4430],[6,4210,4020],[7,4700,4300],[8,1570,5190],[9,1360,4730],[10,2450,3900],[11,3240,3660],[12,3850,3550],[13,5250,1140],[14,4540,650],[15,2700,1350],[16,2890,2410],[17,5680,1140],[18,6290,1660],[19,6690,2080],[20,5660,3000],[21,3550,3100],[22,2320,2800]])house('house'+i,x,y,180+(i%3)*32,150+(i%2)*25);
BUILDINGS.push(...homes.filter(b=>!REMOVED_HOUSE_IDS.includes(b.id)));
export const WOODS=[{x:2930,y:4560,rx:800,ry:270},{x:3590,y:5060,rx:250,ry:500},{x:1720,y:1880,rx:670,ry:780},{x:3100,y:6380,rx:2450,ry:700},{x:6050,y:6030,rx:980,ry:310}];
export const DISTRICTS=[{...HOME,name:'HOME',type:'home'},{...GRANDMA_DOOR,name:'GRANDMA’S HOUSE',type:'home'},{...SCHOOL_DOOR,name:'HUXLOW',type:'school'},{...CHURCH_DOOR,name:'ST PETER’S',type:'church'},{...CROSS,name:'THE CROSS',type:'civic'},{x:4200,y:1740,name:'HIGH STREET',type:'shop'},{...REC,name:'THE REC',type:'park'},{x:3300,y:6530,name:'THE LAKES',type:'lake'},{...POLICE_YARD.release,name:'BOROUGH POLICE',type:'police'},{...REPAIR,name:'WARD AUTOS',type:'garage'},{...MARKET_DOOR,name:'Aldi',type:'shop'},{...CLUB_GATE,name:'WHILTON MILL',type:'circuit'},{...WILDWARD_DOOR,name:'WILDWARD',type:'restaurant'}];
export const isLakes=(x,y)=>y>=NATURE.top&&x<NATURE.fenceEnd+120;
export function districtName(p){const outskirts=eastDistrict(p)||outskirtsDistrict(p);if(outskirts)return outskirts;if(Math.hypot(p.x-WILDWARD_DOOR.x,p.y-WILDWARD_DOOR.y)<480)return'WILDWARD';if(isLakes(p.x,p.y))return'THE LAKES';if(Math.hypot(p.x-HOME.x,p.y-HOME.y)<450)return'HOME';if(Math.hypot(p.x-GRANDMA_DOOR.x,p.y-GRANDMA_DOOR.y)<400)return'GRANDMA’S HOUSE';if(p.y>3550)return'THE NEIGHBOURHOOD';if(Math.hypot(p.x-REC.x,p.y-REC.y)<850)return'THE REC';if(p.y<1200&&p.x<4800)return'HUXLOW';if(Math.hypot(p.x-CHURCH_DOOR.x,p.y-CHURCH_DOOR.y)<450)return'ST PETER’S';if(p.x>6300&&p.y<1200)return'WHILTON MILL';if(Math.hypot(p.x-POLICE_YARD.release.x,p.y-POLICE_YARD.release.y)<350)return'BOROUGH POLICE';if(p.x>3600&&p.x<5550&&p.y<2300)return'HIGH STREET';return'IRTHLINGBOROUGH';}
