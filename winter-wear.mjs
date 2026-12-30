// Scarves, hats, gloves and steaming breath, drawn on top of the existing
// people. Colours are picked once per person and never change on them.
import {cover} from './season.mjs?v=112';
import {vapour,tread} from './snow.mjs?v=149';
import {bodyShape} from './impact-physics.mjs?v=148';
import {firTree} from './christmas.mjs?v=149';
const TAU=Math.PI*2,HATS=['#8f2f3b','#2f5d7c','#3d6b4c','#c98a2e','#5b4a78','#38424f','#b9b2a2','#a34d2c'],SCARVES=['#c8353d','#e0b54a','#3f7f8c','#e8e2d3','#5a8a55','#8c4f86'];
const kits=new WeakMap();let serial=0;
const mix=n=>{n=Math.imul(n^(n>>>15),0x2c1b3c6d);n=Math.imul(n^(n>>>12),0x297a2d39);return (n^(n>>>15))>>>0;};
const text=s=>[...String(s)].reduce((n,k)=>(Math.imul(n,31)+k.charCodeAt(0))|0,7);
function kit(p){
 let k=kits.get(p);if(k)return k;
 // Some scenes hand over a fresh copy each frame; anything with an identity gets
 // it from there. Only long-lived walkers are given a number of their own.
 const own=p.id??p.name??p.role,n=mix(own!=null?text(own):p.color&&p.phase!==undefined&&p.path!==undefined?++serial*7919:text(p.color||'x'));
 k={hat:n%10<7?HATS[(n>>>4)%8]:null,bobble:(n>>>8)%3>0,trim:(n>>>10)%2>0,scarf:(n>>>12)%10<8?SCARVES[(n>>>16)%6]:null,key:n%997};
 kits.set(p,k);return k;
}
const charlie={hat:null,scarf:'#c8353d',key:11};
export const wearOf=(p,player)=>player?charlie:kit(p);
// Called inside the person's own rotated frame, first below the head, then above.
export function scarf(c,k,walk){
 if(!k.scarf)return;const s=Math.sin(walk*.8)*2.4;
 c.lineCap='round';c.strokeStyle=k.scarf;c.lineWidth=2.8;c.beginPath();c.moveTo(-1,6);c.quadraticCurveTo(-6,8+s*.4,-11,6.6+s);c.stroke();
 c.lineWidth=2.6;c.beginPath();c.arc(4,0,7.2,Math.PI*.55,Math.PI*1.45);c.stroke();
}
export function hat(c,k){
 if(!k.hat)return;
 c.fillStyle=k.hat;c.beginPath();c.arc(3.4,0,6.7,0,TAU);c.fill();
 c.strokeStyle='#ffffff40';c.lineWidth=1.2;for(const r of [2.6,4.8]){c.beginPath();c.arc(3.4,0,r,0,TAU);c.stroke();}
 if(k.trim){c.strokeStyle='#efe9dc';c.lineWidth=2;c.beginPath();c.arc(3.6,0,6.6,-1.15,1.15);c.stroke();}
 if(k.bobble){c.fillStyle='#f3eee2';c.beginPath();c.arc(2.2,0,2.7,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(1.6,-.7,1.3,0,TAU);c.fill();}
}
export const breath=(c,p,k,time)=>vapour(c,p.x,p.y-(p.hop?.lift||p.lift||0),p.a||0,k.key,time);
export {tread};

// Snow settles on anything parked and blows off as it gets going.
const loads=new WeakMap();
const roofs={rs3:[-20,28],clio:[-19,27],panda:[-20,28],skyline:[-20,27],traffic:[-20,28],lorry:[3,24],trailer:[-90,178]};
export function roofSnow(c,car,pose,time,key){
 if(cover.depth<.1&&!loads.has(car))return;
 const speed=Math.abs(car.roadSpeed??car.speed??0);let m=loads.get(car);
 if(!m){m={at:time,load:cover.depth*(speed>20?.35:.9)};loads.set(car,m);}
 const dt=Math.max(0,Math.min(.2,time-m.at));m.at=time;
 m.load=Math.max(0,Math.min(cover.depth*(speed>20?.4:1),m.load+dt*(cover.fall*.035-(speed>60?.22:0)-(cover.fall?0:.004))));
 if(car.flat||car.model==='forklift'||car.model==='sleigh')return;const [x,w]=roofs[car.model]||roofs[car.type]||roofs.traffic,{width,length}=bodyShape(car);if(m.load<.03)return;
 c.save();c.translate(pose.x,pose.y);c.rotate(pose.a||0);c.globalAlpha*=Math.min(1,m.load*1.4);
 c.fillStyle='#c3d3df';c.beginPath();c.roundRect(x+1,-width/2+6,w,width-10,6);c.fill();
 c.fillStyle='#f7fbfd';c.beginPath();c.roundRect(x,-width/2+4.5,w,width-10,6);c.fill();
 if(m.load>.5&&!roofs[car.model]){c.globalAlpha*=(m.load-.5)*1.6;c.fillStyle='#eef4f8';c.beginPath();c.roundRect(length/2-19,-width/2+6,13,width-12,5);c.fill();}
 c.restore();
}
// One ordinary car in nine is taking a tree home.
export function treeOnRoof(c,car,pose,index){
 if(index%9!==4)return;
 c.save();c.translate(pose.x,pose.y);c.rotate((pose.a||0)-Math.PI/2);
 firTree(c,0,29,54,{bulbs:['#24563f'],n:1,top:null,glow:1,pot:true});
 c.strokeStyle='#f1ead9b0';c.lineWidth=1;for(const y of [-8,2,12]){c.beginPath();c.moveTo(-10,y);c.lineTo(10,y);c.stroke();}
 c.restore();
}
// Idling and pulling-away exhaust hangs in the cold.
export function exhaust(c,car,pose,time,key){
 const speed=Math.abs(car.roadSpeed??car.speed??0);if(speed>150)return;
 const a=pose.a||0,l=bodyShape(car).length*.5-6,s=bodyShape(car).width*.28;
 for(const o of [0,53])vapour(c,pose.x-Math.cos(a)*l-Math.sin(a)*s,pose.y-Math.sin(a)*l+Math.cos(a)*s,a+Math.PI,key*31+o,time*1.5,1.15);
}
