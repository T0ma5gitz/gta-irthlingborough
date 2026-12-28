// The boys' garage. In through a plain door in the west wall that nobody has
// ever needed to mention.
import {eastOpen} from './act.mjs?v=112';
export const SIDE_DOOR={x:3070,y:4858};
export const BOARD_SPOT={x:196,y:44,w:168,h:101},BOARD_START={x:356,y:34};
export const BULB={x:280,y:206};
const f=(kind,x,y,w,h,more)=>({kind,x,y,w,h,...more});
// Where Gertrude waits for the big night.
export const SHEET=f('sheet',311,244,66,112);
export const BASE_ROOM={name:'The garage',door:{x:SIDE_DOOR.x,y:SIDE_DOOR.y-30},secret:true,width:560,height:440,entry:{x:84,y:252},exit:{x:46,y:252},walls:[],
 furniture:[f('board',198,74,164,62),f('mower',404,262,66,92),f('racking',478,204,52,196),f('bench',88,356,176,48),f('paint',34,36,84,46),f('boxes',42,96,54,58),f('bikeparts',300,372,74,34)],
 spots:[{x:280,y:168,id:'board',label:'LOOK AT THE PLAN'}],rugs:[]};
export const BASE_ROOMS=eastOpen?{base:BASE_ROOM}:{};
