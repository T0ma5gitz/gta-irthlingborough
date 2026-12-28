// Shared geometry for the painted world, tyres, navigation and patrols.
import {SIZE,LAKES_ENTRY,NATURE,PAVING} from './borough-layout.mjs?v=125';
import {OUTSKIRT_ROADS,OUTSKIRT_PAVING,WORKS_GROUND} from './outskirts-plan.mjs?v=122';
import {eastOpen} from './act.mjs?v=112';
import {EAST_ROADS,isRiver} from './east-plan.mjs?v=125';
import {eastSurface} from './east-places.mjs?v=125';
import {makeJunctionPatches} from './road-joins.mjs?v=71';
export const W=SIZE.width,H=SIZE.height,ROAD=130;
// Until the bridge opens, Charlie's maps end at the river.
export const MAP_W=eastOpen?W:8400;
export const XS=[2400,3100,3800,4500,5200],YS=[1250,1700,2200,2700];
export const SURFACES={road:{name:'TARMAC',limitMPH:Infinity,roughness:0,settleRate:280},dirt:{name:'DIRT TRACK',limitMPH:65,roughness:.55,settleRate:24},grass:{name:'ROUGH GROUND',limitMPH:40,roughness:1,settleRate:40}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const point=p=>Array.isArray(p)?{x:p[0],y:p[1]}:p;
export const LAKES={isaac:{x:3520,y:5960},club:{x:4620,y:5860,w:160,h:100},label:{x:3300,y:6500}};
function waterShape(points){const out=[];for(let i=0;i<points.length;i++){const a=points[(i-1+points.length)%points.length],b=points[i],c=points[(i+1)%points.length],d=points[(i+2)%points.length],steps=Math.max(6,Math.ceil(distance(b,c)/35));for(let j=0;j<steps;j++){const t=j/steps,t2=t*t,t3=t2*t;out.push({x:.5*((2*b.x)+(-a.x+c.x)*t+(2*a.x-5*b.x+4*c.x-d.x)*t2+(-a.x+3*b.x-3*c.x+d.x)*t3),y:.5*((2*b.y)+(-a.y+c.y)*t+(2*a.y-5*b.y+4*c.y-d.y)*t2+(-a.y+3*b.y-3*c.y+d.y)*t3)});}}return out;}
export const lake=waterShape([[1370,6300],[1650,6120],[1920,6180],[2310,6100],[2630,6200],[2990,6230],[3050,6450],[2840,6630],[2470,6550],[2100,6700],[1710,6640],[1400,6490]].map(point));
export const lake2=waterShape([[3650,6310],[3980,6240],[4180,6380],[4600,6200],[4850,6270],[4760,6560],[4430,6730],[4100,6570],[3790,6590]].map(point));
export const bigLake=lake;
export const stream=waterShape([[2980,6360],[3660,6335],[3670,6405],[2980,6435]].map(point));
export const waters=[lake,lake2,stream];
const waterBounds=waters.map(points=>({left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))}));
export function inPoly(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if(((p[i].y>y)!==(p[j].y>y))&&x<(p[j].x-p[i].x)*(y-p[i].y)/(p[j].y-p[i].y)+p[i].x)c=!c;}return c;}
function smooth(controls){
 const p=controls.map(point),out=[];
 for(let i=0;i<p.length-1;i++){
  const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],steps=Math.max(4,Math.ceil(distance(b,c)/28));
  for(let j=0;j<steps;j++){const t=j/steps,t2=t*t,t3=t2*t;out.push({x:.5*((2*b.x)+(-a.x+c.x)*t+(2*a.x-5*b.x+4*c.x-d.x)*t2+(-a.x+3*b.x-3*c.x+d.x)*t3),y:.5*((2*b.y)+(-a.y+c.y)*t+(2*a.y-5*b.y+4*c.y-d.y)*t2+(-a.y+3*b.y-3*c.y+d.y)*t3)});}
 }
 out.push(p.at(-1));return out;
}
export const roads=[];
function road(id,controls,surface='road',width=ROAD,curved=true){
 const points=curved?smooth(controls):controls.map(point),cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+distance(points[i-1],points[i]));
 roads.push({id,points,surface,width,cumulative,length:cumulative.at(-1)});
}
// Connected town grid, neighbourhood loops and long drivable curves.
const R=(id,p,w=130)=>road(id,p,'road',w),D=(id,p,w=76)=>road(id,p,'dirt',w);
R('high-west',[[3100,1700],[3800,1700]],140);R('high-centre',[[3800,1700],[4500,1700]],140);
R('high-cross',[[4500,1700],[4840,1700],[5050,1900]],140);
R('town-west',[[3100,1700],[3100,2200],[3100,2700]]);R('town-middle',[[3800,1700],[3800,2200],[3800,2700]]);
R('town-bottom',[[3100,2700],[3800,2700]]);R('town-top',[[3100,1700],[3100,1200]]);
R('school-approach',[[3800,1250],[3980,1090],[4200,940],[4280,640],[4000,390],[3700,370],[2700,330],[2650,1050],[2800,1160],[3100,1200],[3500,1200],[3800,1250]]);
R('school-cross',[[4200,940],[4520,1140],[4900,1230],[5200,1750]]);
R('rec-link',[[3100,1700],[2630,1950],[2480,2250],[2700,2530],[3100,2700]]);
R('town-link',[[3800,2200],[4500,2200],[4720,2430],[4900,2190],[5200,2050]]);
R('church-lane',[[5200,2050],[5300,2430],[5420,2750],[5200,3450]],135);
R('church-curves',[[3800,2700],[4050,3000],[4460,2850],[4670,3230],[5200,3450]],135);
R('cross-east',[[5350,1900],[5820,1740],[6380,1500],[6970,1120]],145);
R('east-sweep',[[6970,1120],[7450,1470],[7460,2100],[7220,2550],[6630,2640]],145);
R('shop-return',[[6630,2640],[5860,2690],[5300,2430]],135);
R('church-shop',[[5200,3450],[5940,3440],[6410,3280],[6630,2640]],130);
R('club-drive',[[6970,1120],[6970,955]],130);roads.at(-1).private=true;
R('west-town',[[3100,2700],[2570,3070]]);
R('riverside-sweeps',[[2570,3070],[2840,3520],[2680,3900],[2430,4220]],140);
R('grandma-winding',[[2570,3070],[3310,3320],[3790,3660],[4220,3990],[4470,4300],[4400,4570],[4200,4720]],122);
R('neighbour-top',[[4200,4720],[4010,4785],[3880,4690],[3750,4450],[3620,4280],[3030,4090],[2430,4220]],122);
// A continuous residential loop, with a straight frontage south of Home.
// Use a true 170-unit-radius bend here: tight spline controls can fold the
// inside shoulder into a pointed bump when the road itself is 122 units wide.
const homeFront=smooth([[2430,4220],[2330,4700],[2410,5010],[2610,5180],[2860,5180],[3160,5180]]);
const homeBend=Array.from({length:41},(_,i)=>{const a=-Math.PI/2+i*Math.PI/40;return{x:3160+170*Math.cos(a),y:5350+170*Math.sin(a)};});
const homeReturn=smooth([[3160,5520],[2860,5520],[2470,5520],[1970,5260],[1780,4800],[1990,4400],[2430,4220]]);
// Exact shared endpoints keep navigation, the driveway and trail attached.
homeBend[0]={x:3160,y:5180};homeBend[20]={x:3330,y:5350};homeBend[40]={x:3160,y:5520};
road('home-street',[...homeFront,...homeBend.slice(1),...homeReturn.slice(1)],'road',122,false);
R('home-drive',[[3160,5020],[3160,5180]],90);Object.assign(roads.at(-1),{private:true,driveway:true});
R('grandma-frontage',[[4200,4720],[4450,4800],[4730,4800],[4990,4800],[5140,4800]],122);
R('grandma-drive',[[4990,4615],[4990,4800]],90);Object.assign(roads.at(-1),{private:true,driveway:true});
// Roundabout arcs are graph edges, so traffic follows the monument instead of crossing it.
for(let i=0;i<4;i++){const a=Math.PI+i*Math.PI/2,pts=[];for(let j=0;j<=8;j++){const t=a+j*Math.PI/16;pts.push([5200+Math.cos(t)*150,1900+Math.sin(t)*150]);}pts[0]=[[5050,1900],[5200,1750],[5350,1900],[5200,2050]][i];pts[8]=[[5200,1750],[5350,1900],[5200,2050],[5050,1900]][i];road('cross-ring'+i,pts,'road',100,false);}
D('woodland-shortcut',[[2430,4220],[2670,4460],[3000,4650],[3380,4750],[3650,4840],[4040,5140],[4390,5080],[4450,4800]],66);
D('woodland-to-lakes',[[3380,4750],[3430,4850],[3550,5250],[3620,5460],[3470,5610],[3300,5740]],70);
D('home-trail-link',[[3330,5350],[3490,5350],[3620,5460]],70);
D('lakes-entry',[[3300,5740],[3300,6000],[3300,6220]],72);
D('lakes-bridge',[[3300,6220],[3300,6500]],48);
D('lakes-west-north',[[3300,6000],[2770,5870],[2260,5940],[1700,5840],[1160,6070]],80);
D('lakes-west-south',[[1160,6070],[1100,6500],[1430,6850],[2100,6900],[2650,6820],[3300,6760],[3300,6500]],80);
D('wildward-path',[[1160,6070],[900,6200],[790,6500],[800,6780],[550,6800]],66);
D('lakes-east-north',[[3300,6000],[3890,5890],[4490,6000],[5010,5920],[5240,6170]],80);
D('lakes-east-spur',[[5010,5920],[5500,5920],[5770,6100],[6130,5910],[6500,6100],[6820,5940]],66);
D('lakes-east-south',[[5240,6170],[5100,6600],[4730,6920],[4130,6850],[3750,6800],[3300,6760]],80);
D('rec-access',[[2630,1950],[2420,2080]],72);
D('rec-trail',[[2420,2080],[2150,1700],[1900,1390],[1390,1420],[1150,1870],[1450,2360],[1980,2450],[2150,2000],[2420,2080]],72);
D('paddock-trail',[[7450,1470],[7560,1250],[7680,1080],[7690,900],[7600,730],[7750,630],[7600,540],[7580,430]],72);roads.at(-1).private=true;
// New roads attach only to already-established endpoints.
for(const r of OUTSKIRT_ROADS){road(r.id,r.p,r.surface,r.width);Object.assign(roads.at(-1),{private:true,outskirts:true});}
// Over the river. Ordinary traffic only learns these roads once the bridge opens.
for(const r of EAST_ROADS){road(r.id,r.p,r.surface,r.width);Object.assign(roads.at(-1),{east:true,private:!eastOpen||!!r.stub,stub:!!r.stub,bridge:!!r.bridge});}
// Existing driving challenges relocate to the neighbourhood's public roads.
const shared=new Map();for(const r of roads)for(const p of r.points){const key=p.x.toFixed(3)+','+p.y.toFixed(3);if(!shared.has(key))shared.set(key,new Set());shared.get(key).add(r.id);}
const split=[];for(const r of roads){const cuts=[0,...r.points.map((p,i)=>i>0&&i<r.points.length-1&&shared.get(p.x.toFixed(3)+','+p.y.toFixed(3)).size>1?i:-1).filter(i=>i>0),r.points.length-1];for(let j=0;j<cuts.length-1;j++){const points=r.points.slice(cuts[j],cuts[j+1]+1),cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+distance(points[i-1],points[i]));if(cumulative.at(-1)>1)split.push({...r,id:j?r.id+':'+j:r.id,points,cumulative,length:cumulative.at(-1)});}}roads.splice(0,roads.length,...split);
export const nodes=[],links=[];const nodeByKey=new Map();
function node(p){const key=`${p.x},${p.y}`;if(!nodeByKey.has(key)){const n={...p,index:nodes.length,links:[]};nodes.push(n);nodeByKey.set(key,n);}return nodeByKey.get(key);}
for(const r of roads){r.from=node(r.points[0]);r.to=node(r.points.at(-1));r.points[0]=r.from;r.points[r.points.length-1]=r.to;r.from.links.push({node:r.to,road:r,reverse:false});r.to.links.push({node:r.from,road:r,reverse:true});links.push(r);}
export const junctionPatches=makeJunctionPatches(nodes);
const junctionCells=new Map();
for(const patch of junctionPatches){const b=patch.bounds;for(let x=Math.floor(b.x/256);x<=Math.floor((b.x+b.w)/256);x++)for(let y=Math.floor(b.y/256);y<=Math.floor((b.y+b.h)/256);y++){const k=x+','+y;if(!junctionCells.has(k))junctionCells.set(k,[]);junctionCells.get(k).push(patch);}}
export function adjacent(n,pavedOnly=false){return n.links.filter(e=>!pavedOnly||e.road.surface==='road'&&!e.road.private).map(e=>e.node);}
export function nearestNode(p){return nodes.reduce((a,b)=>distance(a,p)<distance(b,p)?a:b);}
export function connection(a,b){return a.links?.find(e=>e.node.index===b.index)||null;}

const cells=new Map(),segments=[];
function cellKey(x,y){return `${Math.floor(x/256)},${Math.floor(y/256)}`;}
for(const r of roads)for(let i=0;i<r.points.length-1;i++){
 const a=r.points[i],b=r.points[i+1],s={road:r,i,a,b,dx:b.x-a.x,dy:b.y-a.y,length:distance(a,b)},padding=r.width/2+85;segments.push(s);
 for(let x=Math.floor((Math.min(a.x,b.x)-padding)/256);x<=Math.floor((Math.max(a.x,b.x)+padding)/256);x++)for(let y=Math.floor((Math.min(a.y,b.y)-padding)/256);y<=Math.floor((Math.max(a.y,b.y)+padding)/256);y++){const k=`${x},${y}`;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s);}
}
function project(p,s){const t=clamp(((p.x-s.a.x)*s.dx+(p.y-s.a.y)*s.dy)/(s.length*s.length||1),0,1),x=s.a.x+s.dx*t,y=s.a.y+s.dy*t;return {x,y,a:Math.atan2(s.dy,s.dx),d:Math.hypot(p.x-x,p.y-y),road:s.road,segment:s.i,t,along:s.road.cumulative[s.i]+s.length*t};}
export function nearestRoad(p){
 const scan=list=>{let best=null;for(const s of list){const q=project(p,s);if(!best||q.d<best.d)best=q;}return best;};
 const local=scan(cells.get(cellKey(p.x,p.y))||[]);return local&&local.d<100?local:scan(segments);
}
const pavedAreas=[...PAVING,...OUTSKIRT_PAVING];
function pavedArea(x,y,extra){
 for(const p of pavedAreas){if(p.id==='school-field')continue;if(!p.points){if(x>=p.x-extra&&x<=p.x+p.w+extra&&y>=p.y-extra&&y<=p.y+p.h+extra)return true;continue;}
  const inside=inPoly(x,y,p.points);if(inside&&extra>=0)return true;if(!inside&&extra<=0)continue;let d=Infinity;for(let i=0;i<p.points.length;i++){const a=p.points[i],b=p.points[(i+1)%p.points.length],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1);d=Math.min(d,Math.hypot(x-a.x-t*dx,y-a.y-t*dy));}if(inside?d>=-extra:d<=extra)return true;
 }return false;
}
export function surfaceAt(x,y,extra=0){
 if(x>8000){const e=eastSurface(x,y,extra);if(e)return e;}
 if(pavedArea(x,y,extra))return 'road';let found=inPoly(x,y,WORKS_GROUND)?'dirt':'grass';for(const s of cells.get(cellKey(x,y))||[]){if(project({x,y},s).d<=s.road.width/2+extra){if(s.road.surface==='road')return 'road';found='dirt';}}
 for(const patch of junctionCells.get(cellKey(x,y))||[])if(inPoly(x,y,patch.points)){
  if(extra<0){let distance=Infinity;for(let i=0;i<patch.points.length;i++){const a=patch.points[i],b=patch.points[(i+1)%patch.points.length],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);distance=Math.min(distance,Math.hypot(x-a.x-dx*t,y-a.y-dy*t));}if(distance< -extra)continue;}
  if(patch.surface==='road')return 'road';found='dirt';
 }return found;
}
export function onRoad(x,y,extra=0){return surfaceAt(x,y,extra)==='road';}
export function isWater(x,y){
 const br=NATURE.bridge;if(x>br.x-br.w/2&&x<br.x+br.w/2&&y>br.y&&y<br.y+br.h)return false;
 if(isRiver(x,y))return true;
 if(waters.some((p,i)=>{const b=waterBounds[i];return x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom&&inPoly(x,y,p);}))return true;
 return false;
}
export function roadPoint(p){const q=nearestRoad(p);return {x:q.x,y:q.y,a:q.a,roadId:q.road.id};}
export function pointOnRoad(r,t){const along=clamp(t,0,1)*r.length;let i=0;while(i<r.points.length-2&&r.cumulative[i+1]<along)i++;const a=r.points[i],b=r.points[i+1],u=(along-r.cumulative[i])/(r.cumulative[i+1]-r.cumulative[i]||1);return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,a:Math.atan2(b.y-a.y,b.x-a.x)};}
function attachment(p){
 if(Number.isInteger(p.index)&&nodes[p.index]===p)return [{node:p,path:[p],cost:0}];
 const q=nearestRoad(p),r=q.road,origin={x:q.x,y:q.y};
 return [{node:r.from,path:[origin,...r.points.slice(0,q.segment+1).reverse()],cost:q.along},{node:r.to,path:[origin,...r.points.slice(q.segment+1)],cost:r.length-q.along}];
}
export function route(a,b){
 const starts=attachment(a),ends=attachment(b),cost=new Map(),paths=new Map(),open=new Set();
 for(const s of starts){cost.set(s.node.index,s.cost);paths.set(s.node.index,s.path);open.add(s.node.index);}
 while(open.size){const id=[...open].reduce((a,b)=>cost.get(a)<cost.get(b)?a:b);open.delete(id);const n=nodes[id];for(const e of n.links){const next=cost.get(id)+e.road.length;if(next<(cost.get(e.node.index)??Infinity)){cost.set(e.node.index,next);paths.set(e.node.index,[...paths.get(id),...(e.reverse?[...e.road.points].reverse():e.road.points).slice(1)]);open.add(e.node.index);}}}
 let best=null,bestCost=Infinity;for(const e of ends){const c=cost.get(e.node.index)+e.cost;if(c<bestCost){bestCost=c;best=[...paths.get(e.node.index),...e.path.slice(0,-1).reverse()];}}
 const qa=nearestRoad(a),qb=nearestRoad(b);
 if(qa.road===qb.road&&Math.abs(qa.along-qb.along)<bestCost){const lo=qa.along<qb.along?qa:qb,hi=lo===qa?qb:qa,p=[{x:lo.x,y:lo.y},...lo.road.points.slice(lo.segment+1,hi.segment+1),{x:hi.x,y:hi.y}];best=qa===lo?p:p.reverse();}
 return best||[a,b];
}
export function terrainPose(car,time,surfaceOverride=null){
 const surface=surfaceOverride||surfaceAt(car.x,car.y),strength=SURFACES[surface].roughness*Math.min(Math.abs(car.speed)/100,1),phase=car.x*.013+car.y*.019;
 return {surface,dx:Math.sin(time*24+phase)*.9*strength,dy:Math.sin(time*19+phase)*1.1*strength,lift:(.5+.5*Math.sin(time*29+phase))*2*strength,angle:Math.sin(time*21+phase)*.018*strength};
}
