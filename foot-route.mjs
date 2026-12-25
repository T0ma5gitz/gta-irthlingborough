const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function clearFootSegment(a,b,blocked,radius=12){const n=Math.max(1,Math.ceil(distance(a,b)/3));for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,radius))return false;return true;}
// Exact endpoints and eight-direction A* avoid a backwards grid snap at doors.
// Visibility reduction removes unnecessary grid corners, keeping swept clearance.
export function footRoute(from,to,blocked,radius=12,step=12,budget=7000){
 if(blocked(to.x,to.y,radius))return null;
 if(clearFootSegment(from,to,blocked,radius))return [{x:to.x,y:to.y}];
 const key=p=>p.i+','+p.j,start={x:from.x,y:from.y,i:0,j:0,cost:0,score:distance(from,to)},open=[start],seen=new Map([[key(start),start]]);let found=null;
 for(let n=0;n<budget&&open.length;n++){
  let best=0;for(let i=1;i<open.length;i++)if(open[i].score<open[best].score)best=i;
  const p=open.splice(best,1)[0];if(distance(p,to)<step*2&&clearFootSegment(p,to,blocked,radius)){found=p;break;}
  for(const [di,dj]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const q={i:p.i+di,j:p.j+dj},k=key(q);q.x=from.x+q.i*step;q.y=from.y+q.j*step;const cost=p.cost+Math.hypot(di,dj)*step;
   if(Math.abs(q.i)>70||Math.abs(q.j)>70||seen.get(k)?.cost<=cost||!clearFootSegment(p,q,blocked,radius))continue;
   Object.assign(q,{cost,score:cost+distance(q,to),parent:p});seen.set(k,q);open.push(q);
  }
 }
 if(!found)return null;const raw=[to];while(found){raw.unshift({x:found.x,y:found.y});found=found.parent;}
 const path=[];for(let i=0;i<raw.length-1;){let j=raw.length-1;while(j>i+1&&!clearFootSegment(raw[i],raw[j],blocked,radius))j--;path.push({x:raw[j].x,y:raw[j].y});i=j;}return path;
}
