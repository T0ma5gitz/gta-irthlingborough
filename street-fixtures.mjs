import {roads,isWater,onRoad} from './terrain.mjs?v=148';
import {eastBlocked} from './east-plan.mjs?v=148';
import {BUILDINGS} from './borough-plan.mjs?v=148';
import {OUTSKIRT_BUILDINGS} from './outskirts-plan.mjs?v=142';
const px0=(x,dy,d,side)=>x-side*dy*29/d,py0=(y,dx,d,side)=>y+side*dx*29/d;
const buildings=[...BUILDINGS,...OUTSKIRT_BUILDINGS];
function makeFixtures(){
 const list=[3930,4250,4590,4800].map(x=>({x:x+3,y:1591,post:true}));
 for(const r of roads){
  if(r.surface!=='road'||r.driveway||r.private&&!r.east||r.stub||r.bridge)continue;
  const step=r.outskirts?326:r.east?310:238;
  let next=step*.34,side=1;
  for(let i=1;i<r.points.length;i++){
   const p=r.points[i-1],q=r.points[i],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
   if(!d)continue;
   for(;next<d;next+=step){
    const offset=side*(r.width/2-10);
    const x=p.x+(dx*next-dy*offset)/d,y=p.y+(dy*next+dx*offset)/d;
    side=-side;
    if(isWater(x,y)||x>7940&&eastBlocked(px0(x,dy,d,side),py0(y,dx,d,side),14)||list.some(l=>Math.hypot(l.x-x,l.y-y)<135))continue;
    // Put the physical pole on the pavement, clear of lanes and junctions.
    const px=x+side*dy*29/d,py=y-side*dx*29/d;
    const stands=(u,v)=>!isWater(u,v)&&!onRoad(u,v,12)&&!buildings.some(b=>u>b.x-10&&u<b.x+b.w+10&&v>b.y-5&&v<b.y+b.h+25),pole=stands(px,py);
    if(pole){list.push({x,y,pole,px,py});continue;}
    // Nowhere to stand on this side, so it stands on the other. No lamp, no light.
    const w=r.width+38,u=px-side*dy*w/d,v=py+side*dx*w/d;list.push(stands(u,v)?{x,y,pole:true,px:u,py:v}:{x,y,pole,px,py});
   }
   next-=d;
  }
 }
 return list;
}

export const fixtures=makeFixtures();
export const poles=fixtures.filter(p=>p.post||p.pole);
export function drawPole(c,p){
 const x=p.post?p.x:p.px,y=p.post?p.y+26:p.py;
 c.fillStyle='#52667e';c.fillRect(x-3,y-22,7,22);
 c.fillStyle=c.failedFixture?'#484953':'#f7dbb5';
 c.beginPath();c.arc(x,y-26,p.post?9:7,0,2*Math.PI);c.fill();
}
