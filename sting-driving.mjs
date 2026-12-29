// Mission 5 only. Keep cinematic boss momentum separate from precise parking
// and from the ordinary police/criminal pursuit controller.
import {bodyClear,sweepClear,chooseRecovery,stepRecovery,headingError,clamp,distance} from './npc-driving.mjs?v=135';
import {bodyContact} from './impact-physics.mjs?v=135';
const bosses=new WeakMap();
function nearest(loop,c){let best={score:Infinity,index:0};for(let i=0;i<loop.length;i++){const p=loop[i],next=loop[(i+1)%loop.length],a=Math.atan2(next.y-p.y,next.x-p.x),score=distance(c,p)+Math.abs(headingError(a,c.a))*45;if(score<best.score)best={score,index:i};}return best.index;}
export function driveStingBoss(g,c,dt,loop,speed){
 let s=bosses.get(c);if(!s||s.source!==c.path){s={source:c.path,index:nearest(loop,c),blocked:0,attempts:0,recovery:null,drifting:false,driftExit:0};bosses.set(c,s);}
 const others=[...g.vehicles,...g.bikes,...g.traffic,...g.story.sting.vehicles].filter(o=>o!==c&&o!==g.rs3&&o.visible!==false),before={x:c.x,y:c.y,a:c.a};
 if(stepRecovery(g,c,dt,s,others))return;
 if(distance(c,loop[s.index])>450)s.index=nearest(loop,c);
 let i=s.index;for(let count=0;count<12;count++){const p=loop[i],prev=loop[(i+loop.length-1)%loop.length],passed=(c.x-p.x)*(p.x-prev.x)+(c.y-p.y)*(p.y-prev.y)>0&&distance(c,p)<160;if(distance(c,p)>=Math.max(40,Math.abs(c.speed)*.22)&&!passed)break;i=(i+1)%loop.length;}s.index=i;c.pathIndex=i;
 let aim=loop[i],look=clamp(65+Math.abs(c.speed)*.22,65,140),length=distance(c,aim),j=i;
 for(let n=0;n<12&&length<look;n++){const next=loop[(j+1)%loop.length];length+=distance(aim,next);aim=next;j=(j+1)%loop.length;}
 // Never let lookahead cut a genuine structure; near waypoints remain usable.
 if(!sweepClear(g,c,c,{...aim,a:Math.atan2(aim.y-c.y,aim.x-c.x)},[],12))aim=loop[i];
 const error=headingError(Math.atan2(aim.y-c.y,aim.x-c.x),c.a),desired=speed*(1-Math.min(.22,Math.abs(error)*.12));
 c.speed=Math.max(0,c.speed);c.speed+=clamp(desired-c.speed,-260*dt,175*dt);
 const a=c.a+clamp(error,-3.65*dt,3.65*dt)*Math.min(1,c.speed/45),pose={x:c.x+Math.cos(a)*c.speed*dt,y:c.y+Math.sin(a)*c.speed*dt,a};
 if(bodyClear(g,c,pose,others)){Object.assign(c,pose);s.blocked=0;}else{c.speed=Math.max(0,c.speed-260*dt);s.blocked+=dt;}
 if(s.blocked>.45){s.recovery=chooseRecovery(g,c,others,s.attempts++);s.blocked=0;s.index=nearest(loop,c);}
 g.impacts.stepFree(c,dt,(b,x,y)=>g.move(b,x,y,22));
 // Drift hysteresis is local to the boss: gentle bends retain ordinary grip.
 if(!s.drifting&&Math.abs(error)>.5&&c.speed>90)s.drifting=true;
 s.driftExit=Math.abs(error)<.2?s.driftExit+dt:0;if(c.speed<70||s.driftExit>.22)s.drifting=false;
 if(s.drifting&&Math.abs(headingError(c.a,before.a))>.001&&c.speed>75){g.skids.push({x1:before.x,y1:before.y,a1:before.a,x2:c.x,y2:c.y,a2:c.a,halfTrack:17});if(Math.floor(g.story.sting.state.elapsed*8)!==Math.floor((g.story.sting.state.elapsed-dt)*8))g.emit('skid');}
}
// Controlled SAT contact priority only while the defeated saloon is staging.
// Move Gertrude continuously into clear space; never alter global mass/physics.
export function pushStingObstruction(g,boss,dt){
 const player=g.rs3,forward={...boss,x:boss.x+Math.cos(boss.a)*Math.max(4,Math.abs(boss.speed)*dt),y:boss.y+Math.sin(boss.a)*Math.max(4,Math.abs(boss.speed)*dt)},contact=bodyContact(forward,player,7);if(!contact)return false;
 const others=[...g.vehicles,...g.bikes,...g.traffic,...g.story.sting.vehicles].filter(o=>o!==boss&&o!==player&&o.visible!==false),normal=contact.normal||contact;
 const nx=normal.x??contact.nx,ny=normal.y??contact.ny;let best=null;
 for(const turn of [0,.45,-.45,.9,-.9,Math.PI/2,-Math.PI/2]){const a=Math.atan2(ny,nx)+turn,amount=Math.min(180*dt,(contact.depth||5)+2),p={x:player.x+Math.cos(a)*amount,y:player.y+Math.sin(a)*amount,a:player.a},overlap=bodyContact(forward,{...player,...p},7),score=overlap?.depth||0;if(bodyClear(g,player,p,others)&&score<(contact.depth||0)-.001&&(!best||score<best.score))best={...p,score};}
 if(!best)return false;Object.assign(player,{x:best.x,y:best.y});player.speed=0;g.impacts.clear(player);if(g.inCar){g.player.x=player.x;g.player.y=player.y;}return true;
}
