import {FLAT} from './stunt-plan.mjs?v=142';
// Santa Pod Raceway. West to east: grandstands, drag strip, grass bank, then
// the derby bowl, the food village and the drift pad. Cars run south to north.
export const POD={x:10560,y:1400,w:1330,h:4040,name:'Santa Pod Raceway'};
const seg=(ax,ay,bx,by,more={})=>({a:{x:ax,y:ay},b:{x:bx,y:by},...more}),rect=(x,y,w,h,more)=>({x,y,w,h,...more});
export const STRIP={x:10760,w:190,top:1500,bottom:4900,start:4700,finish:1990,lanes:[10808,10902],wallW:10750,wallE:10960};
export const STANDS=[0,1,2,3,4].map(i=>rect(10580,1650+i*560,148,520));
export const BANK=rect(10984,1580,80,2990);
export const PATH=rect(11066,1470,24,3820);
export const TOWER=rect(10580,4640,160,250);
export const TOWER_LEG=rect(10966,4796,66,94);
export const GALLERY=rect(10700,4800,336,90);
export const TREE={x:10855,y:4668};
export const PADDOCK=rect(10570,4890,520,404);
export const PITS={id:'pod-pits',x:10642,y:5096,w:368,h:134,front:62,height:44,color:'#68747c',wall:'#d8d5cb',type:'plant',panes:[]};
export const GANTRY={y:STRIP.finish,left:10738,right:10972};
export const BOARD={x:10752,y:1428,w:206,h:74};
export const TURBINE={x:11022,y:1180,h:372,blade:168};
export const BOWL={x:11480,y:2230,rx:290,ry:500,ox:352,oy:566,gate:56};
export const WRECKS=[[11330,2050,.6,'#7c8f5a'],[11640,2130,-1.1,'#a5553f'],[11400,2460,2.2,'#4f6f8c'],[11600,2480,.2,'#c2a24a'],[11480,2230,1.2,'#8a6f8f']].map(([x,y,a,color])=>({x,y,a,color}));
export const VILLAGE=rect(11096,2850,780,590);
export const CHALET=rect(11128,2884,158,104);
export const PIZZA=rect(11312,2894,176,88);
export const ICECREAM=rect(11520,2906,104,52);
export const MONSTERS=[{x:11716,y:2948,a:-1.35,kind:'black'},{x:11822,y:2958,a:-1.75,kind:'paint'}];
export const TABLES=[[11150,3056],[11248,3056],[11346,3056],[11444,3056],[11198,3120],[11396,3120]].map(([x,y])=>rect(x,y,60,34));
export const BINS=[[11300,3010],[11500,3010],[11600,3080]].map(([x,y])=>({x,y}));
export const HATS=rect(11126,3246,200,66);
export const TIPIS=[{x:11424,y:3296,r:58},{x:11536,y:3266,r:46}];
export const FLAGPOLES=[[11606,3420,196,1],[11680,3424,236,1],[11760,3420,206,1]].map(([x,y,h,s])=>({x,y,h,s}));
export const PAD=rect(11100,3560,770,1080);
export const TYRES=[{x:11310,y:3900,r:44},{x:11660,y:3900,r:44},{x:11480,y:4270,r:34}];
// What is in the bowl and the village while nobody has borrowed it.
export const SHOW={wrecks:true,van:true,pizza:true},SHOWN={left:11240,top:1960,right:11730,bottom:2990};
export const PAD_CARS=[0,1,2,3].map(i=>({x:11690+i*44,y:4430,a:-Math.PI/2+.05*(i%2),color:['#e9e7e1','#dcdcdc','#f2f0ea','#c9ccd0','#ecebe6'][i]}));
export const CARPARK=rect(11100,4720,776,560);
export const DRIFT_LANE=rect(11112,4600,110,740);
const paints=['#8f3d3a','#3f5f7d','#d9d6cc','#5a6b58','#c9a24a','#2f3740','#7f8d99','#b5673c','#e7e4da','#4b5f8a','#6f4f72','#a9aeb2'];
export const PARKED=[0,1,2].flatMap(r=>Array.from({length:10},(_,i)=>({x:11266+i*62,y:4792+r*158,a:(r%2?1:-1)*Math.PI/2,color:paints[(i*5+r*3)%12],gap:(i*7+r*5)%11===3}))).filter(p=>!p.gap);
export const CAMPERS=[{x:10622,y:4500,a:Math.PI/2,color:'#efece3'},{x:10700,y:4500,a:Math.PI/2,color:'#e6dcc4'}];
export const RIGS=[{x:10620,y:4960,a:-Math.PI/2,color:'#c8362f'},{x:11050,y:5010,a:-Math.PI/2,color:'#2f5fa8'}];
export const STONE=rect(11040,4600,26,14);
export const FLOODS=[1560,2190,2750,3310,3870,4430].map(y=>({x:10572,y,h:132,flag:true})).concat([[11092,1640],[11868,1660],[11092,2830],[11868,2840],[11094,3560],[11874,3560],[11094,4650],[11874,4650],[11480,5290],[10574,5150],[11060,4920]].map(([x,y])=>({x,y,h:118})));
// Three cars wide, and wide open.
export const GATEWAY={x:10560,top:5206,bottom:5430};
export const POD_FENCES=[
 seg(10560,1400,10560,GATEWAY.top),seg(10560,GATEWAY.bottom,10560,5440),seg(10560,1400,11420,1400),seg(11540,1400,11890,1400),seg(11890,1400,11890,5440),seg(10560,5440,11890,5440)
];
export const STRIP_WALLS=[seg(STRIP.wallW,1440,STRIP.wallW,4640),seg(STRIP.wallE,1440,STRIP.wallE,4640),seg(STRIP.wallW,1440,STRIP.wallE,1440)];
export const BARRIERS=[seg(10975,1500,10975,4560),seg(11100,3560,11100,4640),seg(11226,4640,11870,4640)];
export const BANNERS=[seg(11100,3556,11870,3556),seg(11872,3556,11872,4640)];
const round=(p,l,w)=>Math.abs(Math.cos(p.a))>.7?rect(p.x-l/2,p.y-w/2,l,w):rect(p.x-w/2,p.y-l/2,w,l);
export const POD_SOLIDS=[...STANDS,TOWER,TOWER_LEG,PITS,CHALET,PIZZA,ICECREAM,HATS,STONE,FLAT,...TABLES,...MONSTERS.map(m=>rect(m.x-38,m.y-54,76,108,{id:'soft'})),...PAD_CARS.map(p=>round(p,70,32)),...CAMPERS.map(p=>round(p,88,40)),...RIGS.map(p=>round(p,96,38)),rect(BOARD.x,BOARD.y,BOARD.w,10)];
export const POD_ROUNDS=[...TYRES,...TIPIS.map(t=>({...t,r:t.r*.8})),...BINS.map(b=>({...b,r:9})),...FLAGPOLES.map(f=>({...f,r:6})),...FLOODS.map(f=>({...f,r:5})),{...TREE,r:7},...WRECKS.map(w=>({...w,r:30}))].map(o=>({x:o.x,y:o.y,rx:o.r,ry:o.r}));
// The bowl is one thick ring with a gate at each end.
export function podBlocked(x,y,r){const dx=x-BOWL.x,dy=y-BOWL.y;if(Math.abs(dx)>BOWL.ox+r||Math.abs(dy)>BOWL.oy+r)return false;if(Math.abs(dx)<BOWL.gate-r)return false;return (dx/(BOWL.ox+r))**2+(dy/(BOWL.oy+r))**2<1&&(dx/(BOWL.rx-r))**2+(dy/(BOWL.ry-r))**2>1;}
const has=(b,x,y,e)=>x>b.x-e&&x<b.x+b.w+e&&y>b.y-e&&y<b.y+b.h+e;
const PAVED=[rect(STRIP.x-10,1500,STRIP.w+20,3420),PADDOCK,VILLAGE,PAD,DRIFT_LANE,PATH,rect(11226,4850,640,50),rect(11226,5170,640,60)];
export function podSurface(x,y,e=0){if(!has(POD,x,y,0))return null;if(PAVED.some(p=>has(p,x,y,e)))return 'road';if(((x-BOWL.x)/BOWL.rx)**2+((y-BOWL.y)/BOWL.ry)**2<1||Math.abs(x-BOWL.x)<54&&y>1400&&y<2852)return 'dirt';return null;}
// Racing surfaces: nobody strolls here.
export const podRacing=(x,y)=>x>STRIP.wallW-6&&x<STRIP.wallE+6&&y<4900||has(PAD,x,y,8)||((x-BOWL.x)/BOWL.ox)**2+((y-BOWL.y)/BOWL.oy)**2<1.03;
export const POD_LANES=[{width:90,points:[[10614,5300],[10606,5180],[10606,5050],[10670,5000],[10855,5000],[10855,4900]]},{width:80,points:[[11166,5330],[11166,4660]]},{width:80,points:[[11480,1400],[11480,1720]]}];
export const POD_SWEPT=[rect(STRIP.x-10,1440,STRIP.w+20,STRIP.bottom-1440),PAD,rect(PATH.x,PATH.y,PATH.w,PATH.h)];
const strollers=[[11020,1900],[11035,2500],[11010,3050],[11030,3600],[11020,4200],[11078,2100],[11078,2700],[11078,3300],[11078,4000],[11078,4400],[11210,3024],[11330,3020],[11420,3180],[11570,3010],[11650,3120],[11740,3060],[11250,3210],[11360,3340],[11620,3300],[11790,3240],[11840,3110],[11300,4690],[11500,4690],[11720,4690],[10680,5060],[10900,5070],[10760,5030]];
const coats=['#c14a3f','#3f6c9c','#5a8f63','#d99a3a','#6d5a8c','#38424c','#b9b3a4','#d8693f','#4f8f96','#8f4766','#2f3b57','#c7ad63'];
export const POD_NPCS=strollers.map(([x,y],i)=>({x,y,a:i*1.7,color:coats[i*5%12],role:'fan',fur:i%7===2?['#f08a6c','#8fc7d6','#e7a4c4'][i%3]:null}));
// People who came to sit on the bank, and people lining the drift fence.
export const SITTERS=Array.from({length:44},(_,i)=>{const g=i>>1,x=11000+(g*37%46),y=1660+g*132+(g*53%40);return {x:x+(i%2)*19,y:y+(i%2)*7,a:Math.PI+(i*13%9-4)*.07,color:coats[(i*7+3)%12],sit:true,fur:i%9===4?'#f08a6c':null};}).filter(p=>p.y<4520);
export const RUGS=SITTERS.filter((_,i)=>i%6===0).map((p,i)=>({x:p.x+9,y:p.y+3,color:['#b8433c','#3f6c9c','#5a8f63','#c7913a'][i%4],a:.12*(i%5-2)}));
const ALONG=Array.from({length:30},(_,i)=>i<13?{x:11088-(i*7%6),y:3610+i*78+(i*31%28),a:0,color:coats[(i*5+1)%12]}:{x:11250+(i-13)*35+(i*17%12),y:4656+(i*11%9),a:-Math.PI/2,color:coats[(i*7+2)%12],fur:i===19?'#8fc7d6':null});
// A second look for the ones along the north fence and in the gaps down the side.
export const LINERS=[...ALONG,...Array.from({length:17},(_,i)=>({x:11128+i*44+(i*19%13),y:3540-(i*7%8),a:Math.PI/2,color:coats[(i*7+5)%12],fur:i===6?'#e7a4c4':null})),...Array.from({length:11},(_,i)=>({x:11084-(i*5%7),y:3650+i*84+(i*23%17),a:0,color:coats[(i*5+8)%12],fur:null}))];
// The front row round the derby bowl: on their feet, and very loud.
export const TERRACE=Array.from({length:66},(_,i)=>{const t=i/66*Math.PI*2+.03,k=.25+(i*7%5)*.12;return {x:BOWL.x+Math.cos(t)*(BOWL.rx+18+(BOWL.ox-BOWL.rx-22)*k),y:BOWL.y+Math.sin(t)*(BOWL.ry+20+(BOWL.oy-BOWL.ry-24)*k),a:t+Math.PI,n:i*37%97,color:coats[(i*5+2)%12]};}).filter(p=>Math.abs(p.x-BOWL.x)>BOWL.gate+16);
