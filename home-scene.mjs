import {drawCharacterName} from './character-names.mjs?v=130';
// Permanent living-room furniture; only the seated pose is mission-scripted.
export const HOME_ARMCHAIR={kind:'armchair',x:216,y:294,w:58,h:66,color:'#8e9eae',facing:Math.PI};
export const ARMCHAIR_POSE={x:241,y:326,a:Math.PI,walk:0};
export const HOME_STANDING_POSE={x:201,y:329,a:Math.PI,walk:0};
export const FLOOR_CONTROLLER={x:196,y:354,a:-.32};
export const RISE_SECONDS=1.25,CONTROLLER_DROP_AT=.55;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const box=(c,x,y,w,h,color,r=2)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
export function risePose(elapsed){const t=clamp(elapsed/.5,0,1),f=t*t*(3-2*t);return {x:ARMCHAIR_POSE.x+(HOME_STANDING_POSE.x-ARMCHAIR_POSE.x)*f,y:ARMCHAIR_POSE.y+(HOME_STANDING_POSE.y-ARMCHAIR_POSE.y)*f,a:Math.PI,walk:Math.sin(t*Math.PI)*1.2};}
export function controllerDropPose(elapsed){const t=clamp((elapsed-CONTROLLER_DROP_AT)/.42,0,1);return {x:185+(FLOOR_CONTROLLER.x-185)*t,y:332+(FLOOR_CONTROLLER.y-332)*t,a:-.9+t*.58,lift:Math.sin(t*Math.PI)*8};}
export function drawArmchair(c,f=HOME_ARMCHAIR){const {x,y,w,h}=f;box(c,x+4,y+5,w,h,'#26394b33',8);box(c,x,y,w,h,'#52657a',9);box(c,x+6,y+7,w-15,h-14,f.color,7);box(c,x+5,y+13,w-24,h-26,'#b7bdc2',6);box(c,x+w-18,y+4,16,h-8,'#71839b',6);box(c,x+2,y+3,w-6,11,'#9eaec0',5);box(c,x+2,y+h-14,w-6,11,'#9eaec0',5);box(c,x+5,y+20,5,h-40,'#c6c2c5',2);}
export function drawWhiteController(c,p,{shadow=false}={}){c.save();c.translate(p.x,p.y);if(shadow){c.fillStyle='#24324242';c.beginPath();c.ellipse(2,4,12,5,0,0,Math.PI*2);c.fill();}c.translate(0,-(p.lift||0));c.rotate((p.a||0)+Math.PI);c.fillStyle='#faf8f0';c.strokeStyle='#7c8798';c.lineWidth=.8;c.beginPath();c.moveTo(-8,-5);c.quadraticCurveTo(-14,-2,-12,7);c.quadraticCurveTo(-9,11,-5,3);c.lineTo(5,3);c.quadraticCurveTo(9,11,12,7);c.quadraticCurveTo(14,-2,8,-5);c.closePath();c.fill();c.stroke();box(c,-4,-4,8,4,'#344256',1);box(c,-9,-1,5,1.5,'#5e6977',0);box(c,-7.2,-2.5,1.5,4.5,'#5e6977',0);dot(c,-3,3,1.5,'#313d50');dot(c,3,3,1.5,'#313d50');for(const [x,y,color] of [[7,-2,'#db89b0'],[9,0,'#87bfc7'],[7,2,'#92bfb5'],[5,0,'#a9a0cf']])dot(c,x,y,.9,color);c.restore();}
// The TV's screen plane faces east, towards the chair. Cabinet/back is on its
// west side; this whole stand retains the existing solid furniture footprint.
export function drawHomeTV(c,tv,time){const {x,y,w,h}=tv;box(c,x+2,y+3,w,h,'#3d32473a',3);box(c,x,y,w,h,'#9c827d',3);box(c,x+5,y+7,21,h-23,'#333849',3);box(c,x+11,y+13,8,h-36,'#45475b',2);box(c,x+20,y+5,31,h-18,'#25263d',2);
 c.save();c.transform(.34,-.105,0,1,x+22,y+13);const sw=78,sh=63,pulse=.5+.5*Math.sin(time*2.2);const grad=c.createLinearGradient(0,0,0,sh);grad.addColorStop(0,'#21134e');grad.addColorStop(.47,pulse>.5?'#db36ba':'#9a31be');grad.addColorStop(1,'#052a46');c.fillStyle=grad;c.fillRect(0,0,sw,sh);c.beginPath();c.rect(0,0,sw,sh);c.clip();
 // Neon city and moving road dashes behind a clearly outlined sports car.
 for(let i=0;i<8;i++){const bx=(i*13-time*4)%110-15;box(c,bx,9+i%3*4,9,23-i%3*4,i%2?'#732e9a':'#343d82',0);for(let j=0;j<3;j++)box(c,bx+3,12+j*6,2,2,'#57dce1',0);}
 c.strokeStyle='#40e2ec';c.lineWidth=1;for(const end of [-26,18,60,104]){c.beginPath();c.moveTo(sw/2,29);c.lineTo(end,sh);c.stroke();}for(let i=0;i<5;i++){const yy=31+((i*8+time*16)%33);box(c,36,yy,5,2,'#f899ed',0);}c.fillStyle='#ff43bb';c.shadowColor='#f536cc';c.shadowBlur=3+3*pulse;c.beginPath();c.moveTo(20,44);c.lineTo(26,34);c.lineTo(52,34);c.lineTo(60,44);c.lineTo(60,56);c.lineTo(19,56);c.closePath();c.fill();c.shadowBlur=0;box(c,29,36,20,8,'#83eff4',1);box(c,23,48,12,3,'#efffff',0);box(c,45,48,11,3,'#efffff',0);box(c,18,51,5,10,'#1b1d32',1);box(c,56,51,5,10,'#1b1d32',1);box(c,26,56,27,2,'#41e9f4',0);for(let yy=1;yy<sh;yy+=3)box(c,0,yy,sw,.6,'#130f3f33',0);c.restore();
 box(c,x+w/2-7,y+h-13,18,5,'#5b5364');box(c,x+w+5,y+43,11,24,'#f5f1e9');box(c,x+w+9,y+45,2,20,'#283549');dot(c,x+w+10,y+63,1,'#53d6e0');}
export function drawFloorController(c,g){if(g.story?.fourth){const p=g.story.audi.floorController;if(g.interior==='home'&&p)drawWhiteController(c,p,{shadow:true});return;}if(g.interior!=='home'||!g.story?.state.controllerDropped||g.story.brothersGaming)return;const p=g.story.phase==='opening-rise'?controllerDropPose(g.story.state.elapsed):FLOOR_CONTROLLER;drawWhiteController(c,p,{shadow:true});}
export function drawHomePlayer(c,g,time,person){const s=g.story;if(g.interior!=='home'||!s?.seated&&s?.phase!=='opening-rise')return false;const rising=s.phase==='opening-rise',t=rising?clamp(s.state.elapsed/.5,0,1):0;
 c.save();c.strokeStyle='#465568';c.lineWidth=6;c.lineCap='round';for(const dy of [-7,7]){c.beginPath();c.moveTo(g.player.x-5,g.player.y+dy);c.lineTo(g.player.x-18*(1-t),g.player.y+dy);c.stroke();}person(c,g.player,'#73d3d3',1.1);
 if(!s.state.controllerDropped){dot(c,g.player.x-11,g.player.y-9,3,'#d5b28a');dot(c,g.player.x-11,g.player.y+9,3,'#d5b28a');drawWhiteController(c,{x:g.player.x-16,y:g.player.y,a:Math.PI/2});}c.restore();return true;}

// Lewis uses the chair and controller; Isaac lies on the clear floor watching.
// Both draw in the actor pass. The permanent furniture remains unchanged.
export function drawGamingBrother(c,p,person){if(p.lying){c.save();c.translate(p.x,p.y);c.rotate(p.a);box(c,-20,-6,19,5,'#455568',3);box(c,-20,2,19,5,'#455568',3);box(c,-4,-9,20,18,p.color,6);dot(c,20,0,7,'#d5b28a');dot(c,22,-1,5,'#775941');dot(c,11,-10,3,'#d5b28a');dot(c,11,10,3,'#d5b28a');c.restore();drawCharacterName(c,p);return;}person(c,p,p.color,1.04);if(p.controller){dot(c,p.x-11,p.y-9,3,'#d5b28a');dot(c,p.x-11,p.y+9,3,'#d5b28a');drawWhiteController(c,{x:p.x-16,y:p.y,a:Math.PI/2});}}
