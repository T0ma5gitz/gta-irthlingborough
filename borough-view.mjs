import {drawBeastsBelow,drawBeastsAbove} from './east-wildlife-art.mjs?v=155';
import {tone,winter,cover} from './season.mjs?v=112';
import {drawFinaleRoom} from './finale-art.mjs?v=169';
import {TOWN_TREES,townTree,indoorTree,motif} from './christmas.mjs?v=169';
import {poles,drawPole} from './street-fixtures.mjs?v=148';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {PLAZA} from './living-world.mjs?v=169';
import {PARK_BENCHES} from './outskirts-plan.mjs?v=142';
import {drawParkBench} from './outskirts-art.mjs?v=169';
import {drawBeacon,drawBed,drawBench,plazaBeds,HIGH_STREET_BEDS,HIGH_STREET_BEACONS} from './living-world-art.mjs?v=169';
import {blendColour} from './world-clock.mjs?v=127';
import {canopy,bed,buildingShade,verge,roadTexture,turf,shoreline,lakeBed,sparkle} from './season-art.mjs?v=112';
import {StaticGrid} from './frame-space.mjs?v=90';
import {TerrainCache} from './terrain-cache.mjs?v=112';
import {drawOptionalInterior,drawOptionalDoors} from './optional-art.mjs?v=169';
import {polishBuilding} from './building-exteriors.mjs?v=1';
import {drawBaseInterior} from './base-art.mjs?v=169';
import {drawCaveScene,drawCaveDust,drawArmchairCharlie} from './act-two-art.mjs?v=169';
import {drawStingActors,drawStingHomePlayer} from './sting-art.mjs?v=169';
import {drawAudiRoomProps,drawAudiPlayer} from './audi-art.mjs?v=114';
import {WORLD_WEST,shadeWorldPerimeter} from './world-bounds.mjs?v=71';
import {drawFarmOffice,drawFarmActors} from './farm-art.mjs?v=169';
import {drawArmchair,drawHomeTV,drawFloorController,drawHomePlayer} from './home-scene.mjs?v=145';
import {drawHeadset} from './headset.mjs?v=164';
import {drawGrandmaDetails,drawPoliceDetails} from './mission-rooms.mjs?v=169';
import {drawStoryInterior} from './story-art.mjs?v=169';
import {GLOBO_TREES,globoSceneryClear} from './globo.mjs?v=169';
import {drawHiroji,drawHerojiEntrance} from './hiroji.mjs?v=169';
import {drawFlourishGround,flourishSceneryClear} from './living-world-art.mjs?v=169';
import {flowerClearOfRoutes} from './flower-placement.mjs?v=148';
import {drawTreasureInterior} from './treasure-art.mjs?v=71';
import {WAYFINDING,signBounds} from './wayfinding.mjs?v=148';
import {signText,readableSize} from './text-legibility.mjs?v=161';
import {REC_SIGN,drawBuildingSign,drawRoadNames,drawParkSigns,drawClubSign,drawImpoundKiosk} from './world-signs.mjs?v=161';
import {ESTABLISHED_TREES} from './established-scenery.mjs?v=71';
import {sceneryClear,segmentDistance,REC_EXTENSION,FARM,WORKS,PADDOCK} from './outskirts-plan.mjs?v=142';
import {drawOutskirtsGround,drawOutskirtsStructures,drawOutskirtsForeground,drawOutskirtsMap,drawHorse} from './outskirts-art.mjs?v=169';
import {drawFamilyHouse,houseParts} from './house-art.mjs?v=112';
import {HOME,GRANDMA_DOOR,SCHOOL_DOOR,WILDWARD_DOOR,CROSS,REC,REC_PITCH,SCHOOL_FIELD,NATURE,WOODS,CAMPUS,CLUB_GATE,REPAIR_BAY,POLICE_YARD,CANOPY,CAR_SPAWNS,FLOWER_POINT,REWILD_PLOTS,POLICE_DOOR,isLakes} from './borough-layout.mjs?v=148';
import {BUILDINGS,PAVING,bounds} from './borough-plan.mjs?v=148';
import {W,H,MAP_W,roads,waters,nodes,junctionPatches,surfaceAt,inPoly,isWater} from './terrain.mjs?v=148';
import {drawEastGround,drawEastWater,drawEastRoadDetail,drawEastForeground,drawEastMap,drawRiverLight,drawClosure} from './east-art.mjs?v=169';
import {EAST_WOODS,PYLONS,RIVERSIDE} from './east-plan.mjs?v=148';
import {inPlace} from './east-places.mjs?v=148';
import {drawPowerInterior} from './power-interior-art.mjs?v=169';
import {drawFarmShop} from './farm-shop-art.mjs?v=169';
import {drawStopInterior} from './stop-interior-art.mjs?v=161';
import {drawPrisonInterior} from './prison-interior-art.mjs?v=169';
import {makeJunctionPatches} from './road-joins.mjs?v=71';
import {INTERIORS,HOME_TREE} from './interiors.mjs?v=169';
import {drawCircuitOverview} from './expansion-view.mjs?v=169';
const TAU=Math.PI*2;
const box=(c,x,y,w,h,fill,r=3,stroke=null)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
const dot=(c,x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();};
const line=(c,points,color,width,close=false)=>{c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));if(close)c.closePath();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();};
const label=(c,t,x,y,size=13,color='#34455e',maxWidth=Infinity)=>{c.font=`700 ${size}px "Courier New",monospace`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;if(Number.isFinite(maxWidth))c.fillText(t,x,y,maxWidth);else c.fillText(t,x,y);};
const poly=(c,p,color)=>{c.beginPath();p.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=color;c.fill();};
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const extraSegments=roads.filter(r=>r.outskirts||r.east||r.id.startsWith('paddock-trail')).flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,width:r.width})));
const propClear=t=>flourishSceneryClear(t.x,t.y,t.r)&&![{...REC_SIGN,h:100},CANOPY,...WAYFINDING.map(signBounds)].some(b=>t.x+t.r+18>b.x&&t.x-t.r-18<b.x+b.w&&t.y+t.r+18>b.y&&t.y-t.r-18<b.y+b.h);
const newClear=t=>globoSceneryClear(t)&&propClear(t)&&sceneryClear(t.x,t.y,t.r)&&Math.hypot(t.x-FLOWER_POINT.x,t.y-FLOWER_POINT.y)>t.r+52&&!extraSegments.some(s=>segmentDistance(t.x,t.y,s)<s.width/2+t.r+18);
export const SCENERY_TREES=ESTABLISHED_TREES.filter(newClear).map(t=>({...t})).concat(GLOBO_TREES);const trees=SCENERY_TREES;
const newRandom=rng(3527);
for(const [area,count] of [[REC_EXTENSION,150],[FARM,100],[WORKS,45]])for(let i=0;i<count;i++){
 const t={x:area.x+80+newRandom()*(area.w-160),y:area.y+80+newRandom()*(area.h-160),r:23+newRandom()*15,t:newRandom(),newDistrict:true};
 if(!newClear(t)||surfaceAt(t.x,t.y,t.r+25)!=='grass'||isWater(t.x,t.y))continue;
 if(t.x>PADDOCK.x-45&&t.x<PADDOCK.x+PADDOCK.w+45&&t.y>PADDOCK.y-45&&t.y<PADDOCK.y+PADDOCK.h+45)continue;
 if(t.x>REC_PITCH.x-60&&t.x<REC_PITCH.x+REC_PITCH.w+60&&t.y>REC_PITCH.y-60&&t.y<REC_PITCH.y+REC_PITCH.h+60)continue;
 if(BUILDINGS.some(b=>t.x>b.x-80&&t.x<b.x+b.w+80&&t.y>b.y-70&&t.y<b.y+b.h+100)||PAVING.some(p=>{const b=bounds(p);return t.x>b.x-48&&t.x<b.x+b.w+48&&t.y>b.y-48&&t.y<b.y+b.h+48;}))continue;
 if(trees.some(b=>Math.hypot(t.x-b.x,t.y-b.y)<t.r+b.r+15))continue;trees.push(t);
}
export const SCENERY_BUSHES=[];
for(const [index,p] of REWILD_PLOTS.entries()){
 // Rewild plot trees are included in the preserved scenery data.
 for(const [i,[u,v]] of [[.14,.43],[.44,.18],[.68,.5],[.47,.84],[.88,.47],[.15,.87]].entries())SCENERY_BUSHES.push({x:p.x+p.w*u,y:p.y+p.h*v,r:15+i%3*2,t:i%2,plot:p.id});
}
// The two council Christmas trees join last, so no planted tree ever moves.
trees.push(...TOWN_TREES);
// Woods and hedgerow trees over the river, on their own seed for the same reason.
{const r=rng(90210),clear=(x,y,s)=>newClear({x,y,r:s})&&surfaceAt(x,y,s+22)==='grass'&&!isWater(x,y)&&!isWater(x-60,y)&&!isWater(x+60,y)&&!inPlace(x,y,s+34)&&!PYLONS.some(p=>Math.hypot(x-p.x,y-p.y)<95)&&!trees.some(t=>t.x>RIVERSIDE-60&&Math.hypot(x-t.x,y-t.y)<t.r+s+10);
 for(const w of EAST_WOODS)for(let i=0;i<w.rx*w.ry/900;i++){const a=r()*TAU,d=Math.sqrt(r()),x=w.x+Math.cos(a)*w.rx*d,y=w.y+Math.sin(a)*w.ry*d,s=24+r()*15,t=r();if(x<W-60&&y>60&&y<H-60&&clear(x,y,s))trees.push({x,y,r:s,t,east:true});}
 for(let i=0;i<260;i++){const x=RIVERSIDE+40+r()*(W-RIVERSIDE-110),y=70+r()*(H-140),s=21+r()*14,t=r();if(clear(x,y,s))trees.push({x,y,r:s,t,east:true});}}
// Shadows stay cached on the ground; opaque foliage is drawn after road users.
export const PADDOCK_TREES=[...Array.from({length:4},(_,i)=>({x:7540+i*32,y:300,r:27,t:.7})),{x:CAR_SPAWNS.f1.x+18,y:CAR_SPAWNS.f1.y-25,r:37,t:.7}];
const paddockTrees=PADDOCK_TREES;
const treeIndex=new StaticGrid(trees,t=>({x:t.x,y:t.y,w:0,h:0}));
const homeBuildings=BUILDINGS.filter(b=>b.id==='home');
// Generous margin includes extended gardens, churchyard, labels and shadows.
const buildingIndex=new StaticGrid(BUILDINGS,b=>({x:b.x-320,y:b.y-320,w:b.w+640,h:b.h+640}));

export const gardenTrees=homeBuildings.flatMap(b=>[{x:b.x+30,y:b.y+227,r:26,bare:true},{x:b.x+147,y:b.y+229,r:26,bare:true}]);
const bank=shoreline(waters,isWater,flowerClearOfRoutes,NATURE.bridge);
export function tree(c,t,alpha=1){if(t.christmas)townTree(c,t);else canopy(c,t,alpha);}
export function drawTreeCanopies(c,g,camera,w,h){
 if(g.interior||g.circuit.active)return;const halfW=w/(2*camera.zoom)+85,halfH=h/(2*camera.zoom)+85;
 for(const {item:t} of treeIndex.query(camera.x-halfW,camera.y-halfH,camera.x+halfW,camera.y+halfH))sceneryLayer(c,g.scenery,t,ctx=>tree(ctx,t));
 for(const t of paddockTrees)if(Math.abs(t.x-camera.x)<halfW&&Math.abs(t.y-camera.y)<halfH)sceneryLayer(c,g.scenery,t,ctx=>tree(ctx,t));
 for(const b of SCENERY_BUSHES)if(Math.abs(b.x-camera.x)<halfW&&Math.abs(b.y-camera.y)<halfH)sceneryLayer(c,g.scenery,b,ctx=>bed(ctx,b.x,b.y,Math.floor(b.x)%4,b.r+4));
 for(const t of gardenTrees)if(Math.abs(t.x-camera.x)<halfW&&Math.abs(t.y-camera.y)<halfH)sceneryLayer(c,g.scenery,t,ctx=>tree(ctx,t));
}
function footballPitch(c,p){
 const {x,y,w,h}=p,mx=x+w/2,my=y+h/2;box(c,x,y,w,h,tone('#88b75c'),2,tone('#ebf2ce'));
 c.fillStyle=tone('#dfffab22');for(let i=0;i<12;i+=2)c.fillRect(x+w*i/12,y,w/12,h);
 turf(c,x,y,w,h);
 line(c,[{x:mx,y},{x:mx,y:y+h}],tone('#d0d9c1'),2);c.strokeStyle=tone('#d0d9c1');c.lineWidth=2;c.beginPath();c.arc(mx,my,Math.min(w,h)*.16,0,TAU);c.stroke();dot(c,mx,my,3,tone('#d0d9c1'));
 for(const side of [-1,1]){const gx=side<0?x:x+w-65;box(c,gx,my-80,65,160,tone('#8abb63'),0,tone('#d0d9c1'));const nx=side<0?x-34:x+w;box(c,nx,my-39,34,78,'#e1dfce24',0,'#d9dfca');for(let yy=my-31;yy<my+39;yy+=13)line(c,[{x:nx,y:yy},{x:nx+34,y:yy}],'#d9dfca70',1);}
}
function flowers(c,x,y,seed){const r=rng(seed);for(let i=0;i<10;i++){const dx=(r()-.5)*52,dy=(r()-.5)*20;if(!flowerClearOfRoutes(x+dx,y+dy-1,5))continue;dot(c,x+dx,y+dy,4,'#6f9b85');dot(c,x+dx,y+dy-3,2,['#e9a6bc','#f6e3b7','#f1c0c4'][i%3]);}}
function building(c,b,index){
 if(drawFamilyHouse(c,b)){
  if(b.id==='home'||b.id==='grandma'){
   const home=b.id==='home',x=b.x,y=b.y;
   if(home){if(!winter)for(let i=0;i<8;i++)bed(c,x-4+i*22,y+253,i%2,15);}
   else for(const u of [26,57,186,216])bed(c,x+u,y+b.h+39,2,12);
  }
  return;
 }
 const {x,y,w,h,type}=b;const home=['house','home','grandma'].includes(type),shop=['shop','subshop','pub','market','supermarket','restaurant'].includes(type);

 if(home){box(c,x-22,y-24,w+44,h+95,tone('#9eb19b'),6);line(c,[{x:x-22,y:y-20},{x:x-22,y:y+h+62},{x:x+w/2-30,y:y+h+62}],'#e1d6c6',5);line(c,[{x:x+w/2+30,y:y+h+62},{x:x+w+22,y:y+h+62},{x:x+w+22,y:y-20}],'#e1d6c6',5);box(c,x+w/2-19,y+h,38,64,'#dbc8b9',1);flowers(c,x+24,y+h+25,index+7);flowers(c,x+w-28,y+h+25,index+31);}
 // Sun and lamp shadows move independently of the cached roof.
 box(c,x,y,w,h,b.color||'#baa5ae',4,'#69717d');
 if(type==='church'){
  for(let i=0;i<7;i++){box(c,x-60-i%2*24,y+70+i*39,13,22,'#b1b3a5',2);line(c,[{x:x-57-i%2*24,y:y+78+i*39},{x:x-50-i%2*24,y:y+78+i*39}],'#e3dac3',2);}
 }else{
  box(c,x+9,y+10,w-18,h-22,home?(b.color||'#a48498'):type==='school'?'#9a91a9':'#a18ca0',3);
  line(c,[{x:x+w/2,y:y+12},{x:x+w/2,y:y+h-16}],'#d7b8bd',4);
  for(let yy=y+24;yy<y+h-20;yy+=22)line(c,[{x:x+12,y:yy},{x:x+w-12,y:yy}],'#6c667420',1);
  if(home){box(c,x+w*.25,y+38,28,38,'#c3bfc3',2,'#707a84');box(c,x+w*.25+4,y+43,20,27,'#819baf');box(c,x+w-42,y+20,17,30,'#8f7c83');}
  if(!home&&!shop&&!['garage','garageSmall'].includes(type))for(let xx=x+17;xx<x+w-25;xx+=49){if(type==='police'&&Math.abs(xx+15-POLICE_DOOR.x)<44||type==='school'&&b.id==='school'&&Math.abs(xx+15-SCHOOL_DOOR.x)<38)continue;box(c,xx,y+h-28,31,21,'#b5d9d7',1,'#e6ccc4');line(c,[{x:xx+15,y:y+h-27},{x:xx+15,y:y+h-8}],'#668796',2);}
 }
 polishBuilding(c,b);
 if(home){
  for(let i=0;i<3;i++)bed(c,x+6+i*20,y+h+27,(index+i)%4,11);
  for(let i=0;i<2;i++)bed(c,x+w-8-i*21,y+h+30,index%4,13);
 }
 if(shop){box(c,x+4,y+h, w+7,12,'#25284131',1);box(c,x-4,y+h-35,w+8,36,b.color||'#79a7a0',1);for(let xx=x;xx<x+w;xx+=28)box(c,xx,y+h-35,13,36,'#f2d8c480',0);}
 if(shop){box(c,x-4,y+h-35,w+8,3,'#ffefcba8',0);box(c,x-4,y+h-5,w+8,6,'#452e4a40',0);}
 if(type==='police'){const p=POLICE_DOOR;box(c,p.x-26,p.y-43,52,23,'#3e536b',2);box(c,p.x-21,p.y-41,42,20,'#99bec5',1);line(c,[{x:p.x,y:p.y-40},{x:p.x,y:p.y-21}],'#e2d5bb',2);box(c,p.x-32,p.y-16,64,9,'#d2cab7',1);}
 if(type==='restaurant')box(c,WILDWARD_DOOR.x-33,WILDWARD_DOOR.y-15,66,12,'#a8777c',2);

 if(type==='garage'||type==='garageSmall'){for(let i=0;i<(type==='garage'?3:1);i++){const bw=type==='garage'?98:w-26;box(c,x+13+i*124,y+h-38,bw,38,'#526279',1);for(let j=1;j<5;j++)line(c,[{x:x+16+i*124,y:y+h-38+j*7},{x:x+10+i*124+bw,y:y+h-38+j*7}],'#96a5ac',1);}}
 // Mounted sign faces join the shared foreground pass.
 if(['home','grandma','church','school','subshop','supermarket','restaurant'].includes(type)){
  const doors={home:HOME,grandma:GRANDMA_DOOR,church:{x:5020,y:3230},school:SCHOOL_DOOR,subshop:{x:4370,y:2070},supermarket:{x:7050,y:3050},restaurant:WILDWARD_DOOR},p=doors[type];if(type!=='school'||b.id==='school'){box(c,p.x-20,p.y-42,40,21,'#5d738b',2);box(c,p.x-15,p.y-40,30,18,'#81bfc1',1);dot(c,p.x+8,p.y-30,2,'#ffdfad');box(c,p.x-28,p.y-14,56,9,'#e9d7c5',1);}
 }
}
// Paint each surface as a continuous ribbon. Tarmac wins at mixed joins,
// matching the terrain sampler. Keep lane markings out of junction mouths.
const junctions=nodes.filter(n=>n.links.filter(e=>!e.road.driveway).length!==2);
const roadShoulders=makeJunctionPatches(nodes,17),dirtShoulders=makeJunctionPatches(nodes,6),mapShoulders=makeJunctionPatches(nodes,4);
const roadBounds=new Map(roads.map(r=>{
 const xs=r.points.map(p=>p.x),ys=r.points.map(p=>p.y),pad=r.width/2+22;
 return [r,{l:Math.min(...xs)-pad,r:Math.max(...xs)+pad,t:Math.min(...ys)-pad,b:Math.max(...ys)+pad}];
}));
function drawRoads(c,map=false,area){
 const visible=area?roads.filter(r=>{
  const b=roadBounds.get(r);
  return b.l<area.right&&b.r>area.left&&b.t<area.bottom&&b.b>area.top;
 }):roads;

 for(const surface of ['dirt','road']){
  const list=visible.filter(r=>r.surface===surface&&!r.driveway),edge=map?(surface==='dirt'?tone('#c6b99b'):'#b4a5bb'):(surface==='dirt'?tone('#99ac68'):'#d9cdb7'),fill=surface==='dirt'?tone('#cdb28b'):map?'#b4a5bb':'#606876';
  for(const r of list)line(c,r.points,edge,r.width+(map?8:surface==='dirt'?12:34));
  for(const p of (map?mapShoulders:surface==='dirt'?dirtShoulders:roadShoulders))if(p.surface===surface)poly(c,p.points,edge);
  if(!map){
   // Lay down all kerbs before any carriageways, so no lip crosses a junction.
   if(surface==='road'){
    for(const r of list)line(c,r.points,'#fff0cf',r.width+8);
    for(const r of list)line(c,r.points,'#48545c',r.width+4);
   }
  }
  for(const r of list)line(c,r.points,fill,r.width);for(const p of junctionPatches)if(p.surface===surface)poly(c,p.points,fill);
  if(!map)for(const r of list)line(c,r.points,roadTexture(c),r.width);
 }
 if(map)return;

 c.save();for(const p of junctions){if((!area||p.x>area.left-131&&p.x<area.right+131&&p.y>area.top-131&&p.y<area.bottom+131)&&p.links.some(l=>l.road.surface==='road')){const radius=p.links.length>2?130:65;c.beginPath();c.rect(0,0,W,H);c.moveTo(p.x+radius,p.y);c.arc(p.x,p.y,radius,0,TAU,true);c.clip('evenodd');}}
 for(const r of visible.filter(r=>r.surface==='road'&&(!r.private||r.east&&!r.stub)&&!r.bridge)){c.setLineDash([22,26]);line(c,r.points,'#fff6d8bb',2);}c.setLineDash([]);
 // Restrained uneven impressions read as dirt rather than a second road lane.
 for(const r of visible.filter(r=>r.surface==='dirt')){c.setLineDash([2,37]);line(c,r.points,'#e5cdb72e',2);}c.restore();c.setLineDash([]);
}

function paving(c,p,map=false){
 const b=bounds(p),brick=p.material==='brick',stone=p.material==='stone';c.save();c.beginPath();
 if(p.points){p.points.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();}else c.rect(p.x,p.y,p.w,p.h);
 c.fillStyle=brick?'#c5aa9b':stone?'#d8cbb9':'#bfc1b2';c.fill();
 if(!map&&p.id==='market-parking'){for(const start of [p.x+15,p.x+215])for(let i=0;i<3;i++){const xx=start+i*43;line(c,[{x:xx,y:p.y+20},{x:xx,y:p.y+98},{x:xx+40,y:p.y+98},{x:xx+40,y:p.y+20}],'#e6e0ca',2);}}
 if(!map&&(brick||stone)){
  c.strokeStyle='#ead9c3';c.lineWidth=5;c.stroke();c.clip();c.strokeStyle=brick?'#a68b805c':'#b3a89b80';c.lineWidth=1;
  const tile=brick?28:36,row=brick?16:36;
  for(let y=b.y;y<=b.y+b.h;y+=row){line(c,[{x:b.x,y},{x:b.x+b.w,y}],c.strokeStyle,1);const shift=brick&&Math.round((y-b.y)/row)%2?tile/2:0;for(let x=b.x-shift;x<=b.x+b.w;x+=tile)line(c,[{x,y},{x,y:y+row}],c.strokeStyle,1);}
 }c.restore();
}

function ground(c,area){
 const {left,top,right,bottom}=area;
 c.fillStyle=tone('#97bf6c');c.fillRect(WORLD_WEST,0,W-WORLD_WEST,H);
 drawOutskirtsGround(c,area);drawEastGround(c,area);
 for(const w of WOODS.filter(w=>w.x>=REC_EXTENSION.x+REC_EXTENSION.w||w.y>=REC_EXTENSION.y+REC_EXTENSION.h)){
 if(w.x+w.rx<left||w.y+w.ry<top||w.x-w.rx>right||w.y-w.ry>bottom)continue;
 c.save();c.translate(w.x,w.y);c.scale(w.rx,w.ry);
 const green=c.createRadialGradient(0,0,0,0,0,1);
 green.addColorStop(0,tone('#569054'));green.addColorStop(.66,tone('#639a55bd'));green.addColorStop(1,tone('#68934f00'));
 c.fillStyle=green;c.fillRect(-1,-1,2,2);c.restore();}
 for(const p of REWILD_PLOTS){c.fillStyle=tone('#78a453');c.beginPath();c.ellipse(p.x+p.w/2,p.y+p.h/2,p.w*.59,p.h*.57,0,0,TAU);c.fill();}
 const nearby=treeIndex.query(left-128,top-128,right+128,bottom+128).map(e=>e.item);
 for(const t of nearby)verge(c,t);
 const visible=({x,y,w,h})=>x+w+50>left&&x-50<right&&y+h+50>top&&y-50<bottom;
 if(visible(REC_PITCH))footballPitch(c,REC_PITCH);
 // Aprons go under the road ribbon, so road edges stay continuous.
 for(const p of PAVING.filter(p=>!p.id.startsWith('school')))paving(c,p);
 drawEastWater(c,area);drawRoads(c,false,area);drawEastRoadDetail(c,area);
 // All shores first, then all water fills: overlapping lakes and stream
 // form one body of water without internal banks cutting across it.
 for(const water of waters)line(c,water,tone('#649355'),19,true);
 for(const water of waters)line(c,water,tone('#e2d29b'),10,true);
 lakeBed(c,waters,bank,area);
 // Parking bays stay inside their asphalt apron, away from the curved road.
 for(const {item,order} of buildingIndex.query(left,top,right,bottom))building(c,item,order);drawOutskirtsStructures(c,visible);drawOptionalDoors(c);
 // School court and grass playing field.
 box(c,2840,710,240,290,'#a697ae',3,'#d5d6cb');line(c,[{x:2845,y:855},{x:3075,y:855}],'#ddd8cc',3);const sf=SCHOOL_FIELD;box(c,sf.x,sf.y,sf.w,sf.h,tone('#95be6b'),8);if(visible(sf))footballPitch(c,{x:sf.x+48,y:sf.y+88,w:sf.w-96,h:sf.h-176});
 line(c,[{x:sf.x,y:sf.y},{x:sf.x+sf.w,y:sf.y},{x:sf.x+sf.w,y:sf.y+sf.h},{x:sf.x+sf.w/2+32,y:sf.y+sf.h}],'#6e8c83',4);line(c,[{x:sf.x+sf.w/2-32,y:sf.y+sf.h},{x:sf.x,y:sf.y+sf.h},{x:sf.x,y:sf.y}],'#6e8c83',4);
 // The Cross and its tiny door, without a discovery marker.
 for(let i=3;i>=0;i--){const rr=57+i*12;poly(c,Array.from({length:8},(_,j)=>({x:CROSS.x+Math.cos(j*TAU/8+TAU/16)*rr,y:CROSS.y+Math.sin(j*TAU/8+TAU/16)*rr})) ,['#c9c2b2','#bab5a9','#d8cbb4','#b1b5ad'][i]);}
 box(c,CROSS.x-18,CROSS.y-58,36,102,'#777e79',3);box(c,CROSS.x-17,CROSS.y-65,34,94,'#f2ddbc',3,'#6b7e83');box(c,CROSS.x-47,CROSS.y-35,94,32,'#f2ddbc',3,'#6b7e83');box(c,CROSS.x-10,CROSS.y-57,8,78,'#fff0d3',2);box(c,CROSS.x-40,CROSS.y-29,79,6,'#fff0d3',2);box(c,CROSS.x-10,CROSS.y+48,20,24,'#555e6c',3);dot(c,CROSS.x+5,CROSS.y+62,1.5,'#d8c6a1');
 // Sanctuary boundary. Only one narrow gap is open to people and bicycles.
 for(const [a,b] of [[WORLD_WEST-16,NATURE.entrance.x-20],[NATURE.entrance.x+20,NATURE.fenceEnd-14]]){line(c,[{x:a,y:NATURE.top},{x:b,y:NATURE.top}],'#526e68',10);for(let x=a;x<b;x+=58)box(c,x,NATURE.top-11,9,24,'#6d7e6b',1);}
 for(const x of [NATURE.entrance.x-27,NATURE.entrance.x+27]){box(c,x-10,NATURE.top-18,20,35,'#e0d2b9',3);box(c,x-10,NATURE.top-13,20,7,'#df91ab',1);}
 const br=NATURE.bridge;buildingShade(c,{x:br.x-br.w/2,y:br.y,w:br.w,h:br.h},13);box(c,br.x-br.w/2,br.y,br.w,br.h,'#bd9469',1);
 for(let y=br.y;y<br.y+br.h-12;y+=15){
  if((y-br.y)%45===0)box(c,br.x-br.w/2,y,br.w,14,'#cdab80',0);
  for(const side of [-1,1])dot(c,br.x+side*20,y+6,1.5,'#625445');
 }
 for(let y=br.y;y<br.y+br.h;y+=15)line(c,[{x:br.x-br.w/2,y},{x:br.x+br.w/2,y}],'#e1c9aa',2);for(const side of [-1,1])line(c,[{x:br.x+side*br.w/2,y:br.y},{x:br.x+side*br.w/2,y:br.y+br.h}],'#766c68',5);

 // Keep trunk bases in the terrain cache. Shade follows the clock.
 for(const t of nearby){
  box(c,t.x-4,t.y-10,9,17,'#594735',3);box(c,t.x-3,t.y-8,3,13,'#af8454',1);
 }
 for(const x of [3930,4250,4590,4800]){
  box(c,x-35,2080,70,15,'#817d7d',2);}
 // Entrances and thresholds belong under actors; mounted signs and canopies
 // stay in the foreground. Choose this layering explicitly for new scenery.
 drawHerojiEntrance(c);
 drawRoadNames(c);drawFlourishGround(c);


 // An unmarked paddock corner conceals the single-seater beyond the club fence.
 for(const [x,y] of [[7520,335],[7525,365],[7560,330],[7600,330],[7500,420]]){dot(c,x,y,18,'#465568');dot(c,x,y,10,'#74818a');dot(c,x,y,5,'#334659');}

}
export const LAKES_SIGN={x:3440,y:5680};
export function drawBoroughForeground(c,g,camera=null,w=0,h=0){
 if(g.interior||g.circuit.active)return;drawClubSign(c,g);drawParkSigns(c,g);drawImpoundKiosk(c);drawOutskirtsForeground(c,g,camera,w,h);if(camera)drawEastForeground(c,g,{left:camera.x-w/2/camera.zoom,right:camera.x+w/2/camera.zoom,top:camera.y-h/2/camera.zoom,bottom:camera.y+h/2/camera.zoom},c.still?0:g.time);
 const halfW=camera?w/(2*camera.zoom):Infinity,halfH=camera?h/(2*camera.zoom):Infinity;
 for(const b of BUILDINGS){const {x,y,w,h,type}=b;if(camera&&(Math.abs(x+w/2-camera.x)>halfW+w||Math.abs(y+h/2-camera.y)>halfH+h))continue;if(!['home','grandma','garageSmall'].includes(type))drawBuildingSign(c,b);if(['shop','subshop','pub','market','supermarket','restaurant'].includes(type)){box(c,x+8,y+h-73,w-16,b.id==='nightMarket'?50:29,b.id==='nightMarket'?'#1767b3':'#353d59',2);signText(c,b.label,x+w/2,y+h-(b.id==='nightMarket'?47:57),b.id==='nightMarket'?36:22,'#fff8f0','Arial,sans-serif',w-27);}if(type==='restaurant')label(c,'PIZZA · PASTA',x+w/2,y+35,13,'#f0cfae');if(type==='police'){box(c,x,y+h-41,w,26,'#658ea7',0);signText(c,'BOROUGH POLICE',x+w/2,y+h-27,19,'#fff9e6','Arial,sans-serif',w-12);}}
 box(c,3550,1550,170,42,'#617b96',4);box(c,3560,1557,150,24,'#a6d1ce',2);signText(c,'BUS STOP',3635,1570,14,'#293f50','Arial,sans-serif',145);
 const {x,y}=LAKES_SIGN;c.save();
 // Two short posts and feet use the same construction as the club billboard.
 for(const px of [x-88,x+81]){box(c,px,y+115,7,31,'#576971',1);box(c,px-4,y+143,15,5,'#647e76',1);}
 box(c,x-4,y+20,8,42,'#7a817a');box(c,x-39,y-39,78,64,'#eee4cf',4,'#536d7a');
 dot(c,x,y-7,24,'#c75f7e');dot(c,x,y-7,18,'#eee4cf');
 box(c,x-13,y-13,26,12,'#536575',3);box(c,x-8,y-19,16,8,'#536575',2);
 // The tyres project below the body so the front-view silhouette reads as a car.
 for(const dx of [-11,5])box(c,x+dx,y-2,6,8,'#536575',1.5);
 line(c,[{x:x-18,y:y+10},{x:x+18,y:y-24}],'#c75f7e',5);
 box(c,x-107,y+64,214,56,'#e3d4b6',4,'#536d7a');box(c,x-103,y+68,206,48,'#4e716b',2);
 signText(c,'THE LAKES',x,y+82,18,'#fff1d9','Courier New,monospace',195);signText(c,'ON FOOT · BIKES',x,y+105,10,'#e5f1dc','Arial,sans-serif',195);c.restore();
}

export class BoroughPainter extends TerrainCache {
 constructor(){super(ground,W,H,WORLD_WEST);}
 // Something painted on the ground has come or gone: these tiles are drawn afresh.
 forget(a){for(const {key} of this.coverage(a)){this.tiles.delete(key);this.bare.delete(key);}this.last=null;}
}
export function drawBoroughMap(c,w,h){c.fillStyle=tone('#526f70');c.fillRect(0,0,w,h);c.save();c.scale(w/MAP_W,h/H);drawOutskirtsMap(c);drawEastMap(c);for(const wood of WOODS.filter(w=>w.x>=REC_EXTENSION.x+REC_EXTENSION.w||w.y>=REC_EXTENSION.y+REC_EXTENSION.h)){c.fillStyle=tone('#588b53');c.beginPath();c.ellipse(wood.x,wood.y,wood.rx,wood.ry,0,0,TAU);c.fill();}for(const p of REWILD_PLOTS){c.fillStyle=tone('#588b53');c.beginPath();c.ellipse(p.x+p.w/2,p.y+p.h/2,p.w*.59,p.h*.57,0,0,TAU);c.fill();}for(const a of waters)poly(c,a,tone('#65babc'));drawRoads(c,true);for(const b of BUILDINGS){if(b.id==='subShop')continue;for(const r of houseParts(b))box(c,r.x,r.y,r.w,r.h,'#dbb6c3',1);}drawCircuitOverview(c);dot(c,CROSS.x,CROSS.y,65,'#f0d6b7');shadeWorldPerimeter(c,{x:MAP_W/2,y:H/2,zoom:1},MAP_W,H,MAP_W,H);c.restore();}
const furniture=[
 ...PLAZA.benches.map(p=>[p,drawBench]),...PARK_BENCHES.filter(p=>p.id!=='rec-west-fork').map(p=>[p,drawParkBench]),
 ...[...plazaBeds,...HIGH_STREET_BEDS].map(p=>[p,drawBed]),...HIGH_STREET_BEACONS.map(p=>[p,drawBeacon]),
 ...poles.map(p=>[p,drawPole])
];
function snowCap(c,p,paint){
 const old=c.globalAlpha;c.globalAlpha=old*Math.min(1,(cover.depth-.2)*1.6);
 if(paint===drawPole){const x=p.post?p.x:p.px,y=(p.post?p.y+26:p.py)-26,r=p.post?9:7;c.fillStyle='#f8fbfe';c.beginPath();c.ellipse(x,y-r*.62,r*.92,r*.5,0,0,TAU);c.fill();}
 else if(paint===drawBench||paint===drawParkBench){c.save();c.translate(p.x,p.y);c.rotate(p.a);for(const y of [-9,0,8])box(c,-35,y,70,4.6,'#f4f9fc',2);c.restore();}
 else if(paint===drawBed)for(let i=0;i<7;i++){const dx=Math.cos(i*2.4)*Math.sqrt(i)*8,dy=Math.sin(i*2.4)*Math.sqrt(i)*5;dot(c,p.x+dx,p.y+dy-1.5,4.4,'#f3f8fb');}
 c.globalAlpha=old;
}
export function drawBoroughDetails(c,g,time,area,overMill){
 for(const [p,paint] of furniture){
  if(g.felled&&paint===drawPole)continue;
  if(area&&(p.x<area.left-85||p.x>area.right+85||p.y<area.top-85||p.y>area.bottom+85))continue;
  sceneryLayer(c,g.scenery,p,ctx=>{paint(ctx,p);if(winter){if(paint===drawPole)motif(ctx,p);if(cover.depth>.2)snowCap(ctx,p,paint);}});
 }
 sparkle(c,bank,area,time);if(area){drawRiverLight(c,g,area,time,!time);drawClosure(c,area);}
 c.save();
 const b=CAMPUS;
 if(!area||area.left<=b.x+b.w&&area.right>=b.x&&area.top<=b.y+b.h&&area.bottom>=b.y){
 drawCircuitOverview(c);overMill?.(c,g);line(c,[{x:b.x,y:b.y},{x:b.x+b.w,y:b.y},{x:b.x+b.w,y:b.y+b.h},{x:b.x,y:b.y+b.h},{x:b.x,y:b.y}],'#d6b9c7',7);
 }
 const {x,y,w,h}=REPAIR_BAY;line(c,[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h},{x,y}],'#b0e7d4',4);

 c.restore();
}
export function drawWildlife(c,g,time,foreground=false){if(g.interior||g.circuit.active)return;if(g.wildlife.east)(foreground?drawBeastsAbove:drawBeastsBelow)(c,g);
 if(!foreground){for(const a of g.wildlife.horses)if(Math.hypot(a.x-g.actor.x,a.y-g.actor.y)<1800)drawHorse(c,a);for(const a of g.wildlife.animals){if(Math.hypot(a.x-g.actor.x,a.y-g.actor.y)>1800)continue;c.save();c.translate(a.x,a.y);c.rotate(a.a);const sw=a.kind==='swan',deer=a.kind==='muntjac';if(deer){c.fillStyle='#9d7564';c.beginPath();c.ellipse(0,0,20,11,0,0,TAU);c.fill();dot(c,20,-1,8,'#b18c71');for(const yy of [-7,7])for(const xx of [-12,10])box(c,xx,yy+Math.sin(a.age*(a.flee?20:4)+xx)*3,6,4,'#5d5c61',1);poly(c,[{x:23,y:-5},{x:17,y:-16},{x:29,y:-12}],'#b99578');dot(c,25,-3,1.8,'#303947');box(c,-24,-3,9,6,'#ead6bb');}else{const water=isWater(a.x,a.y);if(water){c.strokeStyle='#c9ebe56b';c.lineWidth=1.5;c.beginPath();c.ellipse(-4,0,sw?25:17,sw?15:11,0,0,TAU);c.stroke();}c.fillStyle=sw?'#f3ead7':'#a8a08b';c.beginPath();c.ellipse(0,0,sw?18:12,sw?11:8,0,0,TAU);c.fill();dot(c,sw?16:11,-2,sw?7:6,sw?'#f3ead7':'#527b70');poly(c,[{x:sw?21:16,y:-5},{x:sw?31:24,y:-1},{x:sw?21:16,y:2}],'#dba96b');dot(c,sw?18:13,-4,1.5,'#3c4654');}c.restore();}}
 else if(isLakes(g.player.x,g.player.y)){const cycle=Math.floor(time/23),phase=time%23;if(phase<8){const count=cycle%3===0?2:1;for(let i=0;i<count;i++){const x=g.player.x-650+phase*175-i*47,y=g.player.y-300+phase*35+i*35,wing=Math.sin(time*8+i)*9;line(c,[{x:x-12,y:y+wing},{x,y},{x:x+12,y:y+wing}],'#354b60',2.5);}}}
}
function indoorPlant(c,x,y,size=11){box(c,x-size*.55,y,size*1.1,size*.8,'#a7787c',2);dot(c,x,y-4,size,'#669488');dot(c,x-5,y-8,size*.65,'#91b293');dot(c,x+5,y-9,size*.5,'#a9bda0');}
function indoorRug(c,r){box(c,r.x,r.y,r.w,r.h,r.color,5);c.strokeStyle='#ead4c460';c.lineWidth=2;c.strokeRect(r.x+8,r.y+8,r.w-16,r.h-16);for(let x=r.x+10;x<r.x+r.w-8;x+=10){line(c,[{x,y:r.y-3},{x,y:r.y}],'#d6bdac',1);line(c,[{x,y:r.y+r.h},{x,y:r.y+r.h+3}],'#d6bdac',1);}}
function cozyFurniture(c,f){const {x,y,w,h,kind}=f;box(c,x+3,y+4,w,h,'#40384b28',3);c.lineWidth=1;
 if(kind==='armchair'){drawArmchair(c,f);}
 else if(kind==='sofa'){box(c,x,y,w,h,'#566879',9);box(c,x+7,y+5,w-14,h-11,f.color,7);for(let i=0;i<2;i++)box(c,x+12+i*(w-29)/2,y+15,(w-40)/2,h-25,i?'#cbaeb6':'#9abfc0',5);box(c,x,y+8,12,h-9,f.color,4);box(c,x+w-12,y+8,12,h-9,f.color,4);box(c,x+8,y+3,w-16,12,f.color,4);}
 else if(kind==='coffee'){box(c,x,y,w,h,'#b59782',6,'#887d81');box(c,x+10,y+7,w*.35,h-15,'#e9d5b5',1);line(c,[{x:x+15,y:y+14},{x:x+w*.38,y:y+14}],'#b393a1',2);dot(c,x+w-20,y+h/2,7,'#eee0c6');dot(c,x+w-20,y+h/2,4,'#887776');}
 else if(kind==='tv'){box(c,x,y,w,h,'#9c827d',3);box(c,x+5,y+6,w-10,h-23,'#43475c',3);box(c,x+9,y+10,w-18,h-31,'#83aaa9',2);poly(c,[{x:x+9,y:y+h-22},{x:x+9,y:y+h*.5},{x:x+w*.45,y:y+h*.35},{x:x+w-9,y:y+h*.6},{x:x+w-9,y:y+h-22}],'#718594');dot(c,x+w*.7,y+26,7,'#e7c2a5');box(c,x+w/2-8,y+h-13,16,5,'#5b5364');}
 else if(kind==='bookcase'||kind==='sideboard'){box(c,x,y,w,h,'#9f8179',3,'#726c75');for(let i=0;i<Math.floor(w/12);i++)box(c,x+5+i*12,y+6,8,h-12,['#b0c5ba','#c899ac','#dfc49b','#929db8'][i%4],1);if(kind==='sideboard'){box(c,x+8,y+7,w-16,h-14,'#bb9b85');indoorPlant(c,x+w/2,y+13,10);}}
 else if(kind==='counter'){box(c,x,y,w,h,'#bda494',2);box(c,x+2,y+2,w-4,h-8,'#ead8bb',2);for(let xx=x+7;xx<x+w-12;xx+=43){line(c,[{x:xx,y:y+9},{x:xx,y:y+h-9}],'#c7b4a5',1);box(c,xx+8,y+h-17,17,3,'#9c8f91',1);}box(c,x+15,y+9,49,h-24,'#8ba8ae',4,'#c8c2b4');box(c,x+22,y+14,35,h-34,'#a4c4c5',2);line(c,[{x:x+40,y:y+9},{x:x+40,y:y+2},{x:x+51,y:y+2}],'#788a98',3);box(c,x+w-62,y+7,49,h-20,'#5b6276',3);for(const dx of [10,33])for(const dy of [12,29])dot(c,x+w-62+dx,y+dy,6,'#919a9f');box(c,x+w-93,y+11,22,28,'#c5a47f',2);}
 else if(kind==='fridge'){box(c,x,y,w,h,'#c2cfcb',3,'#8a9c9f');line(c,[{x:x+2,y:y+h*.35},{x:x+w-2,y:y+h*.35}],'#8fa3a9',2);box(c,x+5,y+h*.45,4,15,'#7f909a',2);box(c,x+w-15,y+8,9,11,'#d0a5b9',1);}
 else if(kind==='table'){box(c,x,y,w,h,'#a28b7f',7,'#807484');box(c,x+10,y+8,w-20,h-16,'#d5c3b4',4);for(const side of [-1,1])for(const xx of [x+15,x+w-39])box(c,xx,side<0?y-14:y+h+2,24,12,'#9c8c91',3);for(const xx of [x+25,x+w-25]){dot(c,xx,y+h/2,11,'#eee2cb');dot(c,xx,y+h/2,7,'#d6c4be');}dot(c,x+w/2,y+h/2,10,'#ddbdc6');indoorPlant(c,x+w/2,y+h/2-4,7);}
 else if(kind==='bistro'){
  const ty=y+19,th=h-38;for(const cy of [y,y+h-18]){box(c,x+w/2-19,cy,38,18,'#846c78',5);box(c,x+w/2-15,cy+4,30,9,'#c99b9c',3);}
  box(c,x+4,ty,w-8,th,'#a17c72',6,'#7b6b75');box(c,x+8,ty+4,w-16,th-8,'#efd9bd',4);
  for(const yy of [y+33,y+h-33]){dot(c,x+w/2,yy,12,'#f7ecda');dot(c,x+w/2,yy,9,'#c58f68');}
  dot(c,x+24,y+h/2,5,'#c9ae9b');dot(c,x+24,y+h/2,3,'#9a6e7d');box(c,x+w-22,y+h/2-9,3,18,'#a49b96',1);box(c,x+w-17,y+h/2-9,2,18,'#a49b96',1);
 }
 else if(kind==='piano'){box(c,x,y,w,h,'#484557',4,'#797388');box(c,x+8,y+9,w-16,h-32,'#5a5261',2);box(c,x+4,y+h-24,w-8,20,'#eee5d0',1);for(let i=0;i<14;i++){const xx=x+5+i*(w-10)/14;line(c,[{x:xx,y:y+h-24},{x:xx,y:y+h-5}],'#8d8690',.7);if(i%7!==2&&i%7!==6)box(c,xx+2,y+h-24,3,12,'#35394c',0);}box(c,x+w/2-25,y+h+13,50,14,'#897a88',3);box(c,x+w/2-15,y+14,30,17,'#e1cfb6',1);}
 else if(kind==='pew'){box(c,x,y,w,h,'#927b7a',3);box(c,x+3,y+3,w-6,7,'#c1a28e',2);line(c,[{x:x+6,y:y+h-5},{x:x+w-6,y:y+h-5}],'#786e7a',3);}
 else if(kind==='altar'){box(c,x,y,w,h,'#a29798',3);box(c,x+4,y+4,w-8,h-8,'#e8dcc6',2);for(const dx of [25,w-25]){box(c,x+dx,y+12,4,20,'#c6a480');dot(c,x+dx+2,y+11,3,'#e6b67c');}line(c,[{x:x+w/2,y:y+10},{x:x+w/2,y:y+42}],'#a58982',4);line(c,[{x:x+w/2-10,y:y+20},{x:x+w/2+10,y:y+20}],'#a58982',4);}
 else if(kind==='desk'){box(c,x,y,w,h,'#b2a08c',3,'#89828b');box(c,x+9,y+8,27,21,'#e9d8b9',1);line(c,[{x:x+14,y:y+14},{x:x+30,y:y+14}],'#a1a3a4',1);line(c,[{x:x+47,y:y+9},{x:x+52,y:y+26}],'#c28ba0',2);box(c,x+w/2-15,y+h+5,30,12,'#7b9fa5',3);}
 else if(kind==='stage'||kind==='bench'){box(c,x,y,w,h,kind==='stage'?'#9d8c8b':'#9f8d86',3);line(c,[{x:x+4,y:y+5},{x:x+w-4,y:y+5}],'#c7af98',3);}
 else if(['shelf','produce','fridgeRow'].includes(kind)){box(c,x,y,w,h,kind==='produce'?'#a78f78':'#809994',3,'#637e82');for(let yy=y+7;yy<y+h-11;yy+=26)for(let xx=x+6;xx<x+w-10;xx+=19){if(kind==='produce')dot(c,xx+6,yy+5,6,['#b5c08b','#cfaa80','#bca0aa'][Math.floor(xx/19)%3]);else box(c,xx,yy,12,16,['#e3c9a4','#adc5b3','#cc99af','#a4b5cb'][(Math.floor(xx/19)+Math.floor(yy/26))%4],1);}if(kind==='fridgeRow'){for(let xx=x+2;xx<x+w-2;xx+=64){c.strokeStyle='#d9dfce';c.lineWidth=2;c.strokeRect(xx,y+2,62,h-4);}}}
 else if(kind==='checkout'){box(c,x,y,w,h,'#9d8a92',3);box(c,x+5,y+5,w-10,h-10,'#c6b8aa',2);box(c,x+w-43,y+8,32,26,'#4f6472',2);box(c,x+w-38,y+11,22,12,'#9bcbc6',1);box(c,x+18,y+10,30,27,'#dcc2a4',2);}
 else if(kind==='service'){
  box(c,x,y,w,h,'#a78185',4);box(c,x+3,y+3,w-6,h-9,'#e1c9b2',3);
  for(let i=0;i<3;i++){dot(c,x+22+i*19,y+19,12,'#cbb5a4');dot(c,x+22+i*19,y+17,10,'#eee0c9');}
  box(c,x+103,y+6,75,25,'#a98a77',2);dot(c,x+140,y+18,11,'#dca76d');dot(c,x+140,y+18,7,'#d48a6d');
  box(c,x+w-53,y+6,41,26,'#546f74',3);box(c,x+w-47,y+9,28,12,'#a9cec4',1);label(c,'BUON APPETITO',x+226,y+20,7,'#866578');
 }
 else if(kind==='subcounter'){box(c,x,y,w,h,'#9b7b8e',4);box(c,x+4,y+4,w-8,h-12,'#bba5a1',2);for(let i=0;i<6;i++){box(c,x+13+i*31,y+9,25,22,['#9d5960','#7d9c7c','#d0bb91','#d4a384','#7f9b83','#c6b894'][i],3);}box(c,x+w-69,y+7,52,31,'#506b75',3);box(c,x+w-61,y+11,34,15,'#a7d3c8',1);}
}
export function drawInterior(c,g,time,person,rabbit,body){if(drawOptionalInterior(c,g,time,person)||drawPowerInterior(c,g,time,person)||drawPrisonInterior(c,g,time,person)||drawStopInterior(c,g,time,person)||drawFarmShop(c,g,time,person)||drawBaseInterior(c,g,time,person,rabbit,body))return;const id=g.interior,a=INTERIORS[id],w=a.width,h=a.height;
 box(c,5,9,w,h,'#141c2b55',8);box(c,0,0,w,h,id==='cave'?'#2e3047':'#5b566b',5);
 if(id==='farm-office'){drawFarmOffice(c,g);}else if(id==='cave'){
  for(const path of a.paths)line(c,path,'#514d64',132);for(const path of a.paths)line(c,path,'#7e7186',114);for(const path of a.paths)line(c,path,'#a18e9f',104);
  for(let i=0;i<32;i++){const r=rng(i*7919+71),x=48+r()*(w-96),y=48+r()*(h-96);dot(c,x,y,4+r()*6,'#665d77');}
  const x=a.exit.x,y=a.exit.y;for(let i=0;i<6;i++)box(c,x-23,y-48+i*9,46,4,'#cbb999',1);box(c,x-24,y-52,4,60,'#d7c3a4',1);box(c,x+21,y-52,4,60,'#d7c3a4',1);label(c,'↑ TOWN',x,y+27,11,'#e9cfbd');
 }else{
  box(c,20,20,w-40,h-40,id==='church'?'#c3bbad':'#d8bfb0',2);box(c,28,28,w-56,h-56,id==='church'?'#b9b2aa':'#d8c2b1',1);
  for(let y=32,row=0;y<h-30;y+=24,row++){line(c,[{x:30,y},{x:w-30,y}],id==='church'?'#8e989730':'#ab978a40',1);for(let x=30+(row%2)*44;x<w-30;x+=88)line(c,[{x,y},{x,y:y+23}],'#b1a39530',1);}
  if(a.tiles){const t=a.tiles;for(let x=t.x;x<t.x+t.w;x+=24)for(let y=t.y;y<t.y+t.h;y+=24)box(c,x,y,Math.min(23,t.x+t.w-x),Math.min(23,t.y+t.h-y),(Math.floor(x/24)+Math.floor(y/24))%2?'#d1c6b1':'#e5d7bf',0);}
  for(const rug of a.rugs||[])indoorRug(c,rug);
  // Small windows, pictures, plants and possessions make the reduced rooms feel lived in.
  if(['home','grandma'].includes(id)){
   for(const x of [95,w-170]){box(c,x,17,80,22,'#ead9be',2);box(c,x+4,18,72,15,blendColour('#9fc9c7','#253454',c.night?.dark||0),1);line(c,[{x:x+40,y:18},{x:x+40,y:32}],'#eee1c7',2);box(c,x-6,18,10,28,'#b991a8',2);box(c,x+76,18,10,28,'#b991a8',2);}
   for(const [x,y] of [[38,48],[w-49,h-57]])if(winter&&x===38&&id!=='home')indoorTree(c,x+6,y+24,id);else indoorPlant(c,x,y,12);
   box(c,220,40,35,27,'#a48b7b',2);box(c,224,44,27,19,'#c8a3b0',1);dot(c,234,51,5,'#e2c69e');
  }
  if(id==='church'){
   box(c,263,150,74,397,'#b291a21e',2);
   for(let i=0;i<3;i++){const y=175+i*136;box(c,18,y,9,58,['#bc95c2','#84bec0','#dfb596'][i],2);poly(c,[{x:29,y},{x:29,y:y+58},{x:231,y:y+144},{x:256,y:y+105}],['#c8a4d239','#8bd8cf32','#f0c19739'][i]);}
   indoorPlant(c,100,150,15);indoorPlant(c,w-100,150,15);
  }
  if(id==='wildward'){
   box(c,28,164,w-56,5,'#a9948f',1);label(c,'WILDWARD',w/2,24,17,'#f0d4be');
   for(const x of [48,495]){box(c,x,183,16,118,'#a1818b',2);box(c,x+2,187,12,110,'#8ababc',1);indoorPlant(c,x+8,322,12);}
   box(c,426,39,91,45,'#5c766e',2);label(c,'TODAY',471,50,8,'#f5dcc0');label(c,'PIZZA + PASTA',471,66,10,'#fff0d8',83);
   indoorPlant(c,43,449,13);indoorPlant(c,w-43,449,13);
  }
  if(id==='market'){label(c,'ALDI',310,29,16);label(c,'FRESH TODAY',504,151,10,'#6b6876');}
  if(id==='school'){
   for(const x of [60,485]){box(c,x,49,190,22,'#64887e',2);label(c,'HUXLOW',x+95,60,10,'#d1d8bf');}
   box(c,330,60,80,55,'#9d8896',2);for(let i=0;i<3;i++)box(c,338+i*22,69,17,30,['#dcc9ae','#b7c8b9','#c4a8bd'][i],1);label(c,'NOTICES',370,126,9);
   box(c,55,425,195,35,'#b5a0a133',2);indoorPlant(c,690,415,12);
  }
  if(id==='subshop'){
   box(c,28,28,w-56,64,'#55878c',2);label(c,'2sub2way',w/2,51,28,'#ffe2e8');label(c,'GOOD BREAD. NO QUESTIONS.',w/2,76,8,'#b6e2d1');
   box(c,42,205,63,39,'#eee0bd',2);label(c,'TOASTED',74,217,10,'#34455e',57);label(c,'FRESH',74,234,11,'#a56c8a');indoorPlant(c,389,265,12);
  }
  for(const f of a.furniture){if(id==='home'&&f.kind==='tv')drawHomeTV(c,f,time);else if(f.kind!=='prison-bed')cozyFurniture(c,f);}
  if(winter&&id==='home')indoorTree(c,HOME_TREE.x,HOME_TREE.y,id);
  drawAudiRoomProps(c,g);if(id==='home'){drawFloorController(c,g);drawHeadset(c,g,time);}if(id==='grandma')drawGrandmaDetails(c);if(id==='police')drawPoliceDetails(c,a,person,g);
  c.lineWidth=1;
  if(id==='wildward'){
   a.furniture.filter(f=>f.kind==='bistro').forEach((f,i)=>{
    for(const side of i<2?[-1,1]:[-1]){
     const px=f.x+f.w/2,py=side<0?f.y+9:f.y+f.h-9;person(c,{x:px,y:py,a:side<0?Math.PI/2:-Math.PI/2},['#859eac','#c195a8','#93aa92','#b3a0c5'][i],.9);
     const fy=side<0?f.y+33:f.y+f.h-33;
     if((i+(side>0?1:0))%2===0){dot(c,px,fy,8,'#dea46a');dot(c,px,fy,6.4,'#e7c087');for(const [dx,dy] of [[-3,-2],[3,1],[-1,4]])dot(c,px+dx,fy+dy,1.9,'#b95e68');line(c,[{x:px-6,y:fy},{x:px+6,y:fy}],'#bf976a',.7);}
     else{for(let j=0;j<7;j++){const yy=fy-5+j*1.6;line(c,[{x:px-5,y:yy},{x:px+Math.sin(j*1.7)*3,y:yy+1},{x:px+5,y:yy}],'#d0a66c',1.4);}dot(c,px+2,fy,3,'#ac6b68');dot(c,px-3,fy-2,1.6,'#6c9678');}
     const reach=1+Math.sin(time*1.5+i+side)*.7;dot(c,px+10,py+(side<0?9:-9)*reach,2.5,'#d6b190');
    }
   });
   person(c,{x:444,y:111,a:Math.PI/2},'#c9a7a0',1);box(c,437,100,17,7,'#f0e2ca',3);dot(c,443,99,7,'#f0e2ca');
  }
  if(id==='hiroji')drawHiroji(c,g,time,person);
  if(id==='grandma'&&!g.story?.sting.state.grandmaArrested){const p=a.spots[0];person(c,{name:'Grandma',x:p.x,y:p.y-14,a:Math.PI/2},'#b9a3c8',1.15);}
  if(id==='market')person(c,{x:495,y:277,a:Math.PI/2},'#7d9b9e',1.05);
  if(id==='subshop'){person(c,{x:257,y:100,a:Math.PI/2},'#d1a17b',1.05);box(c,248,90,19,6,'#e9ddc2',2);}
  if(id==='church'){person(c,{x:156,y:327,a:-Math.PI/2},'#a7acb2',.9);person(c,{x:455,y:478,a:-Math.PI/2},'#a991a6',.9);}
  if(id==='school'){person(c,{x:142,y:443,a:0},'#9cb7ae',.9);person(c,{x:570,y:439,a:Math.PI},'#c59da3',.9);}
  for(const wall of a.walls.filter(w=>!w.barred)){box(c,wall.x+2,wall.y+3,wall.w,wall.h,'#3e3c5130',1);box(c,wall.x,wall.y,wall.w,wall.h,'#827989',1);}
  box(c,a.exit.x-28,h-28,56,12,'#a18a8b',1);box(c,a.exit.x-23,h-24,46,7,'#c8ac9f',1);label(c,'↓',a.exit.x,h-14,12,'#ebd6bd');
 }
 drawFarmActors(c,g,time,person);drawTreasureInterior(c,g);drawStoryInterior(c,g,time,person);drawStingActors(c,g,time,person,()=>{});drawCaveScene(c,g,time);drawFinaleRoom(c,g,person,body,time);
 c.lineWidth=1;const o=g.navigationObjective;if(!o?.hideWaypoint&&(o?.room===id||g.adventure.job&&g.adventure.objective(g).indoor===id))dot(c,o.x,o.y,22,'#ffaec030');if((g.pookie.following||g.pookie.den?.room===id)&&!g.family?.guise)rabbit(c,g.pookie);if(!drawArmchairCharlie(c,g,person)&&!drawStingHomePlayer(c,g,time,person)&&!drawAudiPlayer(c,g,person)&&!drawHomePlayer(c,g,time,person))person(c,g.player,'#73d3d3',1.1);drawCaveDust(c,g);
}
