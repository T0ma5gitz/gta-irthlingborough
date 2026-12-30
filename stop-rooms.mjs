// Inside the truck stop: the shop on the left, the cafe on the right.
import {eastOpen} from './act.mjs?v=112';
import {STOP_DOOR} from './yards-plan.mjs?v=145';
const w=(x,y,w,h,more)=>({x,y,w,h,...more}),f=(kind,x,y,w,h,more)=>({kind,x,y,w,h,...more});
export const LARRY_SEAT={x:858,y:416};
export const STOP_ROOM={name:'Nene Valley Truck Stop',door:{x:STOP_DOOR.x,y:STOP_DOOR.y+14},width:980,height:640,entry:{x:500,y:552},exit:{x:500,y:598},
 walls:[w(596,28,12,150),w(596,300,12,120)],
 furniture:[
  f('fridge',40,34,300,46),f('coffee',356,36,110,44),f('pies',480,36,100,44),
  f('shelf',92,154,250,50,{n:0}),f('shelf',92,262,250,50,{n:1}),f('shelf',92,370,250,50,{n:2}),
  f('till',440,206,54,190),f('papers',36,456,46,118),f('basket',300,470,42,34),f('screenwash',116,520,150,50),
  f('grill',620,36,330,52),f('sauce',760,120,78,30),
  f('booth',628,190,130,100),f('booth',800,190,140,100),f('booth',628,352,130,100),f('booth',800,352,140,100),f('fruit',628,500,44,70),f('fruit',680,500,44,70,{n:1}),f('rack',882,504,60,70)
 ],spots:[],rugs:[]};
export const STOP_ROOMS=eastOpen?{'truck-stop':STOP_ROOM}:{};
const R=0,D=Math.PI/2,L=Math.PI,U=-D;
export const STOP_VISITORS=[
 {color:'#c8322a',kit:'cap',speed:40,route:[[530,300,14,L],[530,230,6,L],[530,370,8,L]]},
 {color:'#5b7f95',speed:42,route:[[180,118,7,U],[60,118,.2],[60,232,5,R],[220,232,8,D],[60,232,.2],[60,118,.2]]},
 {color:'#a86f8c',speed:38,route:[[372,340,9,R],[372,440,.2],[200,446,7,U],[372,446,.2],[372,130,6,U]]},
 {color:'#f1ece0',speed:36,route:[[690,106,7,U],[880,106,6,U],[730,106,3,U]]}
];
