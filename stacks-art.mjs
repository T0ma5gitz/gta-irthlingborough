// Things piled up in a yard, seen from above. Each fills its own footprint, so
// what is drawn is exactly what gets in the way.
import {box,dot,line,hash} from './east-kit.mjs?v=161';
import {cover} from './season.mjs?v=112';
const TAU=Math.PI*2;
const snowOn=(c,x,y,w,h,r=4)=>{if(cover.depth<.12)return;c.save();c.globalAlpha*=Math.min(.95,cover.depth*1.1);box(c,x+2,y+2,w-4,h-4,'#f3f8fb',r);c.restore();};
function pallets(c,b){
 const {x,y,w,h}=b,L=x-w/2,T=y-h/2;box(c,L+5,T+8,w,h,'#1d282f45',3);box(c,L,T,w,h,'#7a5733',2);
 for(let v=T+2;v<T+h-3;v+=8)box(c,L+1.5,v,w-3,6,hash(v|0,x|0)%2?'#b98d58':'#c79c66',1);
 for(const u of [.16,.5,.84])box(c,L+w*u-2,T+1,4,h-2,'#8d683f80',0);
 snowOn(c,L,T,w,h,3);
}
function pipes(c,b){
 const {x,y,w,h}=b,long=w>h,L=x-w/2,T=y-h/2,n=Math.max(3,Math.round((long?h:w)/12)),step=(long?h:w)/n;box(c,L+5,T+8,w,h,'#1d282f45',4);
 for(let i=0;i<n;i++){const o=i*step,colour=['#8b99a0','#7e8d95','#98a5aa'][i%3];
  if(long){box(c,L,T+o,w,step-1,colour,4);box(c,L+2,T+o+2,w-4,2.4,'#dbe4e680',1);}else{box(c,L+o,T,step-1,h,colour,4);box(c,L+o+2,T+2,2.4,h-4,'#dbe4e680',1);}}
 for(const k of [.16,.84])long?box(c,L+w*k-3,T-3,6,h+6,'#d99a2b',1):box(c,L-3,T+h*k-3,w+6,6,'#d99a2b',1);
 if(cover.depth>.12)for(let i=0;i<n;i++){c.save();c.globalAlpha*=Math.min(.9,cover.depth);const o=i*step+step*.28;long?box(c,L+3,T+o,w-6,step*.44,'#f3f8fb',3):box(c,L+o,T+3,step*.44,h-6,'#f3f8fb',3);c.restore();}
}
function skip(c,b){
 const {x,y,w,h}=b,L=x-w/2,T=y-h/2;box(c,L+5,T+8,w,h,'#1d282f45',5);box(c,L,T,w,h,'#a86a1c',5);box(c,L+3,T+3,w-6,h-6,'#e3a13a',4);box(c,L+7,T+7,w-14,h-14,'#4b4138',3);
 for(let i=0;i<9;i++){const n=hash(i,x|0);c.save();c.translate(L+11+n%(w-24),T+11+(n>>>7)%(h-22));c.rotate(n%6);box(c,-8,-2.4,16,4.8,['#8a99a0','#a87c4e','#75655a','#b7b0a2'][n%4],1);c.restore();}
 if(cover.depth>.2)snowOn(c,L+8,T+8,w-16,h-16,8);
}
function barrier(c,b){
 const long=b.w>b.h,L=b.x-b.w/2,T=b.y-b.h/2,n=Math.max(1,Math.round((long?b.w:b.h)/40)),s=(long?b.w:b.h)/n;box(c,L+3,T+6,b.w,b.h,'#1d282f40',2);
 for(let i=0;i<n;i++){const o=i*s;for(let k=0;k<4;k++){const u=o+k*s/4+.5,q=s/4;long?box(c,L+u,T,q-.6,b.h,k%2?'#f1ece0':'#d3452f',1):box(c,L,T+u,b.w,q-.6,k%2?'#f1ece0':'#d3452f',1);}}
 if(cover.depth>.2){c.save();c.globalAlpha*=cover.depth*.8;long?box(c,L+1,T,b.w-2,b.h*.4,'#f6fafc',2):box(c,L+1,T+1,b.w*.45,b.h-2,'#f6fafc',2);c.restore();}
}
// Cable drums, some on their sides and one that has seen some use.
function drums(c,b){
 const {x,y,w,h}=b,wide=w>=h,n=Math.max(1,Math.round((wide?w:h)/33)),s=(wide?w:h)/n,r=Math.min(s,wide?h:w)/2;
 for(let i=0;i<n;i++){
  const u=wide?x-w/2+s*(i+.5):x,v=wide?y:y-h/2+s*(i+.5);dot(c,u+4,v+7,r,'#1d282f45');dot(c,u,v,r,'#6f4d2c');dot(c,u,v,r-1.6,i%2?'#c08e55':'#b38148');
  c.strokeStyle='#8a6237';c.lineWidth=1.2;for(let k=-2;k<=2;k++){const o=k*r*.36,q=Math.sqrt(Math.max(0,(r-2)**2-o*o));c.beginPath();c.moveTo(u-q,v+o);c.lineTo(u+q,v+o);c.stroke();}
  c.strokeStyle=['#26303a','#a5402f','#2f5f86'][(i+(x|0))%3];c.lineWidth=r*.24;c.beginPath();c.arc(u,v,r*.62,.3,.3+TAU*.86);c.stroke();dot(c,u,v,r*.2,'#39434b');dot(c,u,v,r*.09,'#11161a');
  for(let k=0;k<6;k++)dot(c,u+Math.cos(k*TAU/6)*r*.84,v+Math.sin(k*TAU/6)*r*.84,1.3,'#4c3620');
  if(cover.depth>.12){c.save();c.globalAlpha*=Math.min(.94,cover.depth*1.1);dot(c,u-r*.06,v-r*.08,r*.82,'#f3f8fb');c.restore();dot(c,u,v,r*.16,'#59646c');}
 }
}
function container(c,b){
 const {x,y,w,h}=b,L=x-w/2,T=y-h/2;box(c,L+6,T+10,w,h,'#1d282f4d',2);box(c,L,T,w,h,'#14506b',2);box(c,L+2,T+2,w-4,h-4,'#25789c',1);
 for(let v=T+6;v<T+h-5;v+=6)line(c,L+4,v,L+w-4,v,'#1d6485',2);for(const [u,v] of [[L,T],[L+w-7,T],[L,T+h-7],[L+w-7,T+h-7]])box(c,u,v,7,7,'#0f3d52',1);
 if(cover.depth>.12)snowOn(c,L+1,T+1,w-2,h-2,3);
}
export const STACKS={pallets,pipes,skip,barrier,drums,container};
