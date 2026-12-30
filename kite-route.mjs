// Where the red kite goes. One long loop over the whole map, above roads and
// paths, so that somebody who has spotted it can follow it without running into
// a fence. Out over the bridge, and home again across the bottom of the river.
const HEROJI_FRONT={x:4872,y:1592};
const TAU=Math.PI*2,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const WAY=[
 // Charlie's street, up the big bends, and out to the farm gate.
 [3080,5130],[2830,5130],[2610,5130],[2430,5030],[2345,4870],[2338,4650],[2385,4410],[2470,4190],[2665,3924],[2771,3756],[2830,3575],[2790,3395],[2668,3206],[2560,3170],[2373,3328],[2156,3295],[1954,3245],[1738,3243],[1660,3180],
 // Across to the Rec, round the football, and into town.
 [1690,2960],[1800,2740],[1985,2630],[2157,2399],[2290,2210],[2200,1990],[2120,1870],[2180,1740],[2330,1800],[2430,2000],[2540,1990],[2660,1920],[2820,1830],[3000,1740],[3240,1700],[3540,1700],[3840,1700],[4140,1700],[4430,1695],[4700,1682],[4880,1722],[5010,1800],
 // Round the Cross, down past the church and along to Aldi.
 [5120,1760],[5260,1745],[5345,1850],[5320,2010],[5240,2130],[5262,2300],[5330,2440],[5480,2530],[5660,2625],[5860,2685],[6060,2695],[6290,2680],[6480,2655],[6640,2660],[6745,2800],[6740,3000],[6860,3130],[7060,3160],[7060,3250],[6880,3200],[6745,3010],[6735,2800],[6760,2650],
 // The big sweep, the bridge, and out past the power station.
 [6900,2620],[7150,2580],[7330,2440],[7432,2213],[7483,1970],[7500,1705],[7520,1500],[7650,1415],[7757,1248],[7849,1068],[8000,1000],[8370,966],[8720,934],[9070,901],[9360,872],[9690,850],[9920,885],[10130,990],[10260,1150],[10330,1360],
 // Round the turbine at the top of the Pod.
 [10440,1420],[10600,1325],[10800,1300],[10970,1290],[11130,1240],[11180,1120],[11060,1060],[10930,1140],[10900,1260],[10740,1310],[10560,1350],[10440,1470],[10370,1640],
 // Down the valley, and in to the Christmas trees.
 [10370,1920],[10380,2220],[10346,2550],[10219,2831],[10086,3106],[9971,3395],[9889,3703],[9850,3950],[9900,4138],[9985,4360],[10092,4560],[10140,4740],[10130,4900],[10122,5110],[10200,5240],[10350,5450],[10560,5630],[10790,5820],[10960,5905],[11100,5935],[11140,5985],[11050,6010],[10940,5960],[10760,5815],[10530,5615],[10330,5440],[10180,5230],
 // Back up as far as the lane to the boatyard, and out along the pier.
 [10105,5060],[10120,4880],[10115,4700],[10050,4520],[9945,4330],[9880,4130],[9820,3970],[9660,3900],[9455,3800],[9300,3690],[9190,3640],[9130,3770],[9050,3825],[8850,3815],[8640,3810],[8500,3890],[8440,4030],[8350,4110],
 // Down the river, wandering from bank to bank, and over it at the bottom.
 [8330,4290],[8400,4520],[8330,4760],[8380,5010],[8290,5260],[8330,5500],[8230,5700],[8060,5820],[7800,5870],[7480,5890],[7150,5920],[6820,5940],
 // Home by the lakes.
 [6500,6080],[6254,5958],[6006,5959],[5770,6095],[5557,5944],[5270,5908],[5010,5920],[4787,5947],[4520,6000],[4277,5965],[4027,5904],[3774,5898],[3500,5950],[3330,6020],[3300,6200],[3300,6370],[3310,6540],[3345,6680],[3230,6760],[3050,6770],[2960,6660],[3110,6620],[3260,6580],[3300,6450],[3300,6200],[3300,5980],[3300,5760],[3325,5690],[3440,5630],[3600,5490],[3560,5385],[3400,5345],[3320,5280],[3220,5170]
].map(([x,y])=>({x,y}));
// A smooth line through all of that, with a bit of a wander on it.
export const ROUTE=(()=>{
 const n=WAY.length,line=[],out=[];
 for(let i=0;i<n;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>WAY[(i+k+n)%n]),steps=Math.max(3,Math.round(dist(b,c)/16));
  for(let k=0;k<steps;k++){const t=k/steps,f=(p,q,r,s)=>.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t*t*t);line.push({x:f(a.x,b.x,c.x,d.x),y:f(a.y,b.y,c.y,d.y)});}}
 let s=0;line.forEach((p,i)=>{const q=line[(i+1)%line.length],l=dist(p,q)||1,m=Math.sin(s/610*TAU)*34+Math.sin(s/237*TAU+1)*9;out.push({x:p.x-(q.y-p.y)/l*m,y:p.y+(q.x-p.x)/l*m,s});s+=l;});
 return out;
})();
export const nearestOnRoute=p=>{let best=0,d=1e9;for(let i=0;i<ROUTE.length;i++){const n=dist(ROUTE[i],p);if(n<d){d=n;best=i;}}return best;};
// Nine places it likes. A few feet up, or on the ground looking for something.
export const PERCHES=[
 {id:'home',name:'HOME',x:2760,y:5021,z:15,a:.9},
 {id:'farm',name:'CROSS WAY FARM',x:1570,y:3150,z:11,a:-.2},
 {id:'rec',name:'THE REC',x:1981,y:1850,z:20,a:2.9},
 {id:'heroji',name:'HIGH STREET',...HEROJI_FRONT,z:0,a:.6,pecks:true},
 {id:'aldi',name:'ALDI',x:7060,y:3065,z:13,a:1.8,car:170},
 {id:'turbine',name:'THE WIND TURBINE',x:11088,y:1236,z:0,a:2.4,pecks:true},
 {id:'trees',name:'THE CHRISTMAS TREES',x:11024,y:5832,z:13,a:1.2,car:80},
 {id:'pier',name:'THE BOATYARD',x:8350,y:4130,z:3,a:1.9},
 {id:'lakes',name:'THE LAKES',x:3273,y:6352,z:9,a:3.4}
].map(p=>({...p,i:nearestOnRoute(p)}));
