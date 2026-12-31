// Five other people's thumbs. One goes for the ball, one waits for the pass and
// one stays at home, and they swap as the play moves on.
import {FIELD,BALL_R,TOP,clamp,lerp,dot,len,sub,scale,add,unit,right,idle} from './sprocket-physics.mjs?v=158';
export const LEVELS={
 rookie:{name:'Rookie',pace:1350,boost:0,aim:420,think:.34,leap:.25,high:210,flip:.2},
 pro:{name:'Pro',pace:1900,boost:.6,aim:210,think:.18,leap:.7,high:330,flip:.65},
 star:{name:'All-Star',pace:TOP,boost:1,aim:70,think:.09,leap:1,high:520,flip:1}
};
const flat=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// How soon could this car be there?
function eta(c,path,L,dir){
 const far=len(c.v),pace=L?Math.min(L.pace,Math.max(1150,far)+(c.boost>25&&L.boost?420:120)):1650,high=L?.high||400;
 for(const s of path){
  if(s.p[2]>high)continue;const d=[s.p[0]-c.p[0],s.p[1]-c.p[1]],l=Math.hypot(...d),turn=l>1?1-(d[0]*c.f[0]+d[1]*c.f[1])/l:0;
  // Coming at it from the wrong side costs a trip round the back.
  const behind=(c.p[1]-s.p[1])*dir>0?.55:0,t=Math.max(0,l-130)/pace+turn*.42+behind;if(t<=s.t)return {t:s.t+behind,s};
 }
 const s=path.at(-1);return {t:6+flat(s.p,c.p)/2000,s};
}
export class Bots{
 constructor(level='pro'){this.level=LEVELS[level]||LEVELS.pro;this.minds=new Map();}
 mind(c){let m=this.minds.get(c);if(!m)this.minds.set(c,m={wait:Math.random()*.2,out:idle(),job:'back',err:[0,0],slow:0,back:0,act:null});return m;}
 // Who does what, for a whole team at once.
 roles(cars,path,ball,kickoff){
  for(const team of [0,1]){
   const dir=team?-1:1,L=this.level,list=cars.filter(c=>c.team===team&&!c.gone).map(c=>({c,e:eta(c,path,c.human?null:L,dir)}));
   list.sort((a,b)=>a.e.t-b.e.t);
   for(const [i,x] of list.entries()){const m=this.mind(x.c);m.e=x.e;m.job=i===0?'go':null;}
   // Somebody already on their way keeps going unless a mate is clearly quicker.
   const going=list.find(x=>this.mind(x.c).was==='go'&&!x.c.human);if(!kickoff&&going&&list[0]!==going&&!list[0].c.human&&going.e.t-list[0].e.t<.35){this.mind(list[0].c).job=null;this.mind(going.c).job='go';}
   const rest=list.filter(x=>this.mind(x.c).job!=='go').sort((a,b)=>(a.c.p[1]-b.c.p[1])*dir);
   rest.forEach((x,i)=>{this.mind(x.c).job=i===0&&rest.length>1||kickoff&&i===0?'back':'mid';});
   if(rest.length===1&&(ball.p[1]*dir<-800))this.mind(rest[0].c).job='back';
   for(const x of list){const m=this.mind(x.c);m.was=m.job;}
  }
 }
 drive(c,world,dt){
  const m=this.mind(c);
  if(m.act){// part way through a jump or a flip
   const a=m.act;a.t+=dt;const q={...idle(),gas:1,x:a.x*(a.t>a.at-.04?1:0),y:a.y*(a.t>a.at-.04?1:0),jump:a.t<a.hold||a.t>=a.at&&a.t<a.at+.06&&a.double};
   if(a.t>a.at+.12&&(c.ground||a.t>1.5))m.act=null;return q;
  }
  if((m.wait-=dt)<=0){m.wait=this.level.think*(.7+Math.random()*.6);this.plan(c,m,world);}
  return this.steer(c,m,world,dt);
 }
 plan(c,m,{ball,pads,kickoff}){
  const dir=c.team?-1:1,L=this.level;m.fast=false;m.stop=false;
  if(m.job==='go'){
   const s=m.e?.s||{p:ball.p,t:1},b=s.p,home=b[1]*dir<-2600;
   if(Math.random()<.35)m.err=[(Math.random()-.5)*2*L.aim,0];
   // Into their goal, or at least well away from ours.
   const aim=home&&Math.abs(b[0])<2200?[Math.sign(b[0]||c.p[0]||1)*3600,(b[1]*dir+2600)*dir,0]:[clamp(b[0]*.3+m.err[0],-640,640),dir*(FIELD.y+300),0];
   const h=unit([aim[0]-b[0],aim[1]-b[1],0]),d=flat(c.p,b),toward=unit([b[0]-c.p[0],b[1]-c.p[1],0]),line=dot(h,toward);
   const lead=kickoff?0:clamp(d*.45,0,1000)*clamp(1.25-line,0,1);
   m.to=[b[0]-h[0]*(lead+40),b[1]-h[1]*(lead+40)];
   if(line<-.2&&d<1500){const side=Math.sign((c.p[0]-b[0])||1);m.to=[b[0]+side*430,b[1]-dir*520];}
   m.t=s.t;m.fast=kickoff||d>700&&line>.2||b[1]*dir<-2000;m.hit=line>.25||home;m.b=b;
  }else{
   const b=(world=>world)(ball).p,back=m.job==='back';
   m.to=back?[clamp(b[0]*.28,-800,800),Math.max(-4700,Math.min(b[1]*dir-2900,-1500))*dir]:[clamp(b[0]*.45+(c.p[0]>b[0]?620:-620),-3300,3300),Math.max(-4300,b[1]*dir-1500)*dir];
   m.hit=false;m.t=0;m.b=null;
   // Out of boost: pick some up on the way.
   if(c.boost<45&&L.boost){let best=null,score=1e9;for(const p of pads){if(p.wait>.6)continue;const near=flat(c.p,[p.x,p.y]),v=near+flat([p.x,p.y],m.to)*.8-(p.big?900:0);if(near<(p.big?2600:1100)&&v<score){score=v;best=p;}}if(best)m.to=[best.x,best.y];}
   m.fast=flat(c.p,m.to)>2600&&c.boost>30;m.stop=back&&flat(c.p,m.to)<520;
  }
 }
 steer(c,m,{ball},dt){
  const q=idle(),L=this.level,to=m.stop?[ball.p[0],ball.p[1]]:m.to||[0,0],d=[to[0]-c.p[0],to[1]-c.p[1],c.n[2]<.7&&c.ground?-c.p[2]:0],r=right(c),x=dot(d,r),y=dot(d,c.f),angle=Math.atan2(x,y),l=Math.hypot(x,y),speed=len(c.v);
  if(m.back>0){m.back-=dt;q.gas=-1;q.x=-Math.sign(angle)*1;return q;}
  if(!c.ground)return q;
  m.slow=speed<90&&!m.stop?m.slow+dt:0;if(m.slow>.9){m.slow=0;m.back=.8;}
  q.x=clamp(angle*2.6,-1,1);q.gas=1;
  if(m.stop){q.gas=Math.abs(angle)>.35?.35:speed>120?-1:0;return q;}
  if(Math.abs(angle)>1.5&&speed>600&&L.boost)q.slide=true;
  if(Math.abs(angle)>1.1&&l<900&&speed>900)q.gas=0;
  // Not so fast that it is still in the air when he gets there.
  if(m.job==='go'&&m.t>.4&&!m.fast&&speed>l/m.t+250)q.gas=0;
  if(speed>L.pace)q.gas=0;
  if(m.fast&&Math.abs(angle)<.22&&speed<L.pace-60&&c.boost>0&&L.boost&&(L.boost===1||c.boost>12))q.boost=true;
  const b=ball.p,near=sub(b,c.p),fd=Math.hypot(near[0],near[1]),closing=dot(sub(c.v,ball.v),unit(near));
  if(m.job==='go'&&m.hit&&c.n[2]>.9&&closing>250){
   const when=(fd-140)/closing,ba=Math.atan2(dot(near,r),dot(near,c.f)),z=b[2]+ball.v[2]*when-325*when*when;
   if(z>190&&z<L.high&&when<.42&&when>.12&&Math.abs(ba)<.5&&Math.random()<L.leap*.4)m.act={t:0,hold:.2,at:.27,double:true,x:0,y:z>300?0:.9};
   else if(z<190&&when<.2&&when>0&&Math.abs(ba)<.75&&Math.random()<L.flip*.12)m.act={t:0,hold:.05,at:.11,double:true,x:Math.sin(ba),y:Math.cos(ba)};
  }else if(!m.b&&l>2300&&speed>900&&speed<1500&&Math.abs(angle)<.12&&L.flip>.5&&Math.random()<.006)m.act={t:0,hold:.05,at:.12,double:true,x:0,y:1};
  return q;
 }
}
