// Sprocket League: every solid shape, built from a few numbers when the app
// opens. A vertex is place, facing, colour and glow.
import {FIELD,clamp,lerp,unit,cross,sub} from './sprocket-physics.mjs?v=157';
const PI=Math.PI,G=FIELD.goal,R=FIELD.ramp;
export const TEAM=[[.1,.42,1],[1,.46,.06]];
class Shape{
 constructor(){this.v=[];}
 tri(a,b,c,k,e=0,mid=null){let n=unit(cross(sub(b,a),sub(c,a)));if(mid){const o=sub(a,mid);if(o[0]*n[0]+o[1]*n[1]+o[2]*n[2]<0)n=[-n[0],-n[1],-n[2]];}for(const p of [a,b,c])this.v.push(...p,...n,...k,e);}
 quad(a,b,c,d,k,e,mid){this.tri(a,b,c,k,e,mid);this.tri(a,c,d,k,e,mid);}
 // A run of cross-sections front to back: x, half width below, bottom, top, half width above.
 loft(s,k,e=0,y=0){
  const ring=([x,w,z0,z1,tw])=>[[x,y-w,z0],[x,y+w,z0],[x,y+tw,z1],[x,y-tw,z1]],mids=s.map(([x,,z0,z1])=>[x,y,(z0+z1)/2]);
  for(let i=1;i<s.length;i++){const a=ring(s[i-1]),b=ring(s[i]),m=[0,1,2].map(j=>(mids[i-1][j]+mids[i][j])/2);for(let j=0;j<4;j++)this.quad(a[j],a[(j+1)%4],b[(j+1)%4],b[j],k,e,m);}
  const whole=[(s[0][0]+s.at(-1)[0])/2,y,mids[0][2]];for(const c of [s[0],s.at(-1)])this.quad(...ring(c),k,e,whole);
 }
 tube(axis,c,r,h,n,k,e=0,cap=k,ce=e){// along x (0) or y (1)
  const at=(a,o,q=r)=>axis?[c[0]+Math.cos(a)*q,c[1]+o,c[2]+Math.sin(a)*q]:[c[0]+o,c[1]+Math.cos(a)*q,c[2]+Math.sin(a)*q];
  for(let i=0;i<n;i++){const a=i/n*PI*2,b=(i+1)/n*PI*2;this.quad(at(a,-h),at(b,-h),at(b,h),at(a,h),k,e,c);for(const s of [-h,h])this.tri(at(a,s),at(b,s),at(0,s,0),cap,ce,c);}
 }
 get data(){return new Float32Array(this.v);}
}
const DARK=[.07,.08,.1],GLASS=[.04,.07,.11],METAL=[.55,.58,.63],WHITE=[.92,.94,.97];
// A chunky little buggy: high tail, big back wheels, and a rocket where the
// sensible bit ought to be. Forwards is +x, its right-hand side +y.
export function carShape(team){
 const s=new Shape(),k=TEAM[team].map(v=>v*.92),deep=k.map(v=>v*.5);
 s.loft([[-55,23,-6,12,19],[-40,29,-9,15,25],[-8,30,-9,14,27],[20,28,-9,10,24],[46,24,-8,4,19],[58,19,-6,0,15]],k);
 s.loft([[-36,20,13,17,14],[-24,21,13,27,14.5],[1,21,12,27,14.5],[23,19,9,11,16]],GLASS,.02);
 s.loft([[-27,15.5,26,28.5,14],[4,15.5,26,28.5,14]],k);
 s.loft([[-12,3,28,29.4,3],[3,3,28,29.4,3]],WHITE);s.loft([[24,5,8,10.6,5],[47,4,2,4.8,4]],WHITE);
 for(const y of [-1,1]){
  s.loft([[20,6,0,4,6],[27,7.5,4,14,6],[44,7.5,4,14,6],[55,6,-2,3,5]],k,0,y*33);
  s.loft([[-57,6,2,10,5],[-50,8,4,20,7],[-28,8,4,20,7],[-16,6,-2,6,6]],k,0,y*34);
  s.loft([[-16,3,-10,-3,3],[22,3,-10,-3,3]],DARK,0,y*31);
  s.loft([[49,4.2,-1.5,3.6,3.6],[57.5,3.8,-3,1.5,3]],[1,.97,.82],.9,y*13);
  s.loft([[-58,5,5,9,5],[-55,5,5,9,5]],[1,.08,.05],.8,y*15);
  s.loft([[-52,1.6,14,30,1.6],[-46,1.6,14,30,1.6]],DARK,0,y*20);
 }
 s.loft([[-61,33,30,33,33],[-45,33,29,31.5,33]],deep);for(const y of [-1,1])s.loft([[-62,1.4,26,36,1.4],[-44,1.4,26,35,1.4]],k,0,y*33);
 s.loft([[50,23,-12,-5,22],[62,17,-11,-6,16]],DARK);
 s.tube(0,[-59,0,7],8.5,6,12,METAL,0,[.05,.05,.06]);s.tube(0,[-64.6,0,7],5.6,.8,10,[1,.55,.15],.8);
 return s.data;
}
export function wheelShape(){
 const s=new Shape();s.tube(1,[0,0,0],1,.42,16,[.045,.045,.055]);
 for(const y of [-.43,.43]){s.tube(1,[0,y,0],.62,.02,12,METAL);for(let i=0;i<5;i++){const a=i/5*PI*2;s.loft([[-.07+Math.cos(a)*.34,.02,Math.sin(a)*.34-.09,Math.sin(a)*.34+.09,.02],[.07+Math.cos(a)*.34,.02,Math.sin(a)*.34-.09,Math.sin(a)*.34+.09,.02]],DARK,0,y*1.06);}}
 return s.data;
}
export const WHEELS=[[37,34,-2,15],[37,-34,-2,15],[-37,36,0,17],[-37,-36,0,17]];
export function ballShape(){
 const s=new Shape(),n=36,m=24,at=(i,j)=>{const a=i/n*PI*2,b=j/m*PI;return [Math.cos(a)*Math.sin(b),Math.sin(a)*Math.sin(b),Math.cos(b)];};
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(const p of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]){const q=at(...p);s.v.push(...q,...q,.8,.82,.86,0);}
 return s.data;
}
export function orbShape(big){
 const s=new Shape(),r=big?48:20,h=big?64:28,k=[1,.66,.13],n=big?14:10,m=big?8:6,at=(i,j)=>{const a=i/n*PI*2,b=j/m*PI;return [Math.cos(a)*Math.sin(b)*r,Math.sin(a)*Math.sin(b)*r,h+r+Math.cos(b)*r];};
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)s.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),(i+j)%2?k:[1,.8,.3],.95,[0,0,h+r]);return s.data;
}
// ---- The stadium: place, facing, kind, and how far along the wall --------
export function arenaShapes(){
 const X=FIELD.x-R,Y=FIELD.y-R,C=FIELD.cut-R*Math.SQRT2,H=FIELD.z,solid=[],glass=[],nets=[],stands=[],q=Math.SQRT1_2;
 const push=(to,p,n,k,u)=>to.push(p[0]/100,p[1]/100,p[2]/100,...n,k,u),face=(to,ps,ns,k,us)=>{for(const i of [0,1,2,0,2,3])push(to,ps[i],ns[i],k,us[i]);};
 const V=[[X,C-X],[C-Y,Y],[Y-C,Y],[-X,C-X],[-X,X-C],[Y-C,-Y],[C-Y,-Y],[X,X-C]],N=[[1,0],[q,q],[0,1],[-q,q],[-1,0],[-q,-q],[0,-1],[q,-q]];
 // Once round the room: straights in pieces, corners in small arcs.
 const walk=[];V.forEach((v,i)=>{
  const a=N[i],b=N[(i+1)%8],w=V[(i+1)%8],from=Math.atan2(a[1],a[0]);for(let j=0;j<=4;j++){const t=from+PI/4*j/4;walk.push([v[0],v[1],Math.cos(t),Math.sin(t)]);}
  if(Math.abs(b[1])===1){const s=Math.sign(w[0]-v[0]);for(const x of [-G.x-220,-G.x-110,-G.x,0,G.x,G.x+110,G.x+220].map(x=>x*s).sort((m,n)=>(m-n)*s))walk.push([x,v[1],b[0],b[1]]);}
  else for(let j=1;j<4;j++)walk.push([lerp(v[0],w[0],j/4),lerp(v[1],w[1],j/4),b[0],b[1]]);
 });walk.push(walk[0]);
 let along=0;const us=[0];for(let i=1;i<walk.length;i++){const a=walk[i-1],b=walk[i];along+=Math.hypot(b[0]+b[2]*R-a[0]-a[2]*R,b[1]+b[3]*R-a[1]-a[3]*R)/100;us.push(along);}
 const steps=[];for(let i=0;i<=6;i++)steps.push(['ramp',i/6*PI/2]);steps.push(['wall',G.z],['wall',H-R]);for(let i=1;i<=5;i++)steps.push(['top',i/5*PI/2]);
 const point=([bx,by,nx,ny],[kind,t])=>{
  if(kind==='wall')return {p:[bx+nx*R,by+ny*R,t],n:[-nx,-ny,0]};
  if(kind==='top')return {p:[bx+nx*R*Math.cos(t),by+ny*R*Math.cos(t),H-R+R*Math.sin(t)],n:[-nx*Math.cos(t),-ny*Math.cos(t),-Math.sin(t)]};
  const s=Math.sin(t),c=Math.cos(t);let out=R*s,z=R-R*c;if(Math.abs(ny)===1){const k=clamp((Math.abs(bx)-G.x)/220),e=t/(PI/2),so=Math.min(1,e*2)*R,sz=Math.max(0,e*2-1)*R;out=lerp(so,out,k);z=lerp(sz,z,k);}
  return {p:[bx+nx*out,by+ny*out,z],n:[-nx*s,-ny*s,c]};
 };
 for(let i=1;i<walk.length;i++){
  const a=walk[i-1],b=walk[i],mouth=Math.abs(a[3])===1&&Math.abs(b[3])===1&&Math.abs(a[0])<=G.x+1&&Math.abs(b[0])<=G.x+1;
  for(let j=1;j<steps.length;j++){
   if(mouth&&j<=7)continue;const p=[point(a,steps[j-1]),point(b,steps[j-1]),point(b,steps[j]),point(a,steps[j])],ramp=j<=6;
   face(ramp?solid:glass,p.map(o=>o.p),p.map(o=>o.n),ramp?1:2,[us[i-1],us[i],us[i],us[i-1]]);
  }
 }
 const up=[0,0,1],floor=(x0,y0,x1,y1)=>face(solid,[[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0]],[up,up,up,up],0,[0,0,0,0]);
 // The pitch follows the eight sides, then runs on into both goals.
 const e=FIELD.cut;for(const s of [-1,1]){const y0=s*(e-FIELD.x),y1=s*FIELD.y,x1=e-FIELD.y;face(solid,[[-FIELD.x,y0,0],[FIELD.x,y0,0],[x1,y1,0],[-x1,y1,0]],[up,up,up,up],0,[0,0,0,0]);floor(-G.x,s*FIELD.y,G.x,s*(FIELD.y+G.deep));}
 floor(-FIELD.x,-(e-FIELD.x),FIELD.x,e-FIELD.x);
 for(const s of [-1,1]){
  const y=s*FIELD.y,d=s*(FIELD.y+G.deep),g=(ps,n)=>face(nets,ps,[n,n,n,n],3,[0,0,0,0]);
  g([[-G.x,d,0],[G.x,d,0],[G.x,d,G.z],[-G.x,d,G.z]],[0,-s,0]);g([[-G.x,y,G.z],[G.x,y,G.z],[G.x,d,G.z],[-G.x,d,G.z]],[0,0,-1]);
  for(const x of [-G.x,G.x])g([[x,y,0],[x,d,0],[x,d,G.z],[x,y,G.z]],[-Math.sign(x),0,0]);
 }
 // Two tiers of people all the way round.
 const lap=[];for(let i=0;i<=48;i++){const a=i/48*PI*2,c=Math.cos(a),n=Math.sin(a),r=1/Math.pow(Math.pow(Math.abs(c)/5000,3.4)+Math.pow(Math.abs(n)/6900,3.4),1/3.4);lap.push([c*r,n*r,c,n]);}
 let u=0;for(let i=1;i<lap.length;i++){const a=lap[i-1],b=lap[i],w=u+Math.hypot(b[0]-a[0],b[1]-a[1])/100;for(const [o0,z0,o1,z1] of [[0,-150,1500,900],[1650,1250,3500,2900]]){const p=([x,y,c,n],o,z)=>[x+c*o,y+n*o,z];face(stands,[p(a,o0,z0),p(b,o0,z0),p(b,o1,z1),p(a,o1,z1)],[[-a[2]*.6,-a[3]*.6,.8],[-b[2]*.6,-b[3]*.6,.8],[-b[2]*.6,-b[3]*.6,.8],[-a[2]*.6,-a[3]*.6,.8]],4,[u,w,w,u]);}
  face(stands,[[a[0]+a[2]*1500,a[1]+a[3]*1500,900],[b[0]+b[2]*1500,b[1]+b[3]*1500,900],[b[0]+b[2]*1650,b[1]+b[3]*1650,1250],[a[0]+a[2]*1650,a[1]+a[3]*1650,1250]],[[0,0,1],[0,0,1],[0,0,1],[0,0,1]],5,[u,w,w,u]);u=w;}
 const sky=[];for(let i=0;i<20;i++)for(let j=0;j<8;j++){const at=(i,j)=>{const a=i/20*PI*2,b=(j-1)/7*PI/2;return [Math.cos(a)*Math.cos(b)*17000,Math.sin(a)*Math.cos(b)*17000,Math.sin(b)*17000];};face(sky,[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],[up,up,up,up],6,[0,0,0,0]);}
 const f=a=>new Float32Array(a);return {sky:f(sky),solid:f(solid),glass:f(glass),nets:f(nets),stands:f(stands)};
}
export function frameShape(side){
 const s=new Shape(),k=TEAM[side<0?0:1].map(v=>lerp(v,1,.25)),y=side*(FIELD.y-6),b=(x0,x1,z0,z1)=>{const m=[(x0+x1)/2,y,(z0+z1)/2],p=(x,v,z)=>[x,y+v,z];for(const v of [-24,24])s.quad(p(x0,v,z0),p(x1,v,z0),p(x1,v,z1),p(x0,v,z1),k,.75,m);s.quad(p(x0,-24,z0),p(x1,-24,z0),p(x1,24,z0),p(x0,24,z0),k,.75,m);s.quad(p(x0,-24,z1),p(x1,-24,z1),p(x1,24,z1),p(x0,24,z1),k,.75,m);for(const x of [x0,x1])s.quad(p(x,-24,z0),p(x,24,z0),p(x,24,z1),p(x,-24,z1),k,.75,m);};
 b(-G.x-34,-G.x,0,G.z+34);b(G.x,G.x+34,0,G.z+34);b(-G.x,G.x,G.z,G.z+34);return s.data;
}
