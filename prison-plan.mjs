// HMP Nene View. The block stands in the north-west, looking south over the
// yard. The drive runs down from the main gates on the north wall.
export const PRISON={x:8800,y:5900,w:1480,h:1040,name:'HMP Nene View',gate:{x:9590,y:5932,half:76,flat:true,double:true}};
const seg=(ax,ay,bx,by,more={})=>({a:{x:ax,y:ay},b:{x:bx,y:by},...more}),rect=(x,y,w,h,more)=>({x,y,w,h,...more}),around=(p,l,w)=>Math.abs(Math.cos(p.a))>.7?rect(p.x-l/2,p.y-w/2,l,w):rect(p.x-w/2,p.y-l/2,w,l);
const L=8832,R=10248,T=5932,B=6908,G=PRISON.gate;
export const BLOCK={id:'prison-block',x:8886,y:5992,w:520,h:460,front:150,height:140,color:'#6a7178',wall:'#8d6a5c',type:'plant'};
export const PRISON_DOOR={x:9176,y:6452};
export const YARD_DOOR={x:8946,y:6452};
const cells=[0,1,2,4,5,6,7].flatMap(i=>[0,1].map(r=>({x:8990+i*50+(i>3?18:0),y:6326+r*42,w:22,h:22,n:3,inset:1}))).filter(p=>Math.abs(p.x+11-PRISON_DOOR.x)>62);
export const PRISON_BUILDINGS=[
 {...BLOCK,cuts:[[8930,6056,432,44],[8930,6184,432,44],[8916,6120,14],[9376,6120,14],[9130,6112,92,54],[8886,6290,520,14],[9090,6244,40,60],[9222,6244,40,60],[9118,6262,116,42]],panes:cells},
 {id:'prison-lodge',x:9402+282,y:5958,w:96,h:104,front:44,height:42,color:'#646b72',wall:'#a79b8c',roof:'flat',type:'office',panes:[{x:9696,y:6026,w:46,h:18,n:3,inset:1}]},
 {id:'prison-power',x:9812,y:6394,w:146,h:94,front:36,height:36,color:'#7b8378',wall:'#8b9189',type:'plant',panes:[]}
];
export const TOWERS=[[8876,5974],[10204,5974],[8876,6872],[10204,6872],[9540,6880]].map(([x,y],i)=>({x,y,h:168,i}));
// Where each searchlight wanders, slowly, over the snow.
export const SWEEPS=[
 {t:2,cx:9130,cy:6660,ax:200,ay:120,s:.31,p:0},{t:4,cx:9500,cy:6560,ax:210,ay:150,s:.27,p:2},{t:3,cx:9780,cy:6700,ax:220,ay:130,s:.24,p:4},{t:1,cx:9600,cy:6170,ax:120,ay:150,s:.29,p:1}
];
export const sweepAt=(q,time)=>({x:q.cx+Math.sin(time*q.s+q.p)*q.ax,y:q.cy+Math.sin(time*q.s*1.63+q.p*2)*q.ay});
export const CAGE={x:9822,y:5988,w:380,h:346};
export const HELIPAD={x:10040,y:6664,r:132};
export const PRISON_FLOODS=[[9434,6046],[9782,6120],[9782,6420],[9428,6452],[8876,6640],[9200,6876],[9842,6876],[10212,6400]].map(([x,y])=>({x,y}));
export const VANS=[{x:9470,y:6330,a:-Math.PI/2},{x:9470,y:6212,a:-Math.PI/2}];
// Cover across the yard: crates, a snowed-in van, laundry carts.
export const CRATES=[[9010,6590],[9054,6590],[9032,6552,1],[9250,6720],[9294,6720],[9432,6688],[9700,6560],[9700,6604],[9640,6300]].map(([x,y,top])=>({x,y,top,w:40,h:40}));
export const OLD_VAN={x:9150,y:6800,a:.06};
export const CARTS=[{x:8900,y:6496},{x:9104,y:6660},{x:9500,y:6690}];
export const BENCHES=[{x:9838,y:6004,w:92,h:18},{x:10094,y:6004,w:92,h:18}];
export const WEIGHTS={x:10110,y:6262,w:66,h:46};
export const TUNNEL={x:8990,y:6780};
export const PRISON_WALLS=[seg(L,T,G.x-G.half-30,T),seg(G.x+G.half+30,T,R,T),seg(L,T,L,B),seg(R,T,R,B),seg(L,B,R,B)];
const c=CAGE;
export const CAGE_FENCES=[seg(c.x,c.y,c.x+c.w,c.y),seg(c.x,c.y,c.x,c.y+c.h),seg(c.x+c.w,c.y,c.x+c.w,c.y+c.h),seg(c.x,c.y+c.h,c.x+c.w,c.y+c.h)];
// Two spaces for visitors, nose to the front door, and where to stop outside.
export const VISITOR_BAYS=[rect(9256,6468,112,62),rect(9256,6530,112,62)];
export const PULL_UP={x:9590,y:5790,a:Math.PI/2};
export const PRISON_INTERCOM={x:9446,y:5880};
export const PRISON_SOLIDS=[...PRISON_BUILDINGS,...[-1,1].map(s=>rect(G.x+s*(G.half+20)-22,T-26,44,56)),...VANS.map(p=>around(p,88,38)),around(OLD_VAN,88,40),...CRATES.map(p=>rect(p.x-20,p.y-32-(p.top?10:0),40,52)),...CARTS.map(p=>rect(p.x-20,p.y-14,40,28)),...BENCHES,WEIGHTS,rect(PRISON_INTERCOM.x-7,PRISON_INTERCOM.y-7,14,14)];
export const PRISON_ROUNDS=[...TOWERS.map(t=>({x:t.x,y:t.y,rx:26,ry:20})),...PRISON_FLOODS.map(p=>({x:p.x,y:p.y,rx:6,ry:5}))];
export const PRISON_LANES=[{width:112,points:[[9590,5850],[9590,6120],[9584,6440],[9470,6520],[9240,6520]]}];
export const PRISON_SWEPT=[rect(PRISON_DOOR.x-60,6452,120,60),rect(9236,6456,150,146)];
const cons=(x,y,a)=>({x,y,a,color:'#eceae2',role:'worker',kit:'stripes'}),guard=(x,y,a)=>({x,y,a,color:'#34465a',role:'worker',kit:'guard'});
export const PRISON_NPCS=[guard(9330,6560,0),guard(9700,6240,1.5),guard(9100,6720,0),guard(9900,6560,2),guard(9560,6760,3),cons(9900,6100,0),cons(9960,6200,1),cons(10060,6120,3),cons(10120,6200,2),cons(9880,6280,0),cons(10020,6280,4)];
