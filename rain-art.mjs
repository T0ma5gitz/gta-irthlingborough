import {isWater} from './terrain.mjs?v=125';
import {bodyShape} from './impact-physics.mjs?v=125';
import {inArea} from './frame-space.mjs?v=90';
import {BUILDINGS} from './borough-plan.mjs?v=125';
import {OUTSKIRT_BUILDINGS} from './outskirts-plan.mjs?v=122';
const roofs=[...BUILDINGS,...OUTSKIRT_BUILDINGS];

const clamp=n=>Math.max(0,Math.min(1,n));
function hash(x){
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
export function ripple(c,x,y,r,u,strength){
 c.save();c.strokeStyle='#dbe9e5';c.lineWidth=1;c.globalAlpha*=strength*(1-u)*.62;
 for(let i=0;i<2;i++){
  const size=r*(u+.08-i*.29);if(size<=0)break;
  c.beginPath();c.ellipse(x,y,size,size*.56,0,0,Math.PI*2);c.stroke();
 }
 c.restore();
}
function impact(c,x,y,u,amount,seed,buildings,circuit){
 if(!circuit&&isWater(x,y))return ripple(c,x,y,11,u,amount);
 if(seed>.44||u>=1/3||buildings.some(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h))return;
 const k=u*3;
 c.save();c.globalAlpha*=amount*(1-k)*.47;c.strokeStyle='#e4ede8';c.lineWidth=.9;
 c.beginPath();c.ellipse(x,y,1+k*3,.6+k*1.3,0,0,Math.PI*2);c.stroke();
 if(seed<.21){
  c.fillStyle='#f0f5ec';
  const dy=4*Math.sin(k*Math.PI);
  c.fillRect(x-4*k,y-dy,1.25,1.35);c.fillRect(x+3*k,y-dy*.7,1,1);
 }
 c.restore();
}

// Each cell owns its drop's landing point and flight phase. Panning changes
// only the range queried. Thin the distant field by stable rank as zoom falls.
export function drawRain(c,g,area,reduced=false){
 const rain=g.clock.light.rain;
 if(!rain||g.interior)return;
 const v={x:area.left,y:area.top,w:area.right-area.left,h:area.bottom-area.top};
 const size=42,t=g.time,pixels=(v.w+100)*(v.h+204),density=Math.min(1,790*size*size/pixels);
 const buildings=g.circuit.active?[]:roofs.filter(b=>b.x<area.right&&b.x+b.w>area.left&&b.y<area.bottom&&b.y+b.h>area.top);
 c.save();c.strokeStyle='#e1eef1';c.lineCap='round';
 const left=Math.floor((v.x-48)/size),right=Math.ceil((v.x+v.w+48)/size);
 // A nested lattice lets very wide views skip whole groups without
 // changing the position or phase of any surviving drop.
 const stride=density<1/64?8:density<1/16?4:density<.25?2:1;
 const rows=Math.ceil((v.y+v.h+156)/size);
 for(let j=Math.floor((v.y-20)/size/stride)*stride;j<=rows;j+=stride){

   for(let i=Math.floor(left/stride)*stride;i<=right;i+=stride){
    const key=Math.imul(i,1597334677)^Math.imul(j,3812015801);
    const mask=i|j,base=(mask&1)?.25:(mask&2)?1/16:(mask&4)?1/64:0;
    const rank=base+hash(key+5)*(base?3*base:1/64);
    const fade=clamp((density*(.1+.9*rain)*(reduced?.34:1)-rank)*18/density);
    if(!fade)continue;
    const seed=hash(key+8),time=t*(1.44+seed*.54)+hash(key+1),cycle=Math.floor(time);
    const phase=time-cycle,id=key+Math.imul(cycle,15731);
    const x=(i+hash(id+3))*size,y=(j+hash(id+4))*size;
    const alpha=fade*Math.sqrt(rain);
    if(phase>=.68){
     if(density>.22)impact(c,x,y,(phase-.68)/.32,alpha,seed,buildings,g.circuit.active);
     continue;
    }
    const h=(.68-phase)*210,len=6+seed*6,angle=.19+seed*.045;
    c.globalAlpha=(.22+.20*seed)*alpha*clamp(phase*14);
    c.lineWidth=.82+seed*.33;c.beginPath();c.moveTo(x+h*angle,y-h);
    c.lineTo(x+(h+len)*angle,y-h-len);c.stroke();c.globalAlpha=1;
   }
 }
 c.restore();
}

const designs=[['#303443','#4a505e'],['#314d6c','#aabfca'],['#7e3444','#9d4756'],
 ['#b8513c','#f1d5a7'],['#346854','#619180'],['#d99d35','#f6ce67'],['#605077','#916c94'],['#877968','#d8cdb7']];
const wearers=new WeakMap();
function accessory(p){
 let d=wearers.get(p);
 if(!d){
  const key=(p.x*173+p.y*16411+(p.phase||0)*113)|0;
  d={rank:hash(key)*1.012,style:Math.floor(hash(key+23)*8),trim:hash(key+17)>.48};
  wearers.set(p,d);
 }
 return d;
}
export function umbrellaLift(p,amount){
 if(!amount)return 0;
 return clamp((amount-accessory(p).rank)*74);
}
export function umbrella(c,p,amount){
 const u=umbrellaLift(p,amount);
 if(!u)return;
 const {style,trim}=accessory(p),[a,b]=designs[style];
 const pose=p.evasion||p,angle=pose.a||0,walk=Math.sin(p.walk??p.phase??0);
 const open=clamp((u-.18)/.82),spread=1-(1-open)**3+.085*Math.sin(open*Math.PI)**2;
 c.save();c.translate(pose.x,pose.y-(p.hop?.lift||0));c.globalAlpha*=clamp(u*6);
 const x=Math.cos(angle)*4-Math.sin(angle)*4,y=Math.sin(angle)*4+Math.cos(angle)*4;
 c.strokeStyle='#483f43';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x*.65,y*.65-7*u);c.stroke();
 c.translate(x*.65,y*.65-7*u+walk*.65);c.rotate(.12*Math.sin(angle)+.035*walk);
 c.scale(.11+.89*spread,.6+.31*spread);
 const r=17,step=Math.PI/4;
 for(let i=0;i<8;i++){
  const t=i*step,end=t+step;
  c.beginPath();c.moveTo(0,-2);c.lineTo(r*Math.cos(t),r*Math.sin(t));
  c.quadraticCurveTo(14*Math.cos(t+step/2),14*Math.sin(t+step/2),r*Math.cos(end),r*Math.sin(end));
  c.closePath();c.fillStyle=i%2?a:b;c.fill();c.lineWidth=.64;c.strokeStyle='#2a26345c';c.stroke();
 }
 if(trim){c.strokeStyle='#fff5db9e';c.lineWidth=1;c.beginPath();c.arc(0,0,12.2,0,Math.PI*2);c.stroke();}
 c.fillStyle='#ffefcb';c.beginPath();c.arc(0,-2,1.5,0,Math.PI*2);c.fill();c.restore();
}

// A separate, bounded spray pool cannot evict gameplay puddle splashes.
const sprays=new WeakMap();
export function spray(c,g,v,cars){
 const wet=g.clock.light.wet;
 if(!wet||g.interior)return;
 let s=sprays.get(g);
 const now=g.time;
 if(!s||s.track!==g.circuit.active){s={track:g.circuit.active,time:now,tracks:new WeakMap(),pool:[],next:0};sprays.set(g,s);}
 const dt=Math.max(0,now-s.time);s.time=now;
 if(dt>0)for(const p of cars){
  if(p.fixed||p.blink||!inArea(v,p,60))continue;
  let tr=s.tracks.get(p);
  if(!tr){s.tracks.set(p,{x:p.x,y:p.y,a:p.a,t:now,n:0,side:1});continue;}
  const age=now-tr.t;if(age<=0)continue;
  const vx=(p.x-tr.x)/age,vy=(p.y-tr.y)/age,speed=Math.hypot(vx,vy);
  const yaw=Math.abs(Math.sin(p.a-tr.a)),brake=Math.max(0,(tr.speed||0)-speed);
  tr.x=p.x;tr.y=p.y;tr.a=p.a;tr.t=now;tr.speed=speed;
  if(age>.13||!(speed>27&&speed<1150))continue;
  const ca=Math.cos(p.a),sa=Math.sin(p.a),slide=(-sa*vx+ca*vy)/speed;
  const power=wet*clamp((speed-27)/245+Math.abs(slide)*.35+Math.min(.15,yaw+brake*.008));
  tr.n+=age*power*82;
  if(tr.n<1)continue;
  const shape=bodyShape(p);
  while(tr.n>=1){
   tr.n--;
   const idx=s.next++%112,d=s.pool[idx]??={},r=hash(s.next);
   const side=tr.side=-tr.side,axle=(r<.3?1:-1)*shape.length*.31*Math.sign(ca*vx+sa*vy);
   const offset=side*shape.width*.47;
   d.x=p.x+ca*axle-sa*offset;d.y=p.y+sa*axle+ca*offset;
   d.vx=-vx*.075-sa*side*(13+r*39);d.vy=-vy*.075+ca*side*(13+r*39);
   d.t=now;d.duration=Math.min(.12+r*.15,132/speed);d.size=1.15+r*1.55;d.power=.34+.23*power;d.z=0;
  }
 }
 for(const d of s.pool){
  const age=now-d.t;
  if(age>=d.duration||age<0)continue;
  d.life=d.duration-age;d.opacity=wet*d.power;if(!d.opacity)continue;
  c.save();c.translate(d.vx*age,d.vy*age);
  d.z=5*Math.sin(Math.PI*age/d.duration);
  c.globalAlpha=d.opacity*d.life/d.duration;
  c.beginPath();c.moveTo(d.x,d.y-d.z);c.lineTo(d.x-d.vx*.025,d.y-d.z+3);
  c.strokeStyle='#c6d9d6';c.lineWidth=Math.max(1,d.size*.7);c.stroke();
  c.beginPath();c.arc(d.x,d.y-d.z,d.size,0,Math.PI*2);c.fillStyle='#a0bcc0';c.fill();c.restore();
 }
}
