// Lewis and Isaac keeping Charlie company: one on each side of him where there
// is room, in single file through a doorway, and in the car when he drives.
// They live in the family's own records, so everything that draws them, hops
// them or lets them speak carries on working.
import {interiorBlocked,INTERIORS} from './interiors.mjs?v=149';
import {withinVehicle} from './walk-clearance.mjs?v=148';
import {freeDoor} from './vehicle-access.mjs?v=149';
import {footRoute} from './foot-route.mjs?v=96';
import {bodyShape} from './impact-physics.mjs?v=148';
const PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),R=11;
export const MATES=['lewis','isaac'];
const SEATED=new Set(['rs3','clio','panda','traffic']);
export const seats=v=>!!v&&SEATED.has(v.type)&&!v.cab&&!v.racer;
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
export class Company{
 // Who is following, whose records they live in, and what they will get into.
 constructor(ids=MATES,book=null,fits=seats){this.ids=ids;this.book=book;this.fits=fits;this.ways=[{},{}];this.trail=[];this.a=PI/2;this.boarding=null;this.room=undefined;this.car=null;}
 people(g){return this.book||g.family.records;}
 get seated(){return !!this.car;}
 // The driver waits the second it takes them to climb in.
 get holding(){return !!this.boarding;}
 bad(g,x,y,car){return g.interior?interiorBlocked(g.interior,x,y,R):g.worldBlocked(x,y,R)||[...g.vehicles,...g.bikes,...g.traffic].some(v=>v!==car&&Math.abs(v.x-x)<125&&Math.abs(v.y-y)<125&&withinVehicle(v,x,y,R));}
 clear(g,a,b){const n=Math.max(1,Math.ceil(dist(a,b)/9));for(let i=1;i<=n;i++)if(this.bad(g,a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true;}
 near(g,reach=420){return this.seated||this.ids.every(id=>{const r=this.people(g)[id];return (r.interior||null)===(g.interior||null)&&dist(r,g.actor)<reach;});}
 // Put them beside him at once: after a door, a cutscene or a load.
 gather(g){
  const p=g.player,records=this.people(g),used=[];this.trail=[];this.ways=[{},{}];this.a=p.a||0;this.room=g.interior||null;this.boarding=null;
  if(g.inCar&&this.fits(g.car)){this.car=g.car;this.ride(g);return;}
  this.car=null;
  this.ids.forEach((id,i)=>{
   let spot=null;const side=i?1:-1;
   for(let d=30;d<170&&!spot;d+=10)for(let k=0;k<16;k++){const a=(p.a||0)+PI+side*(PI/2+.35-k*PI/8),q={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d};if(!this.bad(g,q.x,q.y)&&used.every(u=>dist(u,q)>26)&&this.clear(g,p,q)){spot=q;break;}}
   spot??=g.interior?{...INTERIORS[g.interior].entry}:{x:p.x,y:p.y};used.push(spot);
   Object.assign(records[id],{x:spot.x,y:spot.y,a:p.a||0,walk:0,interior:g.interior||null,ride:null,passenger:false,opacity:1,lift:0,lying:false,controller:false,routine:false,rolling:false});this.out=null;
  });
 }
 ride(g){
  const c=this.car,cos=Math.cos(c.a),sin=Math.sin(c.a);
  this.ids.forEach((id,i)=>{const x=i?-20:9,y=i?0:10;Object.assign(this.people(g)[id],{x:c.x+cos*x-sin*y,y:c.y+sin*x+cos*y,a:c.a,walk:0,interior:null,ride:null,passenger:true,opacity:1,lift:0,routine:false});});
 }
 door(c,i){const s=bodyShape(c),x=i?-16:8,y=(s.width/2+13)*(i?-1:1);return {x:c.x+Math.cos(c.a)*x-Math.sin(c.a)*y,y:c.y+Math.sin(c.a)*x+Math.cos(c.a)*y};}
 // Round the car to a door, never through it: his own side first.
 boardingPath(g,r,c,i){
  const solid=(x,y,n)=>this.bad(g,x,y,c)||withinVehicle(c,x,y,n);
  if(solid(r.x,r.y,8)&&withinVehicle(c,r.x,r.y,8))return null;
  const at=[this.door(c,i),this.flip(c,i)].sort((a,b)=>dist(r,a)-dist(r,b));
  for(const to of at){const path=footRoute(r,to,solid,8,12,420);if(path)return path;}
  return null;
 }
 flip(c,i){const s=bodyShape(c),x=i?-16:8,y=(s.width/2+13)*(i?1:-1);return {x:c.x+Math.cos(c.a)*x-Math.sin(c.a)*y,y:c.y+Math.sin(c.a)*x+Math.cos(c.a)*y};}
 seat(c,i){const x=i?-16:9,y=i?0:4;return {x:c.x+Math.cos(c.a)*x-Math.sin(c.a)*y,y:c.y+Math.sin(c.a)*x+Math.cos(c.a)*y};}
 // Up and in through the door, fading as the roof covers him.
 hopIn(g,r,c,i,h,dt){
  h.t+=dt;const u=Math.min(1,h.t/.26),to=this.seat(c,i),f=1-(1-u)**2;Object.assign(r,{x:h.x+(to.x-h.x)*f,y:h.y+(to.y-h.y)*f,a:Math.atan2(to.y-h.y,to.x-h.x),lift:Math.sin(u*Math.PI)*15,opacity:Math.min(1,(1-u)*2.2),walk:0});
  if(u<1)return false;Object.assign(r,{passenger:true,opacity:1,lift:0});g.emit('door',{kind:'vehicle',entering:true});return true;
 }
 hopOut(g,dt){
  let busy=false;this.ids.forEach((id,i)=>{const h=this.out[i],r=this.people(g)[id];if(!h)return;h.t+=dt;const u=Math.min(1,Math.max(0,h.t-i*.09)/.28);Object.assign(r,{x:h.from.x+(h.to.x-h.from.x)*u,y:h.from.y+(h.to.y-h.from.y)*u,a:Math.atan2(h.to.y-h.from.y,h.to.x-h.from.x),lift:Math.sin(u*Math.PI)*13,opacity:Math.min(1,u*2.4),walk:0});if(u<1)busy=true;else Object.assign(r,{lift:0,opacity:1});});
  if(!busy)this.out=null;
 }
 step(g,dt){
  const records=this.people(g),p=g.player;
  if(g.circuit.active)return;
  if(this.car&&(!g.inCar||g.car!==this.car))this.getOut(g);
  if(this.car){this.ride(g);return;}
  if((g.interior||null)!==this.room){this.gather(g);return;}
  if(this.out){this.hopOut(g,dt);return;}
  if(g.inCar&&this.fits(g.car)&&!g.access.sequence){
   const c=g.car;
   if(!this.boarding){if(Math.abs(c.speed)<60&&this.near(g,330))this.boarding={car:c,t:0,inside:this.ids.map(()=>false),hop:this.ids.map(()=>null),paths:this.ids.map((id,i)=>this.boardingPath(g,records[id],c,i))};}
   if(this.boarding){
    const b=this.boarding;b.t+=dt;
    this.ids.forEach((id,i)=>{if(b.inside[i])return;const r=records[id],path=b.paths[i];if(!b.hop[i]){while(path?.length&&dist(r,path[0])<2)path.shift();if(path?.length&&b.t<2.6){this.go(g,r,path[0],260,dt,c);return;}b.hop[i]={x:r.x,y:r.y,t:0};}if(this.hopIn(g,r,c,i,b.hop[i],dt))b.inside[i]=true;});
    this.ids.forEach((id,i)=>{if(!b.inside[i])return;const r=records[id];r.x=c.x+Math.cos(c.a)*(i?-20:9)-Math.sin(c.a)*(i?0:10);r.y=c.y+Math.sin(c.a)*(i?-20:9)+Math.cos(c.a)*(i?0:10);r.a=c.a;});
    if(b.inside.every(Boolean)){this.car=c;this.boarding=null;this.ride(g);}
    return;
   }
  }else if(this.boarding){for(const id of this.ids)Object.assign(records[id],{passenger:false,opacity:1,lift:0});this.boarding=null;this.gather(g);return;}
  if(g.riding){for(const id of this.ids)records[id].walk||=0;return;}
  this.walk(g,dt);
 }
 getOut(g){
  const c=this.car;this.car=null;this.trail=[];this.ways=[{},{}];this.room=g.interior||null;
  if(g.interior||dist(c,g.player)>260){this.gather(g);return;}
  this.ids.forEach((id,i)=>{const r=this.people(g)[id],at=this.door(c,i),q=!this.bad(g,at.x,at.y)&&dist(at,g.player)>20?at:freeDoor(g,c,58+i*22)||{x:g.player.x,y:g.player.y};const from=this.seat(c,i);Object.assign(r,{x:from.x,y:from.y,a:c.a,passenger:false,opacity:0,walk:0});(this.out??=[])[i]={from,to:{x:q.x,y:q.y},t:0};});
  g.emit('door',{kind:'vehicle',entering:false});
 }
 go(g,r,to,speed,dt,car=null){
  const d=dist(r,to);if(d<1.5)return true;const n=Math.min(d,speed*dt),ux=(to.x-r.x)/d,uy=(to.y-r.y)/d;
  let nx=r.x+ux*n,ny=r.y+uy*n;
  if(this.bad(g,nx,ny,car)&&!this.bad(g,r.x,r.y,car)){if(!this.bad(g,nx,r.y,car))ny=r.y;else if(!this.bad(g,r.x,ny,car))nx=r.x;else return false;}
  const m=Math.hypot(nx-r.x,ny-r.y);r.x=nx;r.y=ny;if(m>.05){r.a=turn(r.a||0,Math.atan2(uy,ux),Math.min(1,dt*11));r.walk=(r.walk||0)+m/16;}return d-n<1.5;
 }
 // ---- Finding a way round -------------------------------------------------
 // Somewhere to stand near Charlie that he could have walked to himself.
 beside(g,i){
  const p=g.player,base=this.a+(i?PI/2:-PI/2);
  for(const d of [34,46,60,78])for(let k=0;k<8;k++)for(const s of k?[1,-1]:[1]){const a=base+s*k*PI/8,q={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d};if(!this.bad(g,q.x,q.y)&&this.clear(g,p,q))return q;}
  return null;
 }
 leap(r,w,to){w.path=null;w.still=0;w.leap={from:{x:r.x,y:r.y},to:{...to},t:0,span:Math.min(.75,Math.max(.32,dist(r,to)/260))};}
 // True while he is busy getting himself out of trouble.
 recover(g,r,i,dt){
  const w=this.ways[i],p=g.player;
  if(w.leap){
   const l=w.leap;l.t+=dt;const u=Math.min(1,l.t/l.span);Object.assign(r,{x:l.from.x+(l.to.x-l.from.x)*u,y:l.from.y+(l.to.y-l.from.y)*u,a:Math.atan2(l.to.y-l.from.y,l.to.x-l.from.x),lift:Math.sin(u*PI)*(11+l.span*14)});
   if(u>=1){r.lift=0;w.leap=null;w.mark=null;}return true;
  }
  // Something has parked on him, or the floor he was on has gone.
  if(this.bad(g,r.x,r.y)){
   for(let d=8;d<130;d+=8)for(let k=0;k<16;k++){const q={x:r.x+Math.cos(k*PI/8)*d,y:r.y+Math.sin(k*PI/8)*d};if(!this.bad(g,q.x,q.y)){this.leap(r,w,q);return true;}}
  }
  if(w.path){
   const end=w.path.at(-1);w.age+=dt;while(w.path?.length&&dist(r,w.path[0])<2.5)w.path.shift();
   if(!w.path.length||w.age>.8&&dist(end,p)>120||w.age>.3&&dist(r,p)<130&&this.clear(g,r,p)){w.path=null;w.mark=null;w.wait=0;return false;}
   const was={x:r.x,y:r.y};this.go(g,r,w.path[0],Math.min(300,150+dist(r,p)),dt);
   // The way he was going has closed: look again.
   w.still=dist(was,r)<dt*30?w.still+dt:0;if(w.still>.3){w.path=null;w.still=0;w.mark=null;w.tries=(w.tries||0)+1;}
   return true;
  }
  // Getting nowhere, whether stopped dead or shuffling against a bumper.
  const far=dist(r,p)>(g.interior?62:74)||!this.clear(g,r,p);
  if(!far){w.mark=null;w.tries=0;return false;}
  if(!w.mark||dist(w.mark,r)>26){w.mark={x:r.x,y:r.y,t:0};return false;}
  if((w.mark.t+=dt)<.42||(w.wait=(w.wait||0)-dt)>0)return false;
  const to=this.beside(g,i);if(!to)return false;
  w.mark=null;w.wait=.5;const path=(w.tries||0)<3?footRoute(r,to,(x,y)=>this.bad(g,x,y),R,12,420):null;
  if(path){Object.assign(w,{path,age:0,still:0});return true;}
  // No way round at all: over the top, then.
  w.tries=0;if(dist(r,to)<240){this.leap(r,w,to);return true;}
  return false;
 }
 walk(g,dt){
  const p=g.player,rs=this.ids.map(id=>this.people(g)[id]),last=this.trail.at(-1);
  if(!last||dist(last,p)>7){this.trail.push({x:p.x,y:p.y});if(last)this.a=turn(this.a,Math.atan2(p.y-last.y,p.x-last.x),.3);if(this.trail.length>90)this.trail.shift();}
  // They stay where the scene left them until he sets off.
  if(this.wait){if(dist(this.wait,p)<38){for(const r of rs)r.a=turn(r.a||0,Math.atan2(p.y-r.y,p.x-r.x),Math.min(1,dt*4));return;}this.wait=null;}
  if(rs.some(r=>dist(r,p)>470)){if((this.lost=(this.lost||0)+dt)>1.2){this.lost=0;this.gather(g);return;}}else this.lost=0;
  const back=steps=>this.trail[Math.max(0,this.trail.length-1-Math.round(steps/7))]||p;
  // Whoever is nearer takes the closer place in the file.
  const file=!rs[1]||dist(rs[0],p)<=dist(rs[1],p)?[0,1]:[1,0];
  rs.forEach((r,i)=>{
   if(this.recover(g,r,i,dt))return;
   const side=i?1:-1,at={x:p.x-Math.cos(this.a)*9-Math.sin(this.a)*34*side,y:p.y-Math.sin(this.a)*9+Math.cos(this.a)*34*side};
   let to=at,beside=!this.bad(g,at.x,at.y)&&this.clear(g,p,at)&&this.clear(g,r,at);
   if(!beside){
    to=back(30+file.indexOf(i)*30);
    if(!this.clear(g,r,to)){to=null;for(let k=this.trail.length-1;k>=0;k-=3)if(this.clear(g,r,this.trail[k])){to=this.trail[k];break;}to??=this.trail[0]||p;}
   }
   const d=dist(r,to);
   if(d>(beside?5:9)||g.playerMoving&&d>2)this.go(g,r,to,Math.min(280,Math.max(40,d*6)),dt);
   else r.a=turn(r.a||0,g.playerMoving?this.a:Math.atan2(p.y-r.y,p.x-r.x),Math.min(1,dt*5));
  });
  // Nobody stands on anybody else.
  const apart=(a,b,min,both)=>{const d=dist(a,b)||.01;if(d>=min)return;const n=min-d,ux=(a.x-b.x)/d||1,uy=(a.y-b.y)/d;const q={x:a.x+ux*n*(both?.5:1),y:a.y+uy*n*(both?.5:1)};if(!this.bad(g,q.x,q.y))Object.assign(a,q);if(both){const o={x:b.x-ux*n*.5,y:b.y-uy*n*.5};if(!this.bad(g,o.x,o.y))Object.assign(b,o);}};
  if(!this.ways.some(w=>w.leap)){if(rs[1])apart(rs[0],rs[1],29,true);for(const r of rs)apart(r,p,28,false);}
 }
}
