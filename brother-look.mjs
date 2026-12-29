// What everybody wears six months on. Act 1 keeps every look it had.
import {ACT} from './act.mjs?v=112';
export const winterCast=ACT>=2;
// The rider drawn on bikes and in the kart belongs to whoever is being played.
export const RIDER={top:'#73d3d3',arm:'#79c6c6'};
const TAU=Math.PI*2;
export const LOOKS={
 charlie:{color:'#ea7429',hair:'#49352e',trim:'#3b3f4a'},
 lewis:{color:'#3b6fc0',hair:'#e3cb7c',trim:'#f4f4f1',heelys:true},
 isaac:{color:'#3f8f56',hair:'#a17e59',trim:'#5a4636'},
 dad:{color:'#b3282f',hair:'#46342b',trim:'#34483f'},
 grandma:{color:'#ece9df',hair:null,trim:'#25272d'},
 grandmaHome:{color:'#b48fc0',hair:null,trim:'#4a4f68'}
};
// Stripes for as long as she is inside, or on the run. Her own clothes from Sunday lunch on.
export const HER_CLOTHES={home:false};
export function dressRider(id){const k=winterCast?LOOKS[id]:null;RIDER.top=k?.color||'#73d3d3';RIDER.arm=k?({charlie:'#d2621d',lewis:'#335fa6',isaac:'#367b4a'}[id]):'#79c6c6';}
// Everything below is drawn in the person's own turned frame: x forward, the
// jacket is the rounded box from (-8,-10) to (7,10).
export function clothes(c,who){
 c.save();c.lineCap='round';
 if(who==='charlie'){
  c.beginPath();c.roundRect(-8,-10,15,20,6);c.clip();c.strokeStyle='#bd5411';c.lineWidth=1.3;for(const x of [-4.6,-.6,3.4]){c.beginPath();c.moveTo(x,-10);c.quadraticCurveTo(x+1.6,0,x,10);c.stroke();}
  c.strokeStyle='#ffab70';c.lineWidth=.9;for(const x of [-5.8,-1.8,2.2]){c.beginPath();c.moveTo(x,-9);c.quadraticCurveTo(x+1.6,0,x,9);c.stroke();}
  c.fillStyle='#d65f18';c.beginPath();c.arc(1,0,7.6,Math.PI*.5,Math.PI*1.5);c.fill();
 }else if(who==='lewis'){
  c.fillStyle='#335fa6';c.strokeStyle='#27477c';c.lineWidth=1;c.beginPath();c.ellipse(-3.2,0,6,7,0,0,TAU);c.fill();c.stroke();
 }else if(who==='isaac'||who==='dad'){
  c.beginPath();c.roundRect(-8,-10,15,20,6);c.clip();c.strokeStyle='#f3efe3';c.lineWidth=1.7;c.lineJoin='round';c.beginPath();for(let i=0;i<=8;i++)c.lineTo(i%2?-4.6:-2.4,-10+i*2.5);c.stroke();
  c.strokeStyle=who==='dad'?'#2c8a4c':'#c9483f';c.lineWidth=1.6;c.beginPath();c.moveTo(-6.6,-10);c.lineTo(-6.6,10);c.stroke();
  if(who==='dad'){c.fillStyle='#ffd95e';for(const y of [-7,0,7]){c.beginPath();c.arc(1.5,y,1.1,0,TAU);c.fill();}}
 }else if(who==='grandma'){
  c.beginPath();c.roundRect(-8,-10,15,20,6);c.clip();c.fillStyle='#25272d';for(let y=-9.4;y<10;y+=4.2)c.fillRect(-9,y,17,2);
 }else if(who==='grandmaHome'){
  // A lilac cardigan over a cream top.
  c.beginPath();c.roundRect(-8,-10,15,20,6);c.clip();c.strokeStyle='#9873a6';c.lineWidth=1;for(const y of [-7.6,-5,5,7.6]){c.beginPath();c.moveTo(-8,y);c.lineTo(7,y);c.stroke();}
  c.fillStyle='#f4ecdc';c.beginPath();c.moveTo(-1,0);c.lineTo(8,-4.6);c.lineTo(8,4.6);c.fill();c.strokeStyle='#d9bfe0';c.lineWidth=1.5;c.beginPath();c.moveTo(8,-4.8);c.lineTo(-1.500,0);c.lineTo(8,4.8);c.stroke();c.beginPath();c.moveTo(-6.900,-10);c.lineTo(-6.900,10);c.stroke();
 }
 c.restore();
}
const props={
 // A sponge on the bodywork, and the bucket that goes with it.
 washing(c,p,t){
  const r=Math.sin(t*7)*3.4;c.save();c.translate(p.x,p.y);c.rotate(p.a||0);c.strokeStyle='#d2621d';c.lineWidth=4.4;c.lineCap='round';c.beginPath();c.moveTo(4,7);c.lineTo(13,5+r);c.stroke();c.fillStyle='#d5b28a';c.beginPath();c.arc(14,5+r,2.5,0,TAU);c.fill();c.fillStyle='#ffd95e';c.beginPath();c.roundRect(13,1+r,5.5,8.5,1.6);c.fill();
  c.fillStyle='#ffffffd0';for(let i=0;i<7;i++){c.beginPath();c.arc(15+i*7%9,-5+i*5%15+r,1.2+i%3*.7,0,TAU);c.fill();}
  c.fillStyle='#223b';c.beginPath();c.ellipse(-13,14,7,5,0,0,TAU);c.fill();c.fillStyle='#4f7fb0';c.beginPath();c.arc(-14,12,6,0,TAU);c.fill();c.fillStyle='#dff2f8';c.beginPath();c.arc(-14,12,4.4,0,TAU);c.fill();c.restore();
 },
 sweeping(c,p,t){c.save();c.translate(p.x,p.y);c.rotate((p.a||0)+Math.sin(t*5)*.3);c.strokeStyle='#a9794a';c.lineWidth=2.2;c.beginPath();c.moveTo(-2,9);c.lineTo(20,4);c.stroke();c.fillStyle='#caa05a';c.beginPath();c.roundRect(18,-3,5,14,1.5);c.fill();c.restore();}
};
export function carrying(c,p,time){if(p.washing)props.washing(c,p,time);else if(p.sweeping)props.sweeping(c,p,time);}
export const portraitOf=id=>winterCast?'assets/portraits/winter/'+(id==='grandma'&&HER_CLOTHES.home?'grandma-home':id)+'.svg':id==='lewis'?'assets/lewis-portrait.svg':'assets/portraits/'+id+'.svg';
