import {lens} from './vehicle-lights.mjs?v=95';
import {rr,poly} from './traffic-art.mjs?v=96';
import {dot as circle,line} from './effect-draw.mjs?v=95';
// The UK body keeps the original patrol car footprint.
export function drawPoliceCar(c,car,time=0){
 const blue='#176eb6',yellow='#e7f34e',flash=car.still||Math.sin(time*12)>0;
 c.save();c.translate(car.x,car.y);c.rotate(car.a||0);
 if(!c.night)rr(c,-33,-10,81,39,12,'#14271d50');
 for(const x of [-24,24])for(const y of [-20,14])rr(c,x-7,y,16,7,2,'#1b2423');
 rr(c,-38,-18,76,36,9,'#f0f2eb','#273a35');
 c.save();c.beginPath();c.roundRect(-37.5,-17.5,75,35,9);c.clip();
  rr(c,22,-17,16,34,5,yellow);
  for(const side of [-1,1])for(let i=0;i<7;i++)rr(c,-35+i*10,side<0?-17:11,10,6,0,i%2?blue:yellow);
  for(const y of [-11,0,11])poly(c,[{x:-38,y:y-4},{x:-30,y},{x:-38,y:y+4}],y===0?yellow:'#efab42');
 c.restore();
 rr(c,-24,-13,44,26,7,'#29444d');
 rr(c,-15,-12,25,24,3,'#f2f3ed','#b4c0bd');
 poly(c,[{x:11,y:-13},{x:21,y:-10},{x:21,y:10},{x:11,y:13}],'#668d9b','#344e57');
 poly(c,[{x:-24,y:-10},{x:-16,y:-12},{x:-16,y:12},{x:-24,y:10}],'#456c79');
 line(c,[{x:14,y:-10},{x:19,y:-8},{x:19,y:5}],'#b2d1d6',1);
 line(c,[{x:-13,y:-11},{x:-13,y:11}],'#d5dcda',.7);
 for(const side of [-1,1]){
  rr(c,12,side<0?-20:16,6,4,1,'#eef0e9','#455955');
  rr(c,32,side<0?-15:8,5,7,1,lens(car,1,side,'#f2f4d8'),'#698283');
  rr(c,-38,side<0?-14:7,3,7,1,lens(car,-1,side,'#e95b52'));
 }
 rr(c,35,-7,3,14,1,'#263c43');line(c,[{x:37,y:-3},{x:37,y:3}],'#9baead',1);
 c.save();c.translate(28,0);c.rotate(-Math.PI/2);c.font='900 4.7px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#213c4b';c.fillText('POLICE',0,0);c.restore();
 rr(c,-5,-14,9,28,2,'#334b56','#b7d5dd');
 rr(c,-4,-13,7,11,1,flash?'#78d8ff':'#287aaa');rr(c,-4,2,7,11,1,flash?'#247bb7':'#8ddfff');
 line(c,[{x:-3,y:-12},{x:-3,y:-3}],'#c8f0fa',.7);line(c,[{x:-3,y:3},{x:-3,y:12}],'#c8f0fa',.7);
 if(flash&&!car.omitHalo&&!car.still&&!c.night){c.save();c.globalAlpha=.12;circle(c,0,0,65,'#80cfff');c.restore();}
 c.restore();
}
