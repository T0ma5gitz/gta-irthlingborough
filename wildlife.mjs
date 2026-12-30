import {isLakes} from './borough-layout.mjs?v=148';
import {PADDOCK} from './outskirts-plan.mjs?v=142';
import {isWater} from './terrain.mjs?v=148';
import {ACT} from './act.mjs?v=112';
import {EastWildlife} from './east-wildlife.mjs?v=148';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export class Wildlife {
 constructor(){this.east=ACT>1?new EastWildlife():null;this.time=0;this.lastStrength=0;this.animals=[...[[1910,6240],[2200,6540],[4190,6480],[4570,6260]].map(([x,y],i)=>({id:'duck'+i,kind:'duck',x,y,home:{x,y},a:i,age:i*9})),...[[2630,6300],[4030,6360]].map(([x,y],i)=>({id:'swan'+i,kind:'swan',x,y,home:{x,y},a:i+1,age:i*7})),{id:'muntjac',kind:'muntjac',x:3820,y:6100,home:{x:3820,y:6100},a:2,age:0,flee:0}];this.horses=[{id:'horse0',kind:'horse',x:815,y:4070,a:0,age:0,coat:'#94705a',mane:'#4e4941'},{id:'horse1',kind:'horse',x:1040,y:4300,a:2,age:17,coat:'#bab6a4',mane:'#ded6bf'}];}
 nearest(p){return [...this.animals,...this.horses].filter(a=>dist(a,p)<80).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null;}
 // Act 2's own, wherever it is that they have got to.
 beside(g){return this.east&&!g.riding&&!g.interior&&!g.circuit.active?this.east.nearest(g.player,g):null;}
 update(dt,g,input){
  this.east?.update(dt,g,input);
  if(!g.interior&&!g.circuit.active)for(const a of this.horses){if(dist(a,g.actor)>1700)continue;a.age+=dt;const target={x:915+Math.cos(a.age*.09+(a.id==='horse1'?2:0))*145,y:4180+Math.sin(a.age*.067)*185},dx=target.x-a.x,dy=target.y-a.y,d=Math.hypot(dx,dy),desired=Math.atan2(dy,dx);a.a+=Math.max(-dt,Math.min(dt,Math.atan2(Math.sin(desired-a.a),Math.cos(desired-a.a))));const step=Math.min(d,10*dt),x=a.x+Math.cos(a.a)*step,y=a.y+Math.sin(a.a)*step;if(x>PADDOCK.x+45&&x<PADDOCK.x+PADDOCK.w-45&&y>PADDOCK.y+45&&y<PADDOCK.y+PADDOCK.h-45){a.x=x;a.y=y;}}
  if(g.interior||g.circuit.active||!isLakes(g.player.x,g.player.y))return;this.time+=dt;
  const dx=(input.right?1:0)-(input.left?1:0)+(input.axisX||0),dy=(input.down?1:0)-(input.up?1:0)+(input.axisY||0);this.lastStrength=Math.min(1,Math.hypot(dx,dy))*(input.sprint?1.4:1);
  for(const a of this.animals){a.age+=dt;const d=dist(a,g.player);if(d>1700)continue;
   let v=a.kind==='muntjac'?19:12,targetDistance=Infinity;
   if(a.kind==='muntjac'){
    if(d<225&&this.lastStrength>.50001){a.flee=2.3;a.a=Math.atan2(a.y-g.player.y,a.x-g.player.x);}
    a.flee=Math.max(0,a.flee-dt);if(a.flee>0)v=350;else if(d<225&&this.lastStrength<=.50001)v=0;
   }
   if(!(a.flee>0)&&v){const target={x:a.home.x+Math.cos(a.age*.045)*190,y:a.home.y+Math.sin(a.age*.057)*130};targetDistance=dist(target,a);const desired=Math.atan2(target.y-a.y,target.x-a.x);a.a+=Math.max(-dt*2.6,Math.min(dt*2.6,Math.atan2(Math.sin(desired-a.a),Math.cos(desired-a.a))));}
   const step=Math.min(v*dt,targetDistance),x=a.x+Math.cos(a.a)*step,y=a.y+Math.sin(a.a)*step;
   const safe=(x,y)=>y>5820&&y<7010&&x>1060&&x<5360&&(a.kind!=='muntjac'||!isWater(x,y));if(safe(x,y)){a.x=x;a.y=y;}else{for(const turn of [.7,-.7,1.4,-1.4,Math.PI]){const angle=a.a+turn,nx=a.x+Math.cos(angle)*v*dt,ny=a.y+Math.sin(angle)*v*dt;if(safe(nx,ny)){a.a=angle;a.x=nx;a.y=ny;break;}}}
  }
 }
 act(g){if(g.riding||g.interior||g.circuit.active)return false;const ours=this.beside(g);if(ours)return this.east.act(g,ours);const a=this.nearest(g.player);if(a?.kind==='horse'){g.compendium.discover('horse',g);g.emit('horseSound',{horse:a.id});g.emit('extraDialog',{lines:[['Horse','CROSS WAY FARM','Neigh!',{species:'horse'}]]});return true;}if(!isLakes(g.player.x,g.player.y))return false;if(!a||a.flee>0)return false;
  if(a.kind==='muntjac'){if(this.lastStrength>.50001)return false;g.adventure.discover('muntjac',g);g.emit('extraDialog',{lines:[['Charlie','A QUIET HELLO','Hello, little one.'],['Muntjac','A MOMENT AT THE LAKES','Sniff.',{species:'muntjac'}]]});}
  else g.emit('extraDialog',{lines:[[a.kind==='duck'?'Duck':'Swan','THE LAKES',a.kind==='duck'?'Quack.':'Hiss!',{species:a.kind}]]});g.compendium.discover(a.kind,g);return true;
 }
}
