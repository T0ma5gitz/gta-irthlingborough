// Inside HMP Nene View: one connected floor, so a riot can run right through it.
// Cells and association hall, canteen, guards' office, laundry, the long
// corridor out to the yard, reception and the visiting room.
import {eastOpen} from './act.mjs?v=112';
import {PRISON_DOOR} from './prison-plan.mjs?v=118';
const w=(x,y,w,h,more)=>({x,y,w,h,...more}),f=(kind,x,y,w,h,more)=>({kind,x,y,w,h,...more});
export const TIER={bars:150,edge:218,drop:98,stairs:{x:556,w:84,foot:404},cell:115.8,count:10,grandma:8};
export const AREAS={cells:{x:28,y:28,w:1158,h:778},canteen:{x:1200,y:28,w:732,h:446},office:{x:1200,y:488,w:732,h:318},corridor:{x:28,y:820,w:1372,h:140},laundry:{x:1400,y:820,w:532,h:482},reception:{x:760,y:974,w:626,h:328},visits:{x:28,y:974,w:718,h:328}};
export const cellAt=i=>({x:28+(i+.5)*TIER.cell,y:92});
export const PRISON_ROOM={name:'HMP Nene View',door:{x:PRISON_DOOR.x,y:PRISON_DOOR.y+14},width:1960,height:1330,entry:{x:1060,y:1236},exit:{x:1060,y:1288},
 walls:[
  w(1186,28,14,302),w(1186,430,14,376),w(1200,474,300,14),w(1600,474,332,14),
  w(28,806,532,14),w(680,806,960,14),w(1740,806,192,14),w(28,960,972,14),w(1110,960,290,14),
  w(1386,974,14,328),w(746,974,14,196),w(746,1270,14,32),
  w(28,28,1158,TIER.bars-22,{edge:true}),
  w(28,TIER.edge-4,528,TIER.drop+4,{edge:true}),w(640,TIER.edge-4,546,TIER.drop+4,{edge:true}),w(550,TIER.edge,6,186,{edge:true}),w(640,TIER.edge,6,186,{edge:true}),
  w(1168,164,18,46,{edge:true}),w(28,1092,718,34,{edge:true})
 ],
 furniture:[
  f('mess',110,430,96,76),f('mess',110,610,96,76),f('mess',300,520,96,76),f('pingpong',740,430,150,82),f('pool',960,560,156,88),f('telly',420,700,96,44),f('sofa',416,612,104,38),f('podium',1090,386,54,44),f('payphones',760,762,150,36),
  f('counter',1240,60,640,56),f('table',1262,190,230,44),f('table',1620,190,250,44),f('table',1262,284,230,44),f('table',1620,284,250,44),f('table',1262,378,230,44),f('table',1660,378,210,44),f('trays',1214,146,34,52),
  f('cctv',1232,504,222,58),f('keys',1668,490,96,38),f('lockers',1794,494,130,44),f('teatable',1290,664,170,76),f('sofa2',1866,610,54,140),f('files',1500,752,110,46),
  f('washer',1866,842,60,72,{n:0}),f('washer',1866,918,60,72,{n:1}),f('washer',1866,994,60,72,{n:2}),f('washer',1866,1070,60,72,{n:3}),f('washer',1866,1146,60,72,{n:4}),
  f('dryers',1440,1236,330,58),f('folding',1560,1050,190,74),f('trolley',1470,868,66,44),f('trolley',1452,1104,66,44),f('shelves',1412,980,30,100),
  f('desk',1196,1040,160,60),f('scanner',1150,1140,180,48),f('chairs',782,1256,186,34),f('arch',1000,1130,12,34),f('arch',1108,1130,12,34),f('bucket',250,842,34,30)
 ],spots:[],rugs:[]};
export const PRISON_ROOMS=eastOpen?{prison:PRISON_ROOM}:{};
// Two of them never leave the table tennis. The ball keeps the time.
export const PONG={x:740,y:430,w:150,h:82,mid:471,clock:0};
export function ping(t){const k=Math.sin(t*3.4);return {k,x:PONG.x+PONG.w/2+k*(PONG.w/2+4),y:PONG.mid+Math.sin(t*1.7)*18,z:Math.abs(Math.sin(t*6.8))*9};}
// Booth three has a stool for each of them, and a door for her.
export const BOOTH={sit:1150,seats:{lewis:349,charlie:387,isaac:425},marker:{x:387,y:1196},hers:{x:387,y:1069},door:{x:470,y:1012},guard:{x:514,y:1034}};
// The two things in the visiting room worth noticing.
export const CLUES=[{id:'map',x:296,y:974,w:104,h:40},{id:'power',x:526,y:976,w:66,h:42}];
const R=0,D=Math.PI/2,L=Math.PI,U=-D,con=(speed,route)=>({color:'#eceae2',kit:'stripes',speed,route}),guard=(speed,route)=>({color:'#34465a',kit:'guard',speed,route});
export const PRISON_VISITORS=[
 {...con(40,[[PONG.x-26,PONG.mid,9,R]]),pong:-1},{...con(40,[[PONG.x+PONG.w+26,PONG.mid,9,L]]),pong:1},
 con(40,[[250,470,5,L],[250,640,5,L]]),con(42,[[640,600,6,R],[620,560,3,L]]),
 con(38,[[934,610,6,R],[934,682,.2],[1040,682,6,U],[1146,682,.2],[1146,610,5,L],[1146,682,.2],[934,682,.2]]),con(36,[[468,675,10,D],[560,675,.2],[560,630,4,L],[560,675,.2]]),con(38,[[850,740,8,D],[700,700,3,L]]),
 con(44,[[1330,144,4,U],[1560,144,4,U],[1560,250,.2],[1380,258,8,U],[1560,250,.2],[1560,144,.2]]),con(40,[[1740,258,8,U],[1580,258,.2],[1580,352,.2],[1740,352,7,U],[1580,352,.2],[1580,258,.2]]),con(40,[[1840,1120,5,R],[1840,960,5,R],[1800,1088,5,L]]),
 {...guard(46,[[60,182,4,D],[1120,182,4,D],[600,182,3,D]]),tier:true},guard(46,[[1110,460,5,L],[1060,460,.2],[1060,366,2,L],[690,366,3,D],[690,460,.2],[620,460,3,U],[690,460,.2],[690,366,.2],[1060,366,.2],[1060,460,.2]]),guard(40,[[1340,590,8,U],[1520,620,4,R],[1720,560,5,U],[1520,620,.2]]),guard(40,[[120,890,4,R],[620,890,3,U],[1300,890,4,L],[620,890,2,D]]),guard(36,[[1276,1022,9,D],[1140,1022,4,D]])
];

// Bars across the way up from reception. Visitors go left. They only slide
// back when the power goes.
export const CELL_GATE={x:1000,y:960,w:110,h:14,edge:true,open:0};
export function barCorridor(shut){const l=PRISON_ROOM.walls,i=l.indexOf(CELL_GATE);CELL_GATE.open=shut?0:1;if(shut&&i<0)l.push(CELL_GATE);if(!shut&&i>=0)l.splice(i,1);}
