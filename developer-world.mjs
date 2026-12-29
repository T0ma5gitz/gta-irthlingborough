// Read-only world adapter. No Game/mission/traffic/profile constructors or saves.
import {Game,blocked,W,H} from './world.mjs?v=133';
import {HOME} from './borough-layout.mjs?v=128';
import {WORLD_WEST,shadeWorldPerimeter} from './world-bounds.mjs?v=71';
import {surfaceAt} from './terrain.mjs?v=128';
import {cameraTarget} from './camera-view.mjs?v=133';
import {INTERIORS,doorNear,interiorBlocked,EXIT_REACH} from './interiors.mjs?v=130';
import {TrackAccess,drawTrackAccess} from './track-access.mjs?v=128';
import {gateBlocked} from './farm-plan.mjs?v=71';
import {drawBoroughDetails,drawBoroughForeground,drawTreeCanopies,drawInterior} from './borough-view.mjs?v=133';
import {drawFarmGround,drawFarmCrops} from './farm-art.mjs?v=130';
import {drawStingGround,drawStingForeground} from './sting-art.mjs?v=133';
import {WAYFINDING,drawWayfinding} from './wayfinding.mjs?v=128';
import {drawWorldForeground} from './expansion-view.mjs?v=133';

export function createDeveloperWorld(){
 const track=Object.freeze({raised:false,lift:0});
 const story=Object.freeze({present:false,third:false,fourth:false,fifth:false,phase:'dormant',brothers:[],seated:false,brothersGaming:false,controlLocked:false,state:Object.freeze({controllerDropped:false}),sting:{state:{grandmaArrested:true}},trail:{phase:'available',actors:[],guards:[],gateDebrisAge:0,state:{gateOpen:0,gatesBroken:false,crateUnlocked:false,keys:true,laptop:true}}});
 const room=INTERIORS.hiroji;
 const g={family:{enabled:false,wheels:false,active:'charlie',others:()=>[]},player:{x:HOME.x,y:HOME.y+35,a:Math.PI/2,walk:0},interior:null,inCar:false,onBike:false,riding:false,playerMoving:false,footstepDistance:0,footstepSide:0,time:0,circuit:{active:false},story,track,custody:{open:0,state:{phase:'inactive'}},adventure:{job:null,data:{respect:0,circuitUnlocked:false},objective:()=>null},navigationObjective:null,pookie:{following:false},treasure:{stage:-1},cropMovers:[],staticContacts:new WeakMap(),woodenSigns:{states:new Map(WAYFINDING.map(p=>[p.id,Object.freeze({fall:0})]))},hiroji:{staff:Object.freeze({x:320,y:104,color:'transparent'}),diners:room.furniture.filter(f=>f.kind==='bistro').flatMap(f=>[-1,1].map(side=>Object.freeze({x:f.x+f.w/2,y:side<0?f.y+9:f.y+f.h-9,color:'transparent'})))},get actor(){return this.player;},emit(){},surfaceAt,worldBlocked(x,y,r){return blocked(x,y,r)||gateBlocked(x,y,r,0,false)||TrackAccess.prototype.blocked.call(track,x,y,r);},isBlocked(x,y,r){return this.interior?interiorBlocked(this.interior,x,y,r,0):this.worldBlocked(x,y,r);},move:Game.prototype.move};
 return {g,camera:{x:g.player.x,y:g.player.y,zoom:.8},step(dt,controls){Game.prototype.walk.call(g,Math.min(.05,Math.max(0,dt)),controls);},position(){return {x:g.player.x,y:g.player.y,z:0,scene:g.interior||'world'};},sceneAction(){return g.interior?Math.hypot(g.player.x-INTERIORS[g.interior].exit.x,g.player.y-INTERIORS[g.interior].exit.y)<EXIT_REACH?'Leave interior':'':doorNear(g.player)?'Enter '+INTERIORS[doorNear(g.player)].name:'';},interact(){if(!this.sceneAction())return false;if(g.interior){const p=INTERIORS[g.interior].door;g.interior=null;Object.assign(g.player,{...p,a:Math.PI/2,walk:0});}else{g.interior=doorNear(g.player);Object.assign(g.player,{...INTERIORS[g.interior].entry,a:-Math.PI/2,walk:0});}this.camera.x=g.player.x;this.camera.y=g.player.y;return true;}};
}

export function renderDeveloperWorld(c,world,{width,height,dpr},dt,painter,person){
 const {g,camera}=world,room=g.interior&&INTERIORS[g.interior];
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=room?'#25243c':'#82a59a';c.fillRect(0,0,width,height);
 if(room){const zoom=Math.max(.75,Math.min(1.4,(width-36)/room.width,(height-120)/room.height));camera.zoom+=(zoom-camera.zoom)*Math.min(1,dt*7);camera.x=Math.max(Math.min(room.width/2,width/2/camera.zoom),Math.min(Math.max(room.width/2,room.width-width/2/camera.zoom),g.player.x));camera.y=Math.max(Math.min(room.height/2,height/2/camera.zoom),Math.min(Math.max(room.height/2,room.height-height/2/camera.zoom),g.player.y));}
 else{const target=cameraTarget(g,width,height);camera.zoom+=(target.zoom-camera.zoom)*Math.min(1,dt*3);camera.x+=(target.x-camera.x)*Math.min(1,dt*5);camera.y+=(target.y-camera.y)*Math.min(1,dt*5);camera.x=Math.max(WORLD_WEST,Math.min(W,camera.x));camera.y=Math.max(0,Math.min(H,camera.y));}
 const begin=()=>{c.save();c.translate(width/2,height/2);c.scale(camera.zoom,camera.zoom);c.translate(-camera.x,-camera.y);};
 begin();
 if(room){
  // Existing interior art includes small hats/hands after its person calls.
  // Clip those decorations after the floor/furniture pass, then draw Charlie
  // separately outside the clip. Nothing is changed in the shared renderer.
  drawInterior(c,g,0,(ctx,p)=>{if(p===g.player||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;ctx.beginPath();ctx.rect(-10000,-10000,20000,20000);ctx.rect(p.x-16,p.y-18,32,36);ctx.clip('evenodd');},()=>{});
 }else{painter.paint(c,camera,width,height);drawBoroughDetails(c,g,0);drawFarmGround(c,g,0,camera,width,height);drawTrackAccess(c,g,()=>{});drawStingGround(c,g,0);drawWayfinding(c,g.woodenSigns,false);}
 c.restore();begin();person(c,g.player,'#73d3d3',1.1);
 if(!room){drawFarmCrops(c,g,0,camera,width,height);drawStingForeground(c,g,0);drawTreeCanopies(c,g,camera,width,height);drawBoroughForeground(c,g,camera,width,height);drawWayfinding(c,g.woodenSigns,true);drawWorldForeground(c,g);shadeWorldPerimeter(c,camera,width,height,W,H);}
 c.restore();
}
