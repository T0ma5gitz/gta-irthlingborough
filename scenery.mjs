import {SCENERY_TREES,SCENERY_BUSHES,gardenTrees,PADDOCK_TREES} from './borough-view.mjs?v=164';
import {DECOR} from './christmas.mjs?v=161';
import {EAST_PROPS,setBroken,mendAll,propPaint} from './east-props.mjs?v=148';
import {BRIDGE_LAMPS} from './east-plan.mjs?v=148';
import {OUTSKIRT_SIGNS} from './outskirts-plan.mjs?v=142';
import {REC_SIGN} from './world-signs.mjs?v=161';
import {poles} from './street-fixtures.mjs?v=148';
import {GLOBO_TREES} from './globo.mjs?v=161';
import {HIGH_STREET_BEDS,HIGH_STREET_BEACONS,plazaBeds} from './living-world-art.mjs?v=161';
import {PLAZA} from './living-world.mjs?v=161';
import {PARK_BENCHES} from './outskirts-plan.mjs?v=142';
import {StaticGrid} from './frame-space.mjs?v=90';
import {lampLevel} from './world-clock.mjs?v=127';
import {bodyShape} from './impact-physics.mjs?v=151';
import {Fragments} from './scenery-debris.mjs?v=128';

// Breaking load, fraction of normal velocity absorbed, relative inertia.
const materials={
 signal:[158,.34,1],lamp:[196,.54,1.4],clock:[195,.58,1.6],board:[180,.46,1.25],sign:[122,.26,.72],
 post:[145,.32,.92],machine:[169,.39,1.2],wood:[115,.14,.66],tree:[230,.66,2],
 sapling:[151,.33,1],shrub:[56,.047,.24],flowers:[34,.021,.12],straw:[86,.084,.4],
 fir:[215,.6,1.9],minifir:[104,.17,.7],mast:[140,.24,.85],strand:[44,.02,.15],hedge:[92,.1,.4],
 crate:[88,.09,.5],cane:[62,.04,.25],deer:[70,.05,.3],gift:[30,.02,.2]
};
// Fairy lights stay on all day, so a damaged string stutters all day too.
const fairy=new Set(['fir','minifir','mast','strand','hedge','deer']);
const shapes=[];
function register(key,kind,x,y,h,r,span=0,vertical=false){
 const [load,loss,mass]=materials[kind],t={key,kind,x,y,h,r,load,loss,mass};
 const n=Math.ceil(span/(r*1.65));
 for(let i=0;i<=n;i++){
  const d=n?span*(i/n-.5):0;
  shapes.push({t,x:x+(vertical?0:d),y:y+(vertical?d:0),r});
 }
 return t;
}

// Mission cover, the hidden copse, occupied story seats, the gates and all
// structural boundaries stay under the original gameplay collision rules.
for(const t of [...SCENERY_TREES,...gardenTrees,...PADDOCK_TREES]){
 if(GLOBO_TREES.includes(t))continue;
 if(t.christmas)register(t,'fir',t.x,t.y,t.height*.6,t.r*.42);
 else register(t,t.r>=27?'tree':'sapling',t.x,t.y,t.r*2,Math.max(6,t.r*.35));
}
for(const t of SCENERY_BUSHES)register(t,'shrub',t.x,t.y,t.r*2,t.r*.72);
for(const p of poles)register(p,'lamp',p.post?p.x:p.px,p.post?p.y+26:p.py,35,5);
for(const p of HIGH_STREET_BEACONS)register(p,'lamp',p.x,p.y+10,28,5);
for(const p of [...HIGH_STREET_BEDS,...plazaBeds])register(p,'flowers',p.x,p.y,28,12,32);
for(const p of [...PLAZA.benches,...PARK_BENCHES]){
 if(p.id!=='rec-west-fork')register(p,'wood',p.x,p.y,24,10,54,Math.abs(p.a)>1);
}
for(const p of DECOR)register(p,p.kind,p.x,p.y,p.h,p.r,p.span||0,!!p.vertical);
for(const p of EAST_PROPS)register(p.key,p.kind,p.x,p.y,p.h,p.r,p.span||0);
for(const p of BRIDGE_LAMPS)register(p,'lamp',p.x,p.y,70,6);
for(const p of [...OUTSKIRT_SIGNS,REC_SIGN])register(p,'sign',p.x+p.w/2,p.y+82,82,8,p.w-26);
const footprints=new StaticGrid(shapes,p=>({x:p.x-p.r,y:p.y-p.r,w:p.r*2,h:p.r*2}),128);

const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
export class Scenery {
 states=new Map(); moving=new Set(); debris=new Fragments();
 lamps=new Set();contacts=new WeakMap();cleanup=0;
 constructor(){mendAll();}
 lit(p,still=false){
  const s=this.states.get(p);
  if(!s)return true;
  if(s.failed)return false;
  const t=s.flash;
  return still||t>=.32+s.damage*.9||Math.sin(t*59)+Math.sin(t*32)>=-.18;
 }
 gone(key){return !!this.states.get(key)?.broken;}
 // Sweep the leading rounded edge in the chassis frame, including lateral drift.
 strike(g,c,dt,angle=c.a,field='speed'){
  const speed=c[field],player=c===g.actor;
  if(!speed||Math.abs(speed)<4||g.interior||g.circuit.active||g.repair||g.globo?.active||g.garageIntro?.active||g.destroyed)return;
  // Gertrude 2.0 does not bend lampposts. She collects them.
  const beast=player&&c===g.rs3&&!!g.beast?.driving;
  const {length,width,mass}=bodyShape(c),r=Math.min(10,width*.4),a=length/2-r,b=width/2-r;
  const dx=Math.cos(angle)*speed,dy=Math.sin(angle)*speed,reach=Math.hypot(length,width)*.5+Math.abs(speed)*dt+4;
  const cs=Math.cos(c.a),sn=Math.sin(c.a),vx=dx*cs+dy*sn,vy=dy*cs-dx*sn;
  let hits,touch;const previous=this.contacts.get(c);
  for(const {item:p} of footprints.query(c.x-reach,c.y-reach,c.x+reach,c.y+reach)){
   const t=p.t,s=this.states.get(t.key);
   if(s?.broken||t.key.when&&!t.key.when())continue;
   const x=p.x-c.x,y=p.y-c.y,u=x*cs+y*sn,v=y*cs-x*sn;
   const approach=clamp((u*vx+v*vy)/(speed*speed),0,dt);
   const q=u-vx*approach,z=v-vy*approach,du=q-clamp(q,-a,a),dv=z-clamp(z,-b,b);
   const dist=Math.hypot(du,dv);
   if(dist>r+p.r)continue;
   (touch??=new Set()).add(t);
   if(previous?.has(t))continue;
   const nx=dist?(du*cs-dv*sn)/dist:dx/Math.abs(speed),ny=dist?(dv*cs+du*sn)/dist:dy/Math.abs(speed);
   const closing=nx*dx+ny*dy;
   if(closing<3||x*dx+y*dy<0)continue;
   hits??=new Map();
   if((hits.get(t)?.closing||0)<closing)hits.set(t,{closing,nx,ny,x:p.x-nx*p.r,y:p.y-ny*p.r});
  }
  if(touch)this.contacts.set(c,touch);else if(previous)this.contacts.delete(c);
  if(!hits)return;
  for(const [t,h] of hits.size===1?hits:[...hits].sort(([a],[b])=>b.loss-a.loss)){
   const s=this.states.get(t.key)||{t,damage:0,x:t.x,y:t.y,z:0,rot:0};
   this.states.set(t.key,s);
   const speed=c[field],normal={x:h.nx,y:h.ny},point={x:h.x,y:h.y},ratio=Math.abs(speed)/Math.hypot(dx,dy);
   const force=h.closing*ratio*clamp(Math.sqrt(mass/1.4),.82,1.48),blow=force/t.load;
   s.damage+=Math.max(.035,Math.pow(blow,1.28));if(beast&&(Math.abs(speed)>26||s.damage>.3))s.damage=Math.max(1,s.damage);s.broken=s.damage>=1;
   s.age=0;s.dx=h.nx;s.dy=h.ny;s.swing=Math.min(.28,.055+blow*.2);
   s.lit=lampLevel(g.clock.light.dark,t.x,t.y)>0;s.failed=s.broken||s.damage>.8;
   if(t.kind==='lamp'||fairy.has(t.kind)){
    if(s.failed)this.lamps.delete(s);
    else {this.lamps.add(s);s.flash=0;s.nextFlash=3+Math.random()*2;}
   }
   this.moving.add(s);
   if(s.broken){
    setBroken(t.key,true);s.paint??=propPaint(t.key);
    const push=clamp(40+force*.69/Math.sqrt(t.mass),56,345);
    const spin=((h.x-t.x)*h.ny-(h.y-t.y)*h.nx)/Math.max(10,t.r);
    s.vx=push*(h.nx*.68+dx/Math.hypot(dx,dy)*.32);
    s.vy=push*(h.ny*.68+dy/Math.hypot(dx,dy)*.32);
    s.vz=Math.min(214,push*.67);s.spin=clamp(spin*3+(h.nx<0?-1:1)*3/t.mass,-12,12);
    s.fall=Math.atan2(h.ny,h.nx)+Math.PI/2;
    if(t.key===PLAZA.benches[0]){
     const visitor=g.living.locals.find(p=>p.role==='seated');
     if(visitor){visitor.role='stroll';visitor.x+=h.ny>=0?-45:45;visitor.y-=34;}
    }
   }
   this.debris.impact(g,s,h,blow);
   const effective=h.closing*ratio*Math.min(1,t.loss*1.9);
   if(effective>8)g.collisionFX.contact(g,c,null,{point,normal,ra:{x:h.x-c.x,y:h.y-c.y},
    va:{x:dx*ratio,y:dy*ratio},vb:{x:0,y:0},closing:effective,slip:0});
   c[field]*=1-(beast?.35:1)*Math.min(.83,t.loss*clamp(1.45/mass,.5,1.2)*h.closing/Math.hypot(dx,dy)*(s.broken?1:1.23));
   if(t.key.solid&&!s.broken&&h.closing>Math.abs(speed)*.65)c[field]=0;
   if(!player)continue;
   // Keep the full impact for visuals and momentum. Only permanent obstacles can wreck instantly.
   if(effective>60&&!g.hitCooldown&&!beast)g.crash(Math.min(2+t.loss*5,effective*(.006+.008*t.loss)),{point,closing:effective,vehicleContact:true});
   if(g.destroyed)break;
  }
 }
 traffic(g,c,field){
  if(!c.fixed&&c.visible!==false&&Math.abs(c[field])>5&&Math.abs(c.x-g.mapActor.x)<1050&&Math.abs(c.y-g.mapActor.y)<1050)this.strike(g,c,0,c.a,field);
 }
 step(g,dt){
  if(!this.states.size&&!this.debris.bits.length)return;
  if(this.lamps.size)for(const s of this.lamps){
   if(!fairy.has(s.t.kind)&&!lampLevel(g.clock.light.dark,s.x,s.y))continue;
   s.flash+=dt;
   if((s.nextFlash-=dt)<=0){
    s.flash=0;s.nextFlash=3+Math.random()*2;
    if(Math.random()<.32)this.debris.sound(g,s,'wireSnap',.13);
   }
  }
  this.debris.step(g,dt);
  for(const s of this.moving){
   s.age+=dt;
   if(!s.broken){if(s.age>1.6)this.moving.delete(s);continue;}
   const t=s.t;
   if(t.kind==='flowers'){this.moving.delete(s);continue;}
   const x=s.x+s.vx*dt,y=s.y+s.vy*dt;
   if(Math.hypot(x-t.x,y-t.y)>t.r+6&&g.worldBlocked(x,y,4)){s.vx*=-.26;s.vy*=-.26;}
   else {s.x=x;s.y=y;}
   s.vz-=(510+90*t.mass)*dt;s.z+=s.vz*dt;
   if(s.z<=0){
    if(s.vz< -50)this.debris.land(g,s);
    s.z=0;s.vz=s.vz< -55?-s.vz*.24:0;
   }
   if(s.scrape>0){
    const prior=s.scrape;s.scrape-=dt;
    if(Math.floor(prior*18)!==Math.floor(s.scrape*18))this.debris.burst(s,'spark',2,.51);
   }
   const drag=Math.exp(-dt*(s.z?.86:(3.6+t.mass)*(1-.22*g.clock.light.wet)));
   s.vx*=drag;s.vy*=drag;s.rot+=s.spin*dt;s.spin*=drag;
   if(!s.z&&!s.vz&&Math.hypot(s.vx,s.vy)<2&&s.age>.75)this.moving.delete(s);
  }
  if((this.cleanup-=dt)>0)return;
  this.cleanup=2;
  const p=g.mapActor;
  for(const [key,s] of this.states){
   if(Math.hypot(s.t.x-p.x,s.t.y-p.y)<2150||this.moving.has(s)&&s.age<3)continue;
   const v=this.view;
   if(v&&s.x>v.left-450&&s.x<v.right+450&&s.y>v.top-450&&s.y<v.bottom+450)continue;
   this.lamps.delete(s);this.moving.delete(s);this.states.delete(key);setBroken(key,false);
  }
 }
}
