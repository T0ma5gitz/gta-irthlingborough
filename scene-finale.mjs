// The two pictures the big night is remembered for: every light in
// Irthlingborough going out, and one very large button.
import {roads} from './terrain.mjs?v=128';
import {BUILDINGS} from './borough-layout.mjs?v=128';
import {PLACES} from './east-places.mjs?v=128';
const TAU=Math.PI*2,W=12000,H=7200,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
const inside=(x,y,b,p=60)=>x>b.x-p&&x<b.x+b.w+p&&y>b.y-p&&y<b.y+b.h+p;
// In the order Isaac loses them.
export const STAGES=[
 {id:'power',at:[9650,2040]},{id:'pod',at:[11220,3400]},{id:'north',at:[9900,700]},{id:'east',at:[6500,2100]},{id:'works',at:[6700,4600]},
 {id:'high',at:[4350,1900],loud:true},{id:'west',at:[2600,1500]},{id:'home',at:[3000,4300]},{id:'lakes',at:[3400,6300]},{id:'river',at:[9900,4500]},{id:'prison',at:[9540,6420],last:true}
];
function zone(x,y){
 for(const id of ['prison','power','pod'])if(inside(x,y,PLACES.find(p=>p.id===id).area||PLACES.find(p=>p.id===id)))return id;
 if(x>7850)return y<1500?'north':'river';if(y>5750)return 'lakes';if(x>5450)return y<3450?'east':'works';if(x>3650&&y<2950)return 'high';if(y<3000)return 'west';return 'home';
}
const FAIRY=['#ff5d5d','#ffd257','#63e08a','#6cb6ff','#ff8fd0','#ffb35a'];
let lamps=null;
function lights(){
 if(lamps)return lamps;lamps=Object.fromEntries(STAGES.map(s=>[s.id,[]]));let n=0;const add=(x,y,r,k,a=1)=>lamps[zone(x,y)].push({x,y,r,k,a,n:n++});
 for(const r of roads){let left=90;for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],l=Math.hypot(b.x-a.x,b.y-a.y);while(left<l){const f=left/l;add(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,(r.width||130)<90?70:128,r.width<90?'#ffdf9e':'#ffbf6b',.72);left+=265;}left-=l;}}
 for(const [i,b] of BUILDINGS.entries()){if(!b.w)continue;const big=b.w*b.h>70000;for(let u=.2;u<1;u+=big?.2:.3)add(b.x+b.w*u,b.y+b.h*.86,big?120:86,rnd(i+u)>.3?'#ffc877':'#ffe2ac',.62);
  // Everybody's Christmas lights, along the gutter.
  const m=Math.max(4,Math.round(b.w/46));for(let k=0;k<=m;k++)add(b.x+b.w*k/m,b.y+b.h*.3+Math.sin(k/m*Math.PI*3)*12,44,FAIRY[(k+i)%6],1);}
 for(let k=0;k<96;k++){const x=3720+k*12.6,row=k%3;add(x,1540+row*190+Math.sin(k*.6)*22,40,FAIRY[k%6],.7);}
 const place=id=>{const p=PLACES.find(p=>p.id===id);return p.area||p;};
 for(const [id,rows,cols,k,r] of [['power',4,4,'#dcecff',110],['pod',9,3,'#dfeaff',150],['prison',3,4,'#e9f2ff',120],['stop',3,8,'#eaf4ff',130],['scrap',3,4,'#ffc98a',120],['boat',3,4,'#ffd392',105],['trees',4,5,'#ffcf7d',110]]){const p=place(id);if(!p)continue;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){if(['power','prison'].includes(id)&&!i&&!j){const n=id==='prison'?30:20;for(let q=0;q<n;q++){const f=q/n*2*(p.w+p.h),e=f<p.w?[f,0]:f<p.w+p.h?[p.w,f-p.w]:f<2*p.w+p.h?[2*p.w+p.h-f,p.h]:[0,2*(p.w+p.h)-f];add(p.x+40+e[0]*.94,p.y+40+e[1]*.92,q%5?70:190,k,1);}}const x=p.x+p.w*(i+.5)/cols+(rnd(i*7+j)-.5)*60,y=p.y+p.h*(j+.5)/rows+(rnd(i+j*9)-.5)*60;add(x,y,r,k,.85);if(id==='trees'||id==='stop')for(let q=0;q<4;q++)add(x-50+q*36,y+20,42,FAIRY[(i+q+j)%6]);}}
 for(let k=0;k<22;k++){const f=k/21;for(const s of [-1,1])add(8040+f*1040,995-f*96+s*78,60,'#ffd49a',.8);}
 return lamps;
}
export class DarkScene{
 constructor(layer){this.l=layer;this.t=0;this.map=new Image();this.map.src='assets/winter-overview.jpg?v=112';this.map.decoding='async';this.sheets=null;this.focus=null;
  let at=1.9;this.plan=STAGES.map((s,i)=>{const o={...s,out:at};at+=s.last?0:i<4?.62:i<8?.5:i<9?.45:1.75;return o;});this.end=this.plan.at(-1).out;this.gone=0;}
 // Painted once at the size of the screen, then only ever faded.
 build(w,h){
  const k=Math.min(2,this.l.k||1),q=.16*Math.max(1,Math.min(1.6,k)),make=()=>{const c=document.createElement('canvas');c.width=Math.round(W*q/2);c.height=Math.round(H*q/2);return c;},s=q/2;
  const base=make(),c=base.getContext('2d');c.drawImage(this.map,0,0,base.width,base.height);c.fillStyle='#dfe9f6';c.globalAlpha=.3;c.fillRect(0,0,base.width,base.height);c.globalAlpha=1;c.globalCompositeOperation='multiply';c.fillStyle='#4d629c';c.fillRect(0,0,base.width,base.height);c.globalCompositeOperation='source-over';
  const lit={};for(const st of this.plan){const m=make(),x=m.getContext('2d');x.globalCompositeOperation='lighter';for(const p of lights()[st.id]){const u=p.x*s,v=p.y*s,r=p.r*s*1.7,g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,p.k+'d0');g.addColorStop(.28,p.k+'5c');g.addColorStop(1,p.k+'00');x.globalAlpha=p.a;x.fillStyle=g;x.beginPath();x.arc(u,v,r,0,TAU);x.fill();x.globalAlpha=1;const tiny=p.r<50;x.fillStyle=tiny?p.k:'#fff6dc';x.beginPath();x.arc(u,v,Math.max(.75,(tiny?15:9)*s),0,TAU);x.fill();}lit[st.id]=m;}
  this.sheets={base,lit};
 }
 step(dt){
  if(!this.map.complete||!this.map.naturalWidth){this.wait=(this.wait||0)+dt;if(this.wait<4)return;this.l.finish();return;}
  if(!this.sheets)this.build(this.l.w,this.l.h);this.t+=dt;const t=this.t;
  while(this.gone<this.plan.length&&t>=this.plan[this.gone].out){const s=this.plan[this.gone++];this.l.sound.play('gridThud',{rate:s.last?.66:1.06-this.gone*.022,level:s.last?1.5:s.loud?1.15:.92});if(s.last)this.l.sound.play('powerDown',{level:.7});this.jolt=s.last?1:s.loud?.7:.45;}
  this.jolt=Math.max(0,(this.jolt||0)-dt*3.4);this.l.fade(t<.8?1-t/.8:t>this.end+1.35?clamp((t-this.end-1.35)/.9):0);if(t>this.end+2.5)this.l.finish();
 }
 // The whole borough where it fits; on a tall screen, follow the dark across it.
 view(w,h){
  const fit=Math.min(w/W,h/H),tall=w/h<1.15,k0=tall?Math.min(h*.86/H,w/4600):fit*1.02,push=1+.05*ease(this.t/this.end),k=k0*push;let x=W/2,y=H/2;
  if(tall){const n=clamp(this.gone,0,this.plan.length-1),to=this.plan[n].at,half=w/2/k;const want=clamp(to[0],half-300,W-half+300);this.focus=this.focus==null?want:this.focus+(want-this.focus)*.045;x=this.focus;}
  return {k,x,y};
 }
 draw(c,w,h){
  if(!this.sheets)return;const t=this.t,v=this.view(w,h),j=this.l.reduced()?0:(this.jolt||0)*4;c.fillStyle='#02040a';c.fillRect(0,0,w,h);c.save();c.translate(w/2+Math.sin(t*90)*j,h/2+Math.cos(t*77)*j);c.scale(v.k,v.k);c.translate(-v.x,-v.y);
  const all=this.gone/this.plan.length;c.globalAlpha=1-.6*ease(all);c.drawImage(this.sheets.base,0,0,W,H);c.globalCompositeOperation='lighter';
  for(const s of this.plan){const u=t-s.out;let a=u<-.16?.92+.08*Math.sin(t*2+s.at[0]):u<0?(Math.floor(u*38)%2?.25:1):u<.05?1.0:u<.34?(1-u/.34)**2*.5:0;if(a>.01){c.globalAlpha=Math.min(1,a);c.drawImage(this.sheets.lit[s.id],0,0,W,H);}
   if(u>=0&&u<.5){const f=u/.5,r=700+f*900,g=c.createRadialGradient(s.at[0],s.at[1],0,s.at[0],s.at[1],r);g.addColorStop(0,`rgba(190,214,255,${.3*(1-f)})`);g.addColorStop(1,'rgba(150,180,255,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(s.at[0]-r,s.at[1]-r,r*2,r*2);}}
  c.restore();{const l=w/2-v.x*v.k,r=l+W*v.k;for(const [a,b] of [[l,1],[r,-1]]){const e=c.createLinearGradient(a,0,a+b*70,0);e.addColorStop(0,'#02040a');e.addColorStop(1,'rgba(2,4,10,0)');c.fillStyle=e;c.fillRect(Math.min(a,a+b*70),0,70,h);}}const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.55,w/2,h/2,Math.max(w,h)*.72);g.addColorStop(0,'rgba(2,3,10,0)');g.addColorStop(1,'rgba(2,3,10,.6)');c.fillStyle=g;c.fillRect(0,0,w,h);
 }
}
// Everything has stopped. Nothing starts again until this is pressed.
export class DetonateScene{
 constructor(layer){this.l=layer;this.t=0;this.beat=.2;layer.act('DETONATE');}
 canSkip(){return false;}
 step(dt){this.t+=dt;this.beat-=dt;if(this.beat<=0){this.beat=1.02;this.l.sound.play('heartbeat',{level:.9});}if(this.away){this.away+=dt;if(this.away>.14)this.l.finish();}}
 action(){if(this.away||this.t<.3)return;this.away=.001;this.l.act('');this.l.sound.play('click',{level:1.3,rate:.7});}
 draw(c,w,h){const k=.5+.5*Math.cos(this.t*TAU/1.02),g=c.createRadialGradient(w/2,h*.46,Math.min(w,h)*.26,w/2,h*.46,Math.max(w,h)*.7);g.addColorStop(0,'rgba(20,4,10,0)');g.addColorStop(1,`rgba(${30+50*k},4,12,${.62+.12*k})`);c.fillStyle=g;c.fillRect(0,0,w,h);if(this.away){c.fillStyle=`rgba(255,255,255,${clamp(this.away/.14)})`;c.fillRect(0,0,w,h);}}
}
