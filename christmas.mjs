// Christmas in Irthlingborough. Paint and a little make-believe: nothing here
// is solid, saved, counted or seen by a mission. Every bulb drawn in the street
// is remembered for the frame, then lit again on top of the finished night.
import {cover,winter} from './season.mjs?v=112';
import {random,seed,sprite} from './summer.mjs?v=103';
import {BUILDINGS} from './borough-plan.mjs?v=148';
import {OUTSKIRT_BUILDINGS} from './outskirts-plan.mjs?v=142';
import {INTERIORS} from './interiors.mjs?v=151';
import {onRoad} from './terrain.mjs?v=148';
import {poles} from './street-fixtures.mjs?v=148';
import {WORTH_LIGHTS} from './worth-lights.mjs?v=139';
import {DEER} from './worth-plan.mjs?v=139';
import {BLACKOUT} from './blackout.mjs?v=127';
import {lampLevel} from './world-clock.mjs?v=127';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {withinVehicle} from './walk-clearance.mjs?v=151';
const TAU=Math.PI*2,clamp=n=>n<0?0:n>1?1:n;
const box=(c,x,y,w,h,f,r=1)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
const poly=(c,p,f)=>{c.fillStyle=f;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};

// ---- Bulbs ------------------------------------------------------------------
const W='#ffe2a6',C='#dcecff',R='#ff3b3f',G='#45d468',B='#4a8dff',Y='#ffc23c',P='#d46bff',K='#ff7ec2',O='#ff8a3a',T='#4fe3d8';
const MIX=[R,G,Y,B,K];
let lit=[],now=0,calm=false;
// A damaged fixture leans and stutters; its light has to do the same.
function shine(c,x,y,colour,power,r){
 const b=c.bent;if(b){if(b.off)return;x+=b.dx*(b.y-y);y+=b.dy*(b.y-y);}
 if(lit.length<6500)lit.push(x,y,colour,power,r);
}
// For anything that does its own drawing but still wants to glow after dark.
export const spark=(x,y,colour,power,r)=>{if(lit.length<6500)lit.push(x,y,colour,power,r);};
const patterns={
 steady:()=>1,
 // Phase must not follow a bulb's place on the tree, or one whole side goes dark.
 twinkle:(i,t)=>.6+.4*Math.sin(t*(1.7+i%5*.35)+(i*i*7+i*3)%31),
 chase:(i,t)=>((i+Math.floor(t*4))%4===0?.25:1),
 swap:(i,t)=>((i+Math.floor(t*1.1))%2?1:.22),
 fade:(i,t)=>.35+.65*(.5+.5*Math.sin(t*.9+i*.16)),
 pulse:(i,t)=>.55+.45*Math.sin(t*1.6),
 // One string on one house has a loose fuse. Every street has one.
 faulty:(i,t)=>i%19>11?0:(Math.sin(t*23)+Math.sin(t*7.3)>-.9?1:.15)
};
function bulb(c,x,y,colour,i,pattern='steady',r=1.7,glow=9){
 const on=c.bent?.off?0:patterns[pattern](i,calm?0:now);
 c.fillStyle=on>.3?colour:'#5a5f68';c.fillRect(x-r*.8,y-r,r*1.6,r*2);
 if(on>.3){c.fillStyle='#fffdf2';c.fillRect(x-r*.35,y-r*.6,r*.7,r*.9);}
 if(on>.05)shine(c,x,y,colour,on,glow);
}
// Points along a polyline, with a gentle sag between fixings.
const laid=new Map();
function along(points,gap,sag=0,span=26){
 const key=points.flat().map(n=>n|0).join()+gap+sag;let out=laid.get(key);if(out)return out;out=[];let carry=gap/2;
 for(let i=1;i<points.length;i++){const [x,y]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-y);
  for(;carry<d;carry+=gap)out.push([x+(u-x)*carry/d,y+(v-y)*carry/d+Math.sin(Math.PI*((carry%span)/span))*sag]);carry-=d;}
 laid.set(key,out);return out;
}
function string(c,points,colours,pattern='steady',{gap=8,sag=2.2,r=1.7,glow=9,wire='#2f4038',drop=0}={}){
 const p=along(points,gap,sag);if(!p.length)return;
 c.strokeStyle=wire;c.lineWidth=.9;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y-1):c.moveTo(x,y-1));c.stroke();
 p.forEach(([x,y],i)=>{bulb(c,x,y,colours[i%colours.length],i,pattern,r,glow);
  // Icicle curtains: uneven strands of little drops.
  if(drop)for(let k=1,n=1+(i*7)%drop;k<=n;k++)bulb(c,x+(i%3-1)*.4,y+k*3.7,colours[(i+k)%colours.length],i*3+k,pattern,1.1,6);});
}
const halos=new Map();
function halo(colour){
 let art=halos.get(colour);if(art)return art;
 halos.set(colour,art=sprite(32,c=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fffdf0');g.addColorStop(.12,colour);g.addColorStop(.38,colour+'66');g.addColorStop(1,colour+'00');c.fillStyle=g;c.fillRect(0,0,32,32);}));
 return art;
}
// After the darkness has been laid over everything.
export function drawChristmasGlow(c,dark){
 if(!winter||!lit.length||BLACKOUT.on)return;const level=lampLevel(dark);
 c.save();c.globalCompositeOperation='lighter';
 const base=.16+.84*level;
 for(let i=0;i<lit.length;i+=5){const r=lit[i+4]*(.62+.38*level);c.globalAlpha=base*lit[i+3];c.drawImage(halo(lit[i+2]),lit[i]-r,lit[i+1]-r,r*2,r*2);}
 c.restore();
}
export function beginChristmas(time,still){lit=[];now=time;calm=still;}

// ---- Ornaments ---------------------------------------------------------------
function star(c,x,y,r,colour=Y,i=0,pattern='steady',glow=r*2.6){
 c.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.44:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fillStyle=colour;c.fill();
 dot(c,x-r*.1,y-r*.1,r*.28,'#fffbe6');const on=patterns[pattern](i,calm?0:now);if(on>.05)shine(c,x,y,colour,on,glow);
}
function flake(c,x,y,r,colour=C){
 c.strokeStyle=colour;c.lineWidth=1.4;c.beginPath();
 for(let k=0;k<6;k++){const a=k*TAU/6+.26,u=Math.cos(a),v=Math.sin(a);c.moveTo(x,y);c.lineTo(x+u*r,y+v*r);for(const s of [-1,1]){c.moveTo(x+u*r*.58,y+v*r*.58);c.lineTo(x+Math.cos(a+s*.55)*r*.9,y+Math.sin(a+s*.55)*r*.9);}}
 c.stroke();shine(c,x,y,colour,.6,r*1.7);
}
export function wreath(c,x,y,r=5){
 c.lineWidth=r*.62;c.strokeStyle='#234b38';c.beginPath();c.arc(x,y,r*.78,0,TAU);c.stroke();
 c.lineWidth=r*.24;c.strokeStyle='#4d8260';c.beginPath();c.arc(x-.4,y-.6,r*.82,0,TAU);c.stroke();
 for(let k=0;k<6;k++)dot(c,x+Math.cos(k*TAU/6)*r*.78,y+Math.sin(k*TAU/6)*r*.78,r*.15,'#d53a40');
 poly(c,[[x,y+r*.7],[x-r*.62,y+r*.42],[x-r*.62,y+r*1.05]],'#c22f38');poly(c,[[x,y+r*.7],[x+r*.62,y+r*.42],[x+r*.62,y+r*1.05]],'#d9434a');
}
// A decorated tree. Works from a window ornament up to the one at the Cross.
export function firTree(c,x,y,h,{body='#24563f',light='#3f7d58',bulbs=MIX,pattern='twinkle',top=Y,n=0,snow=0,glow=null,pot=true}={}){
 const w=h*.62,g=glow??Math.max(4,h*.13);
 if(pot)box(c,x-h*.07,y-h*.1,h*.14,h*.12,'#6d4a35',1);
 for(let k=0;k<4;k++){
  const y0=y-h*(.08+k*.215),half=w*(.5-k*.105),hh=h*.33;
  poly(c,[[x-half,y0],[x,y0-hh],[x+half,y0],[x+half*.5,y0+h*.028],[x,y0+h*.005],[x-half*.5,y0+h*.028]],body);
  poly(c,[[x-half,y0],[x,y0-hh],[x-half*.12,y0+h*.01],[x-half*.5,y0+h*.028]],light);
  if(snow>.05){c.globalAlpha*=snow;poly(c,[[x-half*.94,y0-h*.01],[x-half*.1,y0-hh*.86],[x+half*.55,y0-hh*.36],[x+half*.2,y0-hh*.3],[x-half*.12,y0-hh*.2],[x-half*.5,y0-h*.03]],'#f4f9fdee');c.globalAlpha/=snow;}
 }
 const count=n||Math.round(Math.min(90,h*.62)),r=Math.max(.8,Math.min(2.6,h*.026));
 for(let i=0;i<count;i++){const v=(i+.5)/count,row=1-Math.sqrt(1-v*.93),half=w*.47*(1-row)*(.86+.14*Math.sin(row*25)),u=Math.sin(i*2.4)*half;bulb(c,x+u,y-h*(.1+row*.82),bulbs[i%bulbs.length],i,pattern,r,g);}
 if(top)star(c,x,y-h*.985,Math.max(2,h*.075),top,1,'steady',Math.max(6,h*.24));
}
function cane(c,x,y,h=16){
 c.lineCap='round';for(const [ink,w,dash] of [['#f7f3ea',3.2,[]],['#d8343d',3.2,[2.6,3.4]]]){c.strokeStyle=ink;c.lineWidth=w;c.lineCap=dash.length?'butt':'round';c.setLineDash(dash);c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.arc(x+3.4,y-h,3.4,Math.PI,0);c.stroke();}
 c.setLineDash([]);shine(c,x+1,y-h*.7,R,.5,9);
}
function gift(c,x,y,s,a,b){box(c,x+1,y+2,s,s*.8,'#26343e30');box(c,x,y,s,s*.8,a);c.fillStyle=b;c.fillRect(x+s*.42,y,s*.16,s*.8);c.fillRect(x,y+s*.32,s,s*.14);dot(c,x+s*.36,y-1,s*.13,b);dot(c,x+s*.64,y-1,s*.13,b);}
function reindeer(c,x,y,s,colour,flip=1,i=0){
 const pts=[];const add=(a,b,u,v,n)=>{for(let k=0;k<=n;k++)pts.push([x+flip*s*(a+(u-a)*k/n),y+s*(b+(v-b)*k/n)]);};
 add(-9,-9,6,-9,5);add(-8,-9,-9,0,3);add(-4,-9,-4,0,3);add(4,-9,3,0,3);add(7,-8,8,0,3);add(6,-9,11,-17,3);add(11,-17,16,-15,2);add(11,-18,8,-25,2);add(11,-18,15,-25,2);
 c.strokeStyle='#4c5a60';c.lineWidth=1;c.beginPath();pts.forEach(([u,v])=>c.rect(u-.4,v-.4,.8,.8));c.stroke();
 pts.forEach(([u,v],k)=>bulb(c,u,v,colour,k+i,'steady',1.15,2.9));
 bulb(c,x+flip*s*16.5,y-s*14.6,R,0,'pulse',1.8,10);
}

// ---- Within reach ------------------------------------------------------------
// Everything a car can get at is registered with the scenery system next to the
// lampposts: it leans and stutters after a knock, and comes apart after a crash.
export const DECOR=[];
let gate=null;
const item=(kind,x,y,h,r,paint,more)=>{const d={kind,x,y,h,r,paint,...more,...(gate?{when:gate}:{})};if(winter)DECOR.push(d);return d;};
const failed=(g,d)=>!!g.scenery.states.get(d)?.failed;
// One wire along a wall, in short lengths. Break any of them and the lot goes out.
function strand(points,colours,pattern,opts){
 const group=[],seg=5*(opts.gap||9);let i=0;
 for(let k=1;k<points.length;k++){const [x,y]=points[k-1],[u,v]=points[k],d=Math.hypot(u-x,v-y),n=Math.max(1,Math.round(d/seg));
  for(let j=0;j<n;j++){const p=[x+(u-x)*j/n,y+(v-y)*j/n],q=[x+(u-x)*(j+1)/n,y+(v-y)*(j+1)/n];
   group.push(item('strand',(p[0]+q[0])/2,(p[1]+q[1])/2,8,5,c=>string(c,[p,q],colours,pattern,opts),{span:d/n-8,vertical:Math.abs(v-y)>Math.abs(u-x),group}));i++;}}
}
const reach={
 wall:(b,o)=>{const y=b.y+b.h+60,s={gap:9,sag:1.5};strand([[b.x-22,b.y+10],[b.x-22,y],[b.x+b.w/2-32,y]],o.c,o.p,s);strand([[b.x+b.w/2+32,y],[b.x+b.w+22,y],[b.x+b.w+22,b.y+10]],o.c,o.p,s);},
 path:(b,o)=>{for(const s of [-1,1])for(let k=0;k<5;k++){const x=b.x+b.w/2+s*23,y=b.y+b.h+8+k*12;item('strand',x,y,8,4,c=>{box(c,x-.8,y,1.6,5,'#4a5358',0);bulb(c,x,y,o.c[k%o.c.length],k,o.p,2,13);});}},
 canes:b=>{for(const s of [-1,1])for(let k=0;k<3;k++){const x=b.x+b.w/2+s*24-2,y=b.y+b.h+20+k*18;item('cane',x,y,18,5,c=>cane(c,x,y));}},
 bushes:(b,o)=>{for(const [x,n,d] of [[b.x+6,3,20],[b.x+b.w-8,2,-21]])for(let i=0;i<n;i++){const u=x+i*d,v=b.y+b.h+27;item('strand',u,v,10,8,c=>{for(let k=0;k<7;k++){const a=k*2.4,q=Math.sqrt(k)*4;bulb(c,u+Math.cos(a)*q,v+Math.sin(a)*q*.8,o.c[(i+k)%o.c.length],i*7+k,o.p,1.3,7);}});}},
 deer:(b,o)=>{for(const [x,y,s,f,n] of [[b.x+30,b.y+b.h+54,1.05,1,0],[b.x+b.w-24,b.y+b.h+52,.9,-1,5]])item('deer',x,y,26,9,c=>reindeer(c,x,y,s,o.c[0],f,n));},
 fir:(b,o)=>{const x=b.x+b.w-6,y=b.y+b.h+58;const tall=o.h||44;item('minifir',x,y,tall*.68,8,c=>firTree(c,x,y,tall,{bulbs:o.c,pattern:o.p,snow:cover.depth}));},
 team:()=>{DEER.forEach(([x,y],n)=>item('deer',x,y,26,9,c=>reindeer(c,x,y,1.05,W,-1,n*4)));},
 gifts:b=>{for(const [u,v,s,p,q] of [[-40,42,11,'#b8323b','#f2d68a'],[-52,46,9,'#2f6f55','#f3efe4'],[-44,50,8,'#3b5f9c','#e8b84c']]){const x=b.x+b.w/2+u,y=b.y+b.h+v;item('gift',x+s/2,y+s/2,8,s*.6,c=>gift(c,x,y,s,p,q));}}
};

// ---- Snowmen -----------------------------------------------------------------
const HATS=['#2e3440','#a63a3f','#35608f','#3d6b4c','#7a4b86'];
const men=[
 [2928,5042,0],[4884,4641,1],[5480,2150,3],[3560,2250,2],[1240,1240,4],[2250,2160,0],[3190,5650,1],[5355,3287,3],[3180,1020,2],
 [7270,3095,4],[5975,2255,5],[2050,4905,1],[1690,5082,3],[3990,4442,2],[4470,3965,4],[2282,3982,0],[5315,1400,1],[6748,2342,3],[4280,3500,2],[2275,3135,4],[560,3935,0],[790,6825,5],[1692,1498,2]
].map(([x,y,hat],i)=>({x,y,hat,i,gone:0,bits:null}));
export const SNOWMEN=men;
export function drawSnowman(c,s,depth){
 const {x,y}=s,k=.76+.24*depth,puddle=1-depth,lean=Math.sin(s.i*5)*.05+(s.tilt||0)*(1+Math.sin((s.wob||0)*19)*(s.wob||0));
 c.save();c.translate(x,y);
 c.fillStyle=puddle>.4?'#dfe9ef9a':'#c3d3df88';c.beginPath();c.ellipse(1,3,19+puddle*3,9,0,0,TAU);c.fill();
 c.scale(k,k);c.rotate(lean);
 const ball=(yy,r)=>{dot(c,0,yy,r,'#c2d3df');dot(c,-r*.07,yy-r*.07,r*.93,'#eef4f8');dot(c,-r*.25,yy-r*.28,r*.55,'#ffffff');};
 ball(-5,14);
 c.strokeStyle='#6b4f3d';c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(-8,-21);c.lineTo(-21,-28-s.i%3*2);c.moveTo(-18,-27);c.lineTo(-20,-32);c.moveTo(8,-21);c.lineTo(21,-25+s.i%4*2);c.stroke();
 ball(-20,10.5);
 for(const yy of [-15,-20,-25])dot(c,1,yy,1.3,'#2c3238');
 const scarf=HATS[(s.hat+1)%5];
 ball(-34,7.8);
 c.strokeStyle=scarf;c.lineWidth=3.4;c.beginPath();c.arc(0,-33,7,.35,Math.PI-.35);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(4.5,-27);c.lineTo(7,-17);c.stroke();
 dot(c,-2.6,-36,1.2,'#22272d');dot(c,3,-36,1.2,'#22272d');poly(c,[[.2,-34.6],[9,-32.6],[.2,-32]],'#ee8632');
 if(s.hat===5){box(c,-7,-45,14,6,'#26364f',2);box(c,-9,-40,18,2.4,'#1c2738');dot(c,0,-42.4,1.7,'#d9dde2');}
 else if(s.hat){c.fillStyle=HATS[s.hat];c.beginPath();c.arc(0,-38,7.4,Math.PI,0);c.fill();box(c,-8,-39.5,16,3.4,'#eee9dd',1.6);dot(c,0,-46,2.7,'#eee9dd');}
 else{box(c,-10,-41,20,2.6,HATS[0],1);box(c,-6.5,-52,13,12,HATS[0],1);box(c,-6.5,-43.6,13,2.6,'#a63a3f',0);}
 if(depth>.4&&s.hat!==5){c.globalAlpha=(depth-.4)*1.5;box(c,-5,-47.5+(s.hat?1:-5),9,2.2,'#ffffff',1);}
 c.restore();
}
// Knock one over and it bursts into powder. Somebody builds it again later.
const actors=g=>[...(g.riding&&!g.interior?[g.actor]:[]),...g.cops,...g.missionVehicles];
let was=null;
export function stepSnowmen(g,dt,area){
 const run=was&&dt>0?Math.hypot(g.player.x-was.x,g.player.y-was.y)/dt:0;was={x:g.player.x,y:g.player.y};
 if(!winter||g.interior||g.circuit.active)return;
 for(const s of men){
  if(s.gone){s.gone+=dt;if(s.bits&&s.gone>1.1)s.bits=null;if(s.gone>75&&(s.x<area.left-80||s.x>area.right+80||s.y<area.top-80||s.y>area.bottom+80))s.gone=0;continue;}
  if(s.x<area.left||s.x>area.right||s.y<area.top||s.y>area.bottom)continue;
  if(s.wob>0)s.wob=Math.max(0,s.wob-dt*1.3);
  const car=actors(g).find(v=>Math.abs(v.speed||0)>9&&Math.abs(v.x-s.x)<80&&Math.abs(v.y-s.y)<80&&withinVehicle(v,s.x,s.y,9));
  const foot=!g.riding&&Math.hypot(g.player.x-s.x,g.player.y-s.y+4)<15&&run>165&&run<600;
  if(!car&&!foot)continue;
  const a=car?car.a+((car.speed||0)<0?Math.PI:0):g.player.a;
  // A nudge only rocks him. The second one, or a real run at him, is the end.
  if(car&&Math.abs(car.speed)<75&&!(s.wob<.45&&s.tilt)){if(!s.wob){s.wob=1;s.tilt=Math.cos(a)*.22;if(car===g.actor)g.emit('workshopSound',{kind:'snowball',options:{level:.5}});}continue;}
  s.tilt=0;s.wob=0;
  const v=car?Math.min(260,Math.abs(car.speed)*.5):70;
  s.gone=.001;s.bits=Array.from({length:26},(_,i)=>{const q=a+(Math.random()-.5)*1.9,k=v*(.35+Math.random());return {x:s.x,y:s.y-Math.random()*34,z:0,vx:Math.cos(q)*k,vy:Math.sin(q)*k,vz:50+Math.random()*90,r:2+Math.random()*5,c:i===0?'#ee8632':i<3?'#2c3238':i<5?HATS[(s.hat+1)%5]:'#f3f8fb'};});
  if(car===g.actor||foot)g.emit('workshopSound',{kind:'leafRush'});
 }
}
export function drawSnowmen(c,area){
 for(const s of men){
  if(s.x<area.left-60||s.x>area.right+60||s.y<area.top-60||s.y>area.bottom+60)continue;
  if(!s.gone){drawSnowman(c,s,cover.depth);continue;}
  c.fillStyle='#e9f1f6b0';c.beginPath();c.ellipse(s.x,s.y,17,8,0,0,TAU);c.fill();dot(c,s.x-6,s.y-1,5,'#f6fafd');dot(c,s.x+7,s.y+1,4,'#eef4f8');
  if(s.bits){const t=s.gone;c.save();c.globalAlpha=clamp((1.1-t)*2);for(const b of s.bits){const z=Math.max(0,b.vz*t-170*t*t);dot(c,b.x+b.vx*t*.8,b.y+b.vy*t*.8-z,b.r,b.c);}c.restore();}
 }
}

// ---- Houses ------------------------------------------------------------------
// Each decorated house is its own short recipe; no two are alike. Facts about
// the shared house art: eaves at h-47, windows and door along the bottom 32.
const parts={
 eaves:(c,b,o)=>string(c,[[b.x+5,b.y+b.h-46],[b.x+b.w-5,b.y+b.h-46]],o.c,o.p,{gap:o.gap||6,drop:o.drop||0}),
 roof:(c,b,o)=>string(c,[[b.x+6,b.y+b.h-46],[b.x+6,b.y+7],[b.x+b.w-6,b.y+7],[b.x+b.w-6,b.y+b.h-46]],o.c,o.p,{gap:o.gap||10,sag:0,r:2}),
 ridge:(c,b,o)=>string(c,[[b.x+12,b.y+(b.h-34)/2],[b.x+b.w-12,b.y+(b.h-34)/2]],o.c,o.p,{gap:8,sag:0,r:2}),
 zigzag:(c,b,o)=>{const p=[],n=6;for(let i=0;i<=n;i++)p.push([b.x+10+(b.w-20)*i/n,b.y+(i%2?16:b.h-56)]);string(c,p,o.c,o.p,{gap:9,sag:0,r:2});},
 curtain:(c,b,o)=>{for(let i=0;i<=(b.w-16)/9;i++){const x=b.x+8+i*9;if(Math.abs(x-b.x-b.w/2)<15)continue;for(let k=0;k<7;k++)bulb(c,x,b.y+b.h-41+k*5.4,o.c[(i+k)%o.c.length],i*3+k,o.p,1.2,6);}},
 frames:(c,b,o)=>{for(const [x,w] of [[b.x+17,33],[b.x+b.w-50,33]])string(c,[[x,b.y+b.h-10],[x,b.y+b.h-35],[x+w,b.y+b.h-35],[x+w,b.y+b.h-10],[x,b.y+b.h-10]],o.c,o.p,{gap:6,sag:0,r:1.3,glow:7});const x=b.x+b.w/2;string(c,[[x-15,b.y+b.h],[x-15,b.y+b.h-32],[x+15,b.y+b.h-32],[x+15,b.y+b.h]],o.c,o.p,{gap:6,sag:0,r:1.3,glow:7});},
 star:(c,b,o)=>star(c,b.x+b.w*(o.at||.5),b.y+10,o.r||9,o.c?.[0]||Y,0,o.p||'pulse',(o.r||9)*3),
 sleigh:(c,b,o)=>{const x=b.x+b.w*.32,y=b.y+(b.h-34)*.42;reindeer(c,x+44,y+4,.72,o.c[0]);string(c,[[x-20,y-12],[x-16,y+3],[x+8,y+3],[x+13,y-7]],[R],'steady',{gap:4,sag:0,r:1.3,glow:7});string(c,[[x-20,y+7],[x+12,y+7],[x+17,y+2]],[Y],'steady',{gap:4.5,sag:0,r:1.2,glow:6});},
 word:(c,b,o)=>{c.font='800 21px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';const x=b.x+b.w/2,y=b.y+(b.h-34)*.5;c.lineWidth=2.4;c.strokeStyle='#27343c';c.strokeText(o.text,x,y);c.fillStyle=o.c[0];c.fillText(o.text,x,y);for(let k=-3;k<4;k++)shine(c,x+k*b.w*.09,y,o.c[0],.62,19);}
};
export const HOUSES={
 house0:[['eaves',{c:[W],p:'twinkle',drop:4}],['path',{c:[W],p:'steady'}]],
 house1:[['roof',{c:MIX,p:'chase'}],['gifts']],
 house2:[['eaves',{c:[B,C],p:'twinkle',drop:5}],['bushes',{c:[B,T],p:'twinkle'}]],
 house5:[['wall',{c:[R,G],p:'swap'}],['canes'],['star',{r:8}]],
 house6:[['frames',{c:[C],p:'steady'}],['fir',{c:[C],p:'twinkle'}]],
 house10:[['zigzag',{c:[P,K],p:'fade'}],['path',{c:[P,K],p:'steady'}]],
 // The house the whole street complains about.
 house11:[['roof',{c:MIX,p:'chase',gap:8}],['ridge',{c:[Y,R],p:'swap'}],['sleigh',{c:[W]}],['eaves',{c:MIX,p:'twinkle',drop:4}],['wall',{c:MIX,p:'swap'}],['canes'],['star',{r:11,at:.88}],['bushes',{c:MIX,p:'twinkle'}],['fir',{c:MIX,p:'chase'}],['gifts']],
 house12:[['curtain',{c:[Y,W],p:'fade'}],['star',{r:7,at:.76}]],
 house13:[['deer',{c:[W]}],['eaves',{c:[W],p:'steady'}]],
 house15:[['roof',{c:[T,B],p:'fade'}],['bushes',{c:[C],p:'steady'}]],
 house16:[['word',{text:'HO HO HO',c:[R]}],['frames',{c:[R,C],p:'swap'}]],
 house18:[['eaves',{c:[O,Y,R],p:'fade',gap:5}],['wall',{c:[O,Y],p:'twinkle'}]],
 // Half the string is out.
 house19:[['roof',{c:MIX,p:'faulty'}],['path',{c:[G],p:'steady'}]],
 house21:[['frames',{c:[G,Y],p:'twinkle'}],['ridge',{c:[G],p:'fade'}]],
 'farm-cottage':[['eaves',{c:[W,O],p:'steady',gap:9}],['star',{r:7,at:.2}]]
};
const homes=[...BUILDINGS,...OUTSKIRT_BUILDINGS].filter(b=>(b.type||b.kind)==='house'||b.id==='farm-cottage');
for(const b of homes)for(const [part,o] of HOUSES[b.id]||[])reach[part]?.(b,o||{});
// And one that could not afford any, until somebody turned up with a sleigh.
const LATE={house22:[['roof',{c:[W],p:'steady',gap:8}],['eaves',{c:MIX,p:'twinkle',drop:4}],['frames',{c:[R,G],p:'swap'}],['star',{r:10}],['wall',{c:MIX,p:'twinkle'}],['path',{c:[W],p:'steady'}],['bushes',{c:[W],p:'twinkle'}],['fir',{c:MIX,p:'twinkle',h:86}],['gifts'],['team']]};
const recipeOf=b=>HOUSES[b.id]||(WORTH_LIGHTS.on?LATE[b.id]:undefined);
gate=()=>WORTH_LIGHTS.on;for(const b of homes)for(const [part,o] of LATE[b.id]||[])reach[part]?.(b,o||{});gate=null;
export const DECORATED=homes.filter(b=>HOUSES[b.id]).length/homes.length;
// Seen through the glass: small, soft and a bit steamed up.
function windowScene(c,b,n){
 const kind=n%4,x=(n%2?b.x+20:b.x+b.w-47)+13.5,y=b.y+b.h-32;
 c.save();c.beginPath();c.rect(x-11.5,y+2,23,14);c.clip();
 c.globalAlpha=.36;box(c,x-12,y+2,24,14,'#ffcf86',0);c.globalAlpha=.86;
 if(kind<2)firTree(c,x,y+17,14.5,{bulbs:[[R,Y,B],[W],[G,R],[K,Y]][n%4],n:9,pattern:'twinkle',glow:4,pot:false,body:'#2d5f48',light:'#4c8a66'});
 else if(kind===2)star(c,x,y+9,6,W,n,'steady',12);
 else{poly(c,[[x-9,y+16],[x,y+8],[x+9,y+16],[x+7,y+16],[x,y+10.5],[x-7,y+16]],'#c99f6d');for(let k=-3;k<4;k++)bulb(c,x+k*2.8,y+7+Math.abs(k)*2.3,W,k+4,'steady',.9,5);}
 c.restore();
 if(n%3)return;
 const s=[...b.id].reduce((v,k)=>v+k.charCodeAt(0),0),u=b.x+9+(b.w-18)*(s%2?.25:.64)+16,v=b.y+9+(b.h-52)*.42+5;
 c.save();c.globalAlpha=.85;star(c,u,v+9,5.5,[W,R,C][n%3],n,'steady',11);c.restore();
}
function drawHouse(c,b,n){
 const recipe=recipeOf(b);
 if(recipe||n%2)windowScene(c,b,n);
 if(!recipe)return;
 wreath(c,b.x+b.w/2,b.y+b.h-18,4.6);
 for(const [part,o] of recipe)parts[part]?.(c,b,o||{});
}

// ---- 32 Cross Way ------------------------------------------------------------
// Charlie's own house, from the photograph: a long clipped hedge draped in warm
// white, a white tree glowing in the window that sticks out, a wreath on the
// white door and a red chain climbing the side.
const HEDGE={x:2664,y:5010,w:194,h:27};
let hedge;
function hedgeArt(){
 if(hedge)return hedge;hedge=document.createElement('canvas');hedge.width=(HEDGE.w+24)*2;hedge.height=(HEDGE.h+26)*2;
 const c=hedge.getContext('2d'),r=random(4711),{w,h}=HEDGE;c.scale(2,2);c.translate(12,12);
 c.fillStyle='#1d3a2f';c.beginPath();c.roundRect(-3,-5,w+6,h+10,9);c.fill();
 for(let i=0;i<620;i++){const x=r()*w,y=r()*h,top=y<h*.46;c.fillStyle=(top?['#4d7d55','#3f6d4b','#5f9161','#376046']:['#2c5440','#234737','#376349','#1f4032'])[i%4];c.beginPath();c.ellipse(x,y-2,2.2+r()*2,1.3+r(),r()*3,0,TAU);c.fill();}
 c.strokeStyle='#19332a66';c.lineWidth=1.4;c.beginPath();c.moveTo(0,h*.47);for(let x=0;x<=w;x+=9)c.lineTo(x,h*.47+Math.sin(x*.6)*1.4);c.stroke();
 return hedge;
}
const hedgeBulbs=(()=>{const r=random(902),out=[],{x,y,w,h}=HEDGE;
 // Drops cluster in loops along the crown, then hang down the street side.
 for(let i=0;i<w/3.1;i++){const u=x+2+i*3.1;out.push([u,y+1+Math.sin(i*.9)*3+r()*3,1.35]);out.push([u+1.5,y+h*.42+Math.sin(i*.72+1)*3.4,1.45]);if(i%2===0)out.push([u,y+h*.62+r()*6,1.15]);if(i%3===0)out.push([u+1,y+h*.9+r()*2,1]);}
 return out;})();
// The hedge is planted in lengths, so a car takes out the bit it went through.
const LENGTHS=8,LONG=HEDGE.w/LENGTHS;
for(let i=0;i<LENGTHS;i++){
 const x=HEDGE.x+i*LONG,first=i===0,end=i===LENGTHS-1,u=x-(first?12:0),wide=LONG+(first?12:0)+(end?12:0);
 item('hedge',x+LONG/2,HEDGE.y+HEDGE.h*.6,22,HEDGE.h*.42,c=>{
  const off=!!c.bent?.off;
  c.save();c.beginPath();c.rect(u,HEDGE.y-14,wide+.3,HEDGE.h+30);c.clip();
  c.fillStyle='#22383d38';c.beginPath();c.roundRect(HEDGE.x+3,HEDGE.y+8,HEDGE.w+4,HEDGE.h+3,8);c.fill();
  c.drawImage(hedgeArt(),HEDGE.x-12,HEDGE.y-12,HEDGE.w+24,HEDGE.h+26);
  if(cover.depth>.1){c.globalAlpha*=clamp((cover.depth-.1)*1.3);c.fillStyle='#c5d6e2';c.beginPath();c.roundRect(HEDGE.x-3,HEDGE.y-7,HEDGE.w+6,13,6);c.fill();c.fillStyle='#f7fbfe';c.beginPath();c.roundRect(HEDGE.x-2,HEDGE.y-8,HEDGE.w+4,11,6);c.fill();}
  c.restore();
  // The lit hedge glows green from inside, as it does in life.
  if(!off)shine(c,x+LONG/2,HEDGE.y+15,'#5f8f3e',.3,22);
  hedgeBulbs.forEach(([a,b,r],k)=>{if(a>=x&&a<x+LONG)bulb(c,a,b,k%5?W:'#ffc978',k,k%6?'steady':'twinkle',r,3.9);});
 },{span:LONG-16});
}
function drawHome(c,b,g){
 const {x,y}=b;
 // The oriel: a white tree, thick with warm lights.
 c.save();c.beginPath();c.rect(x+60,y+186,28,20);c.clip();box(c,x+59,y+185,30,22,'#5b4a3a',0);c.globalAlpha=.5;box(c,x+59,y+185,30,22,'#ffce85',0);c.restore();
 firTree(c,x+74,y+207,21,{body:'#e9e6dd',light:'#ffffff',bulbs:[W],n:24,pattern:'twinkle',top:W,glow:3.6,pot:false});
 shine(c,x+74,y+197,'#ffb95e',.55,30);
 c.fillStyle='#eee9d6';for(const u of [68,80])c.fillRect(x+u,y+186,1.2,20);
 wreath(c,x+195,y+154,5);
 // Red LEDs, eaves to doorstep, up the right-hand side.
 string(c,[[x+222,y+172],[x+225,y+132],[x+225,y+70],[x+225,y+6]],[R],'steady',{gap:7,sag:0,r:1.8,glow:8,wire:'#4a2a2c'});
 string(c,[[x+226,y+6],[x+212,y+2]],[R],'steady',{gap:5.6,sag:0,r:1.7,glow:10,wire:'#4a2a2c'});
}
{const b=BUILDINGS.find(b=>b.id==='grandma');for(const [u,n] of [[224,16],[254,14]]){const x=b.x+u,y=b.y+b.h+4;item('strand',x,y,16,14,c=>{for(let k=0;k<n;k++){const a=k*2.4,q=Math.sqrt(k)*6;bulb(c,x+Math.cos(a)*q,y+Math.sin(a)*q*.8,[Y,W][k%2],k,'twinkle',1.4,8);}});}}
function drawGrandma(c,b){
 const {x,y,w,h}=b;
 string(c,[[x+2,y+h-58],[x+w-2,y+h-58]],[R,W,G,W],'twinkle',{gap:7});
 string(c,[[x+104,y+h-10],[x+104,y+h-36],[x+130,y+h-42],[x+156,y+h-36],[x+156,y+h-10]],[W],'steady',{gap:5,sag:0,r:1.3,glow:7});
 wreath(c,x+130.5,y+h-2,4);
 c.save();c.globalAlpha=.9;firTree(c,x+192,y+h-31,19,{bulbs:MIX,n:14,glow:5,pot:false});c.restore();
}

// ---- Shops and streets --------------------------------------------------------
const SHOPS={bakery:[W,O],subShop:[K,P],chippy:[T,B],barber:[R,C,B],library:[W],pub:[R,Y,G],market:[B,R,Y],nightMarket:[C,B],wildward:[G,W,R],garage:[Y],police:[B,C],school:[R,G,Y],church:[W]};
const shops=BUILDINGS.filter(b=>SHOPS[b.id]);
const doors=Object.entries(INTERIORS).filter(([id])=>!['cave','home','grandma','farm-office','hiroji'].includes(id)).map(([,r])=>r.door);
// Lights over the High Street, fixed between the kerbs.
const spans=[3905,4005,4210,4330,4450,4570,4700,4815].map((x,i)=>{let a=1700,b=1700;while(!(!onRoad(x,a,6))&&a>1540)a-=2;while(onRoad(x,b,6)&&b<1880)b+=2;return {x,a:a-7,b:b+7,i};});
export const HIGH_STREET_SPANS=spans;
for(const s of spans)s.posts=[s.a,s.b].map(y=>item('mast',s.x,y,26,5,c=>{
 c.fillStyle='#25343f30';c.fillRect(s.x+2,y-18,4,22);box(c,s.x-2.4,y-24,4.8,27,'#3f5160');box(c,s.x-4,y+1,8,4,'#334350');for(let k=0;k<4;k++)box(c,s.x-2.4,y-22+k*6,4.8,2.4,k%2?'#f4efe4':'#c8353d',0);
}));
// The top of a leaning post, so the string leans with it.
function tip(g,d,still){
 const s=g.scenery.states.get(d);if(!s)return {x:d.x,y:d.y-24,off:false};
 const lean=Math.min(.8,s.damage*.66+.034)+(still?0:s.swing*Math.sin(s.age*21)*Math.exp(-s.age*3.8)),f=s.flash??9;
 return {x:d.x+s.dx*lean*24,y:d.y-24+s.dy*lean*14,off:s.failed||!still&&f<.32+s.damage*.9&&Math.sin(f*59)+Math.sin(f*32)<-.18,down:s.broken};
}
function overStreet(c,g,{x,a,b,i,posts}){
 const p0=tip(g,posts[0],calm),p1=tip(g,posts[1],calm),down=p0.down||p1.down;
 if(down){
  // One post gone: the whole string is on the tarmac, dead, still tied to the other.
  const from=p0.down?p1:p0,far=p0.down?a+14:b-14,q=[];if(p0.down&&p1.down)from.y+=24;
  for(let k=0;k<=12;k++){const u=k/12;q.push([from.x+Math.sin(u*9+i)*13*u,from.y+(far-from.y)*u*.86+Math.sin(u*Math.PI)*9]);}
  c.bent={y:0,dx:0,dy:0,off:true};string(c,q,[W],'steady',{gap:6.4,sag:0,r:2,wire:'#293944'});
  for(const k of [3,6,9]){const [u,v]=q[k];c.save();c.translate(u,v);c.rotate(k*1.9+i);c.scale(1,.7);c.fillStyle='#8b7d58';if(i%2)flake(c,0,0,k===6?13:8,'#a9bac6');else star(c,0,0,k===6?12:7,'#b99a48');c.restore();}
  c.bent=null;return;
 }
 if(p0.off||p1.off)c.bent={y:0,dx:0,dy:0,off:true};
 const mid=(a+b)/2,pal=[[W],[R,W],[W],[B,C],[W],[G,W],[W],[Y,O]][i];
 const p=[];for(let k=0;k<=12;k++){const t=k/12;p.push([p0.x+(p1.x-p0.x)*t+Math.sin(t*Math.PI)*9,p0.y+(p1.y-p0.y)*t]);}
 string(c,p,pal,i%2?'swap':'twinkle',{gap:6.4,sag:0,r:2,glow:6.2,wire:'#293944'});
 for(const t of [.25,.75]){const u=x+Math.sin(t*Math.PI)*9,v=a-24+(b-a)*t;if(i%2)flake(c,u,v,9,C);else star(c,u,v,7,Y,i,'steady',13);}
 const u=x+9,v=mid-24;
 if(i%4===0)star(c,u,v,14,W,0,'pulse',27);
 else if(i%4===1){flake(c,u,v,16,'#f2f8ff');dot(c,u,v,3,'#fff');}
 else if(i%4===2){// A bell.
  poly(c,[[u-10,v+7],[u-7,v-5],[u,v-12],[u+7,v-5],[u+10,v+7]],'#f0b63d');box(c,u-12,v+6,24,3.6,'#ffd873',2);dot(c,u,v+12,2.8,'#ffe9a8');shine(c,u,v,Y,.9,30);}
 else{for(let k=0;k<8;k++){const q=k*TAU/8;dot(c,u+Math.cos(q)*9,v+Math.sin(q)*9,4,'#2c6a49');}for(let k=0;k<10;k++){const q=k*TAU/10;bulb(c,u+Math.cos(q)*10,v+Math.sin(q)*10,k%2?R:W,k,'swap',1.8,10);}poly(c,[[u,v+9],[u-8,v+5],[u-8,v+14]],'#c8353d');poly(c,[[u,v+9],[u+8,v+5],[u+8,v+14]],'#dc474f');}
 c.bent=null;
}
// The council's lamp-post motifs, one post in three.
const order=new Map(poles.map((p,i)=>[p,i]));
export function motif(c,p){
 const i=order.get(p);if(i===undefined||!p.post&&i%3)return;
 const x=p.post?p.x:p.px,y=(p.post?p.y+26:p.py)-15,k=i%4;
 if(k===0)star(c,x+7,y,5,W,i,'steady',14);else if(k===1)flake(c,x+7,y,6.5,C);
 else if(k===2)firTree(c,x+8,y+7,14,{bulbs:[W],n:6,glow:5,pot:false,body:'#2f7a55',light:'#49a575'});
 else{c.strokeStyle=R;c.lineWidth=2;c.beginPath();c.arc(x+7,y,4,0,TAU);c.stroke();for(let q=0;q<6;q++)bulb(c,x+7+Math.cos(q*TAU/6)*4,y+Math.sin(q*TAU/6)*4,q%2?W:R,q,'steady',1.2,7);}
}
export const TOWN_TREES=winter?[{x:5400,y:2090,r:44,height:190,christmas:true,t:.5},{x:3530,y:1925,r:33,height:120,christmas:true,t:.5}]:[];
if(TOWN_TREES.length)for(const [u,v,s,p,q] of [[-38,10,17,'#b8323b','#f2d68a'],[18,13,14,'#2f6f55','#f3efe4'],[-17,17,12,'#3b5f9c','#e8b84c']]){const t=TOWN_TREES[0],x=t.x+u,y=t.y+v;item('gift',x+s/2,y+s/2,8,s*.55,c=>gift(c,x,y,s,p,q));}
export function townTree(c,t){
 const lean=t===TOWN_TREES[0];
 c.save();c.fillStyle='#1d303a38';c.beginPath();c.ellipse(t.x+14,t.y+8,t.height*.34,t.height*.12,0,0,TAU);c.fill();c.restore();
 firTree(c,t.x,t.y+8,t.height,{bulbs:lean?[W,W,R,W,Y]:[C,B,C],n:lean?110:64,snow:cover.depth,top:Y,pattern:'twinkle',glow:lean?7.5:6.5});
 // Garlands wind round it.
 const h=t.height;for(let k=0;k<4;k++){const y=t.y+8-h*(.17+k*.19),half=h*(.27-k*.058);c.strokeStyle=lean?'#e7c25a':'#e6eef5';c.lineWidth=2.2;c.beginPath();c.moveTo(t.x-half,y-h*.03);c.quadraticCurveTo(t.x,y+h*.075,t.x+half,y-h*.045);c.stroke();}
}

const seen=(b,a,m=90)=>b.x-m<a.right&&b.x+(b.w||0)+m>a.left&&b.y-m<a.bottom&&b.y+(b.h||0)+m>a.top;
// On the ground and on the walls: under everybody's feet and wheels.
export function drawYards(c,g,area){
 if(!winter)return;
 for(const b of BUILDINGS){if(b.id==='home'&&seen(b,area))drawHome(c,b,g);else if(b.id==='grandma'&&seen(b,area))drawGrandma(c,b);}
 homes.forEach((b,n)=>{if(seen(b,area,100))drawHouse(c,b,n);});
 for(const p of doors)if(p.x>area.left&&p.x<area.right&&p.y>area.top&&p.y<area.bottom)wreath(c,p.x,p.y-31,4.6);
 // Along a broken string the unbroken lengths hang there unlit.
 const known=g.scenery.states.size;
 for(const d of DECOR)if((!d.when||d.when())&&d.x>area.left-60&&d.x<area.right+60&&d.y>area.top-40&&d.y<area.bottom+60)sceneryLayer(c,g.scenery,d,ctx=>{
  const dead=known&&d.group&&!ctx.bent&&d.group.some(k=>failed(g,k));if(dead)ctx.bent={y:0,dx:0,dy:0,off:true};d.paint(ctx);if(dead)ctx.bent=null;});
}
// Above the traffic, below the weather.
export function drawOverhead(c,g,area){
 if(!winter)return;
 for(const b of shops)if(seen(b,area)){
  const pal=SHOPS[b.id],{x,y,w,h}=b;
  if(b.type==='church'){const mx=x+w/2;string(c,[[mx-31,y+67],[mx,y+22],[mx+31,y+67]],[W],'steady',{gap:6,sag:0,r:1.5});star(c,mx,y+8,8,W,0,'pulse',30);string(c,[[x+22,y+h-10],[x+w-22,y+h-10]],[W],'steady',{gap:8,drop:2});continue;}
  const top=['garage','police','school','library'].includes(b.id)?h-52:h-36;
  string(c,[[x-2,y+top],[x+w+2,y+top]],pal,shops.indexOf(b)%2?'swap':'twinkle',{gap:9,sag:3.2,r:2,glow:11,drop:b.id==='library'||b.id==='bakery'?2:0});
  if(!['garage','police','school'].includes(b.id))string(c,[[x+7,y+top],[x+7,y+8],[x+w-7,y+8],[x+w-7,y+top]],pal,'steady',{gap:14,sag:0,r:1.8,glow:10});
 }
 for(const s of spans)if(s.x>area.left-40&&s.x<area.right+40&&s.b>area.top&&s.a-40<area.bottom)overStreet(c,g,s);
}
// ---- Indoors ------------------------------------------------------------------
// Somebody has put a hat on it. It is only felt, so the top half has flopped over.
function santaHat(c,x,y){
 c.save();c.translate(x,y);c.rotate(-.07);c.lineJoin='round';c.lineCap='round';
 const cap=()=>{c.beginPath();c.moveTo(-9.5,0);c.bezierCurveTo(-9,-9,-6.5,-17,.5,-18.5);c.bezierCurveTo(9,-20,17.500,-13,19.300,3);c.lineTo(15,3.600);c.bezierCurveTo(14.200,-4,12,-8,8.600,-9.200);c.bezierCurveTo(9.3,-6,9.6,-3,9.5,0);c.closePath();};
 c.save();c.translate(1.4,1.8);cap();c.fillStyle='#1b2a2440';c.fill();c.restore();
 cap();c.fillStyle='#c8242f';c.fill();c.save();cap();c.clip();
 c.fillStyle='#e04a4c';c.beginPath();c.moveTo(-9,0);c.bezierCurveTo(-8,-9,-5,-15,.5,-17.5);c.bezierCurveTo(-3,-12,-4.500,-6,-4.500,0);c.fill();
 c.fillStyle='#97161f';c.beginPath();c.moveTo(3,-13.500);c.bezierCurveTo(8.500,-13.500,14,-8,15.600,3.500);c.lineTo(8,0);c.lineTo(8.400,-8);c.closePath();c.fill();
 c.strokeStyle='#97161f';c.lineWidth=.9;for(const [a,b,d,e,f,g] of [[-1,-11,2,-13.500,7,-12.500],[1,-6.500,4,-8,7.500,-7.500]]){c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(d,e,f,g);c.stroke();}c.restore();
 cap();c.strokeStyle='#7d1119';c.lineWidth=.7;c.stroke();
 box(c,-11.800,-2.200,23.600,6.600,'#c9cfd2',3.300);box(c,-11.800,-3,23.600,6.200,'#fbfaf5',3.100);for(let i=0;i<7;i++)dot(c,-9.600+i*3.200,i%2?-1.700:1.200,1.900,i%2?'#ffffff':'#eef0ee');
 dot(c,18,6.800,4.500,'#c9cfd2');dot(c,17.600,6,4.300,'#fbfaf5');dot(c,16.400,4.800,1.700,'#ffffff');c.restore();
}
export function indoorTree(c,x,y,id){
 if(id==='home'){
  // The proper one: green, and every single thing in the box is on it.
  const h=92;c.fillStyle='#2b2a3a30';c.beginPath();c.ellipse(x+3,y+4,33,9,0,0,TAU);c.fill();firTree(c,x,y,h,{bulbs:MIX,n:40,glow:9,top:null});
  c.lineCap='round';for(const [k,half] of [[.16,25],[.33,19.5],[.5,14.5],[.67,9]]){const v=y-h*k,sag=half*.3;for(const [ink,w,dash] of [['#b98a2c',3.4,[]],['#f3d679',2.2,[]],['#fff6cf',1.3,[1.4,3.2]]]){c.strokeStyle=ink;c.lineWidth=w;c.setLineDash(dash);c.beginPath();c.moveTo(x-half,v-3);c.quadraticCurveTo(x-half*.1,v+sag+3,x+half,v-5);c.stroke();}}c.setLineDash([]);
  for(const [u,v,r,ink] of [[-20,.13,3.4,'#c9303c'],[-6,.1,3.6,'#3f78c2'],[10,.13,3.4,'#d9a62e'],[21,.15,3.1,'#8c4bb0'],[-13,.28,3.2,'#d9a62e'],[1,.25,3.4,'#c9303c'],[14,.31,3,'#3f78c2'],[-8,.43,3,'#8c4bb0'],[6,.42,3,'#d9a62e'],[-4,.59,2.7,'#c9303c'],[6,.62,2.5,'#3f78c2'],[0,.76,2.4,'#d9a62e']]){const X=x+u,Y0=y-h*v;dot(c,X+.6,Y0+.9,r,'#12281e55');dot(c,X,Y0,r,ink);dot(c,X-r*.3,Y0-r*.35,r*.36,'#ffffffc8');box(c,X-.8,Y0-r-1.4,1.6,1.8,'#e6cf87',0);}
  santaHat(c,x,y-h*.93);
  gift(c,x-30,y-4,14,'#3a8f95','#f2efe2');gift(c,x+13,y-2,13,'#b8323b','#f2d68a');gift(c,x-12,y+2,11,'#e4d9c4','#b8323b');gift(c,x+3,y+4,9,'#5a4a8c','#f2d68a');
 }
 else{firTree(c,x,y,58,{bulbs:MIX,n:36,glow:9});gift(c,x+8,y-2,12,'#7a4b86','#f2d68a');gift(c,x-19,y-1,10,'#2f6f55','#f3efe4');}
}
const plain=['cave','police','farm-office'];
export function drawPaperChains(c,id,room){
 if(!winter||plain.includes(id))return;
 string(c,[[26,25],[room.width-26,25]],id==='home'?[W]:id==='church'?[W]:MIX,'twinkle',{gap:15,sag:7,r:1.9,glow:10});
}
