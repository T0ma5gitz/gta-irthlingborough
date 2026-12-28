// Nene Power. The hall fills the north of the site, the courtyard the south.
export const POWER={x:9170,y:1450,w:960,h:1180,name:'Nene Power',gate:{x:10130,y:1950,half:66}};
const seg=(ax,ay,bx,by,more={})=>({a:{x:ax,y:ay},b:{x:bx,y:by},...more});
export const POWER_HALL={id:'power-hall',x:9225,y:1716,w:650,h:374,front:104,height:92,color:'#5f6b74',wall:'#8d6253',type:'plant'};
export const POWER_DOOR={x:9550,y:2090};
export const POWER_VENT={x:9282,y:2090};
export const POWER_GAP={x:9985,y:2630,half:15};
export const POWER_BUILDINGS=[
 {...POWER_HALL,cuts:[[9265,1804,566,62],...[0,1,2,3,4,5].map(i=>[9295+i*104,1762,19]),...[0,1,2].map(i=>[9347+i*208,1922,15]),[9786,1897,56,40]],panes:[...[0,1,2].map(i=>({x:9350+i*42,y:2008,w:26,h:58,n:2,inset:1})),...[0,1,2,3,4].map(i=>({x:9644+i*45,y:2008,w:26,h:58,n:2,inset:1}))]},
 {id:'power-gatehouse',x:10010,y:2036,w:92,h:98,front:42,height:38,color:'#6d6a68',wall:'#b3a896',roof:'flat',type:'office',panes:[{x:10022,y:2101,w:44,h:18,n:3,inset:1}]},
 {id:'power-store',x:9190,y:2500,w:150,h:112,front:40,height:40,color:'#7b8378',wall:'#8b9189',type:'plant',panes:[{x:9298,y:2580,w:26,h:14,n:2,inset:1}]}
];
export const COOLING=[{x:9362,y:1628,rx:136,ry:58,h:318},{x:9668,y:1628,rx:136,ry:58,h:318}];
export const CHIMNEY={x:9962,y:1664,r:27,h:404};
export const COAL={x:9296,y:2330,rx:92,ry:62};
export const TRANSFORMERS=[{x:9900,y:2350},{x:9984,y:2350},{x:10068,y:2350}].map(p=>({...p,w:52,h:66}));
export const POWER_FENCES=[seg(9170,1450,10130,1450),seg(9170,1450,9170,2630),seg(9170,2630,9970,2630),seg(10000,2630,10130,2630),seg(10130,1450,10130,1884),seg(10130,2016,10130,2630)];
export const YARD_FENCES=[seg(9872,2306,10112,2306),seg(9872,2306,9872,2470),seg(9872,2470,10112,2470)];
export const POWER_FLOODS=[{x:9208,y:1690},{x:9866,y:2128},{x:9440,y:2214},{x:9700,y:2600},{x:10096,y:1500},{x:9390,y:2600}];
export const POWER_CARS=[{x:9561,y:2556,a:-Math.PI/2,color:'#7d8fa6'},{x:9623,y:2556,a:-Math.PI/2,color:'#a4564a'},{x:9747,y:2556,a:-Math.PI/2,color:'#d4cdbb'}];
export const POWER_VAN={x:9946,y:2224,a:Math.PI};
// Left about the yard: centre, width, height, what it is.
export const POWER_STACKS=[
 {x:9880,y:2556,w:62,h:44,kind:'drums'},{x:9828,y:2420,w:46,h:104,kind:'container'},{x:9500,y:2400,w:64,h:44,kind:'pallets'},{x:9560,y:2286,w:66,h:40,kind:'drums'},{x:9472,y:2492,w:44,h:64,kind:'pallets'},{x:9790,y:2262,w:60,h:40,kind:'pallets'},{x:9416,y:2232,w:40,h:54,kind:'drums'}
];
export const INTERCOM={x:10160,y:2036};
const rect=(x,y,w,h)=>({x,y,w,h}),around=(p,l,w)=>Math.abs(Math.cos(p.a))>.7?rect(p.x-l/2,p.y-w/2,l,w):rect(p.x-w/2,p.y-l/2,w,l);
export const POWER_SOLIDS=[...POWER_BUILDINGS,...TRANSFORMERS.map(t=>rect(t.x-t.w/2,t.y,t.w,t.h)),around(POWER_VAN,88,38),rect(INTERCOM.x-7,INTERCOM.y-7,14,14),...POWER_STACKS.map(b=>rect(b.x-b.w/2,b.y-b.h/2,b.w,b.h))];
export const POWER_ROUNDS=[...COOLING.map(t=>({x:t.x,y:t.y,rx:t.rx,ry:t.ry})),{x:CHIMNEY.x,y:CHIMNEY.y,rx:CHIMNEY.r+8,ry:20},{x:COAL.x,y:COAL.y,rx:COAL.rx,ry:COAL.ry},...POWER_FLOODS.map(p=>({x:p.x,y:p.y,rx:6,ry:5}))];
// Where vans have worn the snow away.
export const POWER_LANES=[{width:96,points:[[10130,1950],[9990,1950],[9945,2000],[9945,2180],[9880,2214],[9650,2214],[9650,2480]]}];
export const POWER_NPCS=[{x:9470,y:2330,a:0,color:'#f08a24',role:'worker',shift:'isaac',kit:'hivis'},{x:9790,y:2360,a:1.4,color:'#f08a24',role:'worker',shift:'isaac',kit:'hivis'},{x:9640,y:2200,a:2,color:'#6f8ea5',role:'worker',shift:'isaac',kit:'hivis'},{x:10010,y:1760,a:1,color:'#f08a24',role:'worker',shift:'isaac',kit:'hivis'}];
