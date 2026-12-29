// The little lodge at the tree farm, once somebody opens the door.
import {eastOpen} from './act.mjs?v=112';
import {LODGE} from './yards-plan.mjs?v=135';
const f=(kind,x,y,w,h,more)=>({kind,x,y,w,h,...more});
export const FARM_SHOP={name:'the farm shop',door:{x:LODGE.x+LODGE.w/2,y:LODGE.y+LODGE.h+14},width:570,height:500,entry:{x:285,y:412},exit:{x:285,y:458},walls:[],
 furniture:[f('counter',186,102,198,42),f('dresser',36,34,120,44),f('hooks',414,34,120,44),f('trees',34,106,96,128),f('stove',462,108,70,62),f('logs',470,186,62,34),
  f('table',150,232,88,58,{n:0}),f('table',332,232,88,58,{n:1}),f('baubles',34,268,72,104),f('lights',474,250,60,120),f('big',44,400,78,58),f('sacks',448,408,86,50)],spots:[],rugs:[]};
export const FARM_SHOP_ROOMS=eastOpen?{'farm-shop':FARM_SHOP}:{};
const R=0,D=Math.PI/2,L=Math.PI,U=-D;
export const FARM_SHOPPERS=[
 {color:'#a5506a',speed:36,route:[[134,322,8,L],[134,212,.2],[196,208,6,D],[134,212,.2]]},
 {color:'#4f7a8c',speed:38,route:[[446,300,9,R],[440,206,5,R],[376,206,6,D],[440,206,.2]]}
];
