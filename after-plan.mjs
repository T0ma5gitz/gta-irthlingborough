// Where everything was left. Geometry only: nothing in here draws, and nothing
// in here is random from one visit to the next.
import {W,H,roads,nodes,waters,isWater,surfaceAt,nearestRoad,onRoad} from './terrain.mjs?v=148';
import {blocked} from './world.mjs?v=169';
import {INTERIORS} from './interiors.mjs?v=169';
import {buildings} from './lighting.mjs?v=169';
import {poles} from './street-fixtures.mjs?v=148';
import {CROSS,NATURE,REC_PITCH} from './borough-layout.mjs?v=148';
import {riverAt,onBridge,bridgePoint,BRIDGE} from './east-plan.mjs?v=148';
import {inPlace} from './east-places.mjs?v=148';
import {trafficModels} from './traffic-models.mjs?v=151';
import {StaticGrid} from './frame-space.mjs?v=90';
const TAU=Math.PI*2,D=Math.PI/180;
export const rng=seed=>{let s=(Math.imul(seed|0,2654435761)^0x5bd1e995)>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};};
export const hash=(x,y,k=0)=>{let n=Math.imul(Math.floor(x)+k*977,73856093)^Math.imul(Math.floor(y)-k*331,19349663);n=Math.imul(n^(n>>>13),0x5bd1e995);return ((n^(n>>>15))>>>0)/4294967296;};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// How far it has got. Nothing at the far edges, a spot here and there in the
// streets, and no clean ground left at the Cross.
export const taint=(x,y)=>clamp(1-Math.hypot(x-CROSS.x,y-CROSS.y)/4300)**2.1;
// How badly each part of town came off, apart from that.
const ZONES=[[4320,1750,760,.85],[7020,2950,420,.8],[5780,2420,380,.72],[6750,4300,950,.74],[3480,850,520,.5],[7700,1250,420,.7],[9650,2050,620,.55],[9500,6350,760,.66],[11200,3300,1500,.42],[10900,420,560,.5],[5200,1900,720,.95]];
export const harm=(x,y)=>{let v=x<2400&&y<5740||y>5740&&x<7000?.12:.3;for(const [u,w,r,k] of ZONES)v=Math.max(v,k*clamp(1.5-Math.hypot(x-u,y-w)/r));return v;};

export const SIZES={...trafficModels,ambulance:{length:104,width:44},engine:{length:152,width:50},army:{length:132,width:50},coach:{length:192,width:50},patrol:{length:76,width:36},jeep:{length:80,width:40}};
const PAINT=['#7d8186','#b9b6aa','#3f5b74','#7f3f3c','#a08548','#33373d','#5d6b60','#8a7a6a','#9aa3a5'];

export function makeWorld(){
 const r=rng(41),pick=l=>l[Math.floor(r()*l.length)],things=[],fx=[],solids=[],used=new Map();
 const cell=(x,y)=>Math.floor(x/160)+','+Math.floor(y/160);
 const take=(x,y,q)=>{const k=cell(x,y);if(!used.has(k))used.set(k,[]);used.get(k).push([x,y,q]);};
 const room=(x,y,q)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)for(const [u,v,w] of used.get(cell(x+i*160,y+j*160))||[])if(Math.hypot(u-x,v-y)<q+w)return false;return true;};
 const doors=Object.values(INTERIORS).filter(a=>a.door).map(a=>a.door);
 const byDoor=(x,y,q)=>doors.some(d=>Math.hypot(d.x-x,d.y-y)<q+52);
 // Everything on the ground. z: 0 stains, 1 what it leaves, 2 litter, 3 big things, 4 overhead.
 const put=(k,x,y,o={})=>{const t={k,x,y,a:0,z:2,r:40,s:1,n:Math.floor(hash(x,y,7)*1e6),...o};things.push(t);return t;};
 const act=(k,x,y,o={})=>{const t={k,x,y,a:0,r:60,n:hash(x,y,3),...o};fx.push(t);return t;};
 const wall=(x,y,w,l,a,o={})=>{const s={x,y,a,hl:l/2,hw:w/2,cos:Math.cos(a),sin:Math.sin(a),e:Math.hypot(w,l)/2,...o};solids.push(s);return s;};
 const post=(x,y,q)=>solids.push({x,y,q,e:q});
 const corners=(x,y,a,l,w)=>[[0,0],[l/2,w/2],[l/2,-w/2],[-l/2,w/2],[-l/2,-w/2],[l/2,0],[-l/2,0]].map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]);
 function car(x,y,a,o={}){
  const model=o.model||pick(['standard','saloon','hatchback','suv','coupe','van','saloon','hatchback']),{length,width}=SIZES[model],q=Math.max(length*.46,30);
  if(!o.sure){if(!room(x,y,q)||byDoor(x,y,q)||corners(x,y,a,length,width).some(([u,v])=>blocked(u,v,3)))return null;}
  take(x,y,q);
  const t=put('car',x,y,{z:3,r:length*.75,a,model,length,width,color:o.color||pick(PAINT),...o});
  wall(x,y,t.rolled?width*.9:width-2,length-3,a,{tall:t.rolled?24:['van','boxvan','ambulance','engine','army','coach','trailer','lorry'].includes(model)?44:26,t});
  const at=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)];
  if(t.head)act('beam',...at(length/2-2,0),{a,r:260,car:t,weak:hash(x,y,9)>.5});
  if(t.hazard)act('hazard',x,y,{a,car:t,r:80});
  if(t.blues)act('blues',x,y,{a,car:t,r:150});
  if(t.alarm)act('alarm',x,y,{a,car:t,r:80});
  if(t.fire)act('fire',...at(length*.24,0),{size:t.fire,r:200,smoke:1});
  else if(t.smoke)act('smoke',...at(length*.28,0),{size:t.smoke,r:90});
  // What was thrown out of it, and the glass it stood in.
  if(t.glass&&!t.burnt)put('glass',...at(length*.2,width*.7),{z:0,r:30,s:1});
  if(t.burnt)put('scorch',x,y,{z:0,r:length*.9,s:length/70});
  if(t.boot){for(let i=0;i<3;i++)put(pick(['case','clothes','bag','case']),...at(-length/2-14-r()*22,(r()-.5)*44),{a:r()*TAU});}
  return t;
 }
 const mess=(x,y,spread,n,kinds)=>{for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r())*spread,u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;if(!blocked(u,v,4))put(pick(kinds),u,v,{a:r()*TAU});}};
 const goo=(x,y,size,o={})=>{put('goop',x,y,{z:1,r:size*1.6,size,...o});if(size>30)act('pulse',x,y,{size,r:size*1.6});};
 const hard=(k,x,y,w,l,a,o={})=>{wall(x,y,w,l,a,{tall:o.tall??20});take(x,y,Math.max(w,l)/2);return put(k,x,y,{a,z:3,r:Math.max(w,l),...o});};
 const reserve=(x,y,q)=>take(x,y,q);
 const along=(p,d,off)=>({x:p.x+Math.cos(p.a)*d-Math.sin(p.a)*off,y:p.y+Math.sin(p.a)*d+Math.cos(p.a)*off,a:p.a});
 const near=(x,y)=>{const q=nearestRoad({x,y});return {x:q.x,y:q.y,a:q.a,w:q.road.width};};

 // ---- The Cross -----------------------------------------------------------
 const cx=CROSS.x,cy=CROSS.y;
 put('heart',cx,cy+6,{z:1,r:330,size:210});act('heart',cx,cy,{r:420,size:200});
 put('crown',cx,cy-4,{z:4,r:210});
 for(let i=0;i<15;i++){const a=i/15*TAU+.2+r()*.2,l=230+r()*340;put('veins',cx+Math.cos(a)*62,cy+Math.sin(a)*58,{z:1,a,r:l*1.25,size:l});}
 for(let i=0;i<34;i++){const a=r()*TAU,d=110+Math.pow(r(),.8)*520,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.92;if(!blocked(x,y,8))goo(x,y,13+(1-d/640)*34*r()+6);}
 for(let i=0;i<30;i++){const a=r()*TAU,d=190+r()*460,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(!onRoad(x,y,8)&&!blocked(x,y,22)&&room(x,y,22)){put('sacs',x,y,{z:3,r:46,size:9+r()*9});post(x,y,13);take(x,y,22);act('motes',x,y,{r:90});}}
 // What was meant to hold it in.
 car(5060,1688,.42,{model:'army',sure:true,open:1,goop:.7});car(5352,2068,-2.2,{model:'army',sure:true,goop:.8,glass:1});
 car(5006,2010,2.5,{model:'patrol',sure:true,blues:1,open:3,goop:.5});car(5420,1770,.1,{model:'ambulance',sure:true,open:4,goop:.7,hazard:1});
 for(const [x,y,a] of [[4906,1742,1.4],[4914,1888,1.75],[5390,1716,-.5],[5090,2170,.1],[5330,2166,-.15],[5126,1628,-.35]])hard('barrier',x,y,16,62,a+Math.PI/2);
 for(const [x,y] of [[4962,1650],[5500,1926]]){hard('tent',x,y,86,112,.06,{tall:34,r:100});put('tentTop',x,y,{z:4,a:.06,r:100,torn:1});}
 for(const [x,y,a] of [[4936,1700,0],[5478,1836,2.9],[5120,2212,-1.2]]){post(x,y,12);put('flood',x,y,{z:4,a,r:90,dead:a>2});if(a<2)act('floodlight',x,y,{a:Math.atan2(cy-y,cx-x),r:330});}
 mess(4990,1690,120,16,['suit','mask','kit','bag','paper','crate','cone']);mess(5440,1990,120,14,['suit','mask','kit','stretcher','paper','bag']);
 put('hazardSign',4884,1690,{z:3});put('hazardSign',5482,1740,{z:3});put('hazardSign',5266,2190,{z:3});
 act('tape',4884,1790,{to:[4900,1862],r:120});act('tape',5392,1850,{to:[5420,1960],r:120});
 // The helicopter, just short of the police station.
 hard('heli',5690,1985,44,150,-.62,{r:190,tall:30});act('rotor',5690,1985,{a:-.62,r:170});act('smoke',5730,1955,{size:1.5,r:160});act('fire',5656,2011,{size:.7,r:160});put('scorch',5694,1987,{z:0,r:170,s:2.1});put('skid',5820,1895,{z:0,a:-.62+Math.PI,r:200,len:170,wide:30});take(5690,1985,125);
 mess(5700,1985,130,10,['panel','panel','glass','crate']);

 // ---- High Street ----------------------------------------------------------
 const high=[[3920,1660,.35,{open:3,boot:1}],[4040,1742,-.14,{model:'van',burnt:1,smoke:.8}],[4214,1664,Math.PI-.5,{glass:1}],[4330,1738,.1,{model:'hatchback',hazard:1,open:1}],[4440,1660,Math.PI+.2,{model:'suv',color:'#3f5b74',glass:1}],[4560,1744,-.45,{model:'coupe',rolled:1}],[4705,1664,2.75,{model:'patrol',blues:1,open:1}],[4806,1752,.3,{burnt:1,fire:.9}]];
 for(const [x,y,a,o] of high)car(x,y,a,{sure:true,...o});
 car(3560,1738,.05,{sure:true,model:'coach',open:1,glass:1,rolled:0});
 // Somebody stopped here for one last shop: it never left.
 car(3985,2105,.05,{sure:true,model:'boxvan',color:'#8b8f8a',boot:1,open:3});mess(3890,2110,70,12,['tin','box','crate','bread']);
 for(const b of buildings)if(['bakery','barber','library','chippy','pub','subShop','nightMarket'].includes(b.id)){mess(b.x+b.w/2,b.y+b.h+22,b.w*.5,11,['glass','bag','paper','tin','clothes','board','box','paper']);}
 put('trolley',4130,1766,{z:3,a:.7,full:1});post(4130,1766,9);put('trolley',4470,1772,{z:3,a:2.2,fallen:1});put('vending',4205,1640,{z:3,a:1.5});wall(4205,1640,18,32,1.5);
 act('deer',4105,1700,{r:60,calm:1});

 // ---- Aldi ------------------------------------------------------------------
 for(const [x,y,a,o] of [[6910,3070,1.5,{open:3,boot:1}],[6994,3064,1.62,{model:'hatchback'}],[7150,3072,1.4,{boot:1,model:'suv',open:1}],[7180,3200,.5,{glass:1}],[7034,3196,-.28,{model:'van',color:'#b9b6aa',open:3,hazard:1}],[6906,3190,2.6,{burnt:1,smoke:.7}],[6830,2640,-.35,{model:'lorry',color:'#3f5b74'}]])car(x,y,a,{sure:true,...o});
 for(let i=0;i<15;i++){const x=6890+r()*330,y=3030+r()*215;if(room(x,y,13)&&!byDoor(x,y,0)){put('trolley',x,y,{z:3,a:r()*TAU,full:r()>.55,fallen:r()>.6});take(x,y,14);post(x,y,8);}}
 mess(7050,3050,130,34,['tin','tin','box','bread','bag','paper','glass','tin','bottle','clothes']);put('pushchair',7122,3034,{z:3,a:1.1,fallen:1});put('shutter',7050,3012,{z:2});
 hard('barrier',6816,3120,16,62,1.5);

 // ---- Junctions, and the ways in and out --------------------------------------
 const checkpoint=(x,y,a,{flip=1,big=false}={})=>{const p={x,y,a};
  // One half still shut, the other dragged round out of the way by whoever came through.
  for(const [d,o,k,turn] of [[0,-40,0,0],[26,68,0,1.15],[10,-114,1,0],[10,116,1,0]]){const q=along(p,d,o*flip);if(!k||!blocked(q.x,q.y,10))hard(k?'sandbags':'barrier',q.x,q.y,k?24:16,k?66:58,a+Math.PI/2+turn*flip);}
  const t=along(p,96,-32*flip);car(t.x,t.y,a+.3*flip,{model:'army',sure:true,open:1,head:big});
  const s=along(p,-70,70*flip);put('roadSign',s.x,s.y,{z:3,a:0});post(s.x,s.y,13);act('sign',s.x,s.y-34,{r:90,text:pick([['ROAD','CLOSED'],['STAY','INDOORS'],['TURN','BACK']])});
  for(const o of [-118,118]){const q=along(p,56,o);if(!blocked(q.x,q.y,14)){post(q.x,q.y,11);put('flood',q.x,q.y,{z:4,a:r()*TAU,r:90,dead:o<0});if(o>0)act('floodlight',q.x,q.y,{a:Math.atan2(p.y-q.y,p.x-q.x),r:330,sick:1});const e=along(p,92,o);if(!blocked(e.x,e.y,14)){hard('generator',e.x,e.y,26,38,a);act('hum',e.x,e.y,{r:60});}}}
  for(let i=0;i<5;i++){const q=along(p,-30-r()*90,(r()-.5)*150);put('cone',q.x,q.y,{a:r()*TAU,fallen:r()>.35});}
  const u=along(p,-16,-64),v=along(p,-16,64);act('tape',u.x,u.y,{to:[v.x,v.y],torn:1,r:130});
  const w=along(p,40,-92*flip);put('hazardSign',w.x,w.y,{z:3});};
 {let p=near(7630,1430);checkpoint(p.x,p.y,p.a,{big:true});p=near(3100,2250);}
 {const p=near(2300,3325);checkpoint(p.x,p.y,p.a,{flip:-1});}
 {const p=near(7070,3590);checkpoint(p.x,p.y,p.a);}
 {const p=near(10330,1400);checkpoint(p.x,p.y,p.a,{flip:-1});}
 const pile=(x,y,list)=>{for(const [dx,dy,a,o={}] of list)car(x+dx,y+dy,a,{sure:!blocked(x+dx,y+dy,20),...o});};
 pile(3100,1700,[[-34,-36,.7,{glass:1}],[34,-48,2.2,{glass:1,smoke:.6}],[-62,40,-.3,{model:'van',open:1,hazard:1}]]);
 pile(3100,2700,[[24,-40,.4,{model:'lorry',color:'#7f3f3c',glass:1}],[-52,-34,1.1,{glass:1,rolled:1}],[60,44,-.15,{open:3}]]);
 pile(3800,2200,[[30,30,.9,{glass:1,alarm:1}],[-34,-52,1.3,{model:'suv',open:1}]]);
 pile(6630,2640,[[-44,-30,.2,{glass:1}],[36,-40,2.7,{model:'suv',glass:1}],[-20,46,.2,{burnt:1,fire:.7}]]);
 pile(5200,3450,[[-40,-34,.5,{glass:1}],[40,-26,2.8,{model:'van',glass:1}],[74,38,.1,{model:'engine',open:1,blues:1}]]);
 pile(6970,1120,[[-70,46,-.4,{model:'suv',boot:1,open:3}],[40,-30,.7,{glass:1}]]);
 pile(2430,4220,[[30,-34,-.9,{open:1}],[-54,26,.3,{glass:1,hazard:1}]]);
 pile(2570,3070,[[44,-36,-.6,{model:'caravan'}],[-20,38,.25,{open:3,boot:1}]]);
 pile(9850,3950,[[-30,-36,1.2,{glass:1}],[44,20,1.9,{model:'van',rolled:1}]]);
 pile(10130,4750,[[-34,20,1.5,{model:'pickup',open:1,head:1}]]);
 // Buses waiting to leave, in a line that never moved.
 for(const [d,o] of [[190,-34],[400,-36],[610,-31]]){const p=bridgePoint(d,o);car(p.x,p.y,BRIDGE.angle+(hash(d,o)-.5)*.05,{model:'coach',sure:true,open:1,glass:d>300,color:['#7d8186','#8a7a6a','#5d6b60'][Math.floor(d/210)%3],head:d===610});}
 for(const [d,o,a,x] of [[800,-30,.5,{open:3,boot:1}],[935,34,2.9,{glass:1}],[86,-38,-.2,{open:1}]]){const p=bridgePoint(d,o);car(p.x,p.y,BRIDGE.angle+a,{sure:true,...x});}

 // ---- Police, school, prison, power ------------------------------------------
 for(const [x,y,a,o] of [[5600,2460,.9,{blues:1,open:1}],[5874,2480,2.3,{open:3,glass:1}],[6010,2610,1.5,{}]])car(x,y,a,{model:'patrol',sure:true,...o});
 for(const [x,y] of [[5560,2428],[5640,2422],[5860,2424]])hard('sandbags',x,y,24,66,Math.PI/2,{});
 mess(5760,2480,150,16,['paper','suit','box','cone','glass','mask','crate']);
 hard('tent',3330,1060,86,112,0,{tall:34,r:100});put('tentTop',3330,1060,{z:4,r:100});car(3560,1052,.1,{model:'ambulance',sure:true,open:4,blues:1});put('stretcher',3480,1072,{z:3,a:.2});put('wheelchair',3628,1098,{z:3,a:.6});post(3628,1098,8);mess(3440,1060,150,14,['suit','mask','kit','paper','bag','crate']);
 for(const [x,y] of [[3190,1010],[3260,1010]])hard('crates',x,y,40,46,0);
 for(const [x,y,a,o] of [[9560,6080,1.7,{model:'army',open:1,head:1}],[9660,6250,.4,{glass:1}],[9990,2130,.1,{model:'engine',open:1}]])car(x,y,a,{sure:true,...o});

 // ---- Small scenes -----------------------------------------------------------
 // The family car: packed, every door open, nobody in it.
 {const p=near(2850,3560),q=along(p,0,26);car(q.x,q.y,p.a+.22,{model:'suv',color:'#5d6b60',open:15,boot:1,sure:true,head:1});mess(q.x-20,q.y+30,46,6,['case','case','toy','clothes','seat','bag']);reserve(p.x,p.y,170);}
 // A bicycle, a street light that cannot make up its mind, and nothing else at all.
 reserve(2860,5185,430);reserve(3330,5350,140);put('bike',2976,5112,{z:3,a:.35});put('bag',3004,5120,{a:.8,school:1});
 // Half a snowman.
 put('snowman',2790,1595,{z:3,half:1});post(2790,1595,14);put('spade',2822,1606,{a:.5});put('toy',2764,1612,{a:1});put('toy',2812,1628,{a:2,ball:1});put('carrot',2802,1612,{a:.4});
 // Tea is still on the barbecue.
 {const b=buildings.find(b=>b.id==='house10');const x=b.x-48,y=b.y+b.h+18;put('bbq',x,y,{z:3});post(x,y,11);act('smoke',x,y-6,{size:.5,r:70,thin:1});put('chair',x-34,y+14,{z:3,a:.4});put('chair',x+26,y+30,{z:3,a:2.1,fallen:1});put('table',x-20,y+46,{z:3,a:.1,food:1});}
 // The tree they nearly got home.
 {const p=near(3300,4150);put('fir',p.x,p.y-8,{z:3,a:p.a+.5,r:110});reserve(p.x,p.y,90);put('bauble',p.x+44,p.y+22,{});put('bauble',p.x+52,p.y+30,{n:3});}
 // One window still lit upstairs.
 {const b=buildings.find(b=>b.id==='house5');for(const [dx,w] of [[44,58],[b.w/2,46],[b.w-44,58]])put('barricade',b.x+dx,b.y+b.h-20,{z:3,w});act('window',b.panes[0].x,b.panes[0].y,{w:b.panes[0].w,h:b.panes[0].h,r:90,steady:1});}
 // Straight on where the road went left.
 {const b=buildings.find(b=>b.id==='house16');car(b.x-14,b.y+88,.06,{sure:true,glass:1,head:1,smoke:.5,horn:1,color:'#7f3f3c'});act('horn',b.x,b.y+88,{r:80});put('rubble',b.x+14,b.y+84,{z:3,r:60});put('skid',b.x-50,b.y+84,{z:0,a:Math.PI+.06,len:120,r:140});}
 // Football practice.
 {const p=REC_PITCH;put('ball',p.x+65+22,p.y+p.h/2,{z:2});for(const [x,y] of [[.3,.3],[.34,.66],[.62,.4],[.7,.72]])put('clothes',p.x+p.w*x,p.y+p.h*y,{a:x*9,bib:1});put('bag',p.x+p.w*.5,p.y-16,{});put('bag',p.x+p.w*.53,p.y-14,{a:2});put('bottle',p.x+p.w*.56,p.y-12,{a:1});}
 // A picnic nobody finished.
 put('picnic',1700,2200,{z:3,a:.15,r:60});wall(1700,2200,44,64,.15);act('crows',1700,2190,{n2:4,r:40});
 // Something left the garden in a hurry, or came in.
 {const b=buildings.find(b=>b.id==='house0');for(let i=0;i<13;i++)put('foot',b.x+b.w+40+i*15,b.y+b.h-20+Math.sin(i*.6)*12+(i%2)*9,{z:0,a:.1,mud:1});put('fenceDown',b.x+b.w+22,b.y+b.h-22,{z:2,r:40});}
 // Grandma's close: boarded up from the inside, and tidy about it.
 reserve(4740,4700,260);
 // Two warm corners, a very long way from the Cross.
 const camp=(x,y,n=5)=>{act('fire',x,y,{size:.62,r:230,camp:1});put('brazier',x,y,{z:3});post(x,y,13);for(let i=0;i<n;i++){const a=i/n*TAU+.4,u=x+Math.cos(a)*62,v=y+Math.sin(a)*50;if(!blocked(u,v,12)){put(['chair','crates','chair','pallet','chair'][i%5],u,v,{z:3,a:a+Math.PI});post(u,v,11);}}};
 camp(980,3640);for(const [x,y,a] of [[1180,3470,.3],[1060,3560,1.4],[760,3640,-.2],[1270,3590,1.2]])hard('wallOfThings',x,y,26,92,a,{r:80});for(const [x,y] of [[900,3580],[1120,3690],[820,3720]])act('lantern',x,y,{r:150});put('washing',1120,3780,{z:3});act('washing',1120,3780,{r:90,w:120});car(1290,3720,.3,{model:'pickup',sure:true,color:'#5d6b60'});
 camp(11440,5960);for(const [x,y] of [[11250,5930],[11560,5930]])act('lantern',x,y,{r:150});for(const [x,y,a] of [[10850,5900,1.5],[10870,5990,1.3]])hard('wallOfThings',x,y,26,92,a,{r:80});
 act('tv',4730,4540,{r:60});

 // ---- The water ------------------------------------------------------------
 for(const [k,x,y,a,o] of [['dinghy',3180,6080,.4,{over:1}],['dinghy',5060,6420,2.2,{}],['rod',2960,6140,.9,{}],['tackle',2944,6158,0,{}],['chair',2926,6140,1.1,{}],['rod',4020,6160,1.5,{}],['tackle',4046,6150,0,{}],['chair',4060,6132,.8,{fallen:1}]])if(!isWater(x,y)||k==='dinghy')put(k,x,y,{z:3,a,...o});
 const afloat=(k,x,y,o={})=>act('float',x,y,{what:k,r:k==='narrowboat'?140:60,...o});
 for(const [k,x,y,a,o] of [['dinghy',2300,6320,.5,{over:1}],['plank',2050,6350,1],['plank',2600,6380,2.1],['barrel',1700,6400,0],['dinghy',4250,6430,2.4,{}],['plank',4520,6350,.2],['bottle',4400,6500,1],['barrel',4000,6420,0],['car',2760,6420,.6,{}]])if(isWater(x,y))afloat(k,x,y,{a,...o});
 for(const [k,y,u,a,o] of [['narrowboat',1900,.5,1.15,{}],['plank',1500,.3,.3],['barrel',2300,.6,0],['narrowboat',3250,.4,1.9,{low:1}],['plank',2800,.7,2],['car',4700,.45,1.2,{}],['dinghy',5400,.5,.8,{over:1}],['plank',6100,.3,1],['barrel',5900,.7,0],['plank',500,.4,.6],['dinghy',300,.6,2.2,{}]]){const q=riverAt(y);afloat(k,q.left+(q.right-q.left)*u,y,{a,...o});}
 for(let i=0;i<46;i++){const w=i%3?pick([[1400,2950,6150,6650],[3680,4820,6240,6700]]):null,y=w?w[2]+r()*(w[3]-w[2]):r()*H,q=riverAt(y),x=w?w[0]+r()*(w[1]-w[0]):q.left+r()*(q.right-q.left);if(!isWater(x,y)||!isWater(x+30,y)||!isWater(x-30,y))continue;if(i<11)put('slick',x,y,{z:1,r:60,size:18+r()*22});else act('ripple',x,y,{r:60});}
 for(const w of waters)for(let i=0;i<w.length;i+=3){const p=w[i];if(hash(p.x,p.y)>.45)put('reeds',p.x+(r()-.5)*14,p.y+(r()-.5)*14,{z:2,r:30});}

 // ---- Streets ---------------------------------------------------------------
 for(const road of roads){
  if(road.surface!=='road'||road.driveway||road.bridge)continue;const L=road.length,R=road.width/2;
  const spot=d=>{let i=0;while(i<road.points.length-2&&road.cumulative[i+1]<d)i++;const a=road.points[i],b=road.points[i+1],u=(d-road.cumulative[i])/(road.cumulative[i+1]-road.cumulative[i]||1);return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,a:Math.atan2(b.y-a.y,b.x-a.x)};};
  for(let d=40;d<L-20;){
   const p=spot(d),h=harm(p.x,p.y),t=taint(p.x,p.y),side=r()<.5?-1:1;
   d+=430-h*300+r()*(330-h*210);
   if(!room(p.x,p.y,60)||Math.hypot(p.x-cx,p.y-cy)<250)continue;
   const roll=r(),o={glass:r()<h,goop:r()<t*1.5?t:0,hazard:r()<.07,head:r()<.1};
   if(roll<.34){const q=along(p,0,side*(R+1));car(q.x,q.y,p.a+(r()-.5)*.28+(r()<.5?Math.PI:0),{...o,open:r()<.4?1+Math.floor(r()*3):0});}
   else if(roll<.62){const q=along(p,0,side*R*.5),a=p.a+side*(.35+r()*.6);if(car(q.x,q.y,a,{...o,open:r()<.6?3:0,boot:r()<.3}))put('skid',q.x-Math.cos(a)*36,q.y-Math.sin(a)*36,{z:0,a:a+Math.PI,len:110+r()*130,r:260,bend:-side*.5});}
   else if(roll<.76){for(let i=0;i<2+(h>.5);i++){const q=along(p,i*96,side*R*.5+(r()-.5)*7);car(q.x,q.y,p.a+(side<0?0:Math.PI)+(r()-.5)*.14,{...o,hazard:i===1&&r()<.4,head:i===0&&r()<.3,open:r()<.5?1+Math.floor(r()*3):0});}}
   else if(roll<.84){const q=along(p,0,side*R*.48);car(q.x,q.y,p.a+r()*TAU,{burnt:1,smoke:r()<.45?.6:0});}
   else if(roll<.9){const q=along(p,0,side*R*.5);car(q.x,q.y,p.a+side*.3,{...o,rolled:1,glass:1});}
   else{const q=along(p,0,side*(R+30));if(!onRoad(q.x,q.y,0)){const c=car(q.x,q.y,p.a+side*.9,{...o,glass:1,smoke:.4});if(c)put('fenceDown',q.x+Math.cos(c.a)*44,q.y+Math.sin(c.a)*44,{a:c.a,r:40});}}
  }
  for(let d=10;d<L;d+=34+r()*52){
   const p=spot(d),h=harm(p.x,p.y),t=taint(p.x,p.y),off=(r()*2-1)*R*.86,q=along(p,0,off),roll=r();
   const open=isWater(q.x,q.y)?0:1;if(!open)continue;
   if(roll<.3+h*.16)put('crack',q.x,q.y,{z:0,r:60,size:22+r()*36,a:r()*TAU,weed:r()>.55});
   else if(roll<.5)put('puddle',q.x,q.y,{z:0,r:70,size:16+r()*34,a:p.a,ice:r()<.24});
   else if(roll<.56+h*.05)put('pothole',q.x,q.y,{z:0,r:34,size:9+r()*11});
   else if(roll<.66)put('skid',q.x,q.y,{z:0,a:p.a+(r()-.5)*.3,len:70+r()*150,r:230,bend:(r()-.5)*.6});
   else if(roll<.72)put('oil',q.x,q.y,{z:0,r:40,size:13+r()*20});
   else if(roll<.8+h*.1)put(pick(['paper','paper','bag','cone','tin','box','bottle','clothes','branch']),q.x,q.y,{a:r()*TAU,fallen:1});
   else if(roll<.93&&h>.5)put(pick(['glass','brick','paper','panel']),q.x,q.y,{a:r()*TAU});
   // Old snow, pushed aside by the last cars through and filthy since.
   const e=along(p,0,(r()<.5?-1:1)*(R+10+r()*9));if(!onRoad(e.x,e.y,3)&&!isWater(e.x,e.y)){if(r()<.5)put('bank',e.x,e.y,{z:0,a:p.a+(r()-.5)*.2,r:90,size:34+r()*50});else put('weeds',e.x,e.y,{z:2,r:22,size:7+r()*9});}
   if(r()<.1){const g=along(p,0,(r()<.5?-1:1)*(R-7));if(r()<.18&&room(g.x,g.y,20)){put('manhole',g.x,g.y,{z:0,r:34,open:1});act('steam',g.x,g.y,{r:60});}else{put('drain',g.x,g.y,{z:0,a:p.a,r:24});if(r()<t*2.2)put('goop',g.x,g.y,{z:1,r:26,size:7+t*12,drain:1});if(r()<.14)act('steam',g.x,g.y,{r:60});}}
   // And this. Hardly any out here; more and more of it the nearer you get.
   if(r()<t*.72){const s=5+r()*8+t*26*r(),kind=r();if(kind<.62)goo(q.x,q.y,s);else if(kind<.8)put('drag',q.x,q.y,{z:1,a:p.a+(r()-.5)*1.2,len:50+r()*90,r:150});else for(let i=0;i<7;i++){const f=along(p,i*17,off+(i%2?5:-5));put('foot',f.x,f.y,{z:1,a:p.a});}}
   if(t>.3&&r()<t*.34){const g=along(p,0,(r()<.5?-1:1)*(R+22));put('veins',g.x,g.y,{z:1,a:Math.atan2(cy-g.y,cx-g.x)+(r()-.5),r:140,size:50+t*90*r()});}
  }
 }
 // Two places the road has simply gone.
 for(const [x,y,size] of [[2452,2240,40],[6340,1440,38],[9010,1420,36],[6020,5160,38],[4560,2860,34]]){const p=near(x,y),q=along(p,0,p.w*.3);if(!room(q.x,q.y,20))continue;put('hole',q.x,q.y,{z:0,r:size*2,size});post(q.x,q.y,size*.86);take(q.x,q.y,size+44);for(let i=0;i<3;i++){const a=i*2.1+.5;put('cone',q.x+Math.cos(a)*(size+18),q.y+Math.sin(a)*(size+18),{a,fallen:i===1});}}

 // ---- Houses, shops and everything with a front door ------------------------------
 const FIX={home:{},homeGarage:{},grandma:{board:1,hedge:1},grandmaGarage:{},house5:{board:1,roof:1},house10:{},house16:{broken:1,roof:1,door:1},house6:{burnt:1,broken:1,fire:0,roof:1},house11:{door:1,broken:1,lit:0},house0:{door:1},house13:{broken:1,slime:1,door:1,roof:1},house17:{broken:1,slime:.6,board:0},house18:{burnt:1,broken:1,fire:.8,roof:1},house20:{board:1},church:{candle:1},'works-garage':{burnt:1,broken:1,fire:1.25,roof:1,hit:1},'works-foundry':{burnt:1,broken:1,fire:.9,roof:1,hit:1},'works-machine-shop':{broken:1,roof:1,door:1,hit:1},'works-east-warehouse':{burnt:1,broken:1,fire:1.1,roof:1,hit:1},'works-office':{broken:1,roof:1,burnt:1,hit:1},'power-store':{burnt:1,broken:1,fire:.9,roof:1,hit:1},truck:{},'farm-cottage':{},'farm-barn':{}};
 const state=new Map();
 for(const b of buildings){
  const h=harm(b.x+b.w/2,b.y+b.h/2),t=taint(b.x+b.w/2,b.y+b.h/2),q=rng(Math.floor(hash(b.x,b.y,5)*1e9)),type=b.type||b.kind,home=type==='house'||type==='cottage'||b.id==='home'||b.id==='grandma',roll=q();
  const s=FIX[b.id]||{broken:roll<h*.95,board:q()<.28+h*.2,door:q()<h*.8,roof:q()<.25+h*.35,burnt:q()<h*.22,slime:t>.34?t:0};
  s.h=h;s.t=t;state.set(b.id,s);
  if(s.burnt){put('soot',b.x+b.w/2,b.y+b.h/2,{z:1,r:b.w,b});if(s.fire)act('fire',b.x+b.w*.62,b.y+b.h*.4,{size:s.fire,r:230,smoke:1.4});else if(q()<.6)act('smoke',b.x+b.w*.6,b.y+b.h*.3,{size:1.1,r:130});}
  // The estate went up before anybody could do anything about it.
  if(s.hit){for(let i=0;i<4;i++){const u=b.x+q()*b.w,v=b.y+b.h*.2+q()*b.h*.5;put('caved',u,v,{z:1,r:70,size:20+q()*26});}for(let i=0;i<4;i++){const e=i<2?i?b.x+b.w+20:b.x-20:b.x+q()*b.w,v=i<2?b.y+q()*b.h:b.y+b.h+22;if(!onRoad(e,v,20)&&!byDoor(e,v,20))put('rubble',e,v,{z:1,r:60});}mess(b.x+b.w/2,b.y+b.h+46,b.w*.6,12,['panel','brick','brick','box','panel','tin','crate']);act('spark',b.x+b.w*.2,b.y+b.h*.3,{r:120});put('scorch',b.x+b.w*.5,b.y+b.h+40,{z:0,r:170,s:2});act('smoke',b.x+b.w*.3,b.y+b.h*.3,{size:1.6,r:170});}
  put('wear',b.x+b.w/2,b.y+b.h/2,{z:1,r:Math.max(b.w,b.h),b,s,home});
  for(const [i,p] of (b.panes||[]).entries()){const v=q();if(s.broken&&v<.24&&home)act('curtain',p.x+p.w/2,p.y+p.h,{w:p.w,r:40});else if(!s.broken&&v<.035&&!home)act('window',p.x,p.y,{w:p.w,h:p.h,r:80,bad:1});}
  if(type==='church')act('candles',b.x+b.w/2,b.y+b.h-18,{r:160});
  if(!home){if(s.h>.45&&['shop','pub','subshop','market','supermarket','restaurant','garage','civic'].includes(type)){act('neon',b.x+b.w/2,b.y+b.h-50,{w:b.w-30,r:170});}continue;}
  if(['home','grandma'].includes(b.id))continue;
  const gx=b.x-22,gy=b.y+b.h+62,add=(k,x,y,o)=>{if(room(x,y,10)&&!onRoad(x,y,4)&&!blocked(x,y,6)){put(k,x,y,{z:3,a:q()*TAU,...o});take(x,y,12);}};
  add('bin',gx+14,gy-14,{a:q()*.4,fallen:q()<.5});add('bin',gx+34,gy-12,{a:.1,fallen:q()<.25,green:1});
  if(q()<.5)add(q()<.5?'bike':'toy',b.x+b.w-10,gy-18,{z:3});if(q()<.55)add('chair',b.x+b.w+44,b.y+b.h-20,{fallen:q()<.7});if(q()<.4)add('table',b.x+b.w+58,b.y+b.h+12,{fallen:q()<.5});
  if(q()<.45){const x=b.x-96,y=b.y+b.h*.5;if(!onRoad(x,y,40)&&!blocked(x,y,20)&&room(x,y,40)){put('washing',x,y,{z:3});act('washing',x,y,{r:80,w:76});take(x,y,44);}}
  if(q()<.5)put('fenceDown',q()<.5?gx-4:b.x+b.w+24,b.y+b.h*.4+q()*60,{a:q()*.6-.3,r:40});
  if(q()<.5){const x=b.x+b.w*.5+52,y=b.y+b.h+44;car(x+30,y+10,Math.PI/2+(q()-.5)*.3,{open:q()<.5?1:0,boot:q()<.4,sure:false});}
  for(let i=0;i<5;i++)put('tuft',gx+q()*(b.w+44),b.y+b.h+14+q()*44,{r:18,size:7+q()*7});
  if(q()<.3)act('lights',b.x+b.w/2,b.y+b.h-46,{w:b.w-20,r:120});
 }
 // Posts along the pavement: most of them out for good.
 for(const p of poles){const x=p.post?p.x:p.px,y=(p.post?p.y+26:p.py),v=hash(x,y,21),d=Math.hypot(x-2930,y-5185);if(x>2640&&x<3240&&y>5060&&y<5300&&!fx.some(f=>f.mine)){act('lamp',x,y-26,{r:190,mine:1,bad:1});continue;}if(d<600)continue;if(v<.045)act('lamp',x,y-26,{r:190,bad:v<.03});else if(v<.12&&harm(x,y)>.4)act('spark',x,y-24,{r:120});else if(v>.93&&taint(x,y)>.15)put('climb',x,y,{z:3,r:60,size:18+taint(x,y)*24});}
 for(const [x,y] of [[3800,1700],[5350,1900],[6630,2640],[3100,2700]]){const q=near(x,y),e=along(q,56,84);if(!blocked(e.x,e.y,8)){put('signal',e.x,e.y,{z:4,r:50});post(e.x,e.y,6);act('amber',e.x,e.y-38,{r:110});}}

 // ---- Grass, woods and weather damage ------------------------------------------
 for(let y=90;y<H-40;y+=118)for(let x=90;x<W-60;x+=118){
  const u=x+(hash(x,y,31)-.5)*104,v=y+(hash(x,y,32)-.5)*104;if(isWater(u,v)||surfaceAt(u,v,26)!=='grass'||blocked(u,v,10)||inPlace(u,v,10))continue;
  const k=hash(x,y,33),t=taint(u,v);
  if(k<.4)put('tuft',u,v,{r:26,size:10+hash(x,y,34)*13});else if(k<.56)put('mud',u,v,{z:0,r:90,size:26+hash(x,y,35)*44});else if(k<.63)put('branch',u,v,{a:k*80,r:40});else if(k<.7)put('leaves',u,v,{z:0,r:44});
  else if(k<.712&&room(u,v,40)){put('log',u,v,{z:3,a:k*900,r:80});wall(u,v,16,76,k*900);take(u,v,40);}
  else if(k<.75)put('puddle',u,v,{z:0,r:60,size:14+hash(x,y,36)*26,a:k*9,ice:k<.735});
  if(t>.16&&hash(x,y,37)<t*.8){put('blight',u,v,{z:0,r:110,size:34+t*66});if(t>.3&&hash(x,y,38)<t*.75){if(hash(x,y,39)<.5&&room(u,v,18)){put('sacs',u,v,{z:3,r:40,size:6+t*9});post(u,v,9);act('motes',u,v,{r:80});}else put('fungus',u,v,{r:30,size:5+t*6});}}
 }
 // ---- What still lives here ------------------------------------------------------
 const beasts=[];const birds=(x,y,n)=>act('crows',x,y,{n2:n,r:40});
 for(const t of things)if(t.k==='car'&&hash(t.x,t.y,51)<.12)birds(t.x,t.y,1+Math.floor(hash(t.x,t.y,52)*4));
 for(const b of buildings)if(hash(b.x,b.y,53)<.3)birds(b.x+b.w*(.25+hash(b.x,b.y,54)*.5),b.y+b.h*.3,2+Math.floor(hash(b.x,b.y,55)*4));
 for(const t of things)if(t.k==='car'&&hash(t.x,t.y,56)<.13)act('rats',t.x,t.y,{r:60,n2:1+Math.floor(hash(t.x,t.y,57)*3)});
 for(const [x,y] of [[3560,4560],[3620,4600],[2300,4560],[1900,2500],[1960,2530],[5900,5900],[9350,2950],[9400,2990],[6200,2250]])if(!blocked(x,y,14))act('deer',x,y,{r:60});
 for(const [x,y,k] of [[3960,4440,'dog'],[2450,2980,'cat'],[6560,2290,'cat'],[4760,2180,'dog']])if(!blocked(x,y,10))act('pet',x,y,{r:40,pet:k});
 for(const b of buildings)if(hash(b.x,b.y,58)<.4)act('drip',b.x+b.w*hash(b.x,b.y,59),b.y+b.h,{r:30});

 things.sort((a,b)=>a.z-b.z||a.y-b.y);
 const box=t=>({x:t.x-t.r,y:t.y-t.r,w:t.r*2,h:t.r*2}),low=things.filter(t=>t.z<4),high4=things.filter(t=>t.z===4);
 const near8=new StaticGrid(solids,s=>({x:s.x-s.e,y:s.y-s.e,w:s.e*2,h:s.e*2}),256);
 const hit=(s,x,y,q)=>{const dx=x-s.x,dy=y-s.y;if(s.q)return dx*dx+dy*dy<(s.q+q)**2;const u=dx*s.cos+dy*s.sin,v=dy*s.cos-dx*s.sin,a=Math.max(0,Math.abs(u)-s.hl),b=Math.max(0,Math.abs(v)-s.hw);return a*a+b*b<q*q;};
 const world={things,fx,solids,state,low:new StaticGrid(low,box,256),high:new StaticGrid(high4,box,256),live:new StaticGrid(fx,box,256),walls:near8,
  solid(x,y,q=10){for(const {item} of near8.query(x-q,y-q,x+q,y+q))if(hit(item,x,y,q))return true;return false;}};
 // Nobody starts, or comes out of a door, inside a wreck.
 return world;
}
