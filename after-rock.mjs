// Anything dug out of the ground. A hollow is described by a few round-ended
// passages and rooms, run together and roughened, and everything else follows
// from how far a point is from the nearest wall: where he can walk, the outline
// of the floor, the face of rock standing behind it, and what stops the light.
import {hash} from './after-plan.mjs?v=176';
const sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
export const noise=(x,y,s,k=0)=>{x/=s;y/=s;const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);return mix(mix(hash(i,j,k),hash(i+1,j,k),u),mix(hash(i,j+1,k),hash(i+1,j+1,k),u),v);};
export class Field{
 constructor(w,h,step,fn){const nx=this.nx=Math.ceil(w/step)+3,ny=this.ny=Math.ceil(h/step)+3;this.s=step;this.v=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)this.v[j*nx+i]=i&&j&&i<nx-1&&j<ny-1?fn((i-1)*step,(j-1)*step):999;}
 at(x,y){const u=x/this.s+1,v=y/this.s+1,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=this.nx-1||j>=this.ny-1)return 999;const a=u-i,b=v-j,n=j*this.nx+i,d=this.v;return mix(mix(d[n],d[n+1],a),mix(d[n+this.nx],d[n+this.nx+1],a),b);}
 // Every closed outline round whatever lies below this level, in order.
 loops(level){
  const {nx,ny,v,s}=this,next=new Map(),pts=new Map(),cross=(id,i,j,u,w)=>{if(!pts.has(id)){const a=v[j*nx+i],b=v[w*nx+u],t=(level-a)/(b-a);pts.set(id,[(mix(i,u,t)-1)*s,(mix(j,w,t)-1)*s]);}return id;};
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
   const n=j*nx+i,c=[v[n]<level,v[n+1]<level,v[n+nx+1]<level,v[n+nx]<level],k=c[0]+c[1]+c[2]+c[3];if(!k||k===4)continue;
   const cut=[()=>cross(n*2,i,j,i+1,j),()=>cross((n+1)*2+1,i+1,j,i+1,j+1),()=>cross((n+nx)*2,i,j+1,i+1,j+1),()=>cross(n*2+1,i,j,i,j+1)];
   for(let e=0;e<4;e++)if(c[e]&&!c[(e+1)%4]){let f=e;while(c[f])f=(f+3)%4;next.set(cut[e](),cut[f]());}
  }
  const out=[];while(next.size){const first=next.keys().next().value,l=[];let id=first;while(next.has(id)){l.push(pts.get(id));const to=next.get(id);next.delete(id);id=to;}if(l.length>3)out.push(l);}return out;
 }
 path(level){const p=new Path2D();for(const l of this.loops(level)){const n=l.length,m=i=>[(l[i%n][0]+l[(i+1)%n][0])/2,(l[i%n][1]+l[(i+1)%n][1])/2];p.moveTo(...m(0));for(let i=1;i<=n;i++)p.quadraticCurveTo(...l[i%n],...m(i));p.closePath();}return p;}
}
// Passages are [x,y,r,x,y,r]; rooms are {x,y,w,h,r} about their middle.
const reach=(q,x,y)=>{
 if(q.w){const u=Math.abs(x-q.x)-q.w/2+q.r,v=Math.abs(y-q.y)-q.h/2+q.r;return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-q.r;}
 const [a,b,r,c,d,e]=q.way,dx=c-a,dy=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a-dx*t,y-b-dy*t)-mix(r,e,t);
};
export class Hollow{
 constructor({width,height,parts,rise=34,blend=26,seed=1,step=10}){
  Object.assign(this,{width,height,parts,rise});
  const solid=(x,y)=>{let d=1e4,rough=0,best=1e4;for(const q of parts){const e=reach(q,x,y);if(e<best){best=e;rough=q.rough??10;}const h=Math.max(blend-Math.abs(d-e),0)/blend;d=Math.min(d,e)-h*h*blend/4;}return d>130?d:d+(noise(x,y,64,seed)-.5)*rough*1.7+(noise(x,y,23,seed+5)-.5)*rough*.8;};
  this.floor=new Field(width,height,step,solid);
  this.room=new Field(width,height,step,(x,y)=>{let d=1e4;for(let s=0;s<=rise;s+=rise/3)d=Math.min(d,this.floor.at(x,y+s));return d;});
  this.ground=this.floor.path(0);this.open=this.room.path(0);this.lip=this.room.path(20);this.far=this.room.path(54);
  // What stops the light, a few units into the rock so that the edge still catches it.
  this.stops=[];for(const l of this.room.loops(13))for(let i=0;i<l.length;i+=4){const a=l[i],b=l[Math.min(l.length,i+4)%l.length],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ex=(b[0]-a[0])/d*2.5,ey=(b[1]-a[1])/d*2.5;this.stops.push({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,corners:[[a[0]-ex,a[1]-ey],[b[0]+ex,b[1]+ey]],height:200,extent:d/2+3,owner:this});}
  this.rim=this.floor.loops(0);
 }
 blocked(x,y,r){return this.floor.at(x,y)>-r;}
 // The foot of the wall straight up from here.
 wall(x,y){let v=y;while(v>0&&this.floor.at(x,v)<0)v-=2;return v;}
 // Which way is out, at the edge.
 out(x,y){const f=this.floor,a=f.at(x+6,y)-f.at(x-6,y),b=f.at(x,y+6)-f.at(x,y-6),d=Math.hypot(a,b)||1;return [a/d,b/d];}
 which(x,y){let b=1e4,w=null;for(const q of this.parts){const e=reach(q,x,y);if(e<b){b=e;w=q;}}return w;}
}
// A smooth line through a handful of points, as evenly spaced steps.
export function track(points,gap=8){
 const out=[],n=points.length;for(let i=0;i<n-1;i++){const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(n-1,i+2)],m=Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/4);for(let j=0;j<m;j++){const t=j/m,f=k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t*t*t);out.push([f(0),f(1)]);}}out.push(points[n-1]);
 const even=[];let left=0;for(let i=1;i<out.length;i++){const [a,b]=out[i-1],[c,d]=out[i],l=Math.hypot(c-a,d-b);let t=left;while(t<l){even.push({x:mix(a,c,t/l),y:mix(b,d,t/l),a:Math.atan2(d-b,c-a)});t+=gap;}left=t-l;}return even;
}
