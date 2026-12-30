// The larger buildings across the river get a floor plan in the corner, with the
// quickest way round the furniture to whatever comes next.
import {INTERIORS,interiorBlocked} from './interiors.mjs?v=145';
export const PLANNED_ROOMS=new Set(['power-station','prison']);
const CELL=16,PAD=40,plans=new Map(),TAU=Math.PI*2;
function grid(id){
 let q=plans.get(id);if(q)return q;const a=INTERIORS[id],w=Math.ceil(a.width/CELL),h=Math.ceil(a.height/CELL),free=new Uint8Array(w*h),wide=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=(x+.5)*CELL,v=(y+.5)*CELL;free[y*w+x]=interiorBlocked(id,u,v,11)?0:1;wide[y*w+x]=interiorBlocked(id,u,v,22)?0:1;}
 q={w,h,free,wide,far:null,key:null};plans.set(id,q);return q;
}
const nearest=(q,p)=>{const cx=Math.floor(p.x/CELL),cy=Math.floor(p.y/CELL);let best=-1,bd=1e9;for(let y=cy-7;y<=cy+7;y++)for(let x=cx-7;x<=cx+7;x++){if(x<0||y<0||x>=q.w||y>=q.h||!q.free[y*q.w+x])continue;const d=Math.hypot((x+.5)*CELL-p.x,(y+.5)*CELL-p.y);if(d<bd){bd=d;best=y*q.w+x;}}return best;};
const AROUND=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
const open=(q,x,y)=>x>=0&&y>=0&&x<q.w&&y<q.h&&q.free[y*q.w+x];
// Distances spread out from where he is going, so they last until that moves.
function spread(q,goal){
 if(q.key===goal)return;q.key=goal;const far=q.far=new Float32Array(q.w*q.h).fill(1e9),list=[goal],queued=new Uint8Array(q.w*q.h);far[goal]=0;
 for(let n=0;n<list.length;n++){const i=list[n],x=i%q.w,y=i/q.w|0;queued[i]=0;for(const [dx,dy,c] of AROUND){const u=x+dx,v=y+dy;if(!open(q,u,v)||dx&&dy&&!(open(q,u,y)&&open(q,x,v)))continue;const j=v*q.w+u,d=far[i]+c*(q.wide[j]?1:1.5);if(d<far[j]-1e-4){far[j]=d;if(!queued[j]){queued[j]=1;list.push(j);}}}}
}
const sees=(id,a,b)=>{const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/8);for(let i=1;i<n;i++)if(interiorBlocked(id,a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,13))return false;return true;};
export function indoorRoute(id,from,to){
 const q=grid(id),goal=nearest(q,to),start=nearest(q,from);if(goal<0||start<0)return [];spread(q,goal);if(q.far[start]>1e8)return [];
 const cells=[];for(let i=start,n=0;i!==goal&&n<900;n++){const x=i%q.w,y=i/q.w|0;let best=i,bd=q.far[i];for(const [dx,dy] of AROUND){const u=x+dx,v=y+dy;if(!open(q,u,v)||dx&&dy&&!(open(q,u,y)&&open(q,x,v)))continue;const j=v*q.w+u;if(q.far[j]<bd){bd=q.far[j];best=j;}}if(best===i)break;i=best;cells.push({x:(i%q.w+.5)*CELL,y:((i/q.w|0)+.5)*CELL});}
 // Pull it tight, so it goes round corners rather than up steps.
 const out=[{x:from.x,y:from.y}];let k=0;while(k<cells.length){let j=k;for(let n=Math.min(cells.length-1,k+42);n>k;n-=3)if(sees(id,out.at(-1),cells[n])){j=n;break;}out.push(cells[j]);k=j+1;}
 out.push({x:to.x,y:to.y});return out;
}
let sheet=null;
function plan(id){
 if(sheet?.id===id)return sheet.canvas;const a=INTERIORS[id],k=.5,canvas=document.createElement('canvas');canvas.width=a.width*k;canvas.height=a.height*k;const c=canvas.getContext('2d');c.scale(k,k);
 c.fillStyle='#e4bccb';c.beginPath();c.roundRect(0,0,a.width,a.height,18);c.fill();c.fillStyle='#58727a';c.fillRect(28,28,a.width-56,a.height-52);
 for(const r of a.rugs||[]){c.fillStyle='#6a7f8a';c.fillRect(r.x,r.y,r.w,r.h);}
 for(const f of a.furniture){c.fillStyle='#857f9c';c.beginPath();c.roundRect(f.x,f.y,f.w,f.h,7);c.fill();}
 for(const w of a.walls){c.fillStyle=w.edge?'#a99bb5':'#e4bccb';c.fillRect(w.x,w.y,w.w,w.h);}
 const e=a.exit;c.fillStyle='#58727a';c.fillRect(e.x-34,a.height-26,68,26);c.fillStyle='#fff1e6';c.beginPath();c.moveTo(e.x,a.height-4);c.lineTo(e.x-14,a.height-20);c.lineTo(e.x+14,a.height-20);c.fill();
 sheet={id,canvas};return canvas;
}
let route={at:-1,points:[],id:null,x:0,y:0};
// Returns how it was drawn, the same as the town's map does.
export function drawIndoorMap(c,w,h,g,ratio=1,wide=940){
 const id=g.interior,a=INTERIORS[id],p=g.player,scale=w/wide,vw=wide,vh=h/scale,hold=(v,n,size)=>n+PAD*2<=size?n/2:Math.max(size/2-PAD,Math.min(n-size/2+PAD,v)),cx=hold(p.x,a.width,vw),cy=hold(p.y,a.height,vh),x=w/2-cx*scale,y=h/2-cy*scale,project=q=>({x:x+q.x*scale,y:y+q.y*scale});
 c.clearRect(0,0,w,h);c.fillStyle='#1d1e33';c.fillRect(0,0,w,h);c.drawImage(plan(id),x,y,a.width*scale,a.height*scale);
 const o=g.navigationObjective;
 if(o&&!o.hideWaypoint&&o.room===id){
  const now=g.time;if(route.id!==id||route.x!==o.x||route.y!==o.y||Math.abs(now-route.at)>.14)route={at:now,id,x:o.x,y:o.y,points:indoorRoute(id,p,o)};
  if(route.points.length>1){c.lineCap=c.lineJoin='round';for(const [col,l] of [['#243a2dc0',5],['#ff9ebf',3]]){c.strokeStyle=col;c.lineWidth=l*ratio;c.beginPath();[p,...route.points.slice(1)].forEach((q,i)=>{const z=project(q);i?c.lineTo(z.x,z.y):c.moveTo(z.x,z.y);});c.stroke();}}
  const z=project(o),m=7*ratio,u=Math.max(m,Math.min(w-m,z.x)),v=Math.max(m,Math.min(h-m,z.y)),r=(4.6+.7*Math.sin(now*5))*ratio;c.fillStyle='#ff96b755';c.beginPath();c.arc(u,v,r*1.9,0,TAU);c.fill();c.fillStyle='#ff96b7';c.strokeStyle='#243a2d';c.lineWidth=1.3*ratio;c.beginPath();c.arc(u,v,r,0,TAU);c.fill();c.stroke();
 }
 const s=project(p),n=7*ratio;c.save();c.translate(s.x,s.y);c.rotate(p.a);c.beginPath();c.moveTo(n,0);c.lineTo(-n*.7,-n*.7);c.lineTo(-n*.4,0);c.lineTo(-n*.7,n*.7);c.closePath();c.fillStyle='#8cebe0';c.strokeStyle='#284b3d';c.lineWidth=1.5*ratio;c.fill();c.stroke();c.restore();
 return {project,scale,x,y,width:vw,height:vh};
}
