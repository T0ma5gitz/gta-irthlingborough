// "Do Not Pull": where everything stands. Numbers only, so the art, the rules
// and the checks all read the same power station.
import {POWER,POWER_GAP,POWER_VENT,POWER_STACKS,POWER_VAN,TRANSFORMERS,POWER_BUILDINGS,COAL,POWER_CARS} from './power-plan.mjs?v=122';
const PI=Math.PI;
export const DO_NOT_PULL='Do Not Pull';
export const AT_GATE={x:10172,y:1950};
export const OUTSIDE_GAP={x:POWER_GAP.x,y:POWER_GAP.y+34},INSIDE_GAP={x:POWER_GAP.x,y:POWER_GAP.y-36};
export const VENT_STAND={x:POWER_VENT.x,y:POWER_VENT.y+24};
export const inCompound=p=>p.x>POWER.x+8&&p.x<POWER.x+POWER.w-6&&p.y>POWER.y+8&&p.y<POWER.y+POWER.h-14;
export const nearPower=(p,pad=620)=>p.x>POWER.x-pad&&p.x<POWER.x+POWER.w+pad&&p.y>POWER.y-pad&&p.y<POWER.y+POWER.h+pad;
// Holes in the fence that are very nearly big enough.
export const NEARLY=[{x:POWER.gate.x,y:2206,size:.42,text:'Nope.'},{x:POWER.gate.x,y:2478,size:.66,text:'Nearly…'}];
// What the camera follows from the locked gate round to the gap.
export const FENCE_LINE=[[10140,1950],[10140,2540],[10076,2620],[POWER_GAP.x+10,2626]];
// Each worker walks his beat, has a look round at both ends, and turns back.
export const YARD_WATCH=[
 [[9790,2556],[9640,2470]],
 [[9712,2452],[9712,2290]],
 [[9470,2352],[9640,2352]],
 [[9850,2176],[9570,2196]],
 [[9360,2170],[9510,2150]],
 [[9420,2560],[9420,2420]]
];
const mid=b=>({x:b.x+b.w/2,y:b.y+b.h/2,w:b.w,h:b.h});
export const YARD_BLOCKS=[...POWER_STACKS,{x:POWER_VAN.x,y:POWER_VAN.y,w:88,h:38},...POWER_CARS.map(c=>({x:c.x,y:c.y,w:38,h:84})),...TRANSFORMERS.map(t=>({x:t.x,y:t.y+t.h/2,w:t.w,h:t.h})),...POWER_BUILDINGS.map(mid),{x:COAL.x,y:COAL.y,w:COAL.rx*1.7,h:COAL.ry*1.6}];
// ---- Inside -------------------------------------------------------------------
export const DOOR={x:619,y:229,w:12,h:70},DOOR_SIDE={x:652,y:229},LEVER_STAND={x:1132,y:128};
export const LANDED={x:1092,y:268};
export const STEVE_AT={x:576,y:226},DAVE_IN=[{x:528,y:452},{x:528,y:300},{x:548,y:264}];
export const WALK_OFF=[{x:528,y:262},{x:512,y:330},{x:506,y:470}];
export const CODE='6767';
// ---- Home ---------------------------------------------------------------------
export const VAN_IN=[[2360,5010],[2470,5110],[2610,5176],[2860,5184],[3096,5184]],VAN_OUT=[[3096,5184],[3180,5186],[3262,5222],[3318,5290],[3330,5380],[3318,5450],[3270,5506],[3180,5522],[2900,5524]];
export const HOP_OUT=[{x:3080,y:5152},{x:3098,y:5112}];
export const WAITING={charlie:{x:3119,y:5086,a:PI*.62},lewis:{x:3192,y:5094,a:PI*.72}};
