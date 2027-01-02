import {fixtures as streetFixtures} from './street-fixtures.mjs?v=148';
import {workingLights} from './vehicle-lights.mjs?v=95';
// Adapted from Steinfurt Stories. The two light maps are viewport sized,
// independent of map size. Nothing here writes to the simulation.
import {BLACKOUT} from './blackout.mjs?v=127';
import {lampLevel,blendColour} from './world-clock.mjs?v=127';
import {bodyShape} from './impact-physics.mjs?v=151';
import {roads,isWater} from './terrain.mjs?v=148';
import {NATURE} from './borough-layout.mjs?v=148';
import {BUILDINGS} from './borough-plan.mjs?v=148';
import {OUTSKIRT_BUILDINGS} from './outskirts-plan.mjs?v=142';
import {EAST_BUILDINGS} from './east-places.mjs?v=148';
import {finaleLights} from './finale-art.mjs?v=169';
import {charlieLights} from './charlie-art.mjs?v=161';
import {craneLights} from './crane-art.mjs?v=166';
import {sceneLights,sceneShadows} from './east-scenes.mjs?v=169';
import {houseParts} from './house-art.mjs?v=112';
import {HIGH_STREET_BEACONS} from './living-world-art.mjs?v=169';
import {STING_TREES} from './sting-plan.mjs?v=71';
import {SCENERY_TREES,PADDOCK_TREES,gardenTrees} from './borough-view.mjs?v=169';
import {winter} from './season.mjs?v=112';
import {bare} from './winter.mjs?v=112';
import {StaticGrid} from './frame-space.mjs?v=90';
const inView=(p,v,r)=>p.x+r>v.x&&p.x-r<v.x+v.w&&p.y+r>v.y&&p.y-r<v.y+v.h;
// Diffuse light modulates the actual painted surfaces. A separate, much fainter
// additive layer keeps luminous lenses and haze visible against dark materials.
const amber='#ffc17a',ivory='#fff1cd',ice='#bce2ff',red='#ff2418',blue='#2699ff';
const stamps=new Map(),motion=new WeakMap();
let diffuse,glare,plain,fixtures;
function surface(old,w,h){
 if(!old){
  const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
  old=canvas.getContext('2d');
 }
 if(old.canvas.width!==w)old.canvas.width=w;
 if(old.canvas.height!==h)old.canvas.height=h;
 return old;
}
function stamp(color,beam=false,sides=3){
 const key=color+beam+sides;
 if(stamps.has(key))return stamps.get(key);
 const m=surface(null,144,144);
 if(beam&&sides===4){
  // One torch: a single cone, widening from whoever is holding it.
  for(let x=0;x<144;x++){const t=x/144,width=4+44*t,g=m.createLinearGradient(0,72-width,0,72+width);m.globalAlpha=Math.min(1,(x+2)/5)*(1-t*t)**1.4*(1-.35*t);g.addColorStop(0,color+'00');g.addColorStop(.3,color+'b0');g.addColorStop(.5,color);g.addColorStop(.7,color+'b0');g.addColorStop(1,color+'00');m.fillStyle=g;m.fillRect(x,0,1,144);}
 }else if(beam){
  // Twin lobes meet in the distance. Each cross-section fades towards both edges.
  for(let x=0;x<144;x++){
   const t=x/144,width=6+58*t,fade=Math.min(1,(x+1)/7)*(1-t*t)**2;
   m.globalAlpha=fade*(.98-.5*t);
   for(const side of [-1,1]){
    if(!(sides&(side<0?1:2)))continue;
    const mid=72+side*(10+(sides===3?5:15)*t),g=m.createLinearGradient(0,mid-width,0,mid+width);
    g.addColorStop(0,color+'00');g.addColorStop(.5,color);g.addColorStop(1,color+'00');
    m.fillStyle=g;m.fillRect(x,0,1,144);
   }
  }
 }else{
  const g=m.createRadialGradient(72,72,0,72,72,72);
  for(const [n,a] of [[0,'ff'],[.19,'e6'],[.46,'8b'],[.75,'25'],[1,'00']])g.addColorStop(n,color+a);
  m.fillStyle=g;m.fillRect(0,0,144,144);
 }
 stamps.set(key,m.canvas);return m.canvas;
}
function spot(m,x,y,w,h,color,power){
 m.globalAlpha=Math.min(1,power);m.drawImage(stamp(color),x-w,y-h,w*2,h*2);
}

// The outline a tree throws on the ground, lying down: u runs from the trunk to
// the top of the crown, v is half a crown's width either way. Three of each.
const TREE=new Map();
function treeOutline(kind,seed){
 const key=kind+(seed%3);if(TREE.has(key))return TREE.get(key);
 const p=new Path2D();let n=seed%3*7919+17;const r=()=>(n=Math.imul(n^(n>>>15),1103515245)+12345>>>0)/4294967296;
 const limb=(x,y,u,v,w,e)=>{const d=Math.hypot(u-x,v-y)||1,a=-(v-y)/d,b=(u-x)/d;p.moveTo(x+a*w*.4,y+b*w);p.lineTo(u+a*e*.4,v+b*e);p.lineTo(u-a*e*.4,v-b*e);p.lineTo(x-a*w*.4,y-b*w);p.closePath();};
 if(kind==='fir'){
  p.rect(0,-.06,.2,.12);
  // Tier over tier, each with a ragged hem.
  for(const [from,to,w] of [[.1,.5,1],[.28,.68,.8],[.46,.84,.58],[.64,1,.37]]){p.moveTo(to,0);for(let i=0;i<=8;i++){const v=w*(1-i/4);p.lineTo(from+(i%2?.055:0)+r()*.02+Math.abs(v)*.05,v);}p.closePath();}
 }else{
  limb(0,0,.46,.02,.105,.07);
  const bough=(x,y,a,l,w,deep)=>{const u=x+Math.cos(a)*l*.55,v=y+Math.sin(a)*l*1.25;limb(x,y,u,v,w,w*.55);if(deep<3)for(let i=0;i<(deep?2:3);i++)bough(u,v,a+(i-(deep?.5:1))*(.5+r()*.3)+(r()-.5)*.2,l*(.56+r()*.16),w*.55,deep+1);if(deep<2&&r()<.8)bough(x+(u-x)*.6,y+(v-y)*.6,a+(r()<.5?-1:1)*(.7+r()*.3),l*.5,w*.45,deep+1);};
  for(let i=0;i<5;i++)bough(.26+i%3*.08,0,(i-2)*.52+(r()-.5)*.2,.4+r()*.1,.06,1);bough(.44,0,0,.42,.065,1);
  if(kind==='leaf'){const puff=(u,v,q)=>{p.moveTo(u+q*.34,v);p.ellipse(u,v,q*.34,q,0,0,Math.PI*2);};puff(.66,0,.66);for(let i=0;i<11;i++){const a=i/11*Math.PI*2+r()*.3;puff(.66+Math.cos(a)*.22,Math.sin(a)*.62,.27+r()*.15);}}
 }
 TREE.set(key,p);return p;
}
function treeShadow(m,l,o,dist,nx,ny){
 const {r,kind,seed}=o.tree;if(dist<r*.3)return;
 const k=Math.min(3.5,Math.max(o.height,r*1.8)*(l.beam?2.7:1)/dist),long=Math.max(dist*k,r*1.15),wide=r*Math.min(1.9,.82+k*.5);
 m.save();
 // A full crown is above its own shadow, so the shadow starts at the edge of it.
 if(kind!=='bare'){m.beginPath();m.rect(l.x-3000,l.y-3000,6000,6000);m.arc(o.x,o.y,r*.86,0,Math.PI*2);m.clip('evenodd');}
 m.translate(o.x,o.y);m.transform(nx*long,ny*long,-ny*wide,nx*wide,0,0);m.globalAlpha=(l.beam?.91:.7)*(kind==='bare'?.86:1);m.fill(treeOutline(kind,seed));m.restore();
}
// Something that stands up off the ground is lit from in front like a wall. What
// falls behind it never climbs over it, and light from the far side stops there.
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
function walled(m,l,casters,faces){
 const near=faces.filter(f=>f.owner!==l.owner&&overlap(f.box,[l.x-l.radius,l.y-l.radius,l.x+l.radius,l.y+l.radius])),lit=near.filter(f=>l.y>f.base);
 for(const o of casters){
  let hold=lit.filter(f=>f.owner===o.owner||o.y<f.base);
  if(!hold.length){shadow(m,l,o,true);continue;}
  const reach=l.radius;hold=hold.filter(f=>f.owner===o.owner||overlap(f.box,[Math.min(o.x,l.x-reach*(l.x<o.x?0:1))-90,Math.min(o.y,l.y-reach)-90,Math.max(o.x,l.x+reach*(l.x<o.x?1:0))+90,Math.max(o.y,l.y+reach)+90]));
  m.save();for(const f of hold){m.beginPath();m.rect(l.x-3000,l.y-3000,6000,6000);f.trace(m);m.clip('evenodd');}shadow(m,l,o,true);m.restore();
 }
 for(const f of near){const on=l.y>f.base,inside=l.x>f.box[0]&&l.x<f.box[2]&&l.y>f.box[1]&&l.y<f.box[3];if(inside&&f.roof)continue;
  if(f.roof){const [x,y,u,v]=f.box;if(on){const g=m.createLinearGradient(0,f.roof,0,f.roof-54);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');m.globalAlpha=.66;m.fillStyle=g;m.fillRect(x,y,u-x,f.roof-y);m.fillStyle='#000';}else{m.globalAlpha=.8;m.fillRect(x,f.roof,u-x,v-f.roof);}}
  else if(!on){m.globalAlpha=.94;m.beginPath();f.trace(m);m.fill();}}
}

// Road samples are in world coordinates. Keep the four existing lamp posts
// on the High Street, then alternate the other pools along public streets.
const makeFixtures=()=>new StaticGrid(streetFixtures,p=>({x:p.x-160,y:p.y-160,w:320,h:320}));
// Project the silhouette away from this source only. Overlapping lights can
// fill each other's shadows. Rectangles use their rotated extremal corners.
function shadow(m,l,o,upright=false){
 const dx=o.x-l.x,dy=o.y-l.y,dist=Math.hypot(dx,dy);
 if(dist<1||dist>l.radius+o.extent||l.owner===o.owner)return;
 const nx=dx/dist,ny=dy/dist;
 if(l.beam&&(dx*l.cos+dy*l.sin<-o.extent||Math.abs(dx*l.sin-dy*l.cos)>dist*.49+o.extent+18))return;
 if(o.tree)return treeShadow(m,l,o,dist,nx,ny);
 let ax=o.x+ny*o.radius,ay=o.y-nx*o.radius,bx=o.x-ny*o.radius,by=o.y+nx*o.radius;
 if(o.corners){
  let lo=Infinity,hi=-Infinity;
  for(const [x,y] of o.corners){
   const vx=x-l.x,vy=y-l.y,slope=(vy*nx-vx*ny)/Math.max(.1,vx*nx+vy*ny);
   if(slope<lo){lo=slope;ax=x;ay=y;}
   if(slope>hi){hi=slope;bx=x;by=y;}
  }
 }else if(dist<o.radius)return;
 const k=upright&&o.height>=90?16:Math.min(3.5,o.height*(l.beam?2.7:1)/dist);
 m.beginPath();m.moveTo(ax,ay);m.lineTo(bx,by);
 m.lineTo(bx+(bx-l.x)*k,by+(by-l.y)*k);m.lineTo(ax+(ax-l.x)*k,ay+(ay-l.y)*k);m.closePath();
 m.globalAlpha=l.beam?.91:.7;m.fill();
}
let fine;
function project(l,casters,cast,faces){
 const w=l.radius,h=l.beam?w*.53:w,x=l.beam?0:-w;
 let image=stamp(l.color,l.beam,l.sides);
 if(cast){
  // Close work under a torch is worth twice the detail.
  const n=faces&&l.beam?288:144,tile=n===288?fine??=surface(null,288,288):plain??=surface(null,144,144);
  tile.setTransform(1,0,0,1,0,0);tile.globalCompositeOperation='copy';tile.globalAlpha=1;tile.drawImage(image,0,0,n,n);
  tile.globalCompositeOperation='destination-out';
  tile.translate(l.beam?0:n/2,n/2);tile.scale(n/(w-x),n/2/h);tile.rotate(-l.angle);tile.translate(-l.x,-l.y);
  tile.fillStyle='#000';if(faces)walled(tile,l,casters,faces);else for(const o of casters)shadow(tile,l,o);
  image=tile.canvas;
 }
 for(const m of [diffuse,glare]){
  m.save();m.translate(l.x,l.y);m.rotate(l.angle);
  m.globalAlpha=l.power*(m===diffuse?1:l.beam?.21:.074);
  m.drawImage(image,x,-h,w-x,h*2);m.restore();
 }
}
const frontOf=b=>b.front||(b.type==='church'?400:/garageSmall|house|cottage|barn|warehouse/.test(b.type)?52:b.type==='home'||b.type==='grandma'?60:108);
class Lighting{
 constructor(c,g,time,room){
  this.dark=g.clock.light.dark;
  this.lamps=lampLevel(this.dark);
  const {width,height}=c.canvas,t=c.getTransform();
  const scale=Math.min(.5,640/Math.max(width,height));
  const w=Math.ceil(width*scale),h=Math.ceil(height*scale);
  diffuse=surface(diffuse,w,h);glare=surface(glare,w,h);
  for(const m of [diffuse,glare]){
   m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.globalAlpha=1;
   const pitch=BLACKOUT.base;m.fillStyle=m===glare?pitch?.glare||blendColour('#000000',room?'#040307':'#040818',this.dark):
    pitch?.floor||blendColour('#ffffff',room?'#77747f':'#43557f',this.dark);
   m.fillRect(0,0,w,h);m.globalCompositeOperation='lighter';
   m.setTransform(t.a*w/width,0,0,t.d*h/height,t.e*w/width,t.f*h/height);
  }
  this.cover=[];this.view={x:-t.e/t.a,y:-t.f/t.d,w:width/t.a,h:height/t.d};
  this.g=g;this.time=time;this.sources=[];this.layers=[];this.casters=[];this.cores=0;
  this.distant=this.view.w*this.view.h>5000000;
 }
 point(x,y,radius,color,power,angle=null,owner=null,sides=3){
  if(!inView({x,y},this.view,radius)||this.sources.length>=220&&owner!==this.g.actor)return;
  power*=owner||this.own?this.lamps:lampLevel(this.dark,x,y);
  if(!power)return;
  const a=angle??0;
  const light={x,y,radius,color,power,angle:a,beam:angle!==null,owner,sides,cos:Math.cos(a),sin:Math.sin(a)};
  this.sources.push(light);this.layers.push(light);
 }
 glow(x,y,r,color,power=.45,h=r){
  if(this.cores>=900||!inView({x,y},this.view,Math.max(r,h)))return;
  if(!this.lamps||BLACKOUT.on&&!this.own)return;
  this.cores++;
  this.layers.push({x,y,r,h,color,power});
 }
 person(p,lead=false){
  this.caster(p.x,p.y,lead?7:6,30);
 }
 caster(x,y,radius,height){
  if(this.casters.length<420&&inView({x,y},this.view,radius+80))this.casters.push({x,y,radius,height,extent:radius});
 }
 tree(t){
  if(this.casters.length<420&&inView(t,this.view,t.r+190))this.casters.push({x:t.x,y:t.y,radius:5,height:59,extent:t.r,tree:{r:t.r,seed:Math.abs(Math.round(t.x*7+t.y*13)),kind:t.christmas?'fir':winter?bare(t)?'bare':'fir':'leaf'}});
 }
 block(x,y,w,h,angle,height,owner){
  const u=Math.cos(angle)*w/2,v=Math.sin(angle)*w/2,s=-Math.sin(angle)*h/2,t=Math.cos(angle)*h/2;
  const corners=[[x-u-s,y-v-t],[x+u-s,y+v-t],[x+u+s,y+v+t],[x-u+s,y-v+t]];
  this.casters.push({x,y,corners,height,extent:Math.hypot(w,h)/2,owner});
 }
 ground(c){
  const {x,y,w,h}=this.view;
  // Small reflectors on the wooden rails, keeping the rest of the reserve dark.
  const br=NATURE.bridge;
  if(inView(br,this.view,br.h+90)){
   for(const end of [br.y+10,br.y+br.h-10]){
    this.point(br.x,end,94,ivory,.34);
    for(const side of [-1,1])this.glow(br.x+side*br.w/2,end,10,amber,.55);
   }
  }
  for(const b of HIGH_STREET_BEACONS){
   if(!this.g.scenery.lit(b,this.reduced))continue;
   const power=this.reduced?.6:.6+.28*Math.sin(this.time*5);
   this.glow(b.x,b.y-10,15,'#ffaf38',power);
   this.point(b.x,b.y,73,amber,power*.53);
  }
  for(const {item:p} of (fixtures??=makeFixtures()).query(x,y,x+w,y+h)){
   if(!this.g.scenery.lit(p,this.reduced))continue;
   const state=this.g.scenery.states.get(p);
   if(p.post||p.pole){
    const x=p.post?p.x:p.px,y=p.post?p.y+26:p.py;
    const dx=state?state.dx*state.damage*17:0;
    if(!p.post)this.glow(x+dx,y-26,11,ivory,.83);
    if(p.post)this.lamp(x+dx,y-26);
    else this.point(x+dx,y-20,163,amber,.62);
   }
  }
 }
 lamp(x,y){
  this.point(x,y,158,amber,.89);
  this.glow(x,y,38,amber,.37);this.glow(x,y,11,ivory,.83);
 }
 roof(building,parts){
  for(const p of parts){
   this.cover.push(p);
   this.block(p.x+p.w/2,p.y+p.h/2,p.w,p.h,0,165,building);
  }
 }
 // St Peter's. Flood the stonework from below, keeping each mullion
 // and the two slatted belfry openings dark against the light.
 church(c,b){
  const mx=b.x+b.w/2,y=b.y,foot=y+b.h,warm='#ffb458';
  const level=lampLevel(this.dark,mx,y);
  if(!level)return;
  this.point(mx,y+137,196,warm,.49,null,b);
  this.glow(mx,y+92,89,'#ffe1a1',.14,116);
  this.glow(mx,y+23,28,'#ffcf72',.23,40);
  this.glow(mx,y+17,11,ivory,.52,8);
  for(const sign of [-1,1]){
   this.glow(mx+sign*42,y+161,37,warm,.21,104);
   this.glow(mx+sign*93,foot-53,46,warm,.15,115);
   this.point(mx+sign*81,foot-8,137,'#ffbf72',.69,null,b);
  }
  this.glow(mx,foot-66,113,ivory,.06,52);
  c.save();c.globalAlpha=level*.88;
  const arch=(x,top,w,h)=>{
   const cx=x+w/2;
   c.save();c.beginPath();c.moveTo(x+3,top+h-3);c.lineTo(x+3,top+11);
   c.quadraticCurveTo(x+w*.25,top+5,cx,top+1);
   c.quadraticCurveTo(x+w*.75,top+5,x+w-3,top+11);
   c.lineTo(x+w-3,top+h-3);c.closePath();c.clip();
   c.fillStyle='#ffcd69';c.fillRect(x,top,w,h);
   c.fillStyle='#fff4bf';c.fillRect(x,top+h*.6,w,h*.4);
   c.fillStyle='#91623c';c.fillRect(cx-1,top+5,2,h);
   c.restore();this.glow(cx,top+h*.58,w*1.25,'#ffb54b',.28,h*1.05);
  };
  for(const x of [mx-30,mx+7])arch(x,y+126,22,32);
  arch(mx-10,y+179,20,21);
  for(const x of [b.x+49,b.x+b.w-67])arch(x,foot-35,18,24);
  c.restore();
 }
 facade(c,b){
  if(b.type==='church')return this.church(c,b);
  const {x,y,w,h,type,panes}=b;
  const commercial=/shop|market|restaurant|pub|garage|police|office|civic/.test(type);
  const cool=/market|garage|police|school|foundry/.test(type);
  if(commercial){
   const n=Math.ceil(w/126);
   for(let i=0;i<n;i++){
    const px=x+(i+.5)*w/n;
    this.point(px,y+h+9,134,cool?ice:amber,.47,null,b);
    this.glow(px,y+h-51,w/n*.86,cool?ice:ivory,.075,52);
   }
  }
  c.save();
  for(const p of panes){
   const px=p.x+p.w/2,py=p.y+p.h/2;
   if(!inView({x:px,y:py},this.view,62))continue;
   const lit=lampLevel(this.dark,px,py),colour=cool?ice:amber;
   if(!lit)continue;
   const active=commercial||type==='home'||type==='grandma'||Math.sin(px*.73+py*.19)>(type==='school'?.6:-.43);
   c.globalAlpha=lit*(active?.83:.73);c.fillStyle=active?(cool?'#bfe6ff':'#ffda85'):'#223553';
   const step=(p.w-2*p.inset)/p.n;
   for(let j=0;j<p.n;j++)c.fillRect(p.x+p.inset+step*j+1,p.y+p.inset,step-2,p.h-p.inset*2);
   if(!active)continue;
   this.glow(px,py,p.w*.76+10,colour,.2,p.h*.8+10);
   if(py>y+h-60&&!commercial)this.point(px,y+h,82,colour,.32,null,b);
  }
  c.restore();
 }
 // Whatever is drawn in here has its own supply.
 powered(fn){const was=this.own;this.own=true;try{return fn();}finally{this.own=was;}}
 vehicle(c,body,vehicle,police=false){return this.powered(()=>this.motor(c,body,vehicle,police));}
 motor(c,body,vehicle,police=false){
  if(!this.lamps)return;
  const {x,y,a=0}=body,g=this.g,player=(vehicle.cab||vehicle)===g.actor;
  if(!inView(body,this.view,320))return;
  if((g.destroyed&&vehicle===g.car)||vehicle.hp===0)return;
  // Six floodlights on a bar. They reach a good deal further than anything Audi fitted.
  const beast=vehicle===g.rs3&&g.beast?.on,show=g.story?.two?.finale,on=beast?show?show.dead&&show.lamps<.05?0:show.lamps:g.beast.glow<.05?0:g.beast.glow:0;if(beast&&!on)return;
  const cycle=body.type==='bike',bike=body.type==='moto'||cycle;
  const patrol=g.cops.includes(vehicle);
  const active=beast?(player||!!show):vehicle.alarmAge!=null?vehicle.alarmLit:player||patrol||g.traffic.includes(vehicle)&&!vehicle.trackExitParked||(g.race.active&&g.race.opponents.includes(vehicle))||
    (!vehicle.fixed&&g.missionVehicles.includes(vehicle)&&(Math.abs(vehicle.speed||0)>1||vehicle.emergency||vehicle.criminal&&g.story.getaway||vehicle.scriptArrived===false));
  if(vehicle.model==='sleigh'||!active||vehicle.lightsOut||vehicle.disabled||vehicle.hidden||vehicle.alpha===0)return;
  // An articulated lorry has its headlamps at one end and its tail lamps at the other.
  const lamps=workingLights(body),head=vehicle.cab?0:beast?3:lamps.head,tail=vehicle.trailer&&vehicle.trailer.model!=='sleigh'?0:lamps.tail;
  const {length,width}=bodyShape(body);
  const dx=Math.cos(a),dy=Math.sin(a),nose=length/2-2,track=bike?0:width*.31;
  const prev=motion.get(vehicle),dt=this.time-(prev?.time??0);
  const speed=player?vehicle.speed:vehicle.roadSpeed??vehicle.speed??0;
  const velocity=dt>0&&dt<.25&&prev?((vehicle.x-prev.x)*dx+(vehicle.y-prev.y)*dy)/dt:0;
  const reverse=!cycle&&(speed<-.1||!player&&(velocity<-4&&velocity>-160));
  const slowing=prev&&dt>0&&dt<.25&&prev.speed-speed>dt*(player?95:45);
  const until=slowing?this.time+.3:dt>=0?prev?.until??0:0;
  motion.set(vehicle,{time:this.time,speed,x:vehicle.x,y:vehicle.y,until});
  const braking=!reverse&&(player?(g.braking.held&&!g.braking.reverse||this.handbrake):until>this.time);
  const obscured=(px,py)=>this.cover.some(p=>y<p.y+p.h&&px>=p.x&&px<p.x+p.w&&py>=p.y&&py<p.y+p.h);
  const front=body.type==='rs3'||body.type==='police'?ice:ivory;
  if(head&&!obscured(x+dx*nose,y+dy*nose))this.point(x+dx*nose,y+dy*nose,cycle?46:bike?144:player?265:211,front,cycle?.18:player?1:bike?.63:.86,a,vehicle,head);
  if(beast&&!obscured(x+dx*nose,y+dy*nose)){const u=x+dx*(nose-6),v=y+dy*(nose-6);this.point(u,v,540,'#fff1cc',on*.92,a,vehicle,3);this.point(x+dx*(nose+20),y+dy*(nose+20),70,'#fff1cc',on*.8,null,vehicle);for(const [d,r,p] of [[130,130,.26],[290,190,.24],[440,210,.2]])this.point(x+dx*d,y+dy*d,r,'#fff1cc',p*on,null,vehicle);for(const s of [-15,-9,-3,3,9,15])this.glow(x+dx*8-dy*s,y+dy*8+dx*s,13,'#fff4d8',.42*on);}
  c.save();c.globalAlpha*=this.lamps;c.translate(x,y);c.rotate(a);
  const bulb=(u,v,color,r,power)=>{
   c.fillStyle=color;
   if(cycle)c.fillRect(u-1.2,v-1.3,2.4,2.6);else c.fillRect(u-1.9,v-2.7,3.8,5.4);
   const px=x+dx*u-dy*v,py=y+dy*u+dx*v;
   if(obscured(px,py))return;
   this.glow(px,py,r,color,power);if(!cycle)this.glow(px,py,7,color,.55);
  };
  for(const side of bike?[0]:[-1,1]){
   const bit=side<0?1:2;
   if(head&bit)bulb(nose,track*side,front,cycle?9:25,cycle?.22:.38);
   if(!(tail&bit))continue;
   bulb(-nose,track*side,red,cycle?7:braking?34:19,cycle?.16:braking?.51:.29);
   if(reverse)bulb(-nose,track*side*.45,ice,28,.47);
   if(braking&&!cycle){
    const px=x-dx*(nose+14)-dy*track*side,py=y-dy*(nose+14)+dx*track*side;
    if(!obscured(px,py))this.glow(px,py,44,red,.13);
   }
  }
  // Rotating the reverse beam by half a turn swaps its transverse axis.
  if(tail&&reverse&&!obscured(x-dx*nose,y-dy*nose))
   this.point(x-dx*nose,y-dy*nose,84,ice,.52,a+Math.PI,vehicle,((tail&1)<<1)|(tail>>1));
  if((patrol||police||vehicle.emergency)&&vehicle.emergency!==false&&!body.criminal&&!obscured(x,y)){
   const side=this.reduced||Math.sin(this.time*12)>0?-1:1;
   bulb(0,side*8,ice,14,.8);
   bulb(35,side*5,blue,10,.82);
   bulb(-35,-side*9,blue,9,.72);
   this.point(x-dy*side*27,y+dx*side*27,147,blue,.85,null,vehicle);
   this.glow(x-dy*side*12,y+dx*side*12,84,blue,.29);
  }
  c.restore();
 }
 interior(room){
  if(BLACKOUT.room){BLACKOUT.room(this,room);return;}if(BLACKOUT.on)return;
  const {width:w,height:h}=room;
  const cols=Math.max(2,Math.ceil(w/230)),rows=Math.max(2,Math.ceil(h/240));
  const cool=['police','garage','school','market'].includes(this.g.interior);
  const r=Math.hypot(w/cols,h/rows)*.78;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   this.point((i+.5)*w/cols,(j+.5)*h/rows,r,cool?ice:ivory,.55);
  }
  for(const wall of room.walls??[])this.block(wall.x+wall.w/2,wall.y+wall.h/2,wall.w,wall.h,0,90,wall);
  for(const f of room.furniture??[])if(['lamp','tv','fireplace','piano','counter'].includes(f.kind))
   this.glow(f.x+f.w/2,f.y+f.h/2,73,f.kind==='tv'?ice:amber,.14);
  for(const f of room.furniture??[])if(f.kind==='throne')this.glow(f.x+26,f.y+f.h/2,150,red,.2);
 }
 finish(c){
  const v=this.view,x=v.x+v.w/2,y=v.y+v.h/2;
  for(const l of this.sources)l.rank=(l.owner===this.g.actor?-1e9:l.beam?-1e8:0)+(l.x-x)**2+(l.y-y)**2;
  this.sources.sort((a,b)=>a.rank-b.rank);
  // Fronts of buildings, and whatever else stands up, for anyone who asks for them.
  const faces=this.upright&&[...this.upright];if(faces)for(const o of this.casters){const b=o.owner;if(b?.panes&&o.corners){const [[x,y],,[u,v]]=o.corners;faces.push({owner:b,base:v,box:[x,y,u,v],roof:v-Math.min(v-y,frontOf(b)),trace:m=>m.rect(x,y,u-x,v-y)});}}
  const budget=this.distant?4:24;
  let used=0;
  for(const l of this.sources){
   const cast=used<budget&&l.radius>100&&(faces&&faces.some(f=>f.owner!==l.owner&&overlap(f.box,[l.x-l.radius,l.y-l.radius,l.x+l.radius,l.y+l.radius]))||this.casters.some(o=>l.owner!==o.owner&&Math.abs(o.x-l.x)<l.radius+o.extent&&Math.abs(o.y-l.y)<l.radius+o.extent));
   if(cast){l.cast=true;used++;}
  }
  // Rank shadow detail by proximity, then composite in sprite order.
  for(const l of this.layers){
   if(l.r){
    spot(diffuse,l.x,l.y,l.r,l.h,l.color,this.lamps*Math.min(1,.12+l.power*2.45));
    spot(glare,l.x,l.y,l.r,l.h,l.color,this.lamps*l.power);
   }else project(l,this.casters,l.cast,faces);
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;
  c.globalCompositeOperation='multiply';c.drawImage(diffuse.canvas,0,0,c.canvas.width,c.canvas.height);
  c.globalCompositeOperation='screen';c.drawImage(glare.canvas,0,0,c.canvas.width,c.canvas.height);
  c.restore();c.night=null;
 }
}

// Measure glazing once, using the same offsets as the exterior artwork.
// Keep light out of window frames, roof vents and the solid shop fascia.
function building(b){
 if(b.panes)return {...b,parts:[b],outline:[[0,0],[b.w,0],[b.w,b.h],[0,b.h]]};
 const {x,y,w,h,id}=b,type=b.type||b.kind,panes=[],parts=houseParts(b);
 const pane=(x,y,w,h,n=2,inset=2)=>panes.push({x,y,w,h,n,inset});
 const rx=x+9,ry=y+9,rw=w-18,rh=h-52;
 if(id==='home'){
  pane(x+57,y+185,34,22,3,3);pane(x+20,y+168,30,20,3,3);pane(x+121,y+168,25,20,2,3);
 }else if(id==='grandma'){
  pane(x+31,y+h-52,19,20,1,3);pane(x+83,y+h-52,18,20,1,3);
  pane(x+166,y+h-52,52,22,3,3);pane(x+26,y+h-24,20,22,1,3);pane(x+188,y+h-23,27,21,2,3);
 }else if(type==='house'||type==='cottage'){
  const seed=[...id].reduce((n,s)=>n+s.charCodeAt(0),0);
  pane(rx+rw*(seed%2?.25:.64)+4,ry+rh*.42+5,24,17);
  pane(x+20,y+h-32,27,18);pane(x+w-47,y+h-32,27,18);
 }else if(type==='school'){
  for(let xx=rx+22;xx<rx+rw-35;xx+=78)pane(xx,ry+rh*.32,47,25);
 }else if(['office','police','civic'].includes(type)){
  for(let xx=rx+22;xx<rx+rw-45;xx+=74)pane(xx,ry+rh*.57,40,22);
 }else if(['barn','warehouse','foundry','garage','supermarket','market'].includes(type)){
  for(let xx=rx+(type==='foundry'?96:28);xx<rx+rw-44;xx+=85){
   if(type!=='barn'&&[rx+rw-34,...(rw>270?[rx+rw-65]:[])].some(v=>xx-3<v+23&&xx+43>v))continue;
   pane(xx,ry+25,40,20);
  }
 }else if(['restaurant','pub','shop','subshop'].includes(type)){
  for(let xx=rx+20;xx<rx+rw-31;xx+=68)pane(xx,ry+rh*.4,31,22);
 }
 const outline=id==='home'?[[0,0],[223,0],[223,150],[165,150],[165,190],[96,190],[96,214],[53,214],[53,190],[0,190]]
  :id==='grandma'?[[0,0],[w,0],[w,88],[w+60,88],[w+60,155],[w,155],[w,h],[0,h]]
  :[[0,0],[w,0],[w,h],[0,h]];
 return {...b,type,parts,panes,outline,height:type==='church'?79:type==='foundry'?62:type==='house'?39:47};
}
export const buildings=[...BUILDINGS,...OUTSKIRT_BUILDINGS,...EAST_BUILDINGS].map(building);
const trees=new StaticGrid([...SCENERY_TREES,...PADDOCK_TREES,...gardenTrees,...STING_TREES],
 t=>({x:t.x-110,y:t.y-110,w:220,h:220}));

// Project the outer faces only. One fill for all the crowns avoids piling
// multiple dark shadows on one patch of ground in a thick stand of trees.
function sunlight(c,l,blocks,groves){
 if(l.sun<=0)return;
 c.save();
 c.fillStyle='#163342';c.globalAlpha=l.sun*(.27-.08*l.soft);
 c.beginPath();
 for(const {x,y,outline,height} of blocks){
  const dx=l.x*height,dy=l.y*height;
  for(let i=0;i<outline.length;i++){
   const [u,v]=outline[i],[a,b]=outline[(i+1)%outline.length];
   if((a-u)*dy-(b-v)*dx>=0)continue;
   c.moveTo(x+u,y+v);c.lineTo(x+a,y+b);c.lineTo(x+a+dx,y+b+dy);c.lineTo(x+u+dx,y+v+dy);c.closePath();
  }
 }
 c.fill();
 c.beginPath();
 for(const {item:t} of groves){
  if(winter&&(t.christmas||bare(t)))continue;
  const {r}=t,x=t.x+l.x*r*1.13,y=t.y+l.y*r*1.3;
  c.moveTo(x+r,y);c.ellipse(x,y,r,r*.86,0,0,Math.PI*2);
  c.moveTo(x+r*.3,y+r*.29);c.ellipse(x-r*.34,y+r*.29,r*.64,r*.68,0,0,Math.PI*2);
 }
 c.fill();
 // Bare branches hardly shade the ground: a trunk line and a light haze.
 if(winter){
  c.globalAlpha*=.3;c.beginPath();
  for(const {item:t} of groves)if(bare(t)){const {r}=t,x=t.x+l.x*r*1.13,y=t.y+l.y*r*1.3;c.moveTo(x+r*.8,y);c.ellipse(x,y,r*.8,r*.7,0,0,Math.PI*2);}
  c.fill();
 }
 c.restore();
}

export function beginLighting(c,g,time,area,handbrake=false,reduced=false){
 const l=g.clock.light;
 const n=c.night=l.dark>0?new Lighting(c,g,time,!!g.interior):null;
 if(n){n.handbrake=handbrake;n.reduced=reduced;}
 if(g.interior)return;
 if(g.circuit.active){
  if(n){
   // The race stays readable at full speed without whitening the whole track.
   for(let x=110;x<2600;x+=264)for(let y=110;y<1800;y+=260)
    n.point(x,y,240,ice,.56);
   for(let x=1970;x<2480;x+=98)n.point(x,310,134,amber,.65);
  }
  return;
 }
 const {left,top,right,bottom}=area;
 const blocks=buildings.filter(b=>b.x<right+175&&b.x+b.w>left-175&&b.y<bottom+175&&b.y+b.h>top-175);
 const groves=trees.query(left,top,right,bottom).filter(e=>!g.scenery.gone(e.item));
 sunlight(c,l,blocks,groves);if(l.sun>0&&right>8000)sceneShadows(c,l,area,time);
 if(!n)return;
 if(right>8000){sceneLights(n,g,area,time);craneLights(n,g,area,time);}charlieLights(n,g);finaleLights(n,g);
 n.ground(c);
 for(const b of blocks){n.roof(b,b.parts);n.facade(c,b);}
 for(const {item:t} of groves)n.tree(t);
}

export function finishLighting(c,g){
 const {gold,blue,cloud}=g.clock.light;
 if(c.night&&g.destroyed?.id!=null&&g.destroyed.age<.85){
  const {x,y}=g.destroyed.pose;
  c.night.point(x,y,190,'#ff9b39',.95*(1-g.destroyed.age/.85));
 }
 if(!g.interior&&(cloud||gold||blue)){
  const {width:w,height:h}=c.canvas;
  c.save();c.setTransform(1,0,0,1,0,0);
  if(cloud){
   c.globalCompositeOperation='source-over';c.globalAlpha=.115*cloud;c.fillStyle='#435164';c.fillRect(0,0,w,h);
  }
  if(gold){
   c.globalCompositeOperation='soft-light';c.globalAlpha=.36*gold;c.fillStyle='#ff913a';c.fillRect(0,0,w,h);
   c.globalCompositeOperation='screen';c.globalAlpha=.115*gold;c.fillStyle='#ff8227';c.fillRect(0,0,w,h);
  }
  if(blue){
   c.globalCompositeOperation='soft-light';c.globalAlpha=.28*blue;c.fillStyle='#965db0';c.fillRect(0,0,w,h);
  }
  c.restore();
 }
 c.night?.finish(c);
}
