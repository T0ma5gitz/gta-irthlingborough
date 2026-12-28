// Lewis and Isaac keeping Charlie company: one on each side of him where there
// is room, in single file through a doorway, and in the car when he drives.
// They live in the family's own records, so everything that draws them, hops
// them or lets them speak carries on working.
import {interiorBlocked,INTERIORS} from './interiors.mjs?v=114';
import {withinVehicle} from './walk-clearance.mjs?v=112';
import {freeDoor} from './vehicle-access.mjs?v=114';
import {bodyShape} from './impact-physics.mjs?v=112';
const PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),R=11;
export const MATES=['lewis','isaac'];
const SEATED=new Set(['rs3','clio','panda','traffic']);
export const seats=v=>!!v&&SEATED.has(v.type)&&!v.cab&&!v.racer;
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
export class Company{
 constructor(){this.trail=[];this.a=PI/2;this.boarding=null;this.room=undefined;this.car=null;}
 get seated(){return !!this.car;}
 // The driver waits the second it takes them to climb in.
 get holding(){return !!this.boarding;}
 bad(g,x,y,car){return g.interior?interiorBlocked(g.interior,x,y,R):g.worldBlocked(x,y,R)||[...g.vehicles,...g.bikes,...g.traffic].some(v=>v!==car&&Math.abs(v.x-x)<125&&Math.abs(v.y-y)<125&&withinVehicle(v,x,y,R));}
 clear(g,a,b){const n=Math.max(1,Math.ceil(dist(a,b)/9));for(let i=1;i<=n;i++)if(this.bad(g,a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true;}
 near(g,reach=420){return this.seated||MATES.every(id=>{const r=g.family.records[id];return (r.interior||null)===(g.interior||null)&&dist(r,g.actor)<reach;});}
 // Put them beside him at once: after a door, a cutscene or a load.
 gather(g){
  const p=g.player,records=g.family.records,used=[];this.trail=[];this.a=p.a||0;this.room=g.interior||null;this.boarding=null;
  if(g.inCar&&seats(g.car)){this.car=g.car;this.ride(g);return;}
  this.car=null;
  MATES.forEach((id,i)=>{
   let spot=null;const side=i?1:-1;
   for(let d=30;d<170&&!spot;d+=10)for(let k=0;k<16;k++){const a=(p.a||0)+PI+side*(PI/2+.35-k*PI/8),q={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d};if(!this.bad(g,q.x,q.y)&&used.every(u=>dist(u,q)>26)&&this.clear(g,p,q)){spot=q;break;}}
   spot??=g.interior?{...INTERIORS[g.interior].entry}:{x:p.x,y:p.y};used.push(spot);
   Object.assign(records[id],{x:spot.x,y:spot.y,a:p.a||0,walk:0,interior:g.interior||null,ride:null,passenger:false,lying:false,controller:false,routine:false,rolling:false});
  });
 }
 ride(g){
  const c=this.car,cos=Math.cos(c.a),sin=Math.sin(c.a);
  MATES.forEach((id,i)=>{const x=i?-20:9,y=i?0:10;Object.assign(g.family.records[id],{x:c.x+cos*x-sin*y,y:c.y+sin*x+cos*y,a:c.a,walk:0,interior:null,ride:null,passenger:true,routine:false});});
 }
 door(c,i){const s=bodyShape(c),x=i?-16:8,y=(s.width/2+13)*(i?-1:1);return {x:c.x+Math.cos(c.a)*x-Math.sin(c.a)*y,y:c.y+Math.sin(c.a)*x+Math.cos(c.a)*y};}
 step(g,dt){
  const records=g.family.records,p=g.player;
  if(g.circuit.active)return;
  if(this.car&&(!g.inCar||g.car!==this.car))this.getOut(g);
  if(this.car){this.ride(g);return;}
  if((g.interior||null)!==this.room){this.gather(g);return;}
  if(g.inCar&&seats(g.car)&&!g.access.sequence){
   const c=g.car;
   if(!this.boarding){if(Math.abs(c.speed)<60&&this.near(g,330))this.boarding={car:c,t:0,inside:[false,false]};}
   if(this.boarding){
    const b=this.boarding;b.t+=dt;
    MATES.forEach((id,i)=>{if(b.inside[i])return;const r=records[id],to=this.door(c,i);if(this.go(g,r,to,300,dt,c)||b.t>1.7){b.inside[i]=true;r.passenger=true;g.emit('door',{kind:'vehicle',entering:true});}});
    MATES.forEach((id,i)=>{if(!b.inside[i])return;const r=records[id];r.x=c.x+Math.cos(c.a)*(i?-20:9)-Math.sin(c.a)*(i?0:10);r.y=c.y+Math.sin(c.a)*(i?-20:9)+Math.cos(c.a)*(i?0:10);r.a=c.a;});
    if(b.inside.every(Boolean)){this.car=c;this.boarding=null;this.ride(g);}
    return;
   }
  }else if(this.boarding){for(const id of MATES)records[id].passenger=false;this.boarding=null;this.gather(g);return;}
  if(g.riding){for(const id of MATES)records[id].walk||=0;return;}
  this.walk(g,dt);
 }
 getOut(g){
  const c=this.car;this.car=null;this.trail=[];this.room=g.interior||null;
  if(g.interior||dist(c,g.player)>260){this.gather(g);return;}
  MATES.forEach((id,i)=>{const r=g.family.records[id],at=this.door(c,i),q=!this.bad(g,at.x,at.y)&&dist(at,g.player)>20?at:freeDoor(g,c,58+i*22)||{x:g.player.x,y:g.player.y};Object.assign(r,{x:q.x,y:q.y,a:c.a,passenger:false,walk:0});});
  g.emit('door',{kind:'vehicle',entering:false});
 }
 go(g,r,to,speed,dt,car=null){
  const d=dist(r,to);if(d<1.5)return true;const n=Math.min(d,speed*dt),ux=(to.x-r.x)/d,uy=(to.y-r.y)/d;
  let nx=r.x+ux*n,ny=r.y+uy*n;
  if(this.bad(g,nx,ny,car)&&!this.bad(g,r.x,r.y,car)){if(!this.bad(g,nx,r.y,car))ny=r.y;else if(!this.bad(g,r.x,ny,car))nx=r.x;else return false;}
  const m=Math.hypot(nx-r.x,ny-r.y);r.x=nx;r.y=ny;if(m>.05){r.a=turn(r.a||0,Math.atan2(uy,ux),Math.min(1,dt*11));r.walk=(r.walk||0)+m/16;}return d-n<1.5;
 }
 walk(g,dt){
  const p=g.player,rs=MATES.map(id=>g.family.records[id]),last=this.trail.at(-1);
  if(!last||dist(last,p)>7){this.trail.push({x:p.x,y:p.y});if(last)this.a=turn(this.a,Math.atan2(p.y-last.y,p.x-last.x),.3);if(this.trail.length>90)this.trail.shift();}
  if(rs.some(r=>dist(r,p)>470)){if((this.lost=(this.lost||0)+dt)>1.2){this.lost=0;this.gather(g);return;}}else this.lost=0;
  const back=steps=>this.trail[Math.max(0,this.trail.length-1-Math.round(steps/7))]||p;
  // Whoever is nearer takes the closer place in the file.
  const file=dist(rs[0],p)<=dist(rs[1],p)?[0,1]:[1,0];
  rs.forEach((r,i)=>{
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
  apart(rs[0],rs[1],29,true);for(const r of rs)apart(r,p,28,false);
 }
}
