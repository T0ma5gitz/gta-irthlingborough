// Which vehicles can do what at Santa Pod, and where you go to ask.
import {DragCar,LENGTH} from './charlie-plan.mjs?v=148';
import {ENTRY} from './charlie-plan.mjs?v=148';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const RINGS=[{id:'drag',x:10855,y:5014},{id:'drift',x:11167,y:4800},{id:'derby',x:ENTRY.x,y:ENTRY.y+12}];
export const RING=48;
const box=(tops,pull,green)=>({tops:[0,...tops],pull:[0,...pull],green:[null,...green]}),greens=n=>Array.from({length:n},(_,i)=>[Math.min(.84,.72+i*.04),.95]);
// The gearboxes. How fast each gear goes, and how hard it pulls while it does.
export const BOXES={
 rs3:null,beast:box([120,216,312,408,540],[118,82,64,52,42],greens(4)),
 f1:box([150,275,400,530],[150,112,84,62],greens(3)),
 skyline:box([98,170,248,326,404,490],[104,80,63,51,42,36],greens(5)),
 clio:box([92,165,238,308,372],[78,54,41,31,24],greens(4)),
 panda:box([98,176,254,330,410],[88,62,47,37,29],greens(4)),
 kart:box([420],[62],[]),
 motocross:box([155,285,415],[92,60,40],greens(2))
};
// The one with no engine: a push at the right moment, over and over.
export class Pedals{
 constructor(){this.pedals=true;this.gears=1;this.gear=1;this.green=[null,[.7,.95]];this.s=0;this.v=0;this.off=true;this.kick=0;this.bog=0;this.gap=0;this.limit=0;this.turn=0;this.react=null;this.shifts=[];this.strokes=0;}
 get rev(){return 0;}
 get needle(){return this.turn;}
 push(k){this.v+=Math.max(0,250-this.v)*k;this.turn=0;this.strokes++;}
 launch(wait){this.off=false;this.react=wait;const how=wait<.3?'perfect':wait<.55?'good':'slow';this.push({perfect:.17,good:.14,slow:.1}[how]);return how;}
 shift(){if(this.off||this.turn<.18)return null;const n=this.turn,how=n>=.7&&n<=.95?'perfect':n<.55?'early':n>1?'late':'good';this.push({perfect:.15,good:.1,early:.025,late:.07}[how]);this.shifts.push(how);return how;}
 step(dt){if(this.off)return;this.turn=Math.min(1.06,this.turn+dt*(1.25+this.v/250*.85));this.v-=this.v*(this.turn>=1?.34:.1)*dt;this.s+=this.v*dt;}
 brake(dt){this.off=true;this.v=Math.max(0,this.v-110*dt);this.s+=this.v*dt;}
}
BOXES.podmobile=box([130,226,322,418,506,572],[166,112,84,66,54,45],greens(5));
export const engineFor=car=>car==='bicycle'?new Pedals():new DragCar(1,BOXES[car]);
// His old two cars are in no state to race. He has found himself another. Somebody close enough to make a race of it.
const PODFATHER={name:'The Podfather',short:'PODFATHER',letter:'P',model:'podillac',color:'#6d1426',podfather:true};
const local=(name,letter,model,color)=>({name,short:name.replace(/^The /,'').toUpperCase(),letter,model,color});
export const RIVALS_FOR={
 rs3:{...PODFATHER,power:.79,wait:.36},beast:{...PODFATHER,power:.84,wait:.34,box:'beast'},f1:{...PODFATHER,power:.84,wait:.34,box:'f1'},skyline:{...PODFATHER,power:.84,wait:.34,box:'skyline'},podmobile:{...PODFATHER,power:.85,wait:.33,box:'podmobile'},
 clio:{...local('The Hatchback','H','hatchback','#c2a24a'),power:.84,wait:.38,box:'clio'},panda:{...local('The Pickup','P','pickup','#4f6f8c'),power:.84,wait:.38,box:'panda'},
 kart:{...local('The Saloon','S','saloon','#7c8f5a'),power:.86,wait:.38,box:'clio'},motocross:{...local('The Van','V','van','#a5553f'),power:.84,wait:.36,box:'motocross'},
 bicycle:{...local('The Box Van','V','boxvan','#e7e2d3'),power:.36,wait:.9,slow:box([60,110,160,205],[52,34,22,15],greens(3))}
};
export const rivalPlan=car=>{const r=RIVALS_FOR[car];return {wait:r.wait+(Math.random()-.5)*.06,power:r.slow?1:r.power*(1+(Math.random()-.5)*.02),at:[.9,.9,.9,.9,.9],box:r.slow||BOXES[r.box]||null};};
// How each of them sounds on the line, next to Gertrude.
export const PITCH_OF={rs3:1,podmobile:1.65,beast:.72,f1:2.5,skyline:1.1,clio:1.2,panda:1.35,kart:2.1,motocross:1.8,bicycle:0};
// How each of them gets on in a derby. No bicycles.
export const DERBY_SPECS={
 rs3:{top:228,pull:252,lock:2.55,tough:1,punch:1},clio:{top:212,pull:226,lock:2.6,tough:.92,punch:.96},panda:{top:208,pull:222,lock:2.75,tough:.88,punch:.95},skyline:{top:242,pull:258,lock:2.45,tough:.92,punch:1},
 podmobile:{top:248,pull:280,lock:2.5,tough:1.6,punch:1.35,plough:true},
 f1:{top:262,pull:330,lock:2.55,tough:1.25,punch:1.15},kart:{top:232,pull:280,lock:3,tough:1.05,punch:1.1},motocross:{top:240,pull:290,lock:3,tough:1.15,punch:1.15}
};
export const BEAST_SPEC={top:262,pull:300,lock:2.5};
// Twice round, or this long, whichever comes first.
export const DRIFT_TIME=80;
export const canEnter=(event,car)=>!(event==='derby'&&car==='bicycle');
export {LENGTH,clamp};
