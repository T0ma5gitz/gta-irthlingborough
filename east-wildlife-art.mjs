// Two geese, a cat, a red kite and a wasp, from above.
import {LEFTOVERS} from './pizza-plan.mjs?v=148';
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const oval=(c,x,y,rx,ry,k,a=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill();};
const line=(c,x,y,u,v,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();};
const shape=(c,p,k)=>{c.fillStyle=k;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
const box=(c,x,y,w,h,k,r=1)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const near=(g,p,d=1500)=>Math.hypot(p.x-g.actor.x,p.y-g.actor.y)<d;
function goose(c,a,still){
 const step=Math.sin(a.walk*.42),sway=still?0:step*.09,flap=a.flap>0&&!still?Math.abs(Math.sin(a.flap*19)):0;
 c.save();c.translate(a.x,a.y);oval(c,3,5,15,9,'#1b2a3036',a.a);c.rotate(a.a+sway);
 for(const s of [-1,1])box(c,-2+s*step*4,s*5-2,8,4,'#3a3d40',2);
 if(flap>0)for(const s of [-1,1])shape(c,[[7,s*5],[2,s*(13+flap*13)],[-8,s*(16+flap*12)],[-12,s*6]],'#6f5e4d');
 shape(c,[[-13,-5],[-22,-3],[-22,3],[-13,5]],'#25282b');oval(c,-13,0,5,6,'#f3efe4');oval(c,-1,0,14,9.4,'#8a7763');
 for(const s of [-1,1]){oval(c,-3,s*4.6,11,4.2,'#6f5e4d',s*.1);line(c,-10,s*5.6,2,s*6.6,'#a8947c',1.2);}
 // Down for a mouthful of grass, or up to see who that is.
 const p=a.peck||0,h=20+p*2;line(c,9,0,h-3,0,'#25282b',6.4-p*1.2);oval(c,h,0,5.6-p*.8,4.8-p*.6,'#25282b');for(const s of [-1,1])oval(c,h-.6,s*3.3,2.6,1.7,'#f3efe4');shape(c,[[h+4,-2.4],[h+10,0],[h+4,2.4]],'#33373b');c.restore();
}
function cat(c,a,t,still){
 const u=a.sit,step=Math.sin(a.walk*.36)*(1-u),tail=still?0:Math.sin(t*1.9)*.5+Math.sin(t*4.3)*.12,l=11-u*3;
 c.save();c.translate(a.x,a.y);oval(c,2,4,13-u*2,7,'#1b2a3034',a.a);c.rotate(a.a);
 c.strokeStyle='#d87f34';c.lineWidth=3.6;c.lineCap='round';c.beginPath();c.moveTo(-l+1,0);if(u>.5)c.quadraticCurveTo(-l-9,6+tail*3,-l+3,10+tail*2);else c.quadraticCurveTo(-l-8,tail*5,-l-15,tail*13);c.stroke();
 if(u<.6)for(const [x,s,k] of [[6,-1,1],[6,1,-1],[-7,-1,-1],[-7,1,1]])box(c,x-2+k*step*3.4,s*4.6-1.6,6,3.2,'#e8964a',1.6);
 oval(c,0,0,l,6-u*-.8,'#e08a3c');for(const x of [-7,-3.4,.4,4])line(c,x*(l/11),-4.6,x*(l/11)-1,4.6,'#b0602a',1.5);oval(c,l-1,0,2.6,4,'#f7e6cd');
 const hx=l+4-u*1.5,look=still?0:Math.sin(t*.9)*.25*u;c.translate(hx,0);c.rotate(look);oval(c,0,0,5.8,5.4,'#e8964a');for(const s of [-1,1]){shape(c,[[-3.4,s*2],[-1.6,s*7.4],[2,s*4]],'#c9742e');shape(c,[[-2.2,s*3.2],[-1.2,s*6],[1,s*4]],'#f0b7a0');}line(c,-4,0,0,0,'#b0602a',1.4);line(c,-3,-2.2,0,-1.8,'#b0602a',1.1);line(c,-3,2.2,0,1.8,'#b0602a',1.1);oval(c,4.2,0,2.4,2.7,'#f7e6cd');oval(c,6,0,1,.9,'#c8606a');
 c.restore();
}
// Wings out: a long angled wing with a pale window in it and dark fingers, and
// a forked tail it steers with.
function wing(c,s,up){
 c.save();c.scale(1,s*up);shape(c,[[9,4],[13,15],[8,29],[-3,43],[-8,42],[-6,37],[-11,40],[-9,33],[-14,34],[-9,24],[-10,12],[-7,4]],'#8f4422');shape(c,[[11,15],[7,28],[-3,43],[-8,42],[-6,37],[-11,40],[-9,33],[-14,34],[-8,25],[2,24]],'#2b2624');shape(c,[[6,22],[1,31],[-6,30],[-4,22]],'#efe4d2');shape(c,[[9,4],[12,13],[1,17],[-4,5]],'#b5632f');line(c,-1,8,-7,20,'#6f3218',1);line(c,3,8,-3,20,'#6f3218',1);c.restore();
}
function tail(c,twist){c.save();c.translate(-12,0);c.rotate(twist);shape(c,[[0,-3.4],[-19,-10.5],[-13.500,0],[-19,10.5],[0,3.4]],'#c9622c');line(c,-15,-7,-11,-3,'#8f4422',1.2);line(c,-15,7,-11,3,'#8f4422',1.2);c.restore();}
function flying(c,k,t,still){
 const f=k.flap>0&&!still?Math.sin(t*13)*.24:still?0:Math.sin(t*1.1)*.02,b=clamp(k.bank,-.34,.34);tail(c,clamp(-k.bank*1.1,-.5,.5)+(still?0:Math.sin(t*1.7)*.09));
 wing(c,-1,.97-f+b*.5);wing(c,1,.97-f-b*.5);oval(c,0,0,14,5,'#b5542a');for(const u of [-7,-2,3])line(c,u,-2,u+4,-2,'#6f3218',1);for(const u of [-6,-1])line(c,u,2,u+4,2,'#6f3218',1);oval(c,14,0,5.4,4.4,'#ddd9d0');shape(c,[[18,-2],[23.500,0],[18,2]],'#e6b23a');
}
function perched(c,k){
 const p=k.pose||0;tail(c,.05);oval(c,-1,0,13.500,7.400,'#8f4422');for(const s of [-1,1]){shape(c,[[8,s*3],[5,s*8],[-12,s*6.4],[-23,s*2.4],[-10,s*1]],'#a34f28');shape(c,[[-8,s*6.6],[-23,s*2.4],[-12,s*2.4]],'#2b2624');line(c,3,s*5.4,-8,s*4.8,'#c9723c',1.1);}
 c.save();c.translate(10+p*3,0);c.rotate((k.look||0)*(1-p));oval(c,2,0,5.4,4.9,'#ddd9d0');line(c,-1,-1.6,2.5,-1.4,'#a39d90',.9);line(c,-1,1.6,2.5,1.4,'#a39d90',.9);for(const s of [-1,1])oval(c,4,s*2.900,1.1,1.1,'#f2c94c');shape(c,[[6,-1.8],[11,0],[6,1.8]],'#e6b23a');c.restore();
}
// A real one is about 1.8 m from tip to tip: less than half a car.
const BIRD=.42;
function shadow(c,k){const u=clamp((k.z-20)/100);c.save();c.translate(k.x+(1-u)*2,k.y+(1-u)*3);c.rotate(k.a);const s=BIRD*(k.state==='perch'?.95:1);c.scale(s,s);c.fillStyle='rgba(16,26,38,'+(.3-.09*u)+')';if(k.state==='perch'){c.beginPath();c.ellipse(-3,0,18,8,0,0,TAU);c.fill();}else{c.beginPath();for(const p of [[14,0],[9,6],[12,16],[-4,42],[-13,34],[-9,8],[-14,4],[-30,10],[-25,0],[-30,-10],[-14,-4],[-9,-8],[-13,-34],[-4,-42],[12,-16],[9,-6]])c.lineTo(...p);c.closePath();c.fill();}c.restore();}
export function drawWasp(c,x,y,a,t,s=1){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);const f=c.still?.6:Math.sin(t*90)*.5+.5;c.globalAlpha*=.55;for(const k of [-1,1]){oval(c,-1,k*(3.4+f),3.2+f,2,'#e3f4fa',k*(.9+f*.4));oval(c,-3,k*(2.6+f),2.4,1.5,'#e3f4fa',k*(1.3+f*.3));}c.globalAlpha/=.55;
 oval(c,-4,0,4.4,2.300,'#ffc928');for(const u of [-6.2,-4,-1.900])line(c,u,-1.700,u,1.700,'#2a2621',1.1);line(c,-8,0,-9.600,0,'#2a2621',.8);oval(c,1,0,2.100,1.900,'#2a2621');oval(c,3.700,0,1.700,1.700,'#ffc928');line(c,4.800,-.8,7,-2,'#2a2621',.5);line(c,4.800,.8,7,2,'#2a2621',.5);c.restore();
}
// A lid, some cheese, and one slice fewer than there used to be.
export function pizzaBox(c,x,y,{open=1,slices=8,s=1,a=0}={}){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);box(c,-11,-9,26,24,'#1b242a40',1.500);
 if(open<=.02){box(c,-13,-12,26,24,'#d9b98a',1.500);box(c,-11.500,-10.500,23,21,'#e8cfa4',1);oval(c,0,0,6.500,6.500,'#a3382c');oval(c,0,0,4.600,4.600,'#e8cfa4');shape(c,[[-2.600,-2],[2.600,-2],[0,3.200]],'#a3382c');c.restore();return;}
 const h=22*Math.min(1,open);box(c,-13,-12-h,26,h,'#c9a673',1.500);box(c,-11.500,-11-h,23,Math.max(0,h-2),'#e0c08f',1);if(open>.8){c.globalAlpha*=.5;oval(c,2,-20,6,4,'#b8863f');c.globalAlpha/=.5;}
 box(c,-13,-12,26,24,'#b98f5b',1.500);box(c,-11.500,-10.500,23,21,'#d7b684',1);c.fillStyle='#c98a3e';const cut=TAU/8;
 if(slices>0){const end=slices*cut+PI/2+cut;c.beginPath();c.moveTo(0,0);c.arc(0,0,10,PI/2+cut,end);c.closePath();c.fill();c.fillStyle='#f6c53f';c.beginPath();c.moveTo(0,0);c.arc(0,0,8.400,PI/2+cut,end);c.closePath();c.fill();for(const [u,v] of [[-4,-3],[3,-5],[5,1],[-5,2],[0,-1]])oval(c,u,v,1.500,1.200,'#ffe58a');}
 if(slices<8){line(c,-1,3,-2,8,'#ffd95a',1.100);line(c,2,3,3.500,8.500,'#ffd95a',.9);oval(c,1,8,2.400,1.400,'#e0a23a80');}
 c.restore();
}
export function drawBeastsBelow(c,g){
 const e=g.wildlife.east,t=c.still?0:e.t;if(near(g,e.kite)&&!g.story.two?.finale)shadow(c,e.kite);
 for(const a of e.geese)if(near(g,a,1300))goose(c,a,c.still);if(near(g,e.cat,1300))cat(c,e.cat,t,c.still);
 if(near(g,LEFTOVERS,1300)&&e.wasped(g)&&!g.story.two.quest?.pizza)pizzaBox(c,LEFTOVERS.x,LEFTOVERS.y,{slices:7});
}
export function drawBeastsAbove(c,g){
 const e=g.wildlife.east,k=e.kite,t=c.still?0:e.t;
 if(near(g,LEFTOVERS,1300)&&e.wasped(g)&&!g.story.two.quest){const a=e.wasp;c.save();c.globalAlpha=.25;oval(c,a.x+1,a.y+4,4,2,'#101a26');c.restore();drawWasp(c,a.x,a.y-a.z,a.a,e.t,1.15);}
 if(!near(g,k)||g.story.two?.finale)return;const u=clamp(k.z/118),s=BIRD*(1+u*.1);
 c.save();c.translate(k.x,k.y-k.z);c.rotate(k.a);c.scale(s,s);if(k.state==='perch')perched(c,k);else flying(c,k,t,c.still);c.restore();
}
