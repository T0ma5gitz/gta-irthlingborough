import {hopLift,hopSeconds} from './pedestrian-hop.mjs?v=151';
import {PURSUIT_BALANCE} from './pursuit-policy.mjs?v=151';
import {distance,stepWalk,withinVehicle} from './walk-clearance.mjs?v=151';
import {clearFootSegment,footRoute} from './foot-route.mjs?v=96';
import {freeDoor} from './vehicle-access.mjs?v=169';
import {box,dot} from './effect-draw.mjs?v=95';
const FOOT_RUN_SPEED=205;
function footBlocker(g,vehicles){
 return (x,y,r)=>g.isBlocked(x,y,r)||vehicles.some(v=>withinVehicle(v,x,y,r));
}
const calls=['Oi! Stop!','Get back here!','You’re not getting away!','Stop! Police!','On foot, are we?'];
function nearest(g){
 let car,range=PURSUIT_BALANCE.nearDistance;
 for(const c of g.cops){
  if(c.criminal||c.vacant||c.fixed||c.visible===false||c.alpha===0)continue;
  const d=distance(c,g.player);if(d<=range){car=c;range=d;}
 }
 return car;
}
export function deployOnExit(g,frame=0){
 if(!g.wanted||g.riding||g.footChase||g.story.active||g.access.sequence?.entering)return;
 const car=nearest(g);
 if(car)g.footChase={car,wait:.5+frame,trail:[],path:[],repath:0};
}

function leaveCar(g,chase){
 const car=chase.car,to=freeDoor(g,car)||freeDoor(g,car,41);
 if(!to)return false;
 car.fixed=car.vacant=true;car.speed=0;g.impacts.clear(car);
 const a=Math.atan2(to.y-car.y,to.x-car.x);
 chase.officer={x:car.x,y:car.y,a,id:"foot-officer",walk:0,opacity:0};
 chase.exit={to,age:0};
 g.emit('door',{kind:'vehicle',entering:false});
 if(g.speech.active?.tag==='pursuit')g.speech.active=null;
 g.speech.enqueue({actor:'foot-officer',speaker:'Officer',tag:'officer',text:calls[Math.floor(Math.random()*calls.length)]});
 return true;
}

// Follow the player's trail as in the hotel chase. Limit detours to nearby obstructions.
export function followOfficer(g,dt){
 if(!g.footChase)deployOnExit(g,dt);
 const chase=g.footChase;if(!chase)return;
 if(!chase.officer){
  if(g.riding||g.access.sequence?.entering||g.story.active||!g.wanted){g.footChase=null;return;}
  chase.wait-=dt;
  if(chase.wait<=1e-8){
   const closest=nearest(g);
   if(!closest){g.footChase=null;return;}
   chase.car=closest;
  }
 }
 const {car,trail}=chase,target=g.actor;
 if(!trail.length||distance(trail.at(-1),target)>21){
  trail.push({x:target.x,y:target.y});if(trail.length>96)trail.shift();
 }
 if(!chase.officer){
  if(chase.wait>1e-8)return;
  if(!leaveCar(g,chase)){chase.wait=.15;return;}
  dt=Math.max(0,-chase.wait);
 }
 const p=chase.officer;
 if(chase.exit){
  const e=chase.exit,u=Math.min(1,(e.age+=dt)/.31),t=u*u*(3-2*u);
  p.x=car.x+(e.to.x-car.x)*t;p.y=car.y+(e.to.y-car.y)*t;p.walk=t*8;p.opacity=Math.min(1,u*5);
  if(u===1)chase.exit=null;
  return;
 }
 p.vx=p.vy=0;
 const gap=distance(p,target);
 if(gap>1100)return p;
 const nearby=[...g.vehicles,...g.missionVehicles,...g.bikes,...g.traffic,...g.cops]
  .filter(b=>b!==target&&distance(p,b)<360&&b.visible!==false&&!withinVehicle(b,p.x,p.y,10));
 const blocked=footBlocker(g,nearby);
 if((chase.repath-=dt)<=0){
  chase.repath=gap<95?.095:.22;
  if(gap<300&&clearFootSegment(p,target,blocked,10)){
   chase.path=[{x:target.x,y:target.y}];trail.length=0;
  }else{
   let next=-1;
   for(let i=trail.length-1;i>=0;i--)if(distance(p,trail[i])<245&&clearFootSegment(p,trail[i],blocked,10)){next=i;break;}
   if(next>=0){chase.path=[trail[next]];trail.splice(0,next+1);}
   else if(!chase.path.length){
    let q=trail.find(t=>distance(p,t)<340&&!blocked(t.x,t.y,10));
    // Reacquire a trail that moved out of range while the officer was exiting.
    if(!q&&gap>=300){
     for(const turn of [0,.5,-.5,1,-1]){
      const a=Math.atan2(target.y-p.y,target.x-p.x)+turn;
      const point={x:p.x+230*Math.cos(a),y:p.y+230*Math.sin(a)};
      if(!blocked(point.x,point.y,10)){q=point;break;}
     }
    }
    if(q)chase.path=footRoute(p,q,blocked,10,18,220)||[];
    if(!chase.path.length)chase.repath=.48;
   }
  }
 }
 const q=chase.path[0];if(!q)return p;if(distance(p,q)<.001){chase.path.shift();return p;}
 const speed=FOOT_RUN_SPEED*1.05,ratio=Math.min(1,dt*speed/(distance(p,q)||1));
 const x=p.x+(q.x-p.x)*ratio,y=p.y+(q.y-p.y)*ratio;
 if(!clearFootSegment(p,{x,y},blocked,10)){chase.path=[];return p;}
 if(g.riding?withinVehicle(target,x,y,11):gap<16)return p;
 const px=p.x,py=p.y;
 stepWalk(p,chase.path,Math.min(dt,distance(p,q)/speed),speed);
 if(dt){p.vx=(p.x-px)/dt;p.vy=(p.y-py)/dt;}
 return p;
}

export function drawOfficer(c,p,person,still){
 const coat='#222b3c';
 c.save();c.globalAlpha*=p.opacity;
 person(c,p,coat,1.12,'#121c30');
 c.translate(p.x,p.y-(still?0:(p.lift||0)));c.rotate(p.a);
 for(const side of [-1,1]){
  const y=side*10;box(c,-6,y-2,11,4,coat,1);
  box(c,-3,y-2,2,4,'#ece767');
  dot(c,6+Math.sin(p.walk)*side*4,y,2.2,'#dcb191');
 }
 box(c,-9,-8,9,16,'#111a2a',2);
 c.save();c.translate(-5,0);c.rotate(-Math.PI/2);
 box(c,-8,-3,16,6,'#212735',1);
 c.fillStyle='#fff';c.font='bold 4px sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillText('POLICE',0,0,15);c.restore();
 box(c,8,-5,6,10,'#111929',2);dot(c,4,0,6.7,'#192033');
 for(let i=0;i<6;i++)box(c,7,-6+i*2,2,2,i%2?'#f2f2f2':'#14191e');
 dot(c,5,0,1.6,'#e8e7d9');c.restore();
}

// Keep the arrest pose separate from the pursuit, which ends on touchdown.
function tackleBlocker(g){
 return footBlocker(g,[...g.vehicles,...g.bikes,...g.traffic,...g.missionVehicles,...g.cops]
  .filter(v=>v.visible!==false&&distance(v,g.player)<180));
}
export function beginTackle(g,p){
 if(g.incidentLocked||g.access.sequence||g.riding||g.actor!==g.player||g.interior||g.story.active)return false;
 const a=g.player,blocked=tackleBlocker(g);
 if(!clearFootSegment(p,a,blocked,8))return false;
 const angle=Math.atan2(a.y-p.y,a.x-p.x),dx=Math.cos(angle),dy=Math.sin(angle);
 p.a=angle;
 const reach=Math.min(9,distance(p,a)*.6);
 g.tackle={officer:p,x:p.x,y:p.y,age:0,ox:-dx*reach,oy:-dy*reach,
  vx:(p.vx||0)*.46+(g.walkVX||0)*.48+dx*53,vy:(p.vy||0)*.46+(g.walkVY||0)*.48+dy*53};
 g.playerMoving=false;g.bust=0;g.emit('lockInput');g.emit('save');g.emit('workshopSound',{kind:'pedestrianBlip'});
 return true;
}
export function stepTackle(g,dt){
 const s=g.tackle,p=s.officer,a=g.player;
 if(!s.landed){
  const u=Math.min(1,(s.age+=dt)/hopSeconds),f=u*(2-u);
  p.x=s.x+(a.x+s.ox-s.x)*f;p.y=s.y+(a.y+s.oy-s.y)*f;p.lift=hopLift(u);
  if(u===1){s.landed=true;g.busted();}
  return;
 }
 if(Math.abs(s.vx)+Math.abs(s.vy)<1)return;
 const blocked=tackleBlocker(g),drag=3.7-.7*g.clock.light.wet,k=Math.exp(-drag*dt);
 const n=Math.max(1,Math.ceil(dt*Math.hypot(s.vx,s.vy)/3)),h=(1-k)/drag/n;
 const clear=(x,y)=>!blocked(x,y,11)&&!blocked(x+s.ox,y+s.oy,10);
 for(let i=0;i<n;i++){
  if(clear(a.x+s.vx*h,a.y))a.x+=s.vx*h;else s.vx=0;
  if(clear(a.x,a.y+s.vy*h))a.y+=s.vy*h;else s.vy=0;
 }
 p.x=a.x+s.ox;p.y=a.y+s.oy;s.vx*=k;s.vy*=k;
}
