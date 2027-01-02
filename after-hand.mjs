// What he is holding. One thing at a time: whatever it is, both hands are busy with it.
import {dot,line} from './after-bodies.mjs?v=177';
import {isWater} from './terrain.mjs?v=148';
const {sin,cos,hypot,min,max,exp,random}=Math,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
export const PULL=.5,COOL=2,RANGE=600,SPEED=780;
const WOOD='stroke-linecap="round" stroke-linejoin="round" fill="none"',stick=(d,w)=>`<path d="${d}" ${WOOD} stroke="#2a1a10" stroke-width="${w+4}"/><path d="${d}" ${WOOD} stroke="#94602f" stroke-width="${w}"/><path d="${d}" ${WOOD} stroke="#c8965a" stroke-width="${w*.3}" transform="translate(-1.4 -1.5)"/>`;
// Everything that can be in the bag, and so on the wheel.
export const THINGS={
 torch:{name:'Torch',text:'Still working. Point yourself at whatever you want to see.',art:'<path d="M20 52h50l20-15h16a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H90L70 76H20a5 5 0 0 1-5-5V57a5 5 0 0 1 5-5z" fill="#3b4347"/><path d="M90 37h12v54H90L70 76V52z" fill="#566166"/><path d="M102 37h4a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5h-4z" fill="#f4eeb4"/><path d="M24 52v24m8-24v24m8-24v24" stroke="#252b2e" stroke-width="3"/><rect x="51" y="47" width="13" height="8" rx="3" fill="#e8e810"/>'},
 rocket:{name:'Wrist rocket',splash:'./assets/after-6.webp',text:'Pull it back, wait for it to go tight, let go. The long bit sits along your forearm so it doesn’t wobble. Any old stone will do.',art:
  // The far band, the brace and its cuff, then the fork, then the near band and the stone.
  '<path d="M28 20Q62 29 95 41" fill="none" stroke="#1d1715" stroke-width="5"/><path d="M28 20Q62 29 95 41" fill="none" stroke="#b5532f" stroke-width="2.4"/>'+
  stick('M46 84Q66 99 84 99L106 98',8)+
  '<path d="M90 86q-5 12 0 25l9 2q-5-14 0-28z" fill="#5a3722" stroke="#2a1a10" stroke-width="2.4" stroke-linejoin="round"/><path d="M107 85q-5 12 0 26l8 1q-5-13 0-27z" fill="#5a3722" stroke="#2a1a10" stroke-width="2.4" stroke-linejoin="round"/><path d="M93 92h3m-4 9h3m14-9h3m-4 9h3" stroke="#d9b06a" stroke-width="1.6" stroke-linecap="round"/>'+
  stick('M28 21Q29 45 45 55L46 104',10)+stick('M69 15Q69 41 45 55',10)+
  '<path d="M39 70l13 3m-13 4 13 3m-13 4 13 3m-13 4 13 3m-13 4 13 3" stroke="#2a1a10" stroke-width="5" stroke-linecap="round"/><path d="M39 70l13 3m-13 4 13 3m-13 4 13 3m-13 4 13 3m-13 4 13 3" stroke="#a93f2c" stroke-width="2.8" stroke-linecap="round"/>'+
  '<path d="M23 25l10-2m-9 6 9-2m31-8 10 2m-10 2 10 2" stroke="#1d1715" stroke-width="2.6" stroke-linecap="round"/>'+
  '<path d="M69 18Q84 27 96 40" fill="none" stroke="#1d1715" stroke-width="5"/><path d="M69 18Q84 27 96 40" fill="none" stroke="#cf6a3c" stroke-width="2.4"/>'+
  '<path d="M90 35q12 0 18 9-4 9-14 10-8-6-8-13z" fill="#6b4329" stroke="#2a1a10" stroke-width="2.6" stroke-linejoin="round"/><circle cx="100" cy="42" r="6.6" fill="#8d9492" stroke="#2c3232" stroke-width="2"/><path d="M96.500 39.500q2-3 5-2.500" fill="none" stroke="#dfe4e0" stroke-width="1.6" stroke-linecap="round"/>'}
};
export const picture=id=>'<svg viewBox="0 0 128 128" aria-hidden="true">'+THINGS[id].art+'</svg>';
export class Hand{
 constructor(w){this.w=w;this.item='torch';this.stones=[];this.charge=0;this.cool=0;this.up=0;this.snap=9;this.held=this.want=false;this.known=new Set();}
 // Picking something up puts it in the bag, and says so once.
 find(id){const w=this.w;if(!w.bag.includes(id))w.bag.push(id);this.known.add(id);w.gain?.(id);}
 get armed(){return this.item==='rocket';}
 get free(){const w=this.w;return !w.horde.down&&w.fade<.5;}
 say(k,x=this.w.g.player.x,y=this.w.g.player.y,o={}){this.w.hear?.('voice',{k,x,y,...o});}
 equip(id){const w=this.w;if(id===this.item||!w.bag.includes(id)||!this.free)return false;this.cancel();this.item=id;w.torch=id==='torch'&&(w.dark>.45||!!w.g.interior);this.say('stow');if(THINGS[id].splash&&!this.known.has(id))this.find(id);return true;}
 press(){this.want=true;if(!this.armed||this.cool>0||this.held||!this.free)return false;this.held=true;this.charge=0;this.say('draw');return true;}
 cancel(){this.held=this.want=false;this.charge=0;}
 release(){this.want=false;if(!this.held)return;const tight=this.charge>=1;this.held=false;this.charge=0;if(tight&&this.free)this.fire();}
 fire(){
  const w=this.w,p=w.g.player,a=w.look;this.cool=COOL;this.snap=0;this.say('loose');
  this.stones.push({x:p.x+cos(a)*13-sin(a)*1,y:p.y+sin(a)*13+cos(a)*1,a,v:SPEED,d:0,n:random()*99,t:0});if(this.stones.length>14)this.stones.shift();
 }
 // Pulling it back is not something you do at a run.
 pace(input){if(!this.held)return input;const x=(input.right?1:0)-(input.left?1:0)+(input.axisX||0),y=(input.down?1:0)-(input.up?1:0)+(input.axisY||0),m=max(1,hypot(x,y));return {axisX:x/m*.5,axisY:y/m*.5};}
 step(dt){
  const w=this.w,h=w.horde;if(!this.free)this.cancel();this.snap+=dt;this.up+=((this.held||this.snap<.35?1:.25)-this.up)*(1-exp(-dt*16));
  if(this.held&&this.charge<1){this.charge=min(1,this.charge+dt/PULL);if(this.charge>=1)this.say('ready');}
  if(this.cool>0&&(this.cool-=dt)<=0){this.cool=0;if(this.armed)this.say('reload');}
  if(this.want&&!this.held&&!this.cool)this.press();
  for(const s of this.stones){s.t+=dt;if(s.still)continue;
   if(s.loose){s.v*=exp(-dt*5);const x=s.x+cos(s.a)*s.v*dt,y=s.y+sin(s.a)*s.v*dt;if(h.hit(x,y,2))s.a+=2.2;else{s.x=x;s.y=y;}s.hop=max(0,s.hop-dt*2.4);if(s.v<5&&!s.hop){s.still=true;s.t=0;}continue;}
   for(let go=s.v*dt;go>0&&!s.gone&&!s.loose;go-=7){const q=min(7,go);s.x+=cos(s.a)*q;s.y+=sin(s.a)*q;s.d+=q;
    let near=null,best=1e9;for(const e of h.list){if(e.dead)continue;const d=hypot(e.x-s.x,e.y-s.y);if(d<e.r+(e.r>16?6:7)&&d<best){best=d;near=e;}}
    if(near){s.gone=true;h.strike(near,s.a,s.x,s.y);}
    else if(h.hit(s.x,s.y,2)&&!(!w.g.interior&&isWater(s.x,s.y))){s.x-=cos(s.a)*8;s.y-=sin(s.a)*8;this.land(s,s.a+Math.PI+(random()-.5)*1.5,true);}
    else if(s.d>RANGE)this.land(s,s.a+(random()-.5)*.5,false);}
  }
  this.stones=this.stones.filter(s=>!s.gone&&!(s.still&&s.t>14));
 }
 land(s,a,hard){
  if(!this.w.g.interior&&isWater(s.x,s.y)){s.gone=true;this.say('plop',s.x,s.y);const {x,y}=s;this.w.horde.later(1,(c,u)=>{c.strokeStyle='rgba(214,226,228,'+(.5*(1-u)).toFixed(2)+')';c.lineWidth=1.2;for(const k of [1,.55]){c.beginPath();c.ellipse(x,y,26*u*k+2,17*u*k+1.5,0,0,TAU);c.stroke();}});return;}
  Object.assign(s,{loose:true,a,v:hard?150:210,hop:1});this.say('clack',s.x,s.y,{rate:.9+random()*.25});this.w.horde.loud(s.x,s.y,175,true);
 }
 // From above: the brace along his left forearm, the fork out in front, and his right hand on the pouch.
 wield(c,look,skin='#d5b28a'){
  const k=this.up,q=this.held?1-(1-this.charge)**2:0,tight=this.charge>=1&&this.held?sin(this.w.time*60)*.28:0,f=[mix(15,22,k),mix(-7,1,k)],elbow=[mix(5,8,k),mix(-12.5,-9.500,k)],a=mix(-.3,0,k),n=[-sin(a),cos(a)],tip=d=>[f[0]+cos(a)*2.4+n[0]*d*6.2,f[1]+sin(a)*2.4+n[1]*d*6.2];
  const spring=this.snap<.5?exp(-this.snap*9)*cos(this.snap*46)*8:0,rest=[f[0]-3.5+spring,f[1]+.4],pouch=[mix(rest[0],4.500,q)+tight,mix(rest[1],9.600,q)],busy=this.snap<.22&&!this.held;
  const limb=(l,f,w)=>{line(c,l,'#1c1713',w+1.5);line(c,l,f,w);};
  // Right arm, elbow out as it comes back.
  const hand=busy?[6,10]:pouch;limb([[-1,8.500],[mix(6,-5,q),mix(13,16.500,q)],hand],look.color,4.4);
  limb([[0,-8.500],elbow,[f[0]-3,f[1]-.6]],look.color,4.6);
  const back=[mix(1,1,k),mix(-12.500,-10,k)];line(c,[back,elbow,f],'#24160d',4.2);line(c,[back,elbow,f],'#9a6633',2.6);line(c,[[back[0]+1,back[1]-.7],[elbow[0],elbow[1]-.7]],'#d0a065',.8);
  const m=[mix(elbow[0],back[0],.55),mix(elbow[1],back[1],.55)];line(c,[[m[0]+.4,m[1]-3.100],[m[0]-.4,m[1]+3.100]],'#3a2215',2.4);
  dot(c,f[0]-1.500,f[1],2.7,'#1c1713');dot(c,f[0]-1.500,f[1],2.1,skin);
  for(const [col,w] of [['#24160d',4],['#a9723a',2.4]]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';const A=tip(-1),B=tip(1);c.beginPath();c.moveTo(...A);c.quadraticCurveTo(f[0]-2.6,f[1]-n[1]*3.400,f[0],f[1]);c.quadraticCurveTo(f[0]-2.6,f[1]+n[1]*3.400,...B);c.stroke();}
  for(const d of [-1,1]){const t=tip(d);line(c,[t,pouch],'#1d1311',1.9);line(c,[t,pouch],'#cf6a3c',1);dot(c,t[0],t[1],1.5,'#1d1311');}
  dot(c,pouch[0],pouch[1],2.9,'#2a1a10');dot(c,pouch[0],pouch[1],2.1,'#6b4329');if(!this.cool)dot(c,pouch[0]+.7,pouch[1]-.3,1.7,'#a9b0ae');
  if(!busy){dot(c,hand[0]-1.700,hand[1]+.6,2.5,'#1c1713');dot(c,hand[0]-1.700,hand[1]+.6,1.9,skin);}
 }
 ground(c){for(const s of this.stones)if(s.still||s.loose){const u=s.loose?Math.abs(sin(s.hop*Math.PI*2))*7*s.hop:0;c.globalAlpha=s.still?clamp((14-s.t)/3):1;dot(c,s.x+1,s.y+1.4,2,'#10161a88');dot(c,s.x,s.y-u,2.3,'#2c3232');dot(c,s.x-.2,s.y-u-.2,1.700,'#9aa19e');c.globalAlpha=1;}}
 air(c){for(const s of this.stones)if(!s.still&&!s.loose){const X=cos(s.a),Y=sin(s.a),z=7*(1-s.d/RANGE);dot(c,s.x+3,s.y+9,2,'#10161a66');const l=min(26,s.d);line(c,[[s.x-X*l,s.y-Y*l-z],[s.x,s.y-z]],'rgba(226,230,222,.34)',1.700);dot(c,s.x,s.y-z,2.800,'#2c3232');dot(c,s.x-.3,s.y-z-.4,2.100,'#b4bbb7');}}
 // A stone is the only thing out there catching any light, and so is the line he is looking along.
 light(n){
  for(const s of this.stones)if(!s.still)n.glow(s.x,s.y-(s.loose?0:6),s.loose?9:15,'#dfe6e4',s.loose?.12:.3);
  if(this.held){const p=this.w.g.player,a=this.w.look,k=this.charge;for(let i=0;i<5;i++){const d=46+i*24,on=clamp(k*5.5-i);if(on)n.glow(p.x+cos(a)*d,p.y+sin(a)*d,k>=1?5.5:4.5,k>=1?'#e8e86a':'#cfd6d2',on*(k>=1?.5:.3)*(1-i*.12));}}
 }
}
