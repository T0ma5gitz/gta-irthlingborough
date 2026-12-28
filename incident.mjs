import {stepTackle} from './foot-pursuit.mjs?v=122';

// Save the consequence, never a frame of the film or its one-shot sounds.
export function pendingIncident(g){
 if(g.story?.two?.quest)return null; // It has its own checkpoints.
 if(g.tackle&&!g.incident)return {kind:'busted',tackling:true};
 if(!g.incident||g.incident.arrival)return null;
 return {kind:g.incident.kind,loan:!!g.actor.temporary,id:g.destroyed?.id};
}
export function restoreIncident(g,raw){
 if(g.custody.active)return;
 if(g.arrested||raw?.kind==='busted'){
  if(raw?.tackling&&!g.arrested)g.arrests++;
  g.arrested=true;g.wanted=0;g.cops=[];g.releaseFromCustody();
 }else if(raw?.kind==='wasted'){
  if(raw.loan){g.access.onFootLoan=false;g.respawnVehicle(null);}
  else g.respawnVehicle(raw.id);
 }else return;
 g.incident={arrival:true,age:0};
}
export function startIncident(g,kind){
 const body=g.actor;
 const angle=g.onBike?g.bikeMotion.angle:g.inCar&&g.motion.vehicle===g.activeVehicle?g.motion.angle:body.a;
 g.incident={kind,age:0,elapsed:0,angle:angle??body.a,officer:g.footChase?.officer};
 g.access.sequence=null;g.wanted=0;g.bust=0;g.escape=0;g.seen=false;g.playerMoving=false;
 g.resetDrivingInputs(true);g.clearGhost();g.speech.active=null;g.speech.queue=[];
 g.emit('incidentStart');g.emit('save');
}
function coast(g,b,dt,heading,radius,brake){
 const speed=b.speed||0,travel=dt*speed;
 const n=Math.max(1,Math.ceil(Math.abs(travel)/4));
 for(let i=0;i<n;i++){
  if(g.move(b,Math.cos(heading)*travel/n,Math.sin(heading)*travel/n,radius)){b.speed=0;break;}
 }
 g.impacts.stepFree(b,dt,(v,x,y)=>g.move(v,x,y,radius));
 b.speed=brake?Math.sign(b.speed)*Math.max(0,Math.abs(b.speed)-210*dt):b.speed*Math.exp(-dt*.51);
}
export function stepIncident(g,clock){
 const s=g.incident;
 if(!s){stepTackle(g,Math.min(.05,clock));return;}
 const before=s.age;
 s.age+=clock;
 if(s.arrival){
  if(s.age>=.65){g.incident=null;g.emit('save');}
  return;
 }
 // Real time drives the title and cut. The world slows to 17% over 420 ms.
 const u=Math.min(1,before/.42),dt=Math.min(.05,clock*(.17+.83*(1-u)**3));
 s.elapsed+=dt;g.time+=dt;g.clock.update(dt);g.collisionFX.step(dt);g.stepParticles(dt);
 if(g.destroyed)g.destroyed.age+=dt;
 if(g.riding)coast(g,g.actor,dt,s.angle,g.onBike?14:23,false);
 if(!g.circuit.active){
  g.scenery.step(g,dt);g.updateTraffic(dt);
  for(const cop of g.cops)coast(g,cop,dt,cop.a,22,true);
  if(g.tackle)stepTackle(g,dt);
  for(const b of [...g.vehicles,...g.bikes])if(b!==g.actor)g.impacts.stepFree(b,dt,(body,x,y)=>g.move(body,x,y,21));
 }
 g.resolveSolidVehicles();
 if(g.destroyed)Object.assign(g.destroyed.pose,{x:g.actor.x,y:g.actor.y,a:g.actor.a});
 if(before<2&&s.age>=2)g.emit('workshopSound',{kind:'incidentHit'});
 if(s.age<4-1e-8)return;
 g.cops=[];g.tackle=null;g.incident={arrival:true,age:0};
 g.impacts.clear(g.actor);g.staticContacts.delete(g.actor);g.hitCooldown=0;
 if(s.kind==='busted')g.releaseFromCustody();
 else g.respawnVehicle(g.destroyed.id);
 g.syncPookie();
}
