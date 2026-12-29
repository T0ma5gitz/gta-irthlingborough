// Isaaczilla: how big he is, what everything is worth, and what there is to tread on.
import {BUILDINGS} from './borough-plan.mjs?v=135';
import {OUTSKIRT_BUILDINGS,CONTAINERS,PADDOCK} from './outskirts-plan.mjs?v=122';
import {EAST_BUILDINGS} from './east-places.mjs?v=135';
import {COOLING,CHIMNEY} from './power-plan.mjs?v=122';
import {STANDS,TOWER,TURBINE} from './pod-plan.mjs?v=125';
import {BRIDGE,bridgePoint} from './east-plan.mjs?v=135';
import {W,H} from './terrain.mjs?v=135';
export const MINUTE=60,JUMP_COOL=10,WORLD={w:W,h:H};
// Slow and deliberate. One pace is a good deal longer than a house.
export const WALK={swing:.6,rest:.14,pace:238,short:120,ahead:105,wide:84,lift:176,turn:1.15,steer:.42};
export const LEAP={crouch:.24,air:.7,far:430,high:560,radius:640,crush:430};
export const HIP=1080,START={x:760,y:5190,a:-.32},FARMER={x:640,y:5010};
export const WORTH={light:10,car:50,crack:200,house:250,big:1000,police:150,heli:500,bridgeCrack:500,bridge:5000};
// How long he can go between hits before the run is lost, and what a run is worth.
export const CHAIN={hold:2.5,steps:[[0,1],[3,2],[7,3],[12,4]]};
export const multiplierFor=n=>CHAIN.steps.reduce((m,[at,k])=>n>=at?k:m,1);
const HOUSES=new Set(['house','home','grandma','garageSmall']);
const box=(id,x,y,w,h,kind,more)=>({id,x,y,w,h,kind,hp:kind==='big'?2:1,...more});
function buildings(){
 const list=[];
 for(const b of BUILDINGS)list.push(box(b.id,b.x,b.y,b.w,b.h,HOUSES.has(b.type)||b.w*b.h<40000?'house':'big',{colour:b.color||'#a5765c'}));
 for(const b of OUTSKIRT_BUILDINGS)list.push(box(b.id,b.x,b.y,b.w,b.h,b.w*b.h<52000?'house':'big',{colour:b.color}));
 CONTAINERS.forEach((b,i)=>{if(b.id!=='skyline-vault')list.push(box('container'+i,b.x,b.y,b.w,b.h,'house',{colour:b.color,tin:true}));});
 for(const b of EAST_BUILDINGS)list.push(box(b.id,b.x,b.y,b.w,b.h,b.w*b.h<34000?'house':'big',{colour:b.wall||b.color}));
 STANDS.forEach((b,i)=>list.push(box('stand'+i,b.x,b.y,b.w,b.h,'big',{colour:'#7f8a93'})));
 list.push(box('pod-tower',TOWER.x,TOWER.y,TOWER.w,TOWER.h,'big',{colour:'#8b949b'}));
 // Tall things: where they stand, and how much of the picture they take up.
 COOLING.forEach((t,i)=>list.push(box('tower'+i,t.x-t.rx,t.y-t.ry,t.rx*2,t.ry*2,'big',{colour:'#b9bab2',tall:{x:t.x-t.rx-10,y:t.y-t.h-54,w:t.rx*2+20,h:t.h+t.ry+68}})));
 list.push(box('chimney',CHIMNEY.x-34,CHIMNEY.y-26,68,52,'big',{colour:'#a4604a',hp:1,tall:{x:CHIMNEY.x-46,y:CHIMNEY.y-CHIMNEY.h-14,w:92,h:CHIMNEY.h+40}}));
 list.push(box('turbine',TURBINE.x-26,TURBINE.y-20,52,40,'big',{colour:'#e6e9ea',hp:1,tall:{x:TURBINE.x-172,y:TURBINE.y-TURBINE.h-172,w:344,h:TURBINE.h+190}}));
 return list;
}
export const TARGETS=buildings();
export const SPAN={a:BRIDGE.a,b:BRIDGE.b,half:BRIDGE.half,mid:bridgePoint(BRIDGE.length/2)};
export {bridgePoint,PADDOCK};
