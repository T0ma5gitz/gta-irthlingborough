// Below ground: the cellar under the Cross, Grandma's way out of it, and the old
// mine she went through the roof of without noticing. Three places, each in one
// piece, so there is no door between one chamber of the mine and the next.
import {INTERIORS} from './interiors.mjs?v=169';
import {drawTreasureInterior} from './treasure-art.mjs?v=71';
import {Hollow,Field,track,noise} from './after-rock.mjs?v=169';
import {Sheets} from './after-ground.mjs?v=169';
import {ART,box,dot,oval,ln,goop,GOO} from './after-art.mjs?v=169';
import {MINE,beam,web,phone,rock} from './after-mine-art.mjs?v=169';
import {rng,hash} from './after-plan.mjs?v=169';
import {slime} from './after-slime.mjs?v=169';
import {puff} from './after-life.mjs?v=169';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const LOOK={
 cave:{top:'#1b1922',edge:'#2c2935',face:['#322e3c','#433d4f','#544c61','#645b72'],line:'#1b192299',floor:'#786d82',blot:['#8d8196','#5f566b','#6d6a62'],stone:['#8a8096','#6f667c','#a095a8','#5f566b'],tone:'#33332c'},
 dig:{top:'#170f0a',edge:'#2b1c13',face:['#2f2017','#402c20','#523a2a','#634733'],line:'#1a100a88',floor:'#7b5d45',blot:['#8f7053','#5a4231','#6a4e39'],stone:['#8b8078','#75695f','#6b4e3a','#8a6a50'],tone:'#52483b'},
 mine:{top:'#140e0a',edge:'#2a1b12',face:['#331f14','#4b2f1e','#63402a','#785034'],line:'#1d110a99',floor:'#665546',blot:['#7d6550','#4d3f34','#7a5138'],stone:['#8a5a35','#6e452b','#a06c40','#54382a','#7c6a58'],tone:'#6a6154'}
};
const along=(pts,x,y)=>{let best=1e9,u=0,sum=0,at=0;for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],l=Math.hypot(c-a,d-b),t=clamp(((x-a)*(c-a)+(y-b)*(d-b))/(l*l)),q=Math.hypot(x-a-(c-a)*t,y-b-(d-b)*t);if(q<best){best=q;at=sum+t*l;}sum+=l;}u=at/sum;return [u,best];};
const ramp=(u,l)=>{for(let i=1;i<l.length;i++)if(u<=l[i][0]){const [a,b]=l[i-1],[c,d]=l[i];return b+(d-b)*clamp((u-a)/(c-a));}return l.at(-1)[1];};
const ways=(pts,r,o={})=>pts.slice(1).map((q,i)=>({way:[pts[i][0],pts[i][1],pts[i][2]??r,q[0],q[1],q[2]??r],...o}));
const CROSS_HOLE={x:147,y:150},DIG=[[165,185],[320,262],[410,430],[590,545],[790,480],[980,560],[1085,745],[1265,880],[1480,832],[1655,945],[1722,1130],[1900,1250],[2110,1212],[2280,1330]],BREACH={x:1092,y:846},CELL={x:541,y:147};
const LEVEL=[[600,735],[545,930],[610,1115],[775,1230],[845,1360]],LEVEL2=[[800,1750],[665,1905],[480,2035],[362,2230],[366,2450],[470,2625],[620,2700]];

// ---- The cellar --------------------------------------------------------------------
function cave(){
 const a=INTERIORS.cave,parts=a.paths.flatMap(l=>ways(l.map(q=>[q.x,q.y]),47,{rough:9})),h=new Hollow({width:a.width,height:a.height,parts,rise:26,blend:9,seed:3}),r=rng(77),put=[];
 const s={id:'cave',h,put,solids:[],beams:[],webs:[],lamps:[],cover:(x,y)=>Math.hypot(x-380,y-590)<70?.34:Math.hypot(x-CROSS_HOLE.x,y-CROSS_HOLE.y)<46?.42:.8,fit:true,exit:a.exit,start:{x:380,y:560}};
 put.push({k:'steps',x:380,y:627,z:4},{k:'hole',...CROSS_HOLE,a:.62,z:1,n:3,s:1.06},{k:'tray',x:204,y:232,a:.5,z:3});
 for(const x of [250,330,430,520])put.push({k:'rock',x,y:h.wall(x,x<300||x>480?330:262)+14,size:5+r()*6,n:x,z:1});
 // It has come down every wall there is.
 for(const [x,y,w] of [[120,170,44],[196,170,50],[262,300,58],[330,256,64],[420,254,60],[500,290,70],[566,200,48],[650,190,52],[300,400,40],[470,420,46]])put.push({k:'drape',x,y:h.wall(x,y)+1,w,h:28,z:3,n:x});
 for(const [x,y,q] of [[96,250,17],[178,300,14],[640,300,19],[572,392,15],[668,214,13],[330,470,15],[440,520,13],[268,356,13],[520,312,14],[204,118,12]])put.push({k:'sacs',x,y,size:q,n:Math.round(x+y),z:3});
 for(const [x,y,q,n] of [[252,372,34,1],[560,352,38,2],[600,232,30,3],[170,262,32,4],[392,498,27,5],[470,300,26,6],[300,292,24,7]])put.push({k:'goop',x,y,size:q,n:n*17,z:2});
 for(const [x,y,l,w,e] of [[186,300,112,40,1],[560,344,112,44,.9],[612,200,110,40,1.57]])s.webs.push({x,y,l,w,a:e,n:x});
 s.ways=[{...CROSS_HOLE,reach:62,to:'dig',tx:222,ty:222,ta:.5,label:'GO IN'}];
 s.before=p=>drawTreasureInterior(p,{interior:'cave',treasure:{stage:3}});
 s.clear=[{...CROSS_HOLE,r:34}];s.drips=[[340,360],[590,420],[160,210]];return s;
}
// ---- Grandma's tunnel --------------------------------------------------------------
function dig(){
 const pts=DIG.map((q,i)=>[...q,i===0?54:i===DIG.length-1?66:50]),h=new Hollow({width:2460,height:1560,parts:[...ways(pts,50,{rough:15}),{way:[1100,790,80,BREACH.x,BREACH.y,92],rough:14}],rise:24,blend:22,seed:11}),r=rng(91),put=[],c=track(DIG,8);
 const wet=[[0,.86],[.16,.62],[.3,.56],[.4,.78],[.5,.84],[.58,.6],[.7,.34],[.82,.17],[.92,.07],[1,0]];
 const s={id:'dig',h,put,solids:[{x:BREACH.x,y:BREACH.y,r:58,sq:.74}],beams:[],webs:[],lamps:[],cover:(x,y)=>{const [u]=along(DIG,x,y);return ramp(u,wet)*(Math.hypot(x-165,y-185)<56?.5:1);},start:{x:222,y:222}};
 put.push({k:'hole',x:150,y:172,a:.3+Math.PI,n:5,z:1,s:1},{k:'breach',...BREACH,size:80,n:7,z:1,r:200});
 // Bed slats, holding up what they can.
 for(let i=9;i<c.length-6;i+=12){const q=c[i],half=52,bad=hash(i,3,8)<.16;if(Math.hypot(q.x-BREACH.x,q.y-BREACH.y)<128)continue;
  if(bad){put.push({k:'slat',x:q.x+Math.cos(q.a+1.57)*20,y:q.y+Math.sin(q.a+1.57)*20,a:q.a+.5+hash(i,1),size:74,snap:1,z:3});continue;}
  s.beams.push({x:q.x,y:q.y,a:q.a+Math.PI/2+(hash(i,4)-.5)*.13,l:half*2+12,n:i});for(const e of [-1,1]){const x=q.x-Math.sin(q.a)*half*e*.93,y=q.y+Math.cos(q.a)*half*e*.93;put.push({k:'_post',x,y,z:3,col:'#8f6d46'});}}
 for(let i=4;i<c.length;i+=5){const q=c[i],e=hash(i,7)<.5?-1:1,x=q.x-Math.sin(q.a)*46*e,y=q.y+Math.cos(q.a)*46*e,k=hash(i,9);if(k<.3)put.push({k:'root',x,y,a:Math.atan2(q.y-y,q.x-x),n:i,z:2});else if(k<.52)put.push({k:'rock',x,y,size:4+hash(i,2)*8,n:i,z:1});else if(k<.68)put.push({k:'scree',x,y,size:24,count:14,n:i,z:1});}
 for(let i=0;i<c.length;i+=4){const q=c[i],u=i/c.length,w=ramp(u,wet),k=hash(i,12),e=hash(i,13)<.5?-1:1,x=q.x-Math.sin(q.a)*44*e,y=q.y+Math.cos(q.a)*44*e;
  if(Math.hypot(x-BREACH.x,y-BREACH.y)<100||u<.03)continue;if(k<w*.5){if(h.out(x,y)[1]<-.55&&h.floor.at(x,y-10)>-8)put.push({k:'drape',x,y:h.wall(x,y+12)+1,w:30+hash(i,5)*40,h:24,n:i,z:3});else put.push({k:'sacs',x,y,size:8+hash(i,6)*9,n:i,z:3});}
  else if(k<w*.9)put.push({k:'goop',x:q.x+(hash(i,20)-.5)*50,y:q.y+(hash(i,21)-.5)*50,size:9+hash(i,22)*20*w,n:i,z:2});else if(k>1-w*.25)put.push({k:'veins',x,y,a:Math.atan2(q.y-y,q.x-x)+(hash(i,23)-.5),size:60+hash(i,24)*70,n:i,z:1});
  if(k>.5&&k<.5+w*.24)s.webs.push({x:q.x,y:q.y,a:q.a,l:104,w:30+hash(i,25)*34,n:i});}
 // Out of the worst of it, on hands and feet, in a hurry.
 const mark=(u,o)=>{const q=c[Math.min(c.length-1,Math.floor(c.length*u))];put.push({x:q.x-Math.sin(q.a)*(o.off||0),y:q.y+Math.cos(q.a)*(o.off||0),z:2,n:Math.round(u*999),...o,a:q.a+(o.turn||0)});};
 mark(.56,{k:'feet',count:8,off:-10});mark(.63,{k:'clawed',len:56,off:16,turn:Math.PI});mark(.66,{k:'feet',count:9,off:8});mark(.735,{k:'feet',count:8,off:-9});mark(.77,{k:'clawed',len:70,off:-14,turn:Math.PI});mark(.82,{k:'feet',count:9,off:6});mark(.885,{k:'clawed',len:48,off:12,turn:Math.PI+.2});mark(.91,{k:'feet',count:5,off:-4});
 for(let i=0;i<26;i++){const u=.57+hash(i,31)*.4,off=(hash(i,32)<.5?-1:1)*(30+hash(i,33)*16);mark(u,{k:'hand',off,turn:hash(i,34)*2-1+1.57,s:1+hash(i,35)*.25,al:1.1-u});}
 // Under the cell: a heap she stood on, and daylight of a sort.
 const end={x:2290,y:1322};put.push({k:'scree',x:2330,y:1352,size:44,count:44,n:5,z:1},{k:'scree',x:2270,y:1374,size:36,count:26,n:6,z:1},{k:'slat',x:2318,y:1296,a:.3,size:70,z:2},{k:'slat',x:2314,y:1312,a:.24,size:66,z:2},{k:'slat',x:2308,y:1328,a:.2,size:62,z:2},{k:'_tiles',x:2246,y:1380,z:2},{k:'tray',x:2212,y:1262,a:2.3,z:2},{k:'bag',x:2340,y:1300,a:1,n:2,z:2});
 s.lamps=[{x:2306,y:1312,r:330,color:'#cfdcea',power:.95},{x:2300,y:1310,r:120,color:'#eef4f8',power:.5},{x:BREACH.x,y:BREACH.y,r:360,color:'#e2e33e',power:1,pulse:1}];s.shaft=end;
 s.ways=[{x:150,y:172,reach:60,to:'cave',tx:190,ty:214,ta:.8,label:'CLIMB UP'},{...BREACH,reach:104,to:'mine',tx:1000,ty:545,ta:Math.PI,label:'GO IN'},{x:2306,y:1318,reach:58,to:'police',tx:577,ty:172,ta:.6,label:'CLIMB UP'}];
 s.hug=.5;s.clear=[{...BREACH,r:84},{x:150,y:172,r:34}];s.drips=[[590,545],[1180,820],[1720,1130],[400,420]];return s;
}
// ---- The mine ----------------------------------------------------------------------
function mine(){
 const SRC={x:1215,y:2452},parts=[
  {way:[770,120,84,770,400,90],rough:12},{x:760,y:565,w:640,h:430,r:150,rough:22},{way:[1000,545,80,1110,515,62],rough:16},...ways(LEVEL,64,{rough:3,lined:1}),
  {x:1120,y:1580,w:780,h:450,r:80,rough:13},{way:[845,1360,70,820,1640,86],rough:8},...ways(LEVEL2,64,{rough:3,lined:1}),
  {x:1040,y:2700,w:900,h:500,r:150,rough:26},{way:[1215,2560,170,1215,2480,160],rough:18},{way:[1400,2800,96,1540,2890,66],rough:16}];
 const h=new Hollow({width:1700,height:3080,parts,rise:38,blend:34,seed:23}),put=[],solids=[],s={id:'mine',h,put,solids,beams:[],webs:[],lamps:[],boards:[],rails:[],start:{x:1000,y:545}};
 const at=(k,x,y,o={},hit)=>{put.push({k,x,y,a:0,n:Math.round(x*3+y),z:3,...o});if(hit)solids.push(typeof hit==='number'?{x,y,r:hit}:{x:x-hit[0]/2,y:y-hit[1]/2,w:hit[0],h:hit[1]});},on=(k,x,y,o={},hit)=>at(k,x,h.wall(x,y)+(o.drop||0),{z:2,...o},hit);
 // How thick it lies. Splashes in the places people lived; no ground left at the end.
 s.cover=(x,y)=>{const spots=[[1040,520,200,.72],[520,690,120,.55],[800,330,130,.3],[650,1120,150,.44],[1420,1480,170,.55],[960,1720,140,.45],[820,1420,110,.4],[480,2040,160,.5]];let v=.1;for(const [u,w,q,k] of spots)v=Math.max(v,k*clamp(1.35-Math.hypot(x-u,y-w)/q));if(y>1840){const [u]=along(LEVEL2,x,y);v=Math.max(v,.16+u*.4);}if(y>2420&&x>520)v=Math.max(v,.3+.82*clamp(1-Math.hypot(x-SRC.x,(y-SRC.y)*1.1)/680));if(Math.hypot(x-SRC.x,y-SRC.y)<250)v=Math.max(v,1.25);return v;};
 // Rails: in from the blocked heading, past the phone, and down to the face.
 const line=track([[768,262],[766,420],[700,600],...LEVEL,[842,1480],[826,1620],...LEVEL2,[780,2716],[960,2706]],8);s.rails=[line];
 // Timber sets, and boards behind them to hold the sides back.
 for(const l of [LEVEL,LEVEL2]){const c=track(l,8);for(let i=3;i<c.length-2;i+=11){const q=c[i];s.beams.push({x:q.x,y:q.y,a:q.a+Math.PI/2,l:138,n:i,mine:1});for(const e of [-1,1]){const x=q.x-Math.sin(q.a)*57*e,y=q.y+Math.cos(q.a)*57*e;put.push({k:'_post',x,y,z:5,col:'#6a5036',big:1});}}
  for(let i=8;i<c.length-4;i+=11){const q=c[i],e=(i%2?1:-1);if(hash(i,l.length,5)<.6)at('bulb',q.x-Math.sin(q.a)*50*e,q.y+Math.cos(q.a)*50*e,{a:hash(i,2)*6,z:4});}}
 for(const e of [-1,1]){for(const y of [190,300]){const x=770+e*78;put.push({k:'_post',x,y,z:5,col:'#6a5036',big:1});}}s.beams.push({x:770,y:318,a:.02,l:176,n:2,mine:1});
 for(const l of h.rim)for(let i=0;i<l.length;i++){const [x,y]=l[i],b=l[(i+1)%l.length];if(h.which(x,y)?.lined)s.boards.push({x,y,b,out:h.out(x,y),n:i});}
 // 1. The first chamber: where they came in, signed on, and rang up from.
 put.push({k:'collapse',x:770,y:172,n:9,z:4,r:190});solids.push({x:660,y:0,w:220,h:252});
 on('phone',588,440,{r:80});s.phone={x:588,y:h.wall(588,440)};on('sign',588,440,{drop:-47,w:78,h:13,text:[['TELEPHONE',.4,9]],z:3});
 on('rack',985,440);on('tallies',484,520);on('aid',888,420);on('sign',668,420,{drop:-18,w:56,h:24,text:[['No 2',-5,8.5],['LEVEL',5,8.5]],bg:'#8d8a78',z:3});
 const ph=s.phone;at('chair',ph.x+34,ph.y+52,{fallen:1,a:.9,z:2});at('helmet',ph.x-24,ph.y+44,{a:2.5});at('paper',ph.x+4,ph.y+64,{a:.4,z:2});at('paper',ph.x-30,ph.y+70,{a:1.9,z:2});at('lantern',ph.x-46,ph.y+30,{},7);at('boots',ph.x+62,ph.y+22,{a:2});
 at('tipped',905,690,{a:-.32},[58,34]);at('tub',758,452,{a:1.53,load:1},[30,62]);at('powder',905,410,{a:.06},[36,24]);at('powder',940,430,{a:-.3,open:1},[34,24]);at('crate',872,446,{a:.3,word:'FUSE'},[28,22]);at('barrel',478,566,{},14);at('barrel',470,602,{red:1},14);at('bucket',512,548);at('bucket',500,630,{});
 at('bench',560,760,{a:-.06,coat:1},[120,12]);at('rope',640,735,{z:2});at('stretcher',980,660,{a:.5,z:2});at('pick',690,690,{a:.7,z:2});at('shovel',820,600,{a:-.5,z:2});at('helmet',842,556,{a:.6});at('plank',655,466,{a:.4,size:58,z:1});at('plank',850,330,{a:1.1,size:64,snap:1,z:3});at('water',690,540,{a:.3,size:46,z:0});at('water',900,600,{a:-.3,size:30,z:0});
 put.push({k:'landslip',x:1062,y:522,a:-.12,n:7,z:1,r:170});solids.push({x:1136,y:512,r:34});
 for(const [x,y,q] of [[960,470,20],[1010,610,24],[930,545,15],[860,640,12],[545,690,19],[505,726,11]])at('goop',x,y,{size:q,z:3});at('sacs',1100,580,{size:15});at('sacs',1075,450,{size:12});at('sacs',470,690,{size:11});at('veins',1040,520,{a:2.9,size:190,z:1});at('veins',1050,560,{a:2.2,size:130,z:1});
 at('feet',940,560,{a:2.9,count:9,z:2});at('hand',ph.x+2,ph.y-9,{a:.3,s:1.2,z:3});at('hand',ph.x+30,ph.y-20,{a:-.5,s:1.1,z:3});at('clawed',ph.x+20,ph.y+14,{a:1.2,len:44,z:2});at('clawed',735,300,{a:1.7,len:60,z:5});at('hand',806,286,{a:.4,s:1.2,z:5});at('hand',776,272,{a:-.3,s:1.2,z:5});at('hand',742,268,{a:.1,s:1.1,z:5});
 s.lamps.push({x:1122,y:508,r:200,color:'#cdb98f',power:.42});
 // 2. The level down to the camp.
 on('sign',640,1140,{w:62,h:26,drop:-20,text:[['CAMP',-4,10],['MIND YOUR HEAD',7,5.4]],z:6});at('goop',560,960,{size:16});at('sacs',640,1080,{size:10});at('pick',560,1020,{a:1.9,z:2});at('helmet',700,1215,{a:1});at('tin',520,860,{z:2});
 // 3. Where the crew lived: beds, a fire, and a table with the game still on it.
 on('coats',1000,1500,{w:140});on('notices',1124,1500,{});on('range',1235,1500,{drop:34},[88,66]);on('shelf',1345,1500,{});on('basin',1428,1500,{drop:20},[46,30]);
 for(const [i,y] of [[0,1500],[1,1566],[2,1632],[3,1698]])at('bunk',1448,y,{n:i+1,bare:i===2},[88,38]);for(const [i,x] of [[0,1310],[1,1236],[2,1162]])at('bunk',x,1752,{a:-Math.PI/2,n:i+5,bare:i===1},[38,86]);
 at('table',1150,1590,{},[152,52]);at('bench',1150,1546,{z:2},[124,10]);at('bench',1146,1650,{z:2,a:.05},[124,10]);at('easy',1300,1500,{a:2.1},17);at('easy',1188,1484,{a:1.1,col:'#4d5650'},17);at('wireless',1094,1476,{},[42,22]);at('locker',975,1776,{count:5,open:[1,3]},[110,26]);
 at('crib',1244,1660,{a:.3});at('books',1386,1580,{a:.5,z:2});at('books',1394,1664,{a:2,z:2});at('boots',1388,1512,{a:.4});at('boots',1386,1616,{a:-.3});at('boots',1282,1700,{a:1.8});at('case',1206,1696,{a:.2,z:2});at('clothes',1380,1716,{a:1,n:3,z:2});at('clothes',1060,1690,{a:2,n:1,z:2});at('lantern',1112,1586,{z:5,lit:0});at('bucket',1290,1448);at('tin',1318,1424,{z:2});at('bottle',1226,1600,{a:.9,z:4});at('chair',1050,1620,{fallen:1,a:2.4,z:2});at('paper',1040,1560,{a:.3,z:2});at('mask',990,1600,{a:1,z:2});at('rope',948,1468,{z:2});at('barrel',930,1510,{},14);
 s.washing=[{x:930,y:1690,u:1100,v:1716}];
 for(const [x,y,q] of [[1402,1440,18],[1340,1560,13],[980,1700,20],[1080,1530,10],[880,1440,15],[1260,1560,9]])at('goop',x,y,{size:q,z:3});at('sacs',1496,1428,{size:16});at('sacs',912,1740,{size:12});on('drape',1390,1500,{w:60,h:36,z:3});at('veins',1490,1440,{a:2.4,size:150,z:1});at('goop',1424,1640,{size:15,z:4});at('hand',1182,1600,{a:1,z:4});at('clawed',1210,1584,{a:.2,len:50,z:4});at('feet',1010,1660,{a:2.6,count:9,z:2});at('hand',942,1776,{a:0,z:4});
 // 4. Down again, and it gets worse.
 for(const [x,y,q] of [[640,1930,16],[500,2010,22],[372,2170,20],[352,2330,26],[372,2470,24],[440,2590,28],[560,2680,30]])at('goop',x,y,{size:q});for(const [x,y,q] of [[590,1985,11],[330,2200,13],[405,2380,15],[420,2540,17],[540,2640,16]])at('sacs',x,y,{size:q});for(const [x,y,w] of [[700,1870,44],[420,2070,56],[560,2640,70]])on('drape',x,y+40,{w,h:36,z:6});
 const c2=track(LEVEL2,8);for(let i=34;i<c2.length-4;i+=23){const q=c2[i];s.webs.push({x:q.x,y:q.y,a:q.a,l:122,w:26+i*.28,n:i});}on('sign',520,2080,{w:64,h:26,drop:-20,bg:'#a8392c',fg:'#e6d6ae',text:[['DANGER',-4,10],['KEEP CLEAR OF TUBS',7,4.8]],z:5});at('tub',363,2300,{a:1.56,load:0},[32,60]);at('shovel',400,2420,{a:2,z:2});
 // 5. The working face, and what they let out.
 put.push({k:'source',...SRC,size:150,n:12,z:3,r:420});solids.push({x:SRC.x,y:SRC.y-8,r:118,sq:.86},{x:1060,y:2200,w:320,h:190});
 at('compressor',700,2560,{a:.05},[96,42]);at('drill',905,2580,{a:-.5,z:2});at('drill',1010,2660,{a:-1.1,z:2});at('tub',840,2712,{a:.02,load:1},[62,32]);at('tub',985,2703,{a:.06,load:1},[62,32]);at('tipped',1120,2850,{a:.3},[58,34]);at('barrow',760,2830,{a:-.4},15);at('worklamp',960,2540,{a:-.9},9);at('worklamp',1420,2660,{a:2.6},9);at('powder',640,2850,{a:.2},[36,24]);at('crate',676,2872,{a:-.2},[28,22]);at('barrel',622,2802,{},14);
 at('pick',1096,2618,{a:-1.2,z:4});at('helmet',1128,2634,{a:2,z:4});at('pick',860,2840,{a:.5,z:2});at('shovel',920,2860,{a:2.6,z:2});at('boots',1060,2640,{a:.3,z:4});at('helmet',1300,2800,{a:1});at('lantern',1040,2800,{},7);at('rope',720,2640,{z:2});at('plank',1240,2880,{a:.1,size:90,z:1});at('plank',1260,2900,{a:-.1,size:84,z:1});for(const [x,y,q,n] of [[1480,2850,60,50],[590,2600,40,30],[1380,2900,46,36]])at('scree',x,y,{size:q,count:n,z:1,r:90});for(const [x,y,q] of [[1530,2890,26],[1560,2850,20],[1495,2912,22],[1545,2925,24]])at('rock',x,y,{size:q},q*.8);
 // Props under the roof: some of them are still doing their job.
 for(const [x,y] of [[800,2590],[960,2800],[1330,2720],[1180,2760],[620,2740]]){put.push({k:'_post',x,y,z:5,col:'#7a5d3e',big:2});solids.push({x,y,r:11});}
 for(const [x,y,w] of [[880,2560,80],[990,2540,110],[1440,2570,90],[760,2520,56]])on('drape',x,y,{w,h:38,z:4});for(const [x,y,q] of [[1000,2560,24],[1410,2600,28],[1480,2700,22],[1330,2640,18],[930,2640,16],[1090,2720,20],[1250,2830,18],[880,2780,14],[700,2770,12]])at('sacs',x,y,{size:q});for(const [x,y,q] of [[900,2660,34],[1040,2760,38],[1320,2600,46],[1400,2740,40],[1180,2700,44],[1260,2770,34],[760,2670,26],[1080,2560,40],[1440,2820,28]])at('goop',x,y,{size:q,z:2});
 s.lamps.push({x:SRC.x,y:SRC.y-60,r:620,color:'#dfe04a',power:.95,pulse:1},{x:SRC.x,y:SRC.y-90,r:230,color:'#fbf98e',power:.7,pulse:1});s.source=SRC;s.mounds=[{x:SRC.x,y:SRC.y-10,r:190,h:95},{x:SRC.x-120,y:SRC.y+90,r:90,h:26},{x:SRC.x+130,y:SRC.y+100,r:100,h:30}];s.clear=[];s.runs=[];
 {const r=rng(44);for(let i=0;i<12;i++){const x=-46+i*8.3,e=x*(1.7+r()*3.2)+(r()-.5)*50,d=60+r()*r()*190,w=12+r()*18;let last=null;for(let j=0;j<=12;j++){const k=j/12,u=1-k,q={x:SRC.x+x*u*u*u+3*x*1.1*u*u*k+3*e*u*k*k+e*k*k*k,y:SRC.y-40*u*u*u-15*u*u*k+3*d*.35*u*k*k+d*k*k*k,r:w*(1-.3*Math.sin(k*Math.PI)+(k>.8?(k-.8)*2.4:0))};q.h=q.r*.62*(1-.35*k);if(last)s.runs.push({...last,u:q.x,v:q.y,q:q.r,e:q.h});last=q;}}}
 s.ways=[{x:1082,y:520,reach:62,to:'dig',tx:1180,ty:800,ta:-.5,label:'CLIMB UP'}];s.drips=[[690,540],[900,600],[560,960],[1000,1600],[480,2040],[362,2300]];s.hum=[SRC];return s;
}
const MAKE={cave,dig,mine};
export const isUnder=id=>id in MAKE;
const SPOTS={phone:['mine',1000,545,Math.PI],camp:['mine',860,1450,0],face:['mine',640,2705,0],tunnel:['dig',222,222,.5]};
export const UNDER_PLACES=[['Under the Cross','cave',380,560,-Math.PI/2],['Grandma’s tunnel',...SPOTS.tunnel],['Mine: telephone',...SPOTS.phone],['Mine: crew quarters',...SPOTS.camp],['Mine: the face',...SPOTS.face]];
const over=(t,a,q)=>t.x>a.left-q&&t.x<a.right+q&&t.y>a.top-q&&t.y<a.bottom+q;
export class Under{
 constructor(dpr=2){this.k=Math.max(1.2,Math.min(1.7,dpr*.85));this.how={deep:1,light:'goo'};this.radio=0;this.deep=true;}
 open(id){
  this.drop();const s=this.s=MAKE[id]();this.id=id;this.look=LOOK[id];const h=this.h=s.h;this.width=h.width;this.height=h.height;s.put.sort((a,b)=>a.z-b.z||a.y-b.y);
  // The film of it that everything else is sitting in. It likes a wall to lean on,
  // and keeps away from the edge of anything he might need to see the bottom of.
  const clear=s.clear||[];this.wetness=new Field(h.width,h.height,12,(x,y)=>{const d=h.floor.at(x,y);if(d>70)return 1;let v=s.cover(x,y);v*=s.hug?1-s.hug+s.hug*1.5*clamp((d+46)/40):1;for(const q of clear)v=Math.min(v,(Math.hypot(x-q.x,y-q.y)-q.r)/40);return noise(x,y,92,31)*.58+noise(x,y,37,32)*.3+noise(x,y,17,33)*.12-v*.92;});s.put=s.put.filter(t=>t.k!=='goop'||t.keep||this.wetness.at(t.x,t.y)>-.05);this.film=[.03,0].map(v=>this.wetness.path(v));
  this.pools=[];this.bubbles=[];for(let y=60;y<h.height;y+=124)for(let x=60;x<h.width;x+=124){let n=0,u=0,v=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const e=x-46+i*31,f=y-46+j*31,w=this.wetness.at(e,f);if(w<-.03&&h.floor.at(e,f)<0){const k=Math.min(1,-w*3.2);n+=k;u+=e*k;v+=f*k;if(w<-.12&&hash(e,f,40)<.34&&h.floor.at(e,f)<-14)this.bubbles.push({x:e+hash(e,f,41)*20-10,y:f+hash(e,f,42)*20-10,q:2.4+hash(e,f,43)*4.6,n:hash(e,f,44)});}}if(n>1.1)this.pools.push({x:u/n,y:v/n,r:118+n*9,power:Math.min(.4,.1+n*.022),n:hash(x,y,45)});}
  this.fx=[...(s.drips||[]).map(([x,y])=>({k:'drip',x,y})),...this.pools.filter((q,i)=>q.power>.4&&i%3===0).map(q=>({k:'pulse',size:40,x:q.x,y:q.y})),...(s.hum||[]).map(q=>({k:'heart',x:q.x,y:q.y}))];
  this.sheets=new Sheets((p,a)=>this.ground(p,a),false,this.k);
 }
 near(p){return this.s.ways.find(w=>near(w,p)<w.reach)||null;}
 blocked(x,y,r){const h=this.h;if(h.blocked(x,y,r))return true;for(const o of this.s.solids){if(o.r){const k=o.sq||1;if(Math.hypot(x-o.x,(y-o.y)/k)<o.r+r*.8)return true;}else if(x+r*.8>o.x&&x-r*.8<o.x+o.w&&y+r*.8>o.y&&y-r*.8<o.y+o.h)return true;}return false;}
 // How deep he is standing in it.
 wet(x,y){const w=this.wetness.at(x,y);return w<-.01?clamp(.25-w*2.6):0;}
 // ---- painting one square of it
 ground(p,a){
  const {h,look:L,s}=this,cells=(q,fn)=>{for(let y=Math.floor(a.top/q)-1;y<=a.bottom/q+1;y++)for(let x=Math.floor(a.left/q)-1;x<=a.right/q+1;x++)fn(x,y,q);};
  p.fillStyle='#070606';p.fillRect(a.left,a.top,a.right-a.left,a.bottom-a.top);p.lineJoin=p.lineCap='round';
  p.fillStyle=L.top;p.fill(h.far);p.fillStyle=L.edge;p.fill(h.lip);
  p.save();p.clip(h.lip);cells(34,(x,y,q)=>{const u=(x+hash(x,y,51))*q,v=(y+hash(x,y,52))*q;p.globalAlpha=.5;oval(p,u,v,5+hash(x,y,53)*13,3+hash(x,y,54)*6,hash(x,y,55)<.5?L.top:L.face[0],hash(x,y,56)*3);});p.restore();
  // The wall standing behind, darker towards the roof.
  p.fillStyle='#050404';p.fill(h.open);const rise=h.rise;for(let i=0;i<4;i++){p.save();p.translate(0,-rise*(1-i*.25));p.fillStyle=L.face[i];p.fill(h.ground);p.restore();}
  p.save();p.clip(h.open);p.lineWidth=1.3;for(let y=Math.floor(a.top/8)*8-8;y<a.bottom+8;y+=8){p.strokeStyle=hash(y,1,57)<.5?L.line:'#ffe9c814';p.beginPath();for(let x=Math.floor(a.left/22)*22-22;x<=a.right+22;x+=22){const v=y+noise(x,y,70,58)*13;x<a.left-21?p.moveTo(x,v):p.lineTo(x,v);}p.stroke();}
  cells(46,(x,y,q)=>{const u=(x+hash(x,y,59))*q,v=(y+hash(x,y,60))*q;ln(p,[u,v,u+hash(x,y,61)*8-4,v+9,u+hash(x,y,62)*12-6,v+20],L.line,1.3);});p.restore();
  this.lagging(p,a);
  p.fillStyle=L.floor;p.fill(h.ground);p.save();p.clip(h.ground);
  cells(104,(x,y,q)=>{const u=(x+hash(x,y,63))*q,v=(y+hash(x,y,64))*q,r=40+hash(x,y,65)*66,g=p.createRadialGradient(u,v,0,u,v,r),col=L.blot[Math.floor(hash(x,y,66)*3)];g.addColorStop(0,col+'88');g.addColorStop(1,col+'00');p.fillStyle=g;p.fillRect(u-r,v-r,r*2,r*2);});
  cells(19,(x,y,q)=>{const k=hash(x,y,67),u=(x+hash(x,y,68))*q,v=(y+hash(x,y,69))*q;if(k<.5){const w=.8+hash(x,y,70)*2.2;p.globalAlpha=.55;oval(p,u+.6,v+.9,w*1.2,w*.9,'#0c080699');oval(p,u,v,w*1.2,w*.85,L.stone[Math.floor(k*8)%4]);p.globalAlpha=1;}else if(k>.965){p.save();p.translate(u,v);rock(p,3+hash(x,y,71)*4,x*31+y,L.stone);p.restore();}});
  cells(150,(x,y,q)=>{if(hash(x,y,72)<.5)return;let u=(x+hash(x,y,73))*q,v=(y+hash(x,y,74))*q,e=hash(x,y,75)*TAU;for(let i=0;i<5;i++){const m=u+Math.cos(e)*15,n=v+Math.sin(e)*12;ln(p,[u+.8,v+1,m+.8,n+1],'#ffe9c816',1.4);ln(p,[u,v,m,n],'#0c080688',1.5-i*.2);u=m;v=n;e+=hash(x+i,y,76)*1.4-.7;}});
  for(const [w,k] of [[92,.13],[52,.15],[24,.2],[9,.3]]){p.strokeStyle='rgba(10,7,5,'+k+')';p.lineWidth=w;p.stroke(h.ground);}p.save();p.translate(0,4);p.strokeStyle='rgba(8,5,4,.34)';p.lineWidth=11;p.stroke(h.ground);p.restore();
  p.restore();p.strokeStyle='#ffe2b01c';p.lineWidth=1.4;p.stroke(h.ground);
  s.before?.(p);for(const l of s.rails||[])this.railway(p,l,a);
  const put=(lo,hi)=>{for(const t of s.put)if(t.z>=lo&&t.z<hi&&over(t,a,t.r||110)){p.save();p.translate(t.x,t.y);if(t.k[0]==='_')this[t.k](p,t);else (MINE[t.k]||ART[t.k])(p,t);p.restore();}};
  put(0,1);this.coat(p,a,cells);put(1,9);
 }
 // The film itself, with its edge drawn round it and a few blisters that are still whole.
 coat(p,a,cells){
  const [rim,base]=this.film;p.save();p.clip(this.h.open);p.save();p.translate(1.5,3);p.fillStyle='#0e0f0488';p.fill(rim);p.restore();
  slime(p,a,this.wetness,this.s.mounds,this.s.runs);p.strokeStyle='#33360699';p.lineWidth=1.5;p.stroke(base);
  cells(37,(x,y,q)=>{const k=hash(x,y,84),u=(x+hash(x,y,85))*q,v=(y+hash(x,y,86))*q;if(k>.3||this.wetness.at(u,v)>-.07)return;const w=1.8+hash(x,y,89)**2*6;oval(p,u+1,v+1.8,w+1,w*.92,'#4c5006aa');const g=p.createRadialGradient(u-w*.35,v-w*.4,w*.1,u,v,w);g.addColorStop(0,'#f7f5a0');g.addColorStop(.35,'#d6d421');g.addColorStop(1,'#8b8f0c');p.fillStyle=g;p.beginPath();p.arc(u,v,w,0,TAU);p.fill();dot(p,u-w*.36,v-w*.42,w*.2,'#fffdd8');});
  p.restore();
 }
 lagging(p,a){
  for(const q of this.s.boards||[]){if(!over(q,a,70))continue;const {x,y,b,out:[u,v],n}=q,k=hash(n,7,90),col=['#5d4630','#6a5036','#4f3b28','#745839'][Math.floor(k*4)];if(k>.95)continue;
   if(v<-.3){const r=this.h.rise+2;p.beginPath();p.moveTo(x,y+1);p.lineTo(b[0]-.8*Math.sign(b[0]-x),b[1]+1);p.lineTo(b[0]-.8*Math.sign(b[0]-x),b[1]-r+k*5);p.lineTo(x,y-r+k*5);p.closePath();p.fillStyle=col;p.fill();ln(p,[x,y,x,y-r+k*5],'#1a110a',1.3);ln(p,[x,y-r*.72,b[0],b[1]-r*.72],'#2f2318',3);ln(p,[x,y-r*.28,b[0],b[1]-r*.28],'#2f2318',3);}
   else{p.save();p.translate((x+b[0])/2+u*5,(y+b[1])/2+v*5);p.rotate(Math.atan2(b[1]-y,b[0]-x));const l=Math.hypot(b[0]-x,b[1]-y);box(p,-l/2,-5,l-.6,10,col,0);box(p,-l/2,-5,l-.6,2,'#c9a77433',0);p.restore();}}
 }
 railway(p,l,a){
  const shown=(t,i)=>over(t,a,40)&&(i%97<93);p.lineCap='butt';
  for(let i=0;i<l.length;i+=3){const t=l[i];if(!over(t,a,40))continue;const k=hash(i,5,91);p.save();p.translate(t.x,t.y);p.rotate(t.a+(k-.5)*.1);box(p,-4+1.5,-22+2.5,9,44,'#0c080677',1);box(p,-4,-22,9,44,['#4b3a2a','#57432f','#3f3023'][Math.floor(k*3)],1);ln(p,[-2,-20,-2,20],'#00000044',.9);p.restore();}
  for(const e of [-12.5,12.5])for(const [o,w,col] of [[1.8,4,'#0c080688'],[0,3.6,'#5a4436'],[-.5,1.3,'#a08a74']]){p.strokeStyle=col;p.lineWidth=w;p.beginPath();let pen=false;for(let i=0;i<l.length;i++){const t=l[i];if(!shown(t,i)){pen=false;continue;}const x=t.x-Math.sin(t.a)*e+o*.5,y=t.y+Math.cos(t.a)*e+o;pen?p.lineTo(x,y):p.moveTo(x,y);pen=true;}p.stroke();}
 }
 _post(p,t){const q=t.big===2?10:t.big?8:5.5;oval(p,3,4,q*1.2,q,'#05040477');box(p,-q,-q,q*2,q*2,'#2b1e13',t.big===2?q:2);box(p,-q+1,-q+1,q*2-2,q*2-2,t.col,t.big===2?q:2);p.strokeStyle='#2a1d1266';p.lineWidth=.9;p.beginPath();p.arc(0,0,q*.5,0,TAU);p.stroke();}
 _tiles(p){for(let i=0;i<3;i++){box(p,i*2,-i*2.2+1,13,9,'#5b666d',1);box(p,i*2,-i*2.2,13,8,'#b9c2c4',1);}box(p,20,4,9,7,'#b9c2c4',1);}
 // ---- every frame
 draw(c,cam,w,h,all){this.sheets.paint(c,cam,w,h,all);}
 living(c,a,t,still){
  for(const b of this.bubbles){if(!over(b,a,10))continue;const u=still?.5:(t*(.16+b.n*.13)+b.n*7)%1;if(u<.86){const k=Math.sin(u/.86*Math.PI/2),q=b.q*k;oval(c,b.x+.8,b.y+1.3,q+.9,q*.9,'#5b6007aa');dot(c,b.x,b.y-k,q,'#d9d828');dot(c,b.x-q*.3,b.y-k-q*.35,q*.3,GOO.shine);}else{const k=(u-.86)/.14;c.strokeStyle='rgba(240,238,110,'+(.8*(1-k)).toFixed(2)+')';c.lineWidth=1.2;c.beginPath();c.ellipse(b.x,b.y,b.q*(1+k*1.3),b.q*(.8+k),0,0,TAU);c.stroke();}}
  const s=this.s;if(s.source&&over(s.source,a,400)){const k=.5+.5*Math.sin(t*1.3);for(let i=0;i<3;i++)puff(c,'250,250,130',s.source.x,s.source.y-80+i*50,70+i*34+k*12,.2+.14*k);}
  if(s.phone&&over(s.phone,a,90)){c.save();c.translate(s.phone.x,s.phone.y);phone(c,t,still);c.restore();}
 }
 overhead(c,a,p,t,still){
  const s=this.s;for(const b of s.beams)if(over(b,a,90)){const d=near(b,p);c.globalAlpha=d<46?.5+.5*clamp((d-14)/32):1;beam(c,b,b.mine);}c.globalAlpha=1;for(const b of s.webs)if(over(b,a,150)){const d=near(b,p);c.globalAlpha=d<60?.35+.5*clamp((d-18)/42):.85;web(c,b,still?0:t);}c.globalAlpha=1;
  for(const l of s.washing||[])if(over(l,a,220)){ln(c,[l.x,l.y,(l.x+l.u)/2,(l.y+l.v)/2+6,l.u,l.v],'#8b744c',1.4);for(let i=0;i<4;i++){const k=.16+i*.22,x=l.x+(l.u-l.x)*k,y=l.y+(l.v-l.y)*k+4,sw=still?0:Math.sin(t*.7+i)*1.2;box(c,x-9+sw,y+1,20,i%2?15:22,'#05040455',2);box(c,x-10+sw,y,20,i%2?13:20,['#8b8f86','#5d6a75','#7a5a4a','#a39f8c'][i],2);ln(c,[x-3+sw,y+2,x-4+sw,y+12],'#00000033',1);}}
  if(s.shaft&&over(s.shaft,a,260)){const {x,y}=s.shaft;c.save();c.globalCompositeOperation='lighter';puff(c,'176,196,214',x,y,120,.22);puff(c,'206,220,232',x+8,y-16,54,.26);if(!still)for(let i=0;i<20;i++){const u=(t*.07+hash(i,3,92))%1,e=hash(i,4,92)*TAU,r=hash(i,5,92)*46;dot(c,x+Math.cos(e+u)*r,y-30+u*70+Math.sin(e)*r*.5,.8+hash(i,6,92),'rgba(226,234,240,'+(Math.sin(u*Math.PI)*.5).toFixed(2)+')');}c.restore();}
 }
 light(n,a,t,still){
  for(const o of this.h.stops)if(over(o,a,300))n.casters.push(o);
  n.powered(()=>{
   for(const l of this.s.lamps)if(over(l,a,l.r))n.point(l.x,l.y,l.r,l.color,l.power*(l.pulse&&!still?.9+.1*Math.sin(t*1.3):1),null,this);
   for(const q of this.pools)if(over(q,a,q.r)){const k=still?1:.9+.1*Math.sin(t*(.7+q.n)+q.n*20);n.point(q.x,q.y,q.r,'#c6c83c',q.power*k,null,this);}
   if(this.s.source)n.glow(this.s.source.x,this.s.source.y-70,90,'#f6f47a',.3);
  });
 }
 drop(){this.sheets?.drop();this.sheets=null;}
}
