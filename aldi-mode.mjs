const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export const ALDI_MODE={seconds:30,cooldown:30,flashSeconds:1,flashGap:.18,flashes:3};
export class AldiMode {
 constructor(saved=null,now=()=>Date.now()){
  this.now=now;this.lastWall=now();this.externalClock=false;
  this.remaining=clamp(Number.isFinite(saved?.remaining)?saved.remaining:0,0,30);this.cooldown=clamp(Number.isFinite(saved?.cooldown)?saved.cooldown:0,0,30);
  if(Number.isFinite(saved?.readyAt)){this.remaining=Number.isFinite(saved.activeUntil)?clamp((saved.activeUntil-this.lastWall)/1000,0,30):0;this.cooldown=this.remaining>0?0:clamp((saved.readyAt-this.lastWall)/1000,0,30);}
  this.active=this.remaining>0;
 }
 activate(){this.sync();if(this.active||this.cooldown>0)return false;this.active=true;this.remaining=30;this.cooldown=0;this.lastWall=this.now();return true;}
 advance(dt){let left=Math.max(0,dt);if(this.active){const used=Math.min(left,this.remaining);this.remaining-=used;left-=used;if(this.remaining<=1e-8){this.remaining=0;this.active=false;this.cooldown=30;}}if(!this.active)this.cooldown=Math.max(0,this.cooldown-left);if(this.cooldown<1e-8)this.cooldown=0;}
 tick(dt){if(!this.externalClock)this.advance(dt);}
 sync(time=this.now()){if(!this.externalClock)return;this.advance(Math.max(0,(time-this.lastWall)/1000));this.lastWall=time;}
 get age(){return this.active?30-this.remaining:Infinity;}
 get morph(){return this.active?smooth(this.age):smooth(this.cooldown-29);}
 snapshot(){this.sync();const time=this.now();return {remaining:this.remaining,cooldown:this.cooldown,activeUntil:this.active?time+this.remaining*1000:null,readyAt:this.active?time+(this.remaining+30)*1000:this.cooldown>0?time+this.cooldown*1000:null};}
}
const wobbling=new WeakMap();
export function aldiWobble(mode,speed,top,time,reducedMotion=false){
 if(!mode?.active||!(top>0)){if(mode)wobbling.delete(mode);return {dx:0,dy:0,angle:0};}
 const ratio=Math.abs(speed)/top;if(ratio>=.995)wobbling.set(mode,true);else if(ratio<.97)wobbling.delete(mode);
 if(reducedMotion||!wobbling.get(mode))return {dx:0,dy:0,angle:0};
 const strength=smooth((Math.abs(speed)/top-.97)/.025),wave=Math.sin(time*92)*.7+Math.sin(time*61)*.3;
 return {dx:0,dy:wave*2.1*strength,angle:Math.sin(time*77)*.008*strength};
}
export function aldiWarningFrame(mode,{vehicle,camera,width,height,reducedMotion=false,grow=1}){
 const cycle=ALDI_MODE.flashSeconds+ALDI_MODE.flashGap;
 if(!mode?.active||mode.age>=cycle*(ALDI_MODE.flashes-1)+ALDI_MODE.flashSeconds)return null;
 const flash=Math.floor(mode.age/cycle);if(!reducedMotion&&mode.age%cycle>=ALDI_MODE.flashSeconds)return null;
 return {x:width/2+(vehicle.x-camera.x)*camera.zoom,y:height/2+(vehicle.y-camera.y)*camera.zoom+12,radius:Math.min(174,width*.37,height*.26)/2*grow,flash};
}
export function drawAldiWarning(c,mode,options){
 const f=aldiWarningFrame(mode,options);if(!f)return null;
 c.save();c.translate(f.x,f.y);c.font='900 '+(Math.max(11,Math.min(15,f.radius*.18))*1.1)+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
 const chars=[...(options.text||'Aldi mode activated!')],widths=chars.map(t=>c.measureText(t).width+1.2),total=widths.reduce((a,b)=>a+b,0),scale=Math.min(1,(Math.PI-.25)*f.radius/total);let along=-total*scale/2;
 c.fillStyle=options.colour||'#ff354c';c.strokeStyle='#30171ede';c.lineWidth=3;c.lineJoin='round';
 for(let i=0;i<chars.length;i++){const w=widths[i]*scale,a=-Math.PI/2+(along+w/2)/f.radius;c.save();c.translate(Math.cos(a)*f.radius,Math.sin(a)*f.radius);c.rotate(a+Math.PI/2);c.strokeText(chars[i],0,0);c.fillText(chars[i],0,0);c.restore();along+=w;}c.restore();return f;
}
