// The goop as a surface with a thickness to it. Every couple of units it has a
// height, and the light comes from the top left, so lumps have a bright side and
// a dark one and anything wet enough catches a highlight.
import {rng} from './after-plan.mjs?v=175';
const N=256,S=2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
let lumps=null,sheet=null,height=null,wide=null;
// Domes of every size, overlapping, on a tile that repeats without a join.
function make(){
 const r=rng(61),d=new Float32Array(N*N),add=(n,lo,hi,k)=>{for(let q=0;q<n;q++){const u=r()*N,v=r()*N,w=lo+r()*r()*(hi-lo),h=k*w,e=.72+r()*.5;for(let y=Math.floor(v-w*1.3);y<=v+w*1.3;y++)for(let x=Math.floor(u-w*1.3);x<=u+w*1.3;x++){const t=1-((x-u)**2*e+(y-v)**2/e)/(w*w);if(t>0){const i=((y%N+N)%N)*N+(x%N+N)%N;d[i]=Math.max(d[i],h*Math.sqrt(t));}}}};
 add(64,16,40,.3);add(120,6,15,.52);add(130,2.4,5,.95);
 // Softened a little: it is a liquid, not gravel.
 for(let n=0;n<3;n++){const o=d.slice();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=y*N,a=((y+1)%N)*N,b=((y+N-1)%N)*N,l=(x+N-1)%N,m=(x+1)%N;d[u+x]=(o[u+x]*2+o[u+l]+o[u+m]+o[a+x]+o[b+x])/6;}}
 return d;
}
const bump=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=i&255,v=(i+1)&255,m=(j&255)*N,n=((j+1)&255)*N;return (lumps[m+u]*(1-a)+lumps[m+v]*a)*(1-b)+(lumps[n+u]*(1-a)+lumps[n+v]*a)*b;};
// The film is only known every dozen units, so it is read through a curve: straight
// lines between the points would show up as creases the moment light fell across it.
const soft=(f,x,y)=>{const u=x/f.s+1,v=y/f.s+1,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>=f.nx-2||j>=f.ny-2)return f.at(x,y);const a=u-i,b=v-j,c=1-a,e=1-b,X0=c*c*c/6,X1=(3*a*a*a-6*a*a+4)/6,X3=a*a*a/6,X2=1-X0-X1-X3,Y0=e*e*e/6,Y1=(3*b*b*b-6*b*b+4)/6,Y3=b*b*b/6,Y2=1-Y0-Y1-Y3,d=f.v,n=f.nx,row=k=>d[k-1]*X0+d[k]*X1+d[k+1]*X2+d[k+2]*X3,k=j*n+i;return row(k-n)*Y0+row(k)*Y1+row(k+n)*Y2+row(k+2*n)*Y3;};
export function slime(p,a,wet,mounds=[],runs=[]){
 mounds=mounds.filter(m=>m.x+m.r>a.left&&m.x-m.r<a.right&&m.y+m.r>a.top&&m.y-m.r<a.bottom);runs=runs.filter(m=>Math.max(m.x,m.u)+m.r>a.left&&Math.min(m.x,m.u)-m.r<a.right&&Math.max(m.y,m.v)+m.r>a.top&&Math.min(m.y,m.v)-m.r<a.bottom);
 lumps??=make();const x0=Math.floor(a.left/S)*S,y0=Math.floor(a.top/S)*S,w=Math.ceil((a.right-x0)/S)+1,h=Math.ceil((a.bottom-y0)/S)+1,n=(w+2)*(h+2);
 if(!height||height.length<n){height=new Float32Array(n);wide=new Float32Array(n);}let any=false;
 for(let j=0;j<h+2;j++)for(let i=0;i<w+2;i++){
  const x=x0+(i-1)*S,y=y0+(j-1)*S,q=-soft(wet,x,y),k=j*(w+2)+i;wide[k]=q;if(q<-.01){height[k]=0;continue;}any=true;
  const t=clamp(q*3.4),edge=clamp(q*17);let z=11*Math.sqrt(edge)+15*t+bump(x/S,y/S)*(.4+.7*t)*1.25*edge+bump(x*.31+y*.19+400,y*.33-x*.17+900)*.9*t;
  for(const m of mounds){const o=1-((x-m.x)**2+((y-m.y)*1.15)**2)/(m.r*m.r);if(o>0)z+=m.h*o*o;}
  // Runs lie on top of whatever is there, and only the highest of them shows.
  let top=0;for(const m of runs){const X=m.u-m.x,Y=m.v-m.y,k=clamp(((x-m.x)*X+(y-m.y)*Y)/(X*X+Y*Y||1)),w=m.r+(m.q-m.r)*k,o=1-((x-m.x-X*k)**2+(y-m.y-Y*k)**2)/(w*w);if(o>0){const e=(m.h+(m.e-m.h)*k)*(o*(2-o))**.6;if(e>top)top=e;}}height[k]=z+top;
 }
 if(!any)return;
 sheet??=document.createElement('canvas');if(sheet.width<w||sheet.height<h){sheet.width=Math.max(sheet.width,w);sheet.height=Math.max(sheet.height,h);}const c=sheet.getContext('2d'),im=c.createImageData(w,h),d=im.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j+1)*(w+2)+i+1,q=wide[k];if(q<=0)continue;const gx=(height[k+1]-height[k-1])/(2*S),gy=(height[k+w+2]-height[k-w-2])/(2*S),l=1/Math.sqrt(gx*gx+gy*gy+1),lit=(gx*.5+gy*.6+.62)*l,t=clamp(q*3.2),s=clamp(lit*1.06,.04,1.15);
  const r=(gx*.27+gy*.33+.905)*l,g=r>.955?((r-.955)/.045)**3:0,o=(j*w+i)*4,m=.22+.78*t,b=clamp(.2+s*.94,0,1.14);
  // Thin and it is nearly brown; thick and it is the yellow everybody is afraid of.
  d[o]=Math.min(255,(104+112*m)*b+g*92);d[o+1]=Math.min(255,(100+110*m)*b*(.9+.12*s)+g*94);d[o+2]=Math.min(255,(6+16*m)*b+g*120);d[o+3]=255*clamp(q*26)*(.8+.2*t);
 }
 c.clearRect(0,0,sheet.width,sheet.height);c.putImageData(im,0,0);p.save();p.imageSmoothingEnabled=true;p.imageSmoothingQuality='high';p.drawImage(sheet,0,0,w,h,x0-S/2,y0-S/2,w*S,h*S);p.restore();
}
