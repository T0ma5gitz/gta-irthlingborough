import {PenaltyPresentation} from './race-presentation.mjs?v=71';
import {RaceCollisions} from './race-collisions.mjs?v=112';
import {CircuitSession,CIRCUIT,TRACK_LENGTH,trackPoint,nearestTrack,allTyresOnGrass,TRACK_EDGE} from './circuit.mjs?v=112';
import {VEHICLES} from './vehicles.mjs?v=112';
import {ENGINE_VOICES,accelerationAt} from './engine.mjs?v=112';
import {bodyShape} from './impact-physics.mjs?v=112';
import {healthScale} from './vehicle-health.mjs?v=112';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const LIGHT_INTERVAL=.65,LIGHT_FIRST=.5,LIGHTS_OUT=LIGHT_FIRST+4*LIGHT_INTERVAL+1;
export const GRID_BOXES=[-80,-195,-310].map((d,i)=>{const p=trackPoint(d/TRACK_LENGTH),side=i%2?22:-22;return {x:p.x-Math.sin(p.a)*side,y:p.y+Math.cos(p.a)*side,a:p.a};});
export const START_LIGHTS=trackPoint(52/TRACK_LENGTH);
export function raceAIInput(body,pace=1,traffic=[]){
 const near=nearestTrack(body),v=Math.max(0,body.speed),look=55+v*.18,base=trackPoint((near.along+look)/TRACK_LENGTH),bend=Math.abs(angle(trackPoint((near.along+180)/TRACK_LENGTH).a,trackPoint((near.along-20)/TRACK_LENGTH).a)),spec=VEHICLES[body.type],shape=bodyShape(body),maxLane=Math.min(62,TRACK_EDGE-(spec.track||shape.width/2)-4),preferred=body.racePreferred||0;
 let desired=clamp(165/Math.max(.3,bend),108,ENGINE_VOICES[body.type].topSpeed*.98)*pace*healthScale(body),laneTarget=preferred,passing=false;
 const cars=traffic.filter(b=>b!==body&&Math.hypot(b.x-body.x,b.y-body.y)<420).map(b=>{const q=nearestTrack(b),ahead=(q.along-near.along+TRACK_LENGTH*1.5)%TRACK_LENGTH-TRACK_LENGTH/2,lateral=-(b.x-q.x)*Math.sin(q.a)+(b.y-q.y)*Math.cos(q.a);return {b,ahead,lateral,width:bodyShape(b).width,length:bodyShape(b).length};});
 const ownLane=-(body.x-near.x)*Math.sin(near.a)+(body.y-near.y)*Math.cos(near.a),front=cars.filter(o=>o.ahead>0&&o.ahead<Math.max(175,v*.75)&&Math.abs(o.lateral-ownLane)<(shape.width+o.width)/2+8).sort((a,b)=>a.ahead-b.ahead)[0];
 if(front&&(v>front.b.speed+5||front.ahead<125)){
  const choices=[(body.racePassSide||1)*maxLane,-(body.racePassSide||1)*maxLane];
  const lane=choices.find(lane=>cars.every(o=>o.ahead>240||o.ahead<-(shape.length+o.length)/2-24||Math.abs(o.lateral-lane)>=(shape.width+o.width)/2+6));
  if(lane!==undefined){laneTarget=lane;passing=true;}
  else desired=Math.min(desired,Math.max(0,front.b.speed)+Math.max(-45,(front.ahead-(shape.length+front.length)/2-24)*.8));
 }
 // A close neighbour keeps its lane; do not turn back into a car just overtaken.
 if(!passing&&cars.some(o=>Math.abs(o.ahead)<(shape.length+o.length)/2+36&&Math.abs(o.lateral-preferred)<(shape.width+o.width)/2+7))laneTarget=body.raceLane??ownLane;
 const lane=body.raceLane??laneTarget,target={x:base.x-Math.sin(base.a)*lane,y:base.y+Math.cos(base.a)*lane},err=angle(Math.atan2(target.y-body.y,target.x-body.x),body.a),turn=spec.steer*(1-Math.min(v/650,.46))*Math.min(v/65,1)*healthScale(body);
 // Brake while moving across a closing car’s rear, even if the outside lane is clear.
 if(front&&front.ahead<(shape.length+front.length)/2+32&&Math.abs(ownLane-front.lateral)<(shape.width+front.width)/2+3)desired=Math.min(desired,Math.max(0,front.b.speed-12));
 return {up:v<desired,down:v>desired+8,axisX:clamp(2*v*Math.sin(err)/look/(turn||1),-1,1),reverseAllowed:false,laneTarget,passing,desiredSpeed:desired};
}
export class ThreeLapRace {
 constructor(){this.cancel();}
 cancel(){this.collisions=new RaceCollisions();this.phase='idle';this.entrants=[];this.elapsed=0;this.countdown=0;this.lit=0;this.notice='';this.noticeTime=0;this.penaltyDisplay=new PenaltyPresentation();this.marshalVisible=false;this.startCameraBlend=1;this.waitingLines=new Set();}
 get active(){return this.phase!=='idle';}
 get driving(){return ['countdown','racing','finishing'].includes(this.phase);}
 get opponents(){return this.active?this.entrants.filter(e=>!e.player).map(e=>e.body):[];}
 get playerTime(){return this.player?.finished?this.player.raw:this.elapsed;}
 get player(){return this.entrants.find(e=>e.player);}
 get standings(){return [...this.entrants].sort((a,b)=>a.finished&&b.finished?a.total-b.total:a.finished?-1:b.finished?1:b.progress-a.progress);}
 get results(){return this.standings.map((e,i)=>({place:i+1,name:e.name,player:e.player,type:e.body.type,tint:e.body.tint,total:e.total,raw:e.raw,penalties:e.penalty,laps:[...e.laps]}));}
 start(g){if(!g.circuit.active||!g.inCar||g.destroyed||g.repair)return false;this.cancel();this.phase='countdown';const slot=Math.floor(g.rng()*3),names=['Renéas','Chiba'],colors=['#56bdb5','#d7779e'];let n=0;
  this.entrants=GRID_BOXES.map((grid,i)=>{const player=i===slot,body=player?g.car:{type:g.car.type,name:VEHICLES[g.car.type].name,hp:100,speed:0,racer:true,tint:colors[n]};Object.assign(body,grid,{speed:0,raceLane:i%2?22:-22,racePreferred:i%2?19:-19,racePassSide:i%2?1:-1});const session=new CircuitSession();session.active=true;session.vehicle=body.type;return {player,body,grid:{...grid},name:player?'Charlie':names[n++],session,laps:[],penalty:0,penalties:[],jumped:false,offTime:0,offPenalty:false,progress:-1000,lapStart:0,finished:false,total:null,raw:null,pace:player?1:.99+(n%2)*.025};});
  g.resetDrivingInputs(true);g.clearGhost();g.circuit.resetRun();g.particles=[];g.skids=[];g.emit('scene');return true;
 }
 penalty(e,reason,g){e.penalty+=3;e.penalties.push(reason);if(e.player)this.penaltyDisplay.show(reason);}
 input(input){return this.player?.finished||this.phase==='countdown'&&this.player.jumped?{}:input;}
 driveOpponent(e,dt,g){const b=e.body,input=raceAIInput(b,e.pace,g.circuitVehicles),scale=healthScale(b),v=VEHICLES[b.type];b.raceLane+=(clamp(input.laneTarget-b.raceLane,-85*dt,85*dt));if(input.passing)b.racePassSide=Math.sign(input.laneTarget);if(input.down)b.speed=Math.max(0,b.speed-320*scale*dt);else if(input.up)b.speed+=accelerationAt(b.type,b.speed)*scale*dt;else b.speed*=Math.pow(.6,dt);b.speed=clamp(b.speed,0,ENGINE_VOICES[b.type].topSpeed*scale);b.a+=input.axisX*v.steer*(1-Math.min(b.speed/650,.46))*Math.min(b.speed/65,1)*dt*scale;
  const hit=g.move(b,Math.cos(b.a)*b.speed*dt,Math.sin(b.a)*b.speed*dt,23);if(hit)b.speed*=.65;g.impacts.stepFree(b,dt,(body,x,y)=>g.move(body,x,y,23));
 }
 tick(dt,g){if(!this.driving)return;this.penaltyDisplay.step(dt);if(this.phase!=='countdown'&&Math.abs(this.player.body.speed)>2)this.startCameraBlend=Math.max(0,this.startCameraBlend-dt/.9);this.noticeTime=Math.max(0,this.noticeTime-dt);if(!this.noticeTime)this.notice='';
  if(this.phase==='countdown'){this.countdown+=dt;const p=this.player;if(Math.hypot(p.body.x-p.grid.x,p.body.y-p.grid.y)>8&&!p.jumped){p.jumped=true;this.penalty(p,'Jump start',g);Object.assign(p.body,p.grid,{speed:0});g.resetDrivingInputs(true);}
   if(p.jumped)Object.assign(p.body,p.grid,{speed:0});for(const e of this.entrants.filter(e=>!e.player))Object.assign(e.body,e.grid,{speed:0});
   while(this.lit<5&&this.countdown>=LIGHT_FIRST+this.lit*LIGHT_INTERVAL){this.lit++;g.emit('raceLight',{light:this.lit});}
   if(this.countdown<LIGHTS_OUT)return;this.phase='racing';this.lit=0;this.elapsed=Math.max(0,this.countdown-LIGHTS_OUT);for(const e of this.entrants)e.session.previous={x:e.body.x,y:e.body.y};g.emit('raceGo');
  }else this.elapsed+=dt;
  for(const e of this.entrants)if(!e.finished&&!e.player)this.driveOpponent(e,dt,g);g.resolveSolidVehicles();if(!this.driving)return;
  for(const e of this.entrants){if(e.finished)continue;const off=allTyresOnGrass(e.body);e.offTime=off?e.offTime+dt:0;if(!off)e.offPenalty=false;if(e.offTime>.15&&!e.offPenalty){e.offPenalty=true;this.penalty(e,'Corner cut',g);}
   const previousGate=e.session.nextGate,lap=e.session.update(dt,e.body,true),near=nearestTrack(e.body);if(e.laps.length===2&&previousGate===5&&e.session.nextGate===0)this.marshalVisible=true;e.progress=e.laps.length*TRACK_LENGTH+(e.session.running?near.along:near.along-TRACK_LENGTH);
   if(lap){if(lap.sectors.length!==5){this.penalty(e,'Missed checkpoint · lap repeated',g);continue;}const finish=this.elapsed-e.session.elapsed;e.laps.push(finish-e.lapStart);e.lapStart=finish;if(e.laps.length===3){e.finished=true;e.finishedAt=finish;e.raw=finish;e.total=finish+e.penalty;const p=trackPoint(.025+this.entrants.indexOf(e)*.016);Object.assign(e.body,{x:p.x-Math.sin(p.a)*135,y:p.y+Math.cos(p.a)*135,a:p.a,speed:0});if(e.player){this.phase='finishing';g.resetDrivingInputs(true);g.emit('toast',{text:'FINISHED · waiting for the field'});}}else if(e.player)g.emit('toast',{text:'LAP '+(e.laps.length+1)+' / 3'});}
  }
  const p=this.player;Object.assign(g.circuit,{running:this.phase!=='countdown',elapsed:p.finished?p.laps.at(-1):Math.max(0,this.elapsed-p.lapStart),nextGate:p.session.nextGate,valid:true,limitNotice:0});
  if(this.entrants.every(e=>e.finished)){this.phase='results';this.marshalVisible=false;g.speech.queue=g.speech.queue.filter(l=>!l.tag?.startsWith('race-wait-'));if(g.speech.active?.tag?.startsWith('race-wait-'))g.speech.active=null;g.emit('raceFinished',{results:this.results});g.emit('save');}
  else if(p.finished)for(const [at,text] of [[3,'Come on guys…'],[9,'Any day now…'],[15,'My grandma is faster than you'],[25,'zZzZzZ……']])if(this.elapsed-p.finishedAt>=at-1e-8&&!this.waitingLines.has(at)){this.waitingLines.add(at);g.emit('ambient',{speaker:'Charlie',text,tag:'race-wait-'+at});}
 }
}
