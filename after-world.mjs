// The town afterwards: its own player, clock and weather. It borrows the map
// and the walking from the game and never touches a saved one.
import {Game,blocked,W,H} from './world.mjs?v=169';
import {HOME,CROSS} from './borough-layout.mjs?v=148';
import {createDeveloperWorld} from './developer-world.mjs?v=169';
import {INTERIORS,doorNear,interiorBlocked,EXIT_REACH} from './interiors.mjs?v=169';
import {WORLD_WEST,shadeWorldPerimeter} from './world-bounds.mjs?v=71';
import {surfaceAt} from './terrain.mjs?v=148';
import {gateBlocked} from './farm-plan.mjs?v=71';
import {TrackAccess} from './track-access.mjs?v=148';
import {GATES} from './east-places.mjs?v=148';
import {EastLife} from './east-life.mjs?v=148';
import {BRIDGE_STATE} from './bridge-state.mjs?v=148';
import {BLACKOUT} from './blackout.mjs?v=127';
import {beginLighting,finishLighting} from './lighting.mjs?v=169';
import {blendColour} from './world-clock.mjs?v=127';
import {visibleArea} from './frame-space.mjs?v=90';
import {LOOKS,clothes} from './brother-look.mjs?v=131';
import {makeWorld,taint} from './after-plan.mjs?v=176';
import {AfterGround} from './after-ground.mjs?v=176';
import {AfterRooms} from './after-rooms.mjs?v=176';
import {Life,Sky,rainfall,fog,puff} from './after-life.mjs?v=176';
import {Under,isUnder,UNDER_PLACES} from './after-under.mjs?v=176';
import {Tall} from './after-tall.mjs?v=176';
import {Tracks} from './after-tracks.mjs?v=176';
import {dot,box} from './after-art.mjs?v=176';
import {Horde} from './after-horde.mjs?v=176';
import {Hand} from './after-hand.mjs?v=176';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v);};
export const PLACES=[['Home',HOME.x,HOME.y+40],['The Cross',CROSS.x,CROSS.y+330],['High Street',4130,1705],['Aldi',7050,3130],['School',3460,1100],['Bridge checkpoint',7560,1400],['Police station',5760,2520],['Lakes',3100,5900],['Industrial estate',6750,4300],['Prison',9640,6180],['Power station',9700,2220],['Farm',980,3700],['Tree farm',11440,6010],...UNDER_PLACES.map(([name,room,x,y,a])=>[name,x,y,a,room]),['Police cell',577,172,Math.PI/2,'police']];
// Holes in the floor of the ordinary rooms.
const HOLES={police:[{x:541,y:147,reach:44,to:'dig',tx:2262,ty:1312,ta:2.6,label:'GO IN'}]};
// Late December: up after eight, gone by five, and properly black in between.
export const darkness=m=>1-ease(435,515,m)+ease(955,1040,m);
export class AfterWorld{
 constructor({emit,reduced,dpr}){
  const g=this.g=createDeveloperWorld().g;this.emit=emit;this.reduced=reduced;this.map=makeWorld();
  g.east=new EastLife();for(const k in GATES)GATES[k]=1;BRIDGE_STATE.phase='whole';BLACKOUT.on=true;
  Object.assign(g,{clock:{light:{dark:1,sun:0,gold:0,blue:0,cloud:1,wet:0,rain:0,x:.4,y:.5,soft:1}},scenery:{gone:()=>false,lit:()=>false,states:new Map(),debris:{bits:[]}},cops:[],traffic:[],vehicles:[],missionVehicles:[],people:[],race:{active:false,opponents:[]},access:{cars:[]},family:{...g.family,enabled:false},emit:(type,e={})=>{if(type==='footstep'){this.feet=(this.feet||0)+1;}this.emit(type,e);}});
  const open=g.worldBlocked;g.worldBlocked=(x,y,r)=>open.call(g,x,y,r)||this.map.solid(x,y,r);
  const shut=g.isBlocked;g.isBlocked=(x,y,r=10)=>isUnder(g.interior)?this.under.blocked(x,y,r):g.interior==='police'?interiorBlocked('police',x,y,r,1):shut.call(g,x,y,r);
  // Nobody locked the cell behind her.
  g.custody={active:false,open:1,step(){},snapshot(){return null;}};this.under=new Under(dpr);
  this.ground=new AfterGround(this.map,g,dpr);this.rooms=new AfterRooms(g);this.life=new Life(this.map,(k,e)=>this.hear?.(k,e));this.sky=new Sky();this.tall=new Tall();this.tracks=new Tracks(this.map);
  this.minutes=925;this.rate=1;this.torch=false;this.auto=true;this.time=0;this.camera={x:g.player.x,y:g.player.y,zoom:.8};this.fade=1;this.fresh=true;this.look=g.player.a;
  this.bag=['torch','rocket'];this.crew=['charlie'];this.hand=new Hand(this);this.horde=new Horde(this);this.tracks.fresh=(x,y)=>this.horde.wet(x,y);this.horde.arrive();
  BLACKOUT.room=(n,room)=>this.rooms.light(n,room,this.time);
 }
 get dark(){return clamp(darkness(this.minutes));}
 // Somebody put down inside a wreck or a wall is moved to the nearest clear spot.
 clear(x,y){for(let q=0;q<400;q+=12)for(let i=0;i<(q?16:1);i++){const u=x+Math.cos(i/16*TAU)*q,v=y+Math.sin(i/16*TAU)*q;if(!this.g.worldBlocked(u,v,13))return {x:u,y:v};}return {x,y};}
 go(x,y,a=Math.PI/2,room=null){const g=this.g;if(room)return this.enter(room,x,y,a);g.interior=null;Object.assign(g.player,this.clear(x,y),{a});this.arrive();}
 enter(id,x,y,a){this.g.interior=id;this.place.open(id);Object.assign(this.g.player,{x,y,a});this.arrive();}
 // Whatever he is in, if he is not out in the street.
 get place(){const id=this.g.interior;return id?isUnder(id)?this.under:this.rooms:null;}
 get size(){const id=this.g.interior;return id?isUnder(id)?this.under:INTERIORS[id]:null;}
 get way(){const g=this.g,p=g.player;return isUnder(g.interior)?this.under.near(p):HOLES[g.interior]?.find(w=>Math.hypot(w.x-p.x,w.y-p.y)<w.reach)||null;}
 arrive(){this.fade=1;this.fresh=true;this.look=this.g.player.a;this.life.litter=[];this.tracks.move();this.area=null;this.hand.cancel();this.hand.stones=[];this.horde.arrive();}
 get action(){const g=this.g;if(this.fade>.5||this.horde.down)return '';if(g.interior){const w=this.way;if(w)return w.label;const e=INTERIORS[g.interior]?.exit;return e&& Math.hypot(g.player.x-e.x,g.player.y-e.y)<EXIT_REACH?'GO OUTSIDE':'';}const d=doorNear(g.player);return d&&!this.sealed(d)?'GO IN':'';}
 sealed(id){return id==='power-vents';}
 act(){const g=this.g;if(!this.action)return false;const w=this.way;if(w){this.enter(w.to,w.tx,w.ty,w.ta);return true;}this.emit('door',{entering:!g.interior});if(g.interior){const p=INTERIORS[g.interior].door;g.interior=null;Object.assign(g.player,this.clear(p.x,p.y),{a:Math.PI/2});}else{const id=doorNear(g.player),e=INTERIORS[id].entry;this.enter(id,e.x,e.y,-Math.PI/2);}this.arrive();return true;}
 step(dt,input){
  const g=this.g,p=g.player;input=this.hand.pace(this.horde.pace(input,dt));this.time+=dt;g.time=this.time;this.minutes=(this.minutes+dt*this.rate)%1440;
  if(this.fade<.5)Game.prototype.walk.call(g,dt,input);else g.playerMoving=false;
  this.horde.step(dt,input,this.area);
  this.tracks.step(dt,p,{moving:g.playerMoving,room:this.place,sprint:!!input.sprint});
  this.look+=Math.atan2(Math.sin(p.a-this.look),Math.cos(p.a-this.look))*(1-Math.exp(-dt*13));
  const night=this.dark>.45||!!g.interior;if(night!==this.wasNight){this.wasNight=night;if(this.auto&&!this.hand.armed)this.torch=night;}this.hand.step(dt);
  this.sky.step(dt,this.hear);
 }
 follow(w,h,dt){
  const g=this.g,p=g.player,c=this.camera,room=this.size,k=this.fresh?1:1-Math.exp(-dt*5);
  if(room){const z=isUnder(g.interior)&&!this.under.s.fit?clamp(Math.min(w/470,h/560),.76,1.3):Math.max(.75,Math.min(1.5,Math.min((w-36)/room.width,(h-120)/room.height)));c.zoom=this.fresh?z:c.zoom+(z-c.zoom)*k;const fit=(v,size,view)=>size<=view?size/2:clamp(v,view/2,size-view/2),lean=room===this.under&&!room.s.fit?(this.torch||this.hand.armed?46:18)/c.zoom:0,x=fit(p.x+Math.cos(this.look)*lean,room.width,w/c.zoom),y=fit(p.y+Math.sin(this.look)*lean,room.height,h/c.zoom);c.x+=(x-c.x)*k;c.y+=(y-c.y)*k;return;}
  // At night the view leans the way the torch is pointing.
  const z=clamp(Math.min(w/820,h/600),.64,1.2)*(this.view==='far'?.78:1),lead=(this.torch||this.hand.armed?62:26)/z*.8;c.zoom+=(z-c.zoom)*(this.fresh?1:k*.6);
  c.x+=(clamp(p.x+Math.cos(this.look)*lead,WORLD_WEST,W)-c.x)*(this.fresh?1:k*.55);c.y+=(clamp(p.y+Math.sin(this.look)*lead,0,H)-c.y)*(this.fresh?1:k*.55);
 }
 // The colour the whole street is multiplied by.
 tone(room){
  const d=this.dark,s=this.sky.now,f=this.sky.flash;
  if(room===this.under){BLACKOUT.base={floor:room.look.tone,glare:'#010102'};return;}
  if(room){const calm=this.rooms.how.calm,deep=this.rooms.how.deep,day=deep?'#26281c':calm?'#8d8f92':'#62686e';BLACKOUT.base={floor:blendColour(blendColour(day,deep?'#26281c':'#12151f',d),'#aebac8',deep?0:f*.35),glare:'#020203'};return;}
  const grey=blendColour('#f2f3ee','#a9b1b8',clamp(s.cloud*.5+s.rain*.4)),day=blendColour(grey,'#fff6e4',s.sun),edge=clamp(1-Math.abs(d-.45)/.45),dusk=blendColour(day,'#8f8795',edge*.5);
  BLACKOUT.base={floor:blendColour(blendColour(dusk,'#192032',d),'#dfe8f6',f*.86),glare:blendColour(blendColour('#050607','#02040a',d),'#3b4658',f*.5)};
 }
 draw(c,{width:w,height:h,dpr},dt){
  const g=this.g,p=g.player,cam=this.camera,room=this.size,l=g.clock.light,night=this.dark;this.follow(w,h,dt);this.tone(room);
  Object.assign(l,{dark:1,sun:0,cloud:0,wet:this.sky.now.rain});const base=c;
  base.setTransform(dpr,0,0,dpr,0,0);base.fillStyle='#08090c';base.fillRect(0,0,w,h);base.save();base.translate(w/2,h/2);base.scale(cam.zoom,cam.zoom);const jar=this.reduced()?0:this.horde.shake;base.translate(-cam.x+Math.sin(this.time*91)*jar,-cam.y+Math.cos(this.time*77)*jar);
  const a=this.area=visibleArea(cam,w,h,0),still=this.reduced();
  if(room===this.under)this.below(base,cam,w,h,a,still);else if(room)this.inside(base,room,a,still);else this.outside(base,cam,w,h,a,dt,night,still);
  base.restore();
  // Torchlight reaches the eye as well as the ground.
  const s=this.sky;if(!room&&s.flash>.5&&!still){base.fillStyle='rgba(214,228,255,'+((s.flash-.5)*.2).toFixed(3)+')';base.fillRect(0,0,w,h);}
  this.edges(base,w,h,room===this.under?.42:room?.6:.16+night*.5);this.horde.veil(base,w,h,still);
  this.fade=Math.max(0,this.fade-(this.fresh?0:Math.min(dt,.04)*2.1));if(this.fade>0){base.fillStyle='rgba(4,5,7,'+Math.min(1,this.fade*1.25).toFixed(3)+')';base.fillRect(0,0,w,h);}this.fresh=false;
 }
 edges(c,w,h,k){const key=w+'x'+h;if(this.rim?.key!==key){const s=document.createElement('canvas');s.width=Math.ceil(w/4);s.height=Math.ceil(h/4);const q=s.getContext('2d'),r=Math.hypot(s.width,s.height)/2;q.translate(s.width/2,s.height/2);q.scale(s.width/r/1.42,s.height/r/1.42);const e=q.createRadialGradient(0,0,r*.5,0,0,r);e.addColorStop(0,'rgba(4,6,9,0)');e.addColorStop(1,'rgba(4,6,9,1)');q.fillStyle=e;q.fillRect(-r,-r,r*2,r*2);this.rim={key,s};}c.globalAlpha=k;c.drawImage(this.rim.s,0,0,w,h);c.globalAlpha=1;}
 inside(c,room,a,still){
  const g=this.g;this.rooms.draw(c,this.time,still);beginLighting(c,g,this.time,a,false,still);if(c.night)c.night.upright=[];this.horde.under(c);this.tracks.draw(c);c.night?.interior(room);this.folk(c);this.beam(c);finishLighting(c,g);
 }
 below(c,cam,w,h,a,still){
  const g=this.g,u=this.under,t=this.time;u.draw(c,cam,w,h,this.fresh);beginLighting(c,g,t,a,false,still);if(c.night)c.night.upright=[];u.living(c,a,t,still);this.horde.under(c);this.tracks.draw(c);this.folk(c);u.overhead(c,a,g.player,t,still);
  if(c.night){u.light(c.night,a,t,still);c.night.powered(()=>this.tracks.light(c.night));}this.beam(c);finishLighting(c,g);this.dust(c,1,still);
 }
 outside(c,cam,w,h,a,dt,night,still){
  const g=this.g,L=this.life,p=g.player;this.ground.low.paint(c,cam,w,h,this.fresh);
  L.step(Math.max(dt,0),{x:p.x,y:p.y,a:p.a,step:this.feet||0,indoors:false},this.sky,night,a);
  L.near(a,120);beginLighting(c,g,this.time,a,false,still);
  if(c.night)this.tall.light(c.night,a);this.horde.under(c);this.tracks.draw(c);L.under(c,a,this.sky,night);this.folk(c);L.over(c,a,this.sky,night,p);this.ground.high.paint(c,cam,w,h,this.fresh);this.tall.paint(c,a,p,this.fresh?1:dt);
  fog(c,a,this.sky,this.time);rainfall(c,a,this.sky,this.time,still);
  const N=c.night;if(N){const k=.36+.64*night,dim={point:(...q)=>{q[4]*=k;N.point(...q);},glow:(...q)=>{q[4]*=k*k;N.glow(...q);},powered:f=>N.powered(f),caster:(...q)=>N.caster(...q),block:(...q)=>N.block(...q)};L.lights(dim,a,this.sky,night);N.powered(()=>this.tracks.light(dim));}
  this.beam(c);finishLighting(c,g);this.dust(c,night,still);
  shadeWorldPerimeter(c,cam,w,h,W,H);
 }
 beam(c){const n=c.night,p=this.g.player;if(!n)return;n.powered(()=>{const x=p.x+Math.cos(this.look)*9,y=p.y+Math.sin(this.look)*9;if(this.torch){const k=.96+.04*Math.sin(this.time*23);n.point(x,y,this.g.interior?400:470,'#fff3d6',k,this.look,this.g.player,4);const far=[120,90,60,30].find(d=>!this.g[this.g.interior?'isBlocked':'worldBlocked'](x+Math.cos(this.look)*d,y+Math.sin(this.look)*d,4));if(far)n.point(x+Math.cos(this.look)*far,y+Math.sin(this.look)*far,130,'#fff0cf',.3*k,null,this.g.player);}n.point(p.x,p.y,104,'#b6c2d6',.5,null,this.g.player);});}
 // Whatever is hanging in the air shows up in the beam.
 dust(c,night,still){if(!this.torch||night<.2)return;const p=this.g.player,t=this.time,s=this.sky.now,was=c.globalCompositeOperation;c.globalCompositeOperation='lighter';c.save();c.translate(p.x,p.y);c.rotate(this.look);for(let i=0;i<5;i++)puff(c,'150,152,140',60+i*64,0,30+i*20,(.05+s.mist*.05)*night*(1-i*.16),14+i*18);if(!still)for(let i=0;i<22;i++){const u=(i*.137+t*.013*(1+i%3))%1,d=26+u*300,v=Math.sin(i*7.3+t*.5)*(.12+d*.3);dot(c,d,v*.9,.8+i%3*.3,'rgba(255,248,214,'+(.5*(1-u)*night).toFixed(2)+')');}c.restore();c.globalCompositeOperation=was;}
 // Him, and everybody else, nearest the bottom of the picture last.
 folk(c){const p=this.g.player,h=this.horde,q=this.hand;q.ground(c);h.bodies(c,false,p);this.charlie(c);h.bodies(c,true,p);h.air(c);q.air(c);c.night?.powered(()=>{h.light(c.night);q.light(c.night);});}
 charlie(c){
  if(this.horde.down)return this.fallen(c);
  const p=this.g.player,look=LOOKS.charlie,walk=Math.sin(p.walk||0)*3;c.night?.person(p,true);c.save();c.translate(p.x,p.y);c.scale(1.12,1.12);dot(c,4,6,12,'#10161a66');c.rotate(this.look);
  box(c,-7,-8-walk,12,6,look.trim,3);box(c,-7,3+walk,12,6,look.trim,3);box(c,-8,-10,15,20,look.color,6);c.strokeStyle='#3a2a20';c.lineWidth=1;c.beginPath();c.roundRect(-8,-10,15,20,6);c.stroke();clothes(c,'charlie');
  if(this.torch){c.strokeStyle='#d2621d';c.lineWidth=4.4;c.lineCap='round';c.beginPath();c.moveTo(1,8);c.lineTo(9,6.500);c.stroke();dot(c,10,6.4,2.4,'#d5b28a');box(c,9,4.9,8,3.2,'#23282b',1);box(c,15.600,4.4,2.400,4.2,'#f6efcf',1);}
  if(this.hand.armed)this.hand.wield(c,look);
  dot(c,4,0,7,'#d5b28a');dot(c,5,-1,5.4,look.hair);c.restore();
  if(!this.g.interior){const u=(this.time*.42)%1;if(u<.55)puff(c,'214,224,228',p.x+Math.cos(this.look)*(13+u*20),p.y+Math.sin(this.look)*(13+u*20)-u*6,3+u*11,.34*(1-u/.55));}
 }
 // Flat on his back.
 fallen(c){
  const p=this.g.player,look=LOOKS.charlie,{t,a}=this.horde.down,k=ease(0,.35,t),pool=ease(.2,2.4,t);c.night?.person(p,true);c.save();c.translate(p.x,p.y);c.scale(1.12,1.12);c.rotate(a+Math.PI);
  c.fillStyle='#5d0f0d';c.beginPath();c.ellipse(-2,2,17*pool+4,13*pool+3,.4,0,TAU);c.fill();c.fillStyle='#8c1a14';c.beginPath();c.ellipse(-3,1,14*pool+2,10*pool+2,.4,0,TAU);c.fill();
  const limb=(x,y,u,v,w,f)=>{c.strokeStyle='#241a15';c.lineWidth=w+1.6;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.strokeStyle=f;c.lineWidth=w;c.stroke();};
  limb(-5,-4,-9-13*k,-5-4*k,6,look.trim);limb(-5,4,-9-12*k,4+5*k,6,look.trim);limb(4,-8,4+7*k,-9-9*k,5,look.color);limb(4,8,2-3*k,10+9*k,5,look.color);dot(c,4+7*k,-9-9*k,2.5,'#d5b28a');dot(c,2-3*k,10+9*k,2.5,'#d5b28a');
  box(c,-8,-10,16,20,look.color,6);c.strokeStyle='#3a2a20';c.lineWidth=1;c.beginPath();c.roundRect(-8,-10,16,20,6);c.stroke();clothes(c,'charlie');dot(c,10,0,7,'#d5b28a');dot(c,13,0,5.6,look.hair);c.restore();
 }
 drop(){this.ground.drop();this.under.drop();this.tall.drop();BLACKOUT.on=false;BLACKOUT.room=BLACKOUT.base=null;}
}
