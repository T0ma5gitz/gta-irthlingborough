// Dust, smoke, sparks, flames and flying bricks, by the lorry load.
import {UP} from './giant-legs.mjs?v=137';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
let soft=null;
// A cloud is a handful of soft blobs, not one: it has to have a shape to roll.
function clouds(){
 if(soft)return soft;soft={};
 const make=(name,light,dark,add=false)=>{soft[name]=[0,1,2].map(n=>{const q=canvas(96,96),c=q.getContext('2d');for(let i=0;i<9;i++){const a=i*2.4+n*1.7,r=i?10+(i*7+n*5)%17:0,x=48+Math.cos(a)*r,y=48+Math.sin(a)*r,s=19+(i*11+n*3)%11,g=c.createRadialGradient(x-s*.3,y-s*.35,1,x,y,s);g.addColorStop(0,light+(add?'cc':'d8'));g.addColorStop(.55,dark+(add?'66':'8c'));g.addColorStop(1,dark+'00');c.fillStyle=g;c.fillRect(0,0,96,96);}return q;});};
 make('dust','#efe0c2','#bda684');make('brick','#dcb59b','#9a6e58');make('smoke','#6c6a6e','#2f2d33');make('grey','#b9b7b5','#817f80');make('fire','#fff0a0','#ff7a1c',true);make('ember','#ffb04a','#e23a10',true);make('spray','#ffffff','#cfe8f0');make('steam','#ffffff','#e3e8ea');
 const q=canvas(128,128),c=q.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffe9a8dd');g.addColorStop(.6,'#ff9a3266');g.addColorStop(1,'#ff6a1000');c.fillStyle=g;c.fillRect(0,0,128,128);soft.glow=q;return soft;
}
export class GiantFX{
 constructor({random=Math.random,calm=false}={}){this.random=random;this.calm=calm;this.puffs=[];this.bits=[];this.sparks=[];this.rings=[];this.fires=[];this.glows=[];this.full=1;clouds();}
 r(a=1,b=0){return b+this.random()*(a-b);}
 get count(){return this.puffs.length+this.bits.length+this.sparks.length;}
 puff(kind,x,y,o={}){if(this.puffs.length>420)return;this.puffs.push({kind,n:this.random()*3|0,x,y,z:0,vx:0,vy:0,vz:0,r:30,grow:40,life:1.2,age:0,alpha:.8,a:this.random()*TAU,spin:this.r(.7,-.7),drag:1.8,...o});}
 bit(x,y,o={}){if(this.bits.length>260)return;this.bits.push({x,y,z:4,vx:0,vy:0,vz:200,s:7,a:this.random()*TAU,spin:this.r(16,-16),colour:'#a5765c',life:2.4,age:0,hops:0,...o});}
 spark(x,y,z,n=10,power=1,colour='#ffd86b'){for(let i=0;i<n&&this.sparks.length<240;i++){const a=this.random()*TAU,s=this.r(420,90)*power;this.sparks.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:this.r(460,60)*power,life:this.r(.75,.25),age:0,colour});}}
 ring(x,y,r,{life=.55,colour='#fff6df',width=26,from=40}={}){this.rings.push({x,y,r,from,life,age:0,colour,width});}
 glow(x,y,z,r,life=.35,alpha=1){this.glows.push({x,y,z,r,life,age:0,alpha});}
 // A low wall of dust, rolling outwards.
 roll(x,y,r,n,{kind='dust',speed=300,size=36,alpha=.75,life=1.3}={}){n=Math.round(n*this.full);for(let i=0;i<n;i++){const a=i/n*TAU+this.r(.3),s=speed*this.r(1.15,.7);this.puff(kind,x+Math.cos(a)*r,y+Math.sin(a)*r*.8,{vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8,vz:this.r(46,10),r:size*this.r(1.2,.7),grow:size*1.5,life:life*this.r(1.25,.75),alpha,drag:2.6});}}
 // Straight up, and then everywhere.
 column(x,y,n,{kind='dust',size=44,rise=260,wide=50,life=1.8,alpha=.8}={}){n=Math.round(n*this.full);for(let i=0;i<n;i++)this.puff(kind,x+this.r(wide,-wide),y+this.r(wide,-wide)*.6,{z:this.r(60),vx:this.r(90,-90),vy:this.r(50,-50),vz:rise*this.r(1.2,.35),r:size*this.r(1.25,.6),grow:size*1.1,life:life*this.r(1.3,.7),alpha,drag:1.5});}
 rubble(x,y,w,h,n,colours,power=1,from=null){n=Math.round(n*this.full);for(let i=0;i<n;i++){const u=x+this.r(w/2,-w/2),v=y+this.r(h/2,-h/2),a=from&&this.random()<.65?Math.atan2(v-from.y,u-from.x)+this.r(.6,-.6):this.random()*TAU,s=this.r(330,60)*power;this.bit(u,v,{z:this.r(60,5),vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:this.r(620,180)*power,s:this.random()<.16?this.r(26,14):this.r(11,4),colour:colours[this.random()*colours.length|0]});}}
 burn(x,y,{size=30,life=16,smoke=true,wide=40}={}){this.fires.push({x,y,size,life,age:0,next:0,smoke,wide,soot:0});if(this.fires.length>26)this.fires.shift();}
 // Petrol, mostly.
 boom(x,y,size=1){this.glow(x,y,30,230*size,.42,1);for(let i=0;i<14*size*this.full;i++){const a=this.random()*TAU,s=this.r(230,20)*size;this.puff(this.random()<.55?'fire':'ember',x,y,{z:this.r(40),vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:this.r(290,60)*size,r:this.r(40,18)*size,grow:66*size,life:this.r(.7,.32),alpha:1,add:true,drag:3});}this.column(x,y,8*size,{kind:'smoke',size:36*size,rise:270,wide:22*size,life:2.2,alpha:.72});this.spark(x,y,20,22*size,1.1*size);this.ring(x,y,190*size,{life:.4,width:16});}
 splash(x,y,size=1){for(let i=0;i<26*size*this.full;i++){const a=this.random()*TAU,s=this.r(260,40)*size;this.puff('spray',x+Math.cos(a)*50*size,y+Math.sin(a)*40*size,{vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7,vz:this.r(480,120)*size,r:this.r(26,10)*size,grow:24,life:this.r(1.1,.5),alpha:.85,heavy:720,drag:.8});}for(let i=0;i<3;i++)this.ring(x,y,(170+i*120)*size,{life:.9+i*.35,colour:'#eefcff88',width:7,from:60*size});}
 step(dt,view){
  for(const f of this.fires){f.age+=dt;if(f.x<view.left-200||f.x>view.right+200||f.y<view.top-200||f.y>view.bottom+500)continue;f.next-=dt;const k=clamp((f.life-f.age)/4);if(f.next<=0&&k>0){f.next=.07/this.full;if(this.random()<.85*k)this.puff(this.random()<.6?'fire':'ember',f.x+this.r(f.wide,-f.wide)*k,f.y+this.r(f.wide,-f.wide)*.5*k,{vz:this.r(150,60),vx:this.r(26,-12),r:f.size*this.r(.9,.45)*k,grow:-f.size*.25,life:this.r(.8,.4),alpha:.95,add:true,drag:.4});if(f.smoke&&this.random()<.42)this.puff('smoke',f.x+this.r(f.wide*.6,-f.wide*.6),f.y,{z:50,vz:this.r(190,120),vx:this.r(54,18),r:f.size*this.r(1.1,.7),grow:f.size*1.05,life:this.r(3.6,2.2),alpha:.5*(.35+.65*k),drag:.12});if(this.random()<.12)this.spark(f.x,f.y,30,2,.45,'#ffb14a');}}
  this.fires=this.fires.filter(f=>f.age<f.life);
  const keep=l=>{let n=0;for(const p of l)if(p.age<p.life)l[n++]=p;l.length=n;};
  for(const p of this.puffs){p.age+=dt;const k=Math.exp(-p.drag*dt);p.vx*=k;p.vy*=k;if(p.heavy)p.vz-=p.heavy*dt;else p.vz*=Math.exp(-p.drag*.55*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z=Math.max(0,p.z+p.vz*dt);p.r=Math.max(2,p.r+p.grow*dt*(1-p.age/p.life*.6));p.a+=p.spin*dt;}
  for(const b of this.bits){b.age+=dt;b.vz-=1050*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.a+=b.spin*dt;if(b.z<=0){b.z=0;if(b.hops<2&&b.vz<-120){b.hops++;b.vz*=-.36;b.vx*=.55;b.vy*=.55;b.spin*=.5;if(b.s>13)this.puff('dust',b.x,b.y,{r:12,grow:30,life:.5,alpha:.5});}else{b.vz=0;b.vx=b.vy=b.spin=0;b.life=Math.min(b.life,b.age+.9);}}}
  for(const s of this.sparks){s.age+=dt;s.vz-=760*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z=Math.max(0,s.z+s.vz*dt);}
  for(const r of this.rings)r.age+=dt;for(const g of this.glows)g.age+=dt;for(const l of [this.puffs,this.bits,this.sparks,this.rings,this.glows])keep(l);
 }
 // Along the ground, underneath everybody.
 drawGround(c){
  c.save();for(const r of this.rings){const u=r.age/r.life,k=1-(1-u)**3,R=r.from+(r.r-r.from)*k;c.globalAlpha=(1-u)*.75;c.strokeStyle=r.colour;c.lineWidth=Math.max(1,r.width*(1-u));c.beginPath();c.ellipse(r.x,r.y,R,R*.86,0,0,TAU);c.stroke();c.globalAlpha=(1-u)*.16;c.lineWidth=r.width*4*(1-u*.4);c.beginPath();c.ellipse(r.x,r.y,R*.9,R*.78,0,0,TAU);c.stroke();}
  for(const b of this.bits)if(b.z>3){c.globalAlpha=.28;c.fillStyle='#120d0a';c.fillRect(b.x-b.s*.5+b.z*.12,b.y-b.s*.3+b.z*.12,b.s,b.s*.6);}c.restore();
 }
 // low: the dust round his ankles. high: whatever has got above his knees.
 draw(c,low){
  const S=clouds();c.save();const m=c.getTransform();
  for(const p of this.puffs){if((p.z<130)!==low)continue;const u=p.age/p.life,a=p.alpha*Math.min(1,u*9)*(1-u)**(p.add?.7:1.25);if(a<.02)continue;c.globalAlpha=a;c.globalCompositeOperation=p.add?'lighter':'source-over';const s=Math.sin(p.a)*.25,R=p.r;c.setTransform(m.a*Math.cos(s),m.a*Math.sin(s),-m.d*Math.sin(s),m.d*Math.cos(s),m.a*p.x+m.e,m.d*(p.y-p.z*UP)+m.f);c.drawImage(S[p.kind][p.n],-R,-R,R*2,R*2);}
  c.setTransform(m);c.globalCompositeOperation='source-over';c.globalAlpha=1;
  if(low)for(const b of this.bits){const f=clamp((b.life-b.age)/.5);c.globalAlpha=f;const C=Math.cos(b.a),D=Math.sin(b.a),s=b.s*(1+b.z/900);c.setTransform(m.a*C,m.a*D,-m.d*D,m.d*C,m.a*b.x+m.e,m.d*(b.y-b.z*UP)+m.f);c.fillStyle=b.colour;c.fillRect(-s/2,-s*.32,s,s*.64);c.fillStyle='#ffffff30';c.fillRect(-s/2,-s*.32,s,s*.16);}
  c.setTransform(m);
  if(!low){c.globalCompositeOperation='lighter';c.lineCap='round';for(const s of this.sparks){const u=s.age/s.life;c.globalAlpha=1-u;c.strokeStyle=s.colour;c.lineWidth=4*(1-u)+1;c.beginPath();const x=s.x,y=s.y-s.z*UP;c.moveTo(x,y);c.lineTo(x-s.vx*.035,y-(s.vy-s.vz*UP)*.035);c.stroke();}
   for(const g of this.glows){const u=g.age/g.life;c.globalAlpha=(1-u)**1.6*g.alpha;const R=g.r*(.7+.5*u);c.drawImage(S.glow,g.x-R,g.y-g.z*UP-R,R*2,R*2);}}
  c.restore();
 }
}
