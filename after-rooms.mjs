// The same rooms, after everybody left. Each one is painted once as you go in.
import {INTERIORS,interiorBlocked} from './interiors.mjs?v=169';
import {drawInterior} from './borough-view.mjs?v=169';
import {ART,box,dot,oval,ln,pl,goop,veins,sacs,GOO} from './after-art.mjs?v=169';
import {rng,hash,taint} from './after-plan.mjs?v=169';
import {drain} from './after-ground.mjs?v=169';
import {tornTape,MINE} from './after-mine-art.mjs?v=169';
import {puff,stutter} from './after-life.mjs?v=169';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// How each place was left: mess 0..1, what gives light, and anything particular.
const LEFT={
 home:{mess:.06,light:'lamp',calm:1},grandma:{mess:.16,light:'lantern',calm:1},church:{mess:.3,light:'candles'},market:{mess:1,light:'strip'},hiroji:{mess:.55,light:'neon'},'cod-disorder':{mess:.7,light:'strip'},'borough-bakery':{mess:.5,light:'lantern'},
 'ward-workshop':{mess:.5,light:'strip'},'public-library':{mess:.45,light:'lantern',calm:1},'cross-cuts':{mess:.6,light:'strip'},'mot-shop':{mess:.5,light:'strip'},'nene-metalworks':{mess:.7,light:'strip'},'power-station':{mess:.6,light:'red'},'power-vents':{mess:.1,light:'dark'},
 prison:{mess:.85,light:'red'},'truck-stop':{mess:.7,light:'strip'},'farm-shop':{mess:.2,light:'lantern',calm:1},base:{mess:.14,light:'lantern',calm:1},police:{mess:.85,light:'red'},'farm-office':{mess:.3,light:'lantern'},subshop:{mess:.7,light:'strip'},school:{mess:.6,light:'strip'},cave:{mess:0,light:'goo',deep:1},wildward:{mess:.5,light:'strip'}
};
const SCRAPS={market:['tin','bread','bottle','box','bag','tin','glass','paper'],police:['paper','paper','bag','glass','suit','box'],school:['paper','paper','bag','clothes','ball','paper'],prison:['clothes','paper','bottle','tin','glass'],'public-library':['paper','paper','box','bag'],church:['clothes','paper','bag','bottle','tin']};
const COMMON=['paper','clothes','bottle','glass','bag','tin','box','paper'];
export class AfterRooms{
 constructor(g){this.g=g;}
 open(id){
  const a=INTERIORS[id],how=this.how=LEFT[id]||{mess:.5,light:'strip'},seed=[...id].reduce((n,s)=>n*31+s.charCodeAt(0)|0,7),r=rng(seed);this.id=id;this.a=a;this.t=0;this.seed=Math.abs(seed%97)/97;
  const k=Math.min(1.7,2000/a.width,2000/a.height),s=this.sheet??=document.createElement('canvas');this.k=k;s.width=Math.ceil(a.width*k);s.height=Math.ceil(a.height*k);const c=s.getContext('2d',{alpha:false});
  c.fillStyle='#15161a';c.fillRect(0,0,s.width,s.height);c.save();c.scale(k,k);
  c.torn=true;c.save();drawInterior(c,this.g,0,(q,p)=>{if(!p||p===this.g.player||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;q.beginPath();q.rect(-10000,-10000,20000,20000);q.rect(p.x-16,p.y-18,32,36);q.clip('evenodd');},()=>{},()=>{});c.restore();
  drain(c,s.width,s.height,{grey:how.calm?.3:.46,wash:how.calm?'#cfcab6':'#b9b7a2'});
  const sick=how.deep?1:a.door?taint(a.door.x,a.door.y):0,w=a.width,h=a.height,free=(x,y,q=8)=>!interiorBlocked(id,x,y,q,0),spot=(q=9)=>{for(let i=0;i<30;i++){const x=34+r()*(w-68),y=34+r()*(h-68);if(free(x,y,q)&&Math.hypot(x-a.exit.x,y-a.exit.y)>44)return [x,y];}return null;};
  const at=(x,y,fn)=>{c.save();c.translate(x,y);fn();c.restore();};
  // Damp, dust, and dirty feet coming and going.
  for(let i=0;i<5+w*h/60000;i++){const x=r()*w,y=r()*h,q=40+r()*90,d=c.createRadialGradient(x,y,0,x,y,q);d.addColorStop(0,'rgba(38,34,24,'+(.1+how.mess*.16)+')');d.addColorStop(1,'rgba(38,34,24,0)');c.fillStyle=d;c.fillRect(x-q,y-q,q*2,q*2);}
  if(!how.deep)for(let j=0;j<1+how.mess*3;j++){let x=a.exit.x+(r()-.5)*16,y=a.exit.y-8,e=-Math.PI/2+(r()-.5);for(let i=0;i<16;i++){x+=Math.cos(e)*15;y+=Math.sin(e)*15;e+=(r()-.5)*.5;if(!free(x,y,5))break;at(x-Math.sin(e)*4*(i%2?1:-1),y+Math.cos(e)*4*(i%2?1:-1),()=>{c.globalAlpha=.75-i*.04;ART.foot(c,{a:e,mud:!(sick>.5&&j===1)});});}}
  // Things on the floor.
  const list=SCRAPS[id]||COMMON,n=Math.round(how.mess*Math.min(44,8+w*h/13000));for(let i=0;i<n;i++){const p=spot();if(p)at(...p,()=>ART[list[Math.floor(r()*list.length)]](c,{a:r()*TAU,n:Math.floor(r()*1e5)}));}
  if(how.mess>.25)for(let i=0;i<1+how.mess*4;i++){const p=spot(16);if(p)at(...p,()=>ART.chair(c,{a:r()*TAU,fallen:1}));}
  for(const f of a.furniture||[]){const x=f.x+f.w/2,y=f.y+f.h/2;
   if(f.kind==='tv'&&!how.calm)at(x,y,()=>{for(let i=0;i<7;i++){const e=i/7*TAU;ln(c,[2,0,Math.cos(e)*16,Math.sin(e)*22],'#cfe0e6aa',.9);}dot(c,2,0,3,'#0b0e10');});
   if(/fridge/i.test(f.kind)&&how.mess>.1)at(x,f.y+f.h,()=>{box(c,-f.w/2,-5,f.w,5,'#0d1113');c.rotate(.4);box(c,-f.w/2,0,f.w,5,'#a9b0ab',1);});
   if(['counter','sideboard','bookcase','gang-cabinet','shelf'].includes(f.kind)&&how.mess>.1&&r()<.75)at(x+(r()-.5)*f.w*.6,y,()=>{box(c,-11,-8,22,16,'#16191a');box(c,11,-9,4,18,'#6d6049');});
   if(/table|bistro|desk|coffee/.test(f.kind)&&r()<.4+how.mess*.4)at(x,y,()=>{dot(c,-4,1,5.4,'#b9bcb0');dot(c,-4,1,3.6,'#8a7a55');if(how.mess>.3){pl(c,[6,-5,13,-3,8,4],'#c9ccc0');pl(c,[9,3,15,5,11,8],'#b9bcb0');}else dot(c,7,-3,2.8,'#7b5148');});
  }
  // Somebody tried to keep the door shut.
  this.held=how.mess>.34&&!how.deep&&!a.secret;if(this.held)for(const s of [-1,1])if(free(a.exit.x+s*48,a.exit.y-6,4))at(a.exit.x+s*52,a.exit.y-4,()=>{c.rotate(s*.2);box(c,-16,-9,36,24,'#0d14174a');box(c,-18,-12,36,24,['#6b5b4a','#58686b'][s<0?0:1],2);for(let i=0;i<3;i++)ln(c,[-16,-6+i*7,16,-6+i*7],'#00000038',1.2);});
  if(how.mess>.4)for(let i=0;i<2;i++){const x=70+r()*(w-140);at(x,26,()=>ART.barricade(c,{w:58}));}
  // It is under here too, and in the cellar it is nearly all there is.
  this.goo=[];const many=how.deep?34:Math.round(Math.max(0,sick-.18)*13);for(let i=0;i<many;i++){const p=spot(how.deep?4:9);if(!p)continue;const q=how.deep?12+r()*30:5+sick*16*r();if(r()<.34+sick*.2)at(...p,()=>{c.rotate(r()*TAU);veins(c,60+sick*140*r(),i+seed);});at(...p,()=>goop(c,q,i*13+Math.abs(seed%999)));this.goo.push({x:p[0],y:p[1],q,n:r()});if(how.deep&&r()<.45)at(p[0]+20,p[1]-14,()=>sacs(c,8+r()*9,i));}
  if(id==='police')this.cell(c);
  c.restore();
  // Lights that run off something other than the mains.
  this.lamps=[];const red=how.light==='red',some=Math.max(1,Math.min(red?14:5,Math.round(w*h/(red?130000:170000))));for(let i=0;i<(how.light==='candles'?6:how.light==='dark'||how.light==='goo'?0:some);i++){const p=how.light==='strip'||how.light==='red'||how.light==='neon'?red?[(i%Math.ceil(some/2)+.5)*w/Math.ceil(some/2),h*(i<some/2?.3:.76)]:[(i+.5)*w/some,h*(.3+hash(i,seed,4)*.4)]:spot(12);if(p)this.lamps.push({x:p[0],y:p[1],n:hash(i,seed,6),bad:hash(i,seed,8)>.22});}
  if(how.light==='lamp')this.lamps=[{x:w*.3,y:h*.34,n:.3,bad:0}];
  this.radio=id==='police'||id==='farm-office'||id==='truck-stop'||id==='base'?.16:0;
 }
 // Whatever came up through the floor of the cell went out by the front door.
 cell(c){
  const put=(k,x,y,o={})=>{c.save();c.translate(x,y);MINE[k](c,{a:0,n:Math.round(x*3+y),...o});c.restore();},X=541,Y=147,wet=(x,y,q)=>{put('goop',x,y,{size:q});this.goo.push({x,y,q,n:hash(x,y)});};
  tornTape(c,X,Y);
  for(const [x,y,a,w] of [[543,166,1.2,74],[556,150,.35,62],[530,166,2.1,40]])put('veins',x,y,{a,size:w});
  wet(528,132,9);wet(560,164,13);wet(602,118,10);wet(626,196,11);wet(572,196,8);
  for(const [x,y,a,s] of [[531,166,2.7,1.15],[546,169,3.3,1.15],[558,160,2.1,1.1],[524,142,-1.6,1.1],[561,138,1.3,1.1],[549,127,.2,1.1],[536,126,-.3,1.1],[590,101,.3,1.1],[606,106,-.2,1],[521,190,-1.3,1.2],[636,140,1.5,1.2],[637,162,1.3,1.1],[604,213,.1,1.2],[543,213,-.2,1.2]])put('hand',x,y,{a,s});
  put('clawed',566,176,{a:.95,len:46});put('clawed',584,206,{a:1.45,len:84});put('clawed',546,172,{a:1.1,len:40});put('feet',584,226,{a:1.75,count:9});put('feet',556,372,{a:2.6,count:10});put('clawed',500,420,{a:2.75,len:66});put('hand',372,478,{a:.2,s:1.2});put('hand',334,482,{a:-.3,s:1.1});
  for(const [x,y,q] of [[566,284,12],[540,392,10],[438,446,14]])wet(x,y,q);
 }
 draw(c,t,still){
  const {a,how}=this;c.drawImage(this.sheet,0,0,a.width,a.height);
  for(const g of this.goo){const k=.5+.5*Math.sin(t*1.5+g.n*9);puff(c,'238,236,70',g.x,g.y,g.q*(1+k*.3),.16+.16*k);}
  if(!['dark','goo','red','strip','neon'].includes(how.light))for(const l of this.lamps){box(c,l.x-5,l.y-7,10,13,'#2c3230',2);box(c,l.x-3.500,l.y-5,7,8,'#ffdf9c',2);}
  if(still)return;for(let i=0;i<14;i++){const u=(t*.03+hash(i,3))%1,x=hash(i,4)*a.width+Math.sin(t*.4+i)*12,y=(hash(i,5)*a.height+u*60)%a.height;dot(c,x,y,.9,'rgba(226,220,190,.3)');}
 }
 light(night,room,t){
  const {how}=this;for(const w of room.walls||[])night.block(w.x+w.w/2,w.y+w.h/2,w.w,w.h,0,90,w);
  for(const f of room.furniture||[])if(['bookcase','shelf','fridge','gang-locker','gang-cabinet'].includes(f.kind))night.block(f.x+f.w/2,f.y+f.h/2,f.w,f.h,0,26,f);
  night.powered(()=>{
   for(const l of this.lamps){const k=stutter(t,l.n+this.seed,l.bad);if(how.light==='red'){const v=.5+.24*Math.sin(t*2.2+l.n);night.point(l.x,l.y,300,'#ff4634',v);}else if(how.light==='strip'){if(k>.03){night.point(l.x,l.y,310,'#cfe4ea',.8*k);night.glow(l.x,l.y,60,'#dff0f2',.14*k,18);}}else if(how.light==='neon'){night.point(l.x,l.y,300,'#ff6f92',.5*Math.max(.2,k));}else{const v=.82+.1*Math.sin(t*6+l.n*20);night.point(l.x,l.y,how.calm?280:230,'#ffbe74',v);night.glow(l.x,l.y,18,'#ffdf9c',.6*v);}}
   for(const g of this.goo)night.glow(g.x,g.y,g.q*2.6,'#cfd838',how.deep?.24:.13);
   for(const f of room.furniture||[])if(f.kind==='tv'&&how.calm)night.point(f.x+f.w/2+18,f.y+f.h/2,140,'#8fb4de',.34+.12*Math.sin(t*11)+.08*Math.sin(t*27));
  });
 }
}
