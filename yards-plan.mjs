// The four smaller places over the river: truck stop, scrapyard, boatyard and
// Christmas tree farm. Geometry only; each has its own painter.

const rect=(x,y,w,h,more)=>({x,y,w,h,...more}),seg=(ax,ay,bx,by,more)=>({a:{x:ax,y:ay},b:{x:bx,y:by},...more});
const spot=(p,l,w)=>Math.abs(Math.cos(p.a))>.7?rect(p.x-l/2,p.y-w/2,l,w):rect(p.x-w/2,p.y-l/2,w,l);
const npc=(x,y,a,color,kit,role='worker')=>({x,y,a,color,role,kit});
// ---- Truck stop -------------------------------------------------------------------
export const STOP={x:10420,y:130,w:1430,h:590};
export const STOP_SHOP={id:'truck-stop',x:11290,y:156,w:352,h:170,front:58,height:46,color:'#6b7c84',wall:'#e8e2d2',roof:'flat',type:'office',cuts:[[11306,252,320,18],[11330,176,60,40],[11530,176,60,40]],panes:[[11304,86],[11538,90]].map(([x,w])=>({x,y:284,w,h:32,n:4,inset:1}))};
export const STOP_DOOR={x:11466,y:326};
// The canopy stands on four legs with a lit fascia, over two islands of pumps.
export const FORECOURT={x:11110,y:422,w:356,h:186,rise:74};
export const PUMPS=[488,572].flatMap(y=>[11180,11288,11396].map((x,i)=>({x,y,n:i+1+(y>500?3:0)})));
export const LEGS=[[11124,488],[11452,488],[11124,572],[11452,572]].map(([x,y])=>({x,y}));
// Both lorries face the gate, so they pull straight out; the bays are open behind.
export const LORRIES=[{x:10790,y:584,a:Math.PI,model:'lorry',color:'#2f6fb5',tow:{color:'#e9e6dc',ink:'#2f5f96',text:'EDDIE STOPALOT'}},{x:10790,y:658,a:Math.PI,model:'lorry',color:'#c8322a',tow:{color:'#4f7f6a',text:'COD & CO'}}];
export const STOP_CARS=[{x:10670,y:228,a:-Math.PI/2,color:'#d9a441'},{x:10794,y:224,a:Math.PI/2,color:'#3b4650'},{x:10918,y:224,a:-Math.PI/2,color:'#6f8ea5'},{x:11042,y:228,a:-Math.PI/2,color:'#c14a3f'},{x:11166,y:224,a:-Math.PI/2,color:'#e7e2d5',kind:'van'},{x:11228,y:530,a:0,color:'#3f7f6a'}];
export const TOTEM={x:10500,y:328,h:176};
export const STOP_FLOODS=[[10560,170],[10825,170],[11259,170],[11836,172],[10540,694],[11060,694],[11560,694]].map(([x,y])=>({x,y}));
export const WASH={x:11664,y:432,w:150,h:136};
export const AIR={x:11762,y:352};
export const STOP_FENCES=[seg(10436,146,11834,146),seg(11834,146,11834,704),seg(10436,704,11834,704),seg(10436,146,10436,340),seg(10436,562,10436,704)];
const shopfront=[rect(11394,328,34,20),rect(11600,328,40,22)];
export const STOP_SOLIDS=[STOP_SHOP,...PUMPS.map(p=>rect(p.x-14,p.y-10,28,20)),rect(WASH.x,WASH.y,10,WASH.h),rect(WASH.x+WASH.w-10,WASH.y,10,WASH.h),rect(WASH.x,WASH.y,WASH.w,14),rect(TOTEM.x-34,TOTEM.y-6,68,12),rect(AIR.x-24,AIR.y-12,48,20),...shopfront];
export const STOP_ROUNDS=[...LEGS.map(p=>({...p,rx:7,ry:7})),...STOP_FLOODS.map(p=>({...p,rx:6,ry:5}))];
export const STOP_LANES=[{width:108,points:[[10420,450],[10600,450],[10960,450],[11060,560],[11130,644],[11290,652],[11500,650],[11580,560],[11560,420]]}];
export const STOP_NPCS=[npc(11360,360,1.4,'#5b7f95',null,'fan'),npc(11606,392,2.4,'#c98f3a','hat'),npc(11060,340,.3,'#a86f8c',null,'fan'),npc(11724,300,-1.2,'#4f7f5a',null,'fan'),npc(11044,590,Math.PI,'#8a5a44','cap')];
// ---- Scrapyard --------------------------------------------------------------------
export const SCRAP={x:8850,y:4600,w:860,h:700,gate:{y:4830,half:62}};
const tin=(x,y,w,h,color,name)=>({id:'tin-'+x+'-'+y,x,y,w,h,front:42,height:42,color,wall:color,type:'plant',panes:[],name});
export const TINS=[tin(8886,4640,194,100,'#3f7f6a','NENE LINE'),tin(9088,4640,194,100,'#b8573a','WARDSTAR'),tin(8886,4750,104,190,'#3f6c9c','')];
export const SCRAP_OFFICE={id:'scrap-office',x:9484,y:4636,w:184,h:96,front:44,height:40,color:'#8a8f8c',wall:'#c9c4b3',roof:'flat',type:'office',cuts:[[9512,4678,128,16]],panes:[[9498,40],[9612,40]].map(([x,w])=>({x,y:4700,w,h:18,n:2,inset:1}))};
export const CRANE={x:9200,y:4968,rise:34,tip:148};
export const CRUSHER={x:9410,y:5050,w:196,h:128};
export const HEAPS=[{x:9000,y:5150,rx:116,ry:84,n:1},{x:9228,y:5184,rx:92,ry:58,n:2},{x:8936,y:5010,rx:52,ry:44,n:3}];
export const SKIPS=[{x:9302,y:4644,color:'#e0b133'},{x:9524,y:4940,color:'#c8573a'},{x:9620,y:4928,color:'#e0b133'}];
export const CUBES=[[9676,5030],[9676,5068,1],[9676,5106],[9640,5202],[9676,5202,1],[9676,5238]].map(([x,y,up])=>({x,y,up}));
export const DIGGER={x:9068,y:4810,a:.42},FORKLIFT={x:9372,y:4944,a:2.6},BUS={x:9452,y:5212,a:0},DOG={x:9446,y:4708};
export const SCRAP_FLOODS=[[9300,4760],[8872,4968],[9390,5210],[9684,4990]].map(([x,y])=>({x,y}));
const S=SCRAP,sr=S.x+S.w-14,sl=S.x+14,st=S.y+14,sb=S.y+S.h-14;
export const SCRAP_FENCES=[seg(sl,st,sr,st),seg(sr,st,sr,S.gate.y-S.gate.half),seg(sr,S.gate.y+S.gate.half,sr,sb),seg(sl,st,sl,sb),seg(sl,sb,sr,sb)];
export const SCRAP_SOLIDS=[...TINS,SCRAP_OFFICE,{...CRUSHER,id:'crusher'},...SKIPS.map(p=>rect(p.x,p.y-10,76,56)),...CUBES.map(p=>rect(p.x-17,p.y-20-(p.up?16:0),34,36+(p.up?16:0))),rect(DIGGER.x-50,DIGGER.y-34,104,64,{id:'digger'}),rect(FORKLIFT.x-30,FORKLIFT.y-20,60,40,{id:'forklift'}),spot(BUS,176,52),rect(DOG.x-34,DOG.y-22,28,30)];
export const SCRAP_ROUNDS=[...HEAPS,{x:CRANE.x,y:CRANE.y,rx:50,ry:42},...SCRAP_FLOODS.map(p=>({...p,rx:6,ry:5}))];
export const SCRAP_LANES=[{width:96,points:[[9720,4830],[9560,4836],[9380,4840]]}];
export const SCRAP_NPCS=[npc(9330,4870,.4,'#f08a24','hivis'),npc(9560,4780,2.2,'#f08a24','hivis'),npc(9120,5080,1.2,'#5a6b4d','hat'),npc(9060,4900,3,'#f08a24','hivis')].map(p=>({...p,yard:true}));
export const SCRAP_SWEPT=[rect(9550,4790,120,80),rect(9080,5010,240,110)];
// The magnet works a slow round: heap, crusher, and back for another.
export const CYCLE=26;
const HULKS=['#b8433c','#3f6c9c','#c7913a','#5a8f63','#8a7f9a','#d9d4c6'];
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
// Somebody else's hands on the levers: where they have got it, and what to draw on it.
export const RIG={pose:null,load:null,pitArt:null,driver:null,manned:false,dogUp:false};
// The yard's own way of drawing a cube, for anybody else who has made one.
export const cubeArt={draw:null};
export function craneAt(time){
 if(RIG.pose)return RIG.pose;
 const n=Math.floor(time/CYCLE),t=time-n*CYCLE,from={x:9030+(n*37%60),y:5128+(n*23%30)},to={x:CRUSHER.x+98,y:CRUSHER.y+42},a0=Math.atan2(from.y-CRANE.y,from.x-CRANE.x),a1=Math.atan2(to.y-CRANE.y,to.x-CRANE.x),r0=Math.hypot(from.x-CRANE.x,from.y-CRANE.y),r1=Math.hypot(to.x-CRANE.x,to.y-CRANE.y);
 const k=t<15?ease((t-4)/7):1-ease((t-17)/7),a=a0+(a1-a0)*k,r=r0+(r1-r0)*k;
 const low=(m,w)=>Math.max(0,1-Math.abs(t-m)/w),dip=Math.max(ease(low(2,2)),ease(low(13.4,2)));
 const swing=Math.sin(t*2.1)*(t>4&&t<11||t>17&&t<24?7:2.4),held=t>2&&t<13.4,press=t>15?ease((t-15.4)/3.4)*(t<22?1:1-ease((t-22)/2)):0;
 return {a,x:CRANE.x+Math.cos(a)*r,y:CRANE.y+Math.sin(a)*r,lift:14+(1-dip)*74,swing,held,inside:t>=13.4&&t<20.5,press,color:HULKS[n%HULKS.length],t,cube:t>=20.5&&t<24};
}
// ---- Boatyard -----------------------------------------------------------------------
export const BANK={a:8558,b:8560,c:8557,slip:8539};
export const BOAT={x:8620,y:3900,w:700,h:540};
// The east bank at three heights, measured from the river plan.
export const JETTY={deck:rect(8352,4022,138,38),head:rect(8330,3944,40,196)};
export const BOAT_SHED={id:'boat-shed',x:8650,y:3916,w:260,h:172,front:70,height:62,color:'#4f6f84',wall:'#a9b5b8',type:'plant',panes:[],cuts:[[8688,4003,184,22]]};
export const BOAT_OFFICE={id:'boat-office',x:9196,y:3930,w:110,h:92,front:40,height:36,color:'#5d6b52',wall:'#c98f5a',type:'office',cuts:[[9216,3974,72,14]],panes:[{x:9208,y:3990,w:30,h:18,n:2,inset:1}]};
export const SLIP={x:8478,y:4166,w:292,h:92};
export const HOIST={x:8850,y:4214,w:104,h:118,rise:84};
export const CRADLES=[{x:8760,y:4356,l:132,w:46,color:'#3f7f8c',tarp:0},{x:8872,y:4350,l:124,w:44,color:'#c8573a',tarp:1},{x:8984,y:4356,l:134,w:46,color:'#f1ece0',tarp:0},{x:9096,y:4350,l:120,w:42,color:'#4f7f5a',tarp:1}];
export const NARROWBOATS=[{x:8306,y:4042,a:Math.PI/2,l:192,hull:'#1f4f3f',top:'#c8322a',name:'MOOR TEA'},{x:BANK.b-25,y:4356,a:Math.atan2(80,BANK.c-BANK.a),l:166,hull:'#23405f',top:'#3f7f6a',name:'KNOT WORKING'}];
export const FERRY={x:BANK.slip-74,y:4212,l:124,w:66};
export const TIMBER={x:9080,y:4150,w:128,h:56};
export const BOAT_FLOODS=[[8620,4110],[9030,4070],[9290,4270],[8680,4420]].map(([x,y])=>({x,y}));
export const BOAT_FENCES=[seg(8600,3910,9054,3910),seg(9186,3910,9306,3910),seg(9306,3910,9306,4430),seg(8600,4430,9306,4430)];
export const BOAT_SOLIDS=[BOAT_SHED,BOAT_OFFICE,...CRADLES.map(p=>rect(p.x-p.w/2,p.y-p.l/2,p.w,p.l,{id:'cradle'})),TIMBER,rect(HOIST.x-26,HOIST.y-54,52,100,{id:'hoist'}),...[-1,1].flatMap(i=>[-1,1].map(k=>rect(HOIST.x+i*HOIST.w/2-7,HOIST.y+k*HOIST.h/2-10,14,20))),rect(9196,4300,96,52)];
export const BOAT_ROUNDS=[...BOAT_FLOODS.map(p=>({...p,rx:6,ry:5})),{x:9250,y:4130,rx:20,ry:12}];
export const BOAT_LANES=[{width:96,points:[[9120,3900],[9120,4090],[9010,4160],[8940,4270]]}];
export const BOAT_NPCS=[npc(8560,4100,2.8,'#3f5f80','cap'),npc(9030,4250,.6,'#c98f3a','hat'),npc(8960,4080,2,'#5a6b4d',null)];
export const onJetty=(x,y)=>x>8328&&x<8492&&y>3942&&y<4142&&[JETTY.deck,JETTY.head].some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);
// ---- Christmas tree farm ---------------------------------------------------------------
export const FARMYARD={x:10800,y:5750,w:1080,h:1190};
export const LODGE={id:'tree-lodge',x:11180,y:5790,w:186,h:124,front:52,height:42,color:'#6b4a35',wall:'#a8774c',type:'office',panes:[[11194,40],[11312,40]].map(([x,w])=>({x,y:5874,w,h:22,n:2,inset:1}))};
export const TREE_BARN={id:'tree-barn',x:11660,y:5784,w:186,h:140,front:62,height:54,color:'#5b646b',wall:'#9c4238',type:'plant',panes:[]};
export const COCOA={x:11430,y:5806,w:104,h:58};
export const FIRE={x:11650,y:6054};
export const NETTER={x:11196,y:6064};
export const TRACTOR={x:11602,y:5846,a:-Math.PI/2};
export const FARM_CARS=[{x:10963,y:5830,a:Math.PI/2,color:'#4f6f8f'},{x:11024,y:5830,a:Math.PI/2,color:'#c7b89a',tree:true},{x:11086,y:5830,a:Math.PI/2,color:'#7a3f52'}];
export const LOGS=[[-64,0,0],[64,4,0],[0,-50,1],[0,54,1]].map(([u,v,flat])=>({x:FIRE.x+u,y:FIRE.y+v,flat}));
const noise=(i,j)=>{let n=Math.imul(i+7,73856093)^Math.imul(j+3,19349663);n=Math.imul(n^n>>>13,1274126177);return (n^n>>>16)>>>0;};
// Cut trees for sale, smallest to largest, then the planted rows.
export const SALE=[0,1,2].flatMap(r=>Array.from({length:6},(_,i)=>({x:11300+i*32,y:5990+r*46,h:42+r*16+noise(i,r)%8,k:(i+r)%3,cut:true})));
export const ROWS=Array.from({length:13},(_,r)=>Array.from({length:6},(_,i)=>({x:10856+i*68+(noise(i,r)%13-6),y:6172+r*60+(noise(r,i+40)%11-5),h:44+r*4+noise(i,r+9)%16,k:noise(i,r)%3}))).flat().filter((p,i)=>i%19!==11);
export const FAR_ROWS=Array.from({length:2},(_,i)=>({x:11776+i*54,y:6030+(i%2)*14,h:70+i*8,k:i}));
// Isaac's maze: tall firs, one way in, and a prize tree in the middle.
export const MAZE={x:11282,y:6196,cell:72,cols:8,rows:10};MAZE.w=MAZE.cell*MAZE.cols;MAZE.h=MAZE.cell*MAZE.rows;MAZE.tree={x:MAZE.x+MAZE.cell*4,y:MAZE.y+MAZE.cell*5+10};
export const HEDGES=(()=>{
 const {cols:C,rows:R,cell:q,x,y}=MAZE,open=new Set(),been=new Set(),key=(a,b)=>a<b?a+'|'+b:b+'|'+a,id=(i,j)=>j*C+i;let seed=2026;const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 const room=[[3,4],[4,4],[3,5],[4,5]];for(const [i,j] of room){been.add(id(i,j));for(const [u,v] of room)if(Math.abs(i-u)+Math.abs(j-v)===1)open.add(key(id(i,j),id(u,v)));}
 const stack=[[3,4]];while(stack.length){const [i,j]=stack.at(-1),next=[[1,0],[-1,0],[0,1],[0,-1]].map(([u,v])=>[i+u,j+v]).filter(([u,v])=>u>=0&&v>=0&&u<C&&v<R&&!been.has(id(u,v)));if(!next.length){stack.pop();continue;}const p=next[Math.floor(rnd()*next.length)];been.add(id(...p));open.add(key(id(i,j),id(...p)));stack.push(p);}
 // A few extra gaps make loops, so nobody is ever stuck behind anybody.
 for(const [i,j,u,v] of [[1,1,2,1],[6,7,6,8],[5,2,5,3],[1,7,1,8]])open.add(key(id(i,j),id(u,v)));
 const out=[],run=(cells,make)=>{let s=null;for(let n=0;n<=cells.length;n++){if(cells[n])s??=n;else if(s!==null){out.push(make(s,n));s=null;}}};
 for(let j=0;j<=R;j++)run(Array.from({length:C},(_,i)=>j===0?i!==1:j===R||!open.has(key(id(i,j-1),id(i,j)))),(s,n)=>seg(x+s*q,y+j*q,x+n*q,y+j*q));
 for(let i=0;i<=C;i++)run(Array.from({length:R},(_,j)=>i===0||i===C||!open.has(key(id(i-1,j),id(i,j)))),(s,n)=>seg(x+i*q,y+s*q,x+i*q,y+n*q));
 return out;
})();
const F=FARMYARD,fl=F.x+14,fr=F.x+F.w-10,ft=F.y+14,fb=F.y+F.h-14;
export const FARM_RAILS=[seg(fl,ft,fr,ft),seg(fr,ft,fr,fb),seg(fl,fb,fr,fb),seg(fl,ft,fl,5784),seg(fl,5956,fl,fb)];
export const FARM_SOLIDS=[LODGE,TREE_BARN,rect(COCOA.x,COCOA.y,COCOA.w,COCOA.h),...FARM_CARS.filter(p=>p.tree).map(p=>spot(p,72,38)),spot(TRACTOR,92,46),rect(NETTER.x-44,NETTER.y-18,88,34),...[...SALE,...ROWS,...FAR_ROWS].map(p=>rect(p.x-6,p.y-7,12,10,{id:'fir'})),...LOGS.map(p=>p.flat?rect(p.x-26,p.y-8,52,16,{id:'log'}):rect(p.x-8,p.y-24,16,48,{id:'log'}))];
export const FARM_ROUNDS=[{x:FIRE.x,y:FIRE.y,rx:22,ry:17},{...MAZE.tree,rx:20,ry:14}];
export const FARM_LANES=[{width:92,points:[[10800,5894],[10960,5920],[11120,5950]]}];
export const FARM_NPCS=[npc(11270,5950,1.4,'#5a7f4d','hat'),npc(11480,5910,-1.5,'#c86a5a',null,'fan'),npc(11250,6110,.4,'#7a5a9a',null,'fan'),npc(11580,6124,-.6,'#3f7f8c',null,'fan'),npc(11130,6050,1,'#d9a441',null,'fan'),npc(11360,5940,3,'#4f6f8f',null,'fan')];

