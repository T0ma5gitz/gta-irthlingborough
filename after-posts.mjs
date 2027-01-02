// Where each of them is to be found. Worked out once and the same every visit:
// hardly anybody near home, one or two to a street, and too many at the Cross.
import {roads,isWater} from './terrain.mjs?v=148';
import {HOME,CROSS} from './borough-layout.mjs?v=148';
import {harm,taint,rng} from './after-plan.mjs?v=176';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),far=(a,b,c,d)=>Math.hypot(a-c,b-d);
// Places where somebody still keeps a fire going, and the lane with nothing in it at all.
const QUIET=[[980,3640,820],[11440,5960,620],[2860,5185,430],[HOME.x,HOME.y,560],[4740,4600,330]];
export const peril=(x,y)=>{for(const [u,v,r] of QUIET)if(far(x,y,u,v)<r)return 0;return clamp(.05+harm(x,y)*.17+taint(x,y)*1.05)*clamp((far(x,y,HOME.x,HOME.y)-420)/1500,.14,1);};
// Everything that still gives a proper light, and how far it holds them off.
export const lights=fx=>fx.filter(f=>['floodlight','lantern','lamp'].includes(f.k)||f.k==='fire'&&(f.camp||f.size>.55));
export const glare=f=>f.k==='floodlight'?125:f.k==='fire'?88:74;
const PACKS=[[3985,1700,3],[4460,1700,4],[4800,1650,4],[7080,3190,5],[6880,3080,3],[6750,4250,5],[6350,4520,3],[7560,1480,3],[5760,2560,4],[6630,2640,3],[3800,2280,3],[3480,1180,3],[5320,3420,3],[9560,6200,5],[9800,2200,4],[11200,3350,4],[10900,520,3],[3100,2620,2],[9850,3950,3],[5975,3920,3],[7070,3640,3],[2430,4220,2]];
const ALONE={
 screamer:[[5020,3330],[3330,1180],[4370,1720],[5620,2130],[6900,2780],[7800,1380],[9640,6330],[11050,3000],[4700,6050],[6560,4060],[10900,300],[9300,2250]],
 bloater:[[6990,3200],[4150,2130],[4620,1760],[6980,4420],[5480,2240],[4930,2110],[6400,4200],[10820,560],[9720,6450],[9500,2120],[11350,3600],[5900,3900],[7700,2950]],
 // Three in the whole borough, and none of them anywhere you would have to go first.
 abomination:[[5230,2230],[6820,4330],[11250,4350]]
};
export function makePosts(w,blocked){
 const r=rng(177),posts=[],lit=lights(w.fx);
 // Nobody stands about under a light that works.
 const shade=(x,y)=>!lit.some(f=>far(f.x,f.y,x,y)<glare(f)+35),free=(x,y,q)=>!isWater(x,y)&&!blocked(x,y,q);
 const near=(x,y,q,reach=150,strict=false)=>{for(let i=0;i<60;i++){const d=reach*Math.sqrt(i/60),a=i*2.4,u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;if(free(u,v,q)&&(strict||shade(u,v)))return {x:u,y:v};}return null;};
 const put=(k,x,y,q,o={})=>{const p=near(x,y,q,o.reach||150);if(p)posts.push({k,...p,a:r()*6.283,who:Math.floor(r()*4),n:posts.length,...o});};
 for(const road of roads){if(road.surface!=='road'||road.driveway||road.bridge)continue;
  for(let d=60+r()*120;d<road.length-20;d+=150+r()*110){let i=0;while(i<road.points.length-2&&road.cumulative[i+1]<d)i++;const a=road.points[i],b=road.points[i+1],u=(d-road.cumulative[i])/(road.cumulative[i+1]-road.cumulative[i]||1),x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u,k=peril(x,y);
   if(r()>.04+k*.9)continue;const n=1+Math.floor(r()*r()*(.6+k*4.2)),face=r()*6.283;for(let j=0;j<n;j++){const e=r()*6.283,s=j?30+r()*70:r()*60;put('shambler',x+Math.cos(e)*s,y+Math.sin(e)*s,12,{a:n>1?face+(r()-.5)*.5:face,reach:80});}}}
 // The fields and woods in between: somebody, a long way off.
 for(let y=260;y<7000;y+=430)for(let x=260;x<11900;x+=430){const u=x+(r()-.5)*360,v=y+(r()-.5)*360,k=peril(u,v);if(r()<k*.42)put('shambler',u,v,12,{reach:60});}
 for(const [x,y,n] of PACKS){const face=r()*6.283;for(let i=0;i<n;i++)put('runner',x+(r()-.5)*130,y+(r()-.5)*110,12,{a:face+(r()-.5)*1.3,pack:x});}
 for(const k in ALONE)for(const [x,y] of ALONE[k])put(k,x,y,k==='screamer'?13:k==='bloater'?24:40,{reach:k==='abomination'?420:260});
 // A few on their own, where there is nobody else for a long way.
 for(const [x,y] of [[3560,5480],[3020,5570],[2350,5240],[3640,4700],[3120,5960],[2250,6080],[1500,4700],[1900,3300]])put('shambler',x,y,12);
 return posts;
}
// Who is waiting behind the door, whatever the time of day. Nobody, if the place is looked after.
export const INDOORS={market:{shambler:3},police:{shambler:2},school:{shambler:2,screamer:1},prison:{shambler:4,runner:3},'power-station':{shambler:2,runner:2,screamer:1},'nene-metalworks':{shambler:3,bloater:1},'truck-stop':{shambler:2},'cod-disorder':{shambler:1},'borough-bakery':{shambler:1},'cross-cuts':{shambler:1},'mot-shop':{runner:1},'ward-workshop':{shambler:1},hiroji:{runner:1}};
// Below, everybody has a place. The ones in helmets never left work.
export const BELOW={
 cave:[['shambler',585,300,2.6,1]],
 dig:[['shambler',590,545,2.8,0],['shambler',1480,832,0,3],['runner',1690,1040,1.2,1]],
 mine:[['shambler',640,650,.4,4],['shambler',640,1115,1.2,5],['shambler',1290,1620,2,4],['shambler',1180,1470,-.4,5],['shambler',1010,1710,1,4],['shambler',1350,1700,-2,5],
  ['screamer',480,2035,1.9],['runner',380,2440,-1.6,1],['runner',430,2540,-1.2,3],['bloater',760,2760,0],['shambler',940,2860,-1,4],['shambler',1350,2860,-2,5],['abomination',1120,2740,-2.4]]
};
