// The drawing Act 2's opening needs inside the ordinary world: the hole in the
// cave wall, the welcome at the Cross, and Charlie in his armchair.
import {drawCanoeWater,drawCanoe} from './canoe-art.mjs?v=161';
import {TUNNEL,LADDER} from './act-two-story.mjs?v=169';
import {drawSideDoor} from './base-art.mjs?v=169';
import {ACT} from './act.mjs?v=112';
import {drawCharlieGround,drawCharlieActors} from './charlie-art.mjs?v=161';
import {drawIsaacActors} from './isaac-art.mjs?v=161';
import {drawFinaleGround,drawFinaleActors} from './finale-art.mjs?v=169';
import {drawBridgeCrew} from './bridge-crew.mjs?v=169';
import {drawFans} from './jump-fans.mjs?v=169';
import {drawLarryGround,drawLarryActors} from './larry-art.mjs?v=161';
import {drawJobGround,drawJobActors} from './larry-job-art.mjs?v=161';
import {drawPizzaActors} from './pizza-art.mjs?v=166';
import {drawWorthGround,drawWorthActors} from './worth-art.mjs?v=169';
import {drawCraneGround,drawCraneActors} from './crane-art.mjs?v=166';
import {drawObjectiveRing} from './objective-rings.mjs?v=135';
import {EVENT} from './pod-replay-script.mjs?v=151';
import {RING} from './pod-replay-plan.mjs?v=151';
const TAU=Math.PI*2;
const box=(c,x,y,w,h,k,r=2)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
// Santa Pod, any time he fancies it.
function drawPodRings(c,g,a,time){if(a.right<10700||g.interior)return;for(const r of g.story?.two?.pod?.shown(g)||[])if(r.x>a.left-90&&r.x<a.right+90&&r.y>a.top-90&&r.y<a.bottom+120)drawObjectiveRing(c,{...r,radius:RING,color:'#ff91ae',label:EVENT[r.id].ring},time);}
export function drawActTwoGround(c,area,g=null,time=0){if(ACT>1&&g&&area){drawCanoeWater(c,g,area,time);drawLarryGround(c,g,area,time);drawCharlieGround(c,g,area,time);drawFinaleGround(c,g,area);drawJobGround(c,g,area,time);drawCraneGround(c,g,area,time);drawWorthGround(c,g,area,time);drawPodRings(c,g,area,time);}if(ACT>1&&(!area||area.left<3110&&area.right>3060&&area.top<4900&&area.bottom>4820))drawSideDoor(c);}
export function drawActTwoActors(c,g,person,drawCar,body,area){
 const two=g.story.two;drawLarryActors(c,g,person,drawCar);drawIsaacActors(c,g);drawCharlieActors(c,g,person,drawCar,g.time);drawFinaleActors(c,g,person,drawCar,body,g.time);drawBridgeCrew(c,g,person);drawJobActors(c,g,person,drawCar,g.time);drawCraneActors(c,g,person,drawCar,g.time);if(area){drawWorthActors(c,g,area,person);drawPizzaActors(c,g,area);drawCanoe(c,g,area,g.time);drawFans(c,g,area,person);}if(!two||!two.vehicles.length&&!two.actors.length||g.interior)return;
 for(const car of two.vehicles)if(car.visible)drawCar(c,car,false,true);
 for(const p of two.actors)if(p.visible!==false)person(c,p,p.color,p.chief?1.16:1.08,p.trim);
}
// A tray, a chair leg and a bed sheet.
function shovel(c,x,y,a,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);box(c,-20,-1,46,5,'#0000003a',2);box(c,-22,-2.4,34,4.8,'#7d522f',2);box(c,-22,-2.4,34,1.6,'#a0703f',1);box(c,8,-9,17,18,'#6f7d85',3);box(c,9.5,-7.5,14,15,'#b7c2c8',2);box(c,11.5,-5.5,10,11,'#ccd5d9',1.5);box(c,6,-4.5,7,9,'#d8d2bf',1);c.restore();}
export function drawCaveScene(c,g,time){
 const two=g.story?.two;if(g.interior!=='cave'||!two?.grandma)return;
 // Where she came through.
 c.save();c.translate(TUNNEL.x,TUNNEL.y);c.rotate(TUNNEL.a);
 for(let i=0;i<44;i++){const a=rnd(i)*TAU,r=30+rnd(i+.4)*26;dot(c,Math.cos(a)*r*.86,Math.sin(a)*r,2+rnd(i+.7)*4.6,['#6b4e3a','#8a6a50','#57402f','#9b7d61'][i%4]);}
 c.fillStyle='#3a271c';c.beginPath();c.ellipse(4,0,30,35,0,0,TAU);c.fill();const g1=c.createRadialGradient(12,0,3,6,0,32);g1.addColorStop(0,'#0b0705');g1.addColorStop(1,'#2a1a12');c.fillStyle=g1;c.beginPath();c.ellipse(7,0,24,29,0,0,TAU);c.fill();
 c.strokeStyle='#a98a69';c.lineWidth=2.5;c.beginPath();c.ellipse(4,0,30,35,0,1.9,4.4);c.stroke();c.restore();
 for(let i=0;i<14;i++)dot(c,TUNNEL.x-24+rnd(i+9.5)*52,TUNNEL.y+36+rnd(i+9)*44,1.6+rnd(i+9.8)*3,i%2?'#6b4e3a':'#8f7156');
 const t=Math.min(1,(two.state.elapsed-.55)/.42),down=two.phase==='cave'&&t<1?Math.max(0,t):1;
 shovel(c,TUNNEL.x+36,TUNNEL.y+48-(1-down)*18,.5+(1-down)*1.2,1+(1-down)*.2);
 // Grey light down the ladder, and snow finding its way in.
 const x=LADDER.x,y=LADDER.y-22;c.save();c.globalCompositeOperation='lighter';const l=c.createRadialGradient(x,y,4,x,y,150);l.addColorStop(0,'rgba(190,214,250,.42)');l.addColorStop(.4,'rgba(160,190,240,.16)');l.addColorStop(1,'rgba(150,180,230,0)');c.fillStyle=l;c.fillRect(x-150,y-150,300,300);c.restore();
 if(!c.still)for(let i=0;i<16;i++){const q=(time*.22+rnd(i+30))%1,a=rnd(i+31)*TAU,r=rnd(i+32)*30;c.globalAlpha=Math.sin(q*Math.PI)*.9;dot(c,x+Math.cos(a+q)*r,y+Math.sin(a+q)*r+q*18,1+rnd(i+33)*1.3,'#fff');}c.globalAlpha=1;
}
export function drawCaveDust(c,g){
 const two=g.story?.two;if(g.interior!=='cave'||!two?.dust.length)return;
 for(const d of two.dust){c.globalAlpha=Math.min(1,d.life);if(d.z>1)dot(c,d.x,d.y,d.s*.7,'#1b162b55');dot(c,d.x,d.y-d.z,d.s,d.s>2.2?'#8f7d8e':'#b9a7b4');}c.globalAlpha=1;
}
// Charlie, comfortable.
export function drawArmchairCharlie(c,g,person){
 if(g.interior!=='home'||!g.story?.two?.seated)return false;const p=g.player;c.save();c.strokeStyle='#455568';c.lineWidth=6;c.lineCap='round';for(const d of [-7,7]){c.beginPath();c.moveTo(p.x-5,p.y+d);c.lineTo(p.x-18,p.y+d);c.stroke();}c.restore();person(c,p,'#73d3d3',1.1);return true;
}
