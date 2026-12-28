// Inside Nene Power: the main hall with its mezzanine, and the vents above it.
import {eastOpen} from './act.mjs?v=112';
import {POWER_DOOR,POWER_VENT} from './power-plan.mjs?v=122';
const w=(x,y,w,h,more)=>({x,y,w,h,...more}),f=(kind,x,y,w,h,more)=>({kind,x,y,w,h,...more});
// The mezzanine runs along the north wall. Its front edge drops to the hall.
export const MEZZ={y:336,drop:30,stairs:{x:488,w:84,foot:462},office:{x:28,w:402},control:{x:624,w:628},door:{y:196,h:66}};
export const LEVER={x:1206,y:92};
export const CRASH={x:1090,y:236};
export const POWER_ROOM={name:'Nene Power',door:{x:POWER_DOOR.x,y:POWER_DOOR.y+12},width:1280,height:980,entry:{x:640,y:872},exit:{x:640,y:937},
 walls:[
  w(28,MEZZ.y-6,460,MEZZ.drop+6,{edge:true}),w(572,MEZZ.y-6,680,MEZZ.drop+6,{edge:true}),w(482,MEZZ.y,6,126,{edge:true}),w(572,MEZZ.y,6,126,{edge:true}),
  w(430,28,10,168),w(430,262,10,70),w(614,28,10,168),w(614,262,10,70)
 ],
 furniture:[
  f('boss-desk',128,146,170,60),f('files',44,44,120,44),f('trophies',330,44,86,38),f('fishtank',44,250,96,44),f('safe',372,268,46,46),
  f('panels',640,30,500,62),f('console',700,206,330,58),f('servers',1172,196,64,118),
  f('boiler',34,470,196,122,{n:1}),f('boiler',34,622,196,122,{n:2}),f('boiler',34,774,196,122,{n:3}),
  f('turbine',716,478,486,118,{n:1}),f('turbine',716,682,486,118,{n:2}),
  f('coalbin',268,824,96,72),f('lockers',1032,900,190,44),f('gauges',430,470,34,104),f('barrels',1150,852,72,36),f('bench',824,914,140,24)
 ],
 spots:[],rugs:[{x:92,y:128,w:246,h:128,color:'#7c3f47'}]};
// ---- Vents ----------------------------------------------------------------------
const at=(c,r)=>({x:115+c*150,y:110+r*140}),path=(...p)=>p.map(q=>at(...q));
export const VENT_PATHS=[
 path([0,5],[2,5],[2,4],[4,4],[4,3],[3,3],[3,1],[5,1],[5,2],[6,2],[6,0],[8,0],[8,1.3]),
 path([2,4],[2,2],[3,2]),path([4,4],[6,4],[6,2]),path([0,5],[0,3],[1,3],[1,1],[0,1]),path([1,1],[2,1],[2,0],[4,0],[4,1]),path([6,4],[8,4],[8,3]),path([4,4],[4,5],[5,5])
];
// Short of the junctions, so waiting at one is always safe.
export const HOT_VENTS=[path([2,3.62],[2,2.36]),path([2.34,0],[3.66,0]),path([5.3,2],[5.72,2])];
// How hot each one is just now, 0 to 1. The drawing and the danger share it.
export const ventHeat=(t,i)=>Math.max(0,Math.min(1,.5+Math.sin(t*.82+i*2.1)*1.5)),TOO_HOT=.86;
export const WEAK_VENTS=[at(5,4),at(3,1.95),at(6,.9),at(1,2)].map(p=>({...p,r:34}));
export const VENT_GRATES=[{...at(1,5),scene:'yard'},{...at(7,0),scene:'talk'},{...at(4.4,1),scene:'boiler'},{...at(8,3.3),scene:'hall'},{...at(7,4),scene:'hall'}];
export const VENT_FAN=at(8,1.86),VENT_END=at(8,1.3),TALK_AT=at(7,0);
// Where he starts again after a burn or a fall, furthest one reached.
export const VENT_CHECKS=[at(.4,5),at(4,4),at(5,1),at(6,1.5),at(7.5,0)];
export const VENT_ROOM={name:'The vents',secret:true,door:{x:POWER_VENT.x,y:POWER_VENT.y+8},width:1430,height:920,entry:at(.4,5),exit:{x:at(0,5).x-6,y:at(0,5).y},pathRadius:31,walls:[],furniture:[],spots:[],paths:VENT_PATHS};
export const POWER_ROOMS=eastOpen?{'power-station':POWER_ROOM,'power-vents':VENT_ROOM}:{};
export const POWER_VISITORS=[
 {color:'#f08a24',kit:'hivis',speed:46,route:[[262,540,6,Math.PI],[262,690,6,Math.PI],[262,790,5,Math.PI],[300,800,3,1.2]]},
 {color:'#f08a24',kit:'hivis',speed:42,route:[[690,640,5,0],[960,640,6,-Math.PI/2],[1160,640,5,Math.PI/2],[960,640,2,Math.PI/2]]},
 {color:'#6f8ea5',kit:'hat',speed:40,route:[[492,520,5,Math.PI],[600,560,2,0],[600,840,3,Math.PI/2],[500,700,4,Math.PI]]},
 {color:'#f08a24',kit:'hivis',speed:44,route:[[1000,860,5,Math.PI/2],[900,860,6,Math.PI/2],[760,850,3,Math.PI]]}
];
