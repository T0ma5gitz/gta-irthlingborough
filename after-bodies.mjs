// What they look like, from straight above. Nothing in here knows what it is doing.
import {puff} from './after-life.mjs?v=177';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),ramp=(t,a,b)=>ease(clamp((t-a)/(b-a)));
export const rnd=n=>{const s=sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s);};
export const dot=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill();};
export const box=(c,x,y,w,h,f,r=2,s)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();if(s){c.strokeStyle=s;c.lineWidth=1;c.stroke();}};
export const line=(c,p,f,w)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();};
const arm=(c,p,f,skin,w=4.6,ink='#1c1912')=>{line(c,p,ink,w+1.5);line(c,p,f,w);const e=p[p.length-1],q=p[p.length-2],a=Math.atan2(e[1]-q[1],e[0]-q[0]);for(const d of [-.6,0,.6])line(c,[e,[e[0]+cos(a+d)*3.6,e[1]+sin(a+d)*3.6]],skin,1.3);dot(c,e[0],e[1],2.5,skin);};
export const glow=(c,x,y,r,col,k)=>puff(c,col,x,y,r,k);
// Whatever gives off light is remembered, and handed over once everything is drawn.
let lights=[];const lit=(c,x,y,r,k)=>{const m=c.getTransform();lights.push([m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,r*Math.hypot(m.a,m.b),k]);};
export const takeLights=m=>{const l=lights.map(([x,y,r,k])=>({x:(x-m.e)/m.a,y:(y-m.f)/m.d,r:r/m.a,k}));lights=[];return l;};
export const blobby=(c,x,y,r,seed,n=14,j=.3,wob=0)=>{c.beginPath();const P=[];for(let i=0;i<n;i++){const a=i/n*TAU,q=r*(1+(rnd(seed+i)-.5)*j*2+(wob?sin(wob+i*1.7)*.03:0));P.push([x+cos(a)*q,y+sin(a)*q]);}for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?0:c.moveTo((P[n-1][0]+a[0])/2,(P[n-1][1]+a[1])/2);c.quadraticCurveTo(a[0],a[1],m[0],m[1]);}c.closePath();};
// Thrown goop: one body, long runs out of it. No round droplets.
export const gob=(c,x,y,r,seed,o)=>{const a=rnd(seed)*TAU,n=3+Math.floor(rnd(seed+1)*3);c.beginPath();c.arc(x,y,r*.58+o,0,TAU);for(let i=0;i<n;i++){const t=a+i/n*TAU+rnd(seed+i*3)*.8,d=r*(.38+rnd(seed+i*7)*.42),q=r*(.22+rnd(seed+i*5)*.24);c.moveTo(x+cos(t)*d+q+o,y+sin(t)*d);c.arc(x+cos(t)*d,y+sin(t)*d,q+o,0,TAU);}c.fill();};
export function splat(c,x,y,r,seed,k=1){if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);
 if(r<16){c.rotate(rnd(seed)*TAU);c.scale(1.15+rnd(seed+2)*.45,1);for(const [f,o] of [['#6f690b',1.1],['#d8d019',0]]){c.fillStyle=f;blobby(c,0,0,r*.86+o,seed,9,.42);c.fill();}c.restore();return;}
 const n=r<12?10:r<30?14:24,sm=r<30?.14:.04,P=[];for(let i=0;i<n;i++){const a=i/n*TAU+(rnd(seed*5+i)-.5)*(r<30?.34:.16),q=i%2?.52+sm+rnd(seed*7+i)*.14:rnd(seed+i)<(r<30?.3:.4)?1+rnd(seed*3+i)*.5:.72+sm*.6+rnd(seed*3+i)*.16;P.push([a,q*r]);}
 const shape=d=>{c.beginPath();for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],z=P[(i+n-1)%n],g=q=>[cos(q[0])*(q[1]-d),sin(q[0])*(q[1]-d)],A=g(a),B=g(b),Z=g(z);if(!i)c.moveTo((Z[0]+A[0])/2,(Z[1]+A[1])/2);c.quadraticCurveTo(A[0],A[1],(A[0]+B[0])/2,(A[1]+B[1])/2);}c.closePath();};
 shape(0);c.fillStyle='#6f690b';c.fill();c.save();c.translate(-r*.02,-r*.03);shape(r*.05+.8);c.fillStyle='#ded61a';c.fill();c.restore();c.strokeStyle='#faf7a4';c.lineWidth=Math.max(.9,r*.055);c.lineCap='round';for(const [u,v,q] of [[3.400,4.300,.36],[4.600,4.800,.37],[2.100,2.400,.3]]){c.beginPath();c.arc(-r*.03,-r*.03,r*q,u,v);c.stroke();}if(r>7)lit(c,0,0,r*1.4,r>30?.13:.07);c.restore();}
// Goop in the air: lumps with a tail, thrown out, pulled down, and a smear where each one lands.
// kind 0 goop, 1 rags, 2 a fine wet spray that never reaches the ground.
export function spray(c,x,y,u,n,seed,o={}){
 if(u<0)return;const {speed=90,up=120,g=260,size=3,dir=0,span=TAU,keep=3,kind=0,col,pool=0}=o;
 for(let i=0;i<n;i++){const a=dir+(rnd(seed+i*3.1)-.5)*span,v=speed*(.25+rnd(seed+i*5.7)*.9),w=up*(.35+rnd(seed+i*7.3)*.9),T=2*w/g,s=size*(.45+rnd(seed+i*9.1)*1.1),t=Math.min(u,T),d=v*t*(1-.12*t),X=x+cos(a)*d,Y=y+sin(a)*d,z=w*t-g*t*t/2;
  if(kind===2){const q=u/T;if(q<1){c.globalAlpha=(1-q)*.8;line(c,[[X,Y-z],[X-cos(a)*s*2.4,Y-sin(a)*s*2.4-z]],'#f3ec2c',s*.5);c.globalAlpha=1;}continue;}
  if(u<T){const vz=w-g*t,tx=cos(a)*v*.06,ty=sin(a)*v*.06-vz*.06;c.globalAlpha=.3;c.fillStyle='#10161a';c.beginPath();c.ellipse(X+2,Y+3,s*1.1,s*.7,a,0,TAU);c.fill();c.globalAlpha=1;
   if(kind===1){c.save();c.translate(X,Y-z);c.rotate(u*(6+i%5)+i);c.fillStyle=col?col[i%col.length]:'#d9d5c2';c.beginPath();c.moveTo(-s,-s*.7);c.lineTo(s*.8,-s*.9);c.lineTo(s*.5,s*.1);c.lineTo(s,s*.8);c.lineTo(-s*.7,s*.6);c.fill();c.restore();}
   else{line(c,[[X-tx,Y-z-ty],[X,Y-z]],'#6f690b',s*1.05);dot(c,X,Y-z,s*1.1,'#6f690b');line(c,[[X-tx,Y-z-ty],[X,Y-z]],'#ded61a',s*.6);dot(c,X,Y-z,s*.78,'#ded61a');line(c,[[X-s*.3,Y-z-s*.3],[X-s*.2,Y-z-s*.32]],'#faf7a4',s*.45);if(i%4===0)lit(c,X,Y-z,s*5,.22);}}
  else{const q=1-clamp((u-T-keep)/1.2);if(q<=0||(!kind&&Math.hypot(X-x,Y-y)<pool))continue;c.globalAlpha=q;if(kind===1){c.save();c.translate(X,Y);c.rotate(i);c.fillStyle=col?col[i%col.length]:'#d9d5c2';c.fillRect(-s*.8,-s*.6,s*1.6,s*1.1);c.restore();}
   else{const k=ramp(u,T,T+.12),l=s*(1.5+rnd(i+seed)*1.5)*k;c.save();c.translate(X,Y);c.rotate(a);c.fillStyle='#6f690b';c.beginPath();c.moveTo(-l,0);c.quadraticCurveTo(-l*.3,-s*1.1,l*.7,-s*.9*k);c.quadraticCurveTo(l*1.5,0,l*.8,s*.8*k);c.quadraticCurveTo(-l*.2,s*1.2,-l,0);c.fill();c.fillStyle='#d2ca17';c.beginPath();c.moveTo(-l*.7,0);c.quadraticCurveTo(-l*.2,-s*.8,l*.6,-s*.55*k);c.quadraticCurveTo(l*1.1,0,l*.6,s*.5*k);c.quadraticCurveTo(-l*.1,s*.8,-l*.7,0);c.fill();c.restore();}c.globalAlpha=1;}
 }
}
// What hangs about afterwards.
export const mist=(c,x,y,u,len,r,n,seed,col='214,206,60',k=.3)=>{if(u<0||u>len)return;const q=u/len;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(seed+i),d=r*(.15+rnd(seed*3+i)*.6)*(1-Math.pow(1-q,3));glow(c,x+cos(a)*d,y+sin(a)*d-q*9,r*(.3+q*.45),col,k*(1-q)*Math.min(1,u*9));}};
export const dust=(c,x,y,u,n,r,seed)=>{for(let i=0;i<n;i++){const a=i/n*TAU+rnd(seed+i),q=u/(.6+rnd(seed+i*2)*.4);if(q>0&&q<1)glow(c,x+cos(a)*r*(.6+q*.7),y+sin(a)*r*(.6+q*.7),7+q*16,'176,170,140',.42*(1-q));}};
// Three nails, one swipe.
export function slash(c,x,y,a,u,r=17){if(u<0||u>.24)return;const q=clamp(u/.09),k=1-clamp((u-.1)/.14);c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=k;for(const d of [-4,0,4]){const P=[];for(let i=0;i<=8;i++){const t=i/8*q;P.push([mix(-r,r,t),d+sin(t*Math.PI)*-6]);}line(c,P,'#7d0f0a',2.4);line(c,P,'#ffe9c9',.9);}c.restore();}
export const blood=(c,x,y,u,n,seed,dir)=>{for(let i=0;i<n;i++){const a=dir+(rnd(seed+i)-.5)*2,v=(34+rnd(seed+i*3)*62),t=Math.min(u,.32);if(u<0)continue;const q=1-clamp((u-1.6)/1);c.globalAlpha=q;const X=x+cos(a)*v*t,Y=y+sin(a)*v*t-(u<.32?sin(u/.32*Math.PI)*7:0),s=.8+rnd(seed+i*5)*1.5;line(c,[[X-cos(a)*s*1.6,Y-sin(a)*s*1.6],[X,Y]],'#8e1510',s*1.5);}c.globalAlpha=1;};
const eyes=(c,x,gap,r=1.35,k=.5)=>{for(const s of [-1,1]){dot(c,x,s*gap,r+.7,'#4d4309');dot(c,x,s*gap,r,'#f4ec22');lit(c,x,s*gap,5.5,k*.8);}};

const PEOPLE=[{coat:'#4d6672',ink:'#25323a',hair:'#5b4636',trim:'#3f4658',skin:'#dcc08f'},{coat:'#8a6076',ink:'#42293a',hair:'#8d8a80',trim:'#5a5148',skin:'#e3cba0',long:1},{coat:'#d4772c',ink:'#6b3710',hair:'#26211f',trim:'#3a3f49',skin:'#a67f51',vis:1},{coat:'#6b7350',ink:'#31361f',hair:'#9a7440',trim:'#413a33',skin:'#dcc08f'},{coat:'#5d5347',ink:'#241d16',hair:'#3a2c20',trim:'#332c26',skin:'#cdb170',hat:'#8d7a3a'},{coat:'#4b4f52',ink:'#1c2022',hair:'#2b2622',trim:'#2a2724',skin:'#d3b878',hat:'#6f6f64'}];
// Bent forward, one good leg, arms that have stopped helping.
export function shambler(c,p){
 const k=PEOPLE[p.who||0],w=p.walk,step=sin(w),reach=p.reach||0,j=p.jit||0;c.save();c.translate(p.x,p.y);c.scale(1.12,1.12);dot(c,4,6,12.5,'#10161a66');c.rotate(p.a+step*.1);
 c.save();c.rotate(-.07);box(c,-7,-9-step*3.4,13,6,k.trim,3,'#1c1912');c.restore();c.save();c.translate(-5,3);c.rotate(.42);box(c,-8+Math.max(0,step)*2.4,0,13,6,k.trim,3,'#1c1912');c.restore();
 arm(c,[[0,9],[mix(5,8,reach),13-step],[mix(9,18,reach),mix(11,6,reach)+step*1.6]],k.coat,k.skin);
 box(c,-10,-10.5,17,21,k.coat,7,k.ink);c.save();c.beginPath();c.roundRect(-10,-10.5,17,21,7);c.clip();dot(c,-5,-1,8.5,'#ffffff14');line(c,[[-9,0],[3,0]],k.ink,1);if(k.vis)for(const y of [-6.5,6.5])line(c,[[-10,y],[8,y]],'#d9dcc8',2.4);c.fillStyle='#0d100840';c.fillRect(-10,4,18,8);c.restore();
 arm(c,[[1,-9],[mix(8,10,reach),-13+step],[mix(15,20,reach),mix(-9,-5,reach)-step*2]],k.coat,k.skin);
 c.save();c.translate(8+reach*2.5+step*.5,1.4);c.rotate(j+step*.13+.12);if(k.long){c.fillStyle=k.hair;c.beginPath();c.ellipse(-3,0,7.5,7.6,0,0,TAU);c.fill();}dot(c,0,0,7.3,'#1c1912');dot(c,0,0,6.6,k.skin);eyes(c,4.5,2.8);line(c,[[5.2,0],[7,0]],'#8f7a45',1.300);dot(c,-1.3,-.3,5.3,k.hair);line(c,[[-4,-3],[-1,-4]],'#ffffff22',1.4);if(k.hat){dot(c,-1,0,7.200,'#1c1912');dot(c,-1,0,6.300,k.hat);line(c,[[-6.500,0],[4,0]],'#ffffff26',1.600);line(c,[[-5,-4],[0,-5]],'#ffffff30',1.100);box(c,3.600,-2,3.200,4,'#3a382f',1);}c.restore();c.restore();
 if(p.breath!==undefined){const u=(p.breath*.45)%1;if(u<.6)glow(c,p.x+cos(p.a)*(16+u*18),p.y+sin(p.a)*(16+u*18),4+u*10,'206,214,186',.4*(1-u/.6));}
}
const TORN=[{coat:'#49536e',ink:'#1f2434',hair:'#4d3a2c',skin:'#c5ad4c'},{coat:'#7b3a34',ink:'#3a1614',hair:'#2b2624',skin:'#a8964a'},{coat:'#4f5b45',ink:'#242b1d',hair:'#6b5436',skin:'#c5ad4c'},{coat:'#5b5560',ink:'#2a2630',hair:'#2b2624',skin:'#b7a24a'}];
// Everything pulling forwards, something pulling back.
export function runner(c,p){
 const k=TORN[p.who||0],w=p.walk,s=sin(w),pull=p.pull||0;c.save();c.translate(p.x,p.y);c.scale(1.12,1.12);dot(c,3,6,13,'#10161a66');c.rotate(p.a+s*.13);
 box(c,-13-s*6,-8.5,15,6,'#2f3138',3,'#17150f');box(c,-13+s*6,2.5,15,6,'#2f3138',3,'#17150f');box(c,-15-s*6,-8.2,5,5.4,'#a13c34',2);box(c,-15+s*6,2.8,5,5.4,'#a13c34',2);
 let A=[[0,9],[9,13+s*2],[19+s*4-pull*2,8+s*3]],B=[[0,-9],[9,-13+s*2],[20-s*4-pull*2,-7+s*3]];
 if(p.claw!==undefined){const m=(u,d)=>{const q=((u%1)+1)%1,h=q<.45?ramp(q,0,.45)*-1:q<.62?-1+ramp(q,.45,.62)*2.2:1.2-ramp(q,.62,1)*1.2;return [[0,d*9],[9-Math.max(0,-h)*7,d*(14+Math.max(0,-h)*6)],[17-Math.max(0,-h)*13+Math.max(0,h)*7,d*(9-h*11+Math.max(0,-h)*7)]];};A=m(p.claw,1);B=m(p.claw+.5,-1);}arm(c,A,k.skin,k.skin,4.2);line(c,A.slice(0,2),k.coat,4.8);line(c,[[6,11.500],A[2]],'#f3ec2c',1);
 box(c,-10-pull*1.5,-9.5,18+pull*1.5,19,k.coat,7,k.ink);c.save();c.beginPath();c.roundRect(-11,-9.5,19,19,7);c.clip();c.fillStyle=k.skin;c.beginPath();c.moveTo(-7,-3);c.lineTo(-3,-6);c.lineTo(1,-2);c.lineTo(-1,4);c.lineTo(-6,3);c.fill();line(c,[[-6,-2],[-3,-1],[0,-3]],'#f3ec2c',1);line(c,[[-3,-1],[-2,3]],'#f3ec2c',1);c.fillStyle='#0d100840';c.fillRect(-11,4,20,8);c.restore();
 arm(c,B,k.skin,k.skin,4.2);line(c,B.slice(0,2),k.coat,4.8);line(c,[[6,-11.500],B[2]],'#f3ec2c',1);
 c.save();c.translate(10+pull*1.3,-s*.8);c.rotate(s*.16);dot(c,0,0,7.3,'#1c1912');dot(c,0,0,6.6,k.skin);c.fillStyle='#35150f';c.beginPath();c.ellipse(5.7,0,1.8,2.9,0,0,TAU);c.fill();eyes(c,4,3.1,1.5,.6);
 c.fillStyle=k.hair;c.beginPath();c.moveTo(-6,-2);c.quadraticCurveTo(-5,-7,1,-6);c.lineTo(0,-3);c.lineTo(-2.5,-2.5);c.fill();c.beginPath();c.moveTo(-6,1);c.lineTo(-2,1.5);c.lineTo(0,4);c.lineTo(-1.5,6);c.quadraticCurveTo(-5.5,5,-6,1);c.fill();
 line(c,[[-5,-.5],[-2,-.7],[.5,1],[2.500,.2]],'#f3ec2c',.9);line(c,[[.5,1],[.6,3.400]],'#f3ec2c',.8);for(const [x,y,r] of [[1.500,-3,1.300],[2.600,2.700,1]]){dot(c,x,y,r+.4,'#7b6b16');dot(c,x-.1,y-.1,r,'#e0d44a');}c.restore();lit(c,6,0,17,.17);c.restore();
}
// Hospital gown, hair in her face. `bow` folds her over, `up` turns the face to the sky.
export function screamer(c,p){
 const w=p.walk||0,s=p.still?0:sin(w),bow=p.bow||0,up=p.up||0,Y='#e3da1b',K='#565004',G='#a9b9ad',H='#1d1a17';c.save();c.translate(p.x,p.y);c.scale(1.16,1.16);dot(c,4,6,12,'#10161a66');c.rotate(p.a);
 box(c,-5+s*4,-6.5,13,4.6,Y,2.3,K);c.save();c.translate(-6,3.5);c.rotate(.26);box(c,-14,-1,16,4.4,Y,2.2,K);c.restore();
 const sp=bow*3-up*2,h=p.open||0;for(const d of [-1,1])arm(c,[[sp,d*8.5],[1-h*4+sp,d*(11.5+h*5)],[mix(4,-4,h)+s*d*1.2,d*mix(11,21,h)]],Y,Y,3.2,K);
 c.fillStyle=G;c.strokeStyle='#3f4a42';c.lineWidth=1.1;c.beginPath();c.moveTo(4+sp,-9);c.quadraticCurveTo(8+sp,0,4+sp,9);for(const q of [[-3,9.5],[-9,8],[-8,5.5],[-12,4],[-9.5,1],[-12.5,-1],[-9,-4],[-11,-7],[-3,-9.5]])c.lineTo(q[0]+(q[0]>-4?sp:0),q[1]);c.closePath();c.fill();c.stroke();c.save();c.clip();
 for(const q of [[[-8,-7],[-3,-8],[-2,-4],[-6,-3]],[[-5,4],[0,3],[1,8],[-4,9]],[[-10,0],[-7,-1],[-6,2],[-9,3]]]){c.fillStyle=Y;c.strokeStyle='#3f4a42';c.beginPath();q.forEach((v,i)=>i?c.lineTo(v[0]+sp*.5,v[1]):c.moveTo(v[0]+sp*.5,v[1]));c.closePath();c.fill();c.stroke();}line(c,[[-4,4.800],[-.5,4.200]],'#8d840a',.8);line(c,[[-4,6.600],[0,6]],'#8d840a',.8);c.fillStyle='#16201a30';c.fillRect(-14,4,30,8);c.restore();
 // Hair: over her face when her head hangs, down her back when it goes up.
 const hx=mix(mix(6,13,bow),0,up),hang=(1-up)*(1+bow*.5),L=[-5.400,-4,-2.700,-1.300,0,1.400,2.700,4.100,5.300];
 c.save();c.translate(hx,0);if(up>.3)L.forEach((y,i)=>{const l=(11+rnd(i+3)*7)*up;line(c,[[-3,y],[-3-l*.5,y*1.160+sin(w*.7+i)*.7],[-3-l,y*1.250+sin(w*.7+i*2)*1.300]],H,1.900-(i%3)*.4);});
 dot(c,0,0,6.800,'#0b0a08');dot(c,0,0,6.100,up>.45?Y:H);
 if(up<.45){for(const y of [-2.500,2.500]){dot(c,5.600,y,1.600,'#4d4309');dot(c,5.700,y,1.150,'#fbf75a');lit(c,6,y,7,.5);}
  L.forEach((y,i)=>{if(i===2||i===6)return;const l=(6+rnd(i+3)*5)*hang;line(c,[[1,y*.800],[4+l*.4,y*.980+s*.3],[5+l,y*1.050+sin(w*.5+i)*.8]],i%3?H:'#37322b',i%2?1.700:1.300);});for(const y of [-2.900,2.700])line(c,[[2,y*.8],[8,y],[11*hang,y*1.100]],H,.6);
  line(c,[[-5.500,0],[4,0]],'#4a443b',.7);c.fillStyle=Y;c.beginPath();c.ellipse(-2,-3.600,1.900,1.100,.5,0,TAU);c.fill();line(c,[[-4,-3.200],[0,-4]],H,.5);if(p.click)line(c,[[9,-1],[11,0],[9,1]],'#f3f56a',.9);}
 else{const o=p.open||0;for(const y of [-2.500,2.500]){dot(c,-2,y,1.900,'#3b3306');dot(c,-2,y,1.350,'#fbf75a');lit(c,-2,y,8,.6);}c.fillStyle='#2c1207';c.strokeStyle='#6b6306';c.lineWidth=.8;c.beginPath();c.ellipse(3.200,0,1+2.700*o,1.300+2*o,0,0,TAU);c.fill();c.stroke();if(o>.5){dot(c,4.300,0,1.300,'#b9562f');for(const y of [-1.400,.3,1.600])line(c,[[1,y],[5.600,y]],'#f1ea2c',.6);}for(const d of [-1,1])line(c,[[-4,d*3],[0,d*5.900],[4,d*5.400]],H,1.800);}
 c.restore();lit(c,0,0,42,.3);lit(c,hx,0,18,.22);c.restore();
}
// Three times everybody else, and every bit of it under pressure.
const BS='#cdbb4b',BK='#4e4410',BT='#4b4250',BW='#d9d5c2',BR='#8f3b33';
export function bloater(c,p){
 const w=p.walk||0,s=p.still?0:sin(w),f=p.fall||0,gr=p.grab??f,fat=1+(p.still?0:sin(w*2)*.012),q=p.quake||0,F=f*15;c.save();c.translate(p.x,p.y);c.fillStyle='#10161a70';c.beginPath();c.ellipse(mix(7,10,f),mix(10,6,f),33+f*7,31,0,0,TAU);c.fill();c.rotate(p.a+s*.13*(1-f));
 // On its feet the legs are under it. On its front they stick out behind.
 for(const d of [-1,1]){const x=mix(-5+d*s*7,-45,f),l=mix(20,27,f);box(c,x,d*15.5-6.5,l,13,BT,5,BK);if(f<.5)box(c,mix(8+d*s*7,-20,f),d*15.5-6,13,12,'#3a2c24',5,BK);else box(c,mix(-20,-54,f),d*15.5-5.5,mix(13,11,f),11,'#3a2c24',4,BK);}
 for(const d of [-1,1])arm(c,[[F*.6,d*25],[mix(10,26,gr)+F*.4,d*mix(35,34,gr)],[mix(21+s*d*3,46,gr)+F*.3,d*mix(36,25,gr)]],BS,BS,8.5,BK);
 c.save();c.translate(F*.5,0);c.scale(fat*(1+f*.05+q*.05),fat*(1+f*.03-q*.04));c.fillStyle=BS;c.strokeStyle=BK;c.lineWidth=1.6;c.beginPath();c.ellipse(4,0,30,31,0,0,TAU);c.fill();c.stroke();c.save();c.clip();if(f<.9)glow(c,24+f*12,0,24,'250,244,50',.85*(1-f));
 const e=f*20;c.fillStyle=BW;c.strokeStyle='#7d7a68';c.lineWidth=1.2;c.beginPath();c.moveTo(-32,-34);for(const v of [[10,-34],[14,-25],[8,-19],[13,-12],[5,-8],[9,0],[5,8],[13,12],[8,19],[14,25],[10,34]])c.lineTo(v[0]+e,v[1]);c.lineTo(-32,34);c.closePath();c.fill();c.stroke();
 line(c,[[-26,-6],[-6,0],[14,-17],[30,-18]],BR,3.6);line(c,[[-26,6],[-6,0],[14,17],[30,18]],BR,3.6);for(const v of [[[30,-9],[22,-7],[16,-10]],[[22,-7],[20,-2]],[[31,8],[23,10],[18,6]]])line(c,v.map(t=>[t[0]+e,t[1]]),'#f3ec2c',1.4);line(c,[[-20,-20],[-12,-22],[-6,-18]],'#f3ec2c',1.4);if(f>.05){c.fillStyle=BT;c.fillRect(-34,-34,mix(0,13,f),68);}
 c.fillStyle='#4e441040';c.beginPath();c.rect(-40,-40,90,80);c.ellipse(1,-5,31,28,0,0,TAU);c.fill('evenodd');c.restore();line(c,[[-17,-16],[-8,-22],[2,-24]],'#ffffff55',2.4);c.restore();
 c.save();c.translate(10+s*.8+f*36,s*1.5*(1-f));c.rotate(-s*.1*(1-f));dot(c,-3,0,12.5,BK);dot(c,-3,0,11.5,BS);line(c,[[-11,-6],[-13,0],[-11,6]],'#74651a',1.3);dot(c,2,0,8.8,BK);dot(c,2,0,8,BS);if(f<.6){dot(c,4,-5.5,3.7,'#ddcf5a');dot(c,4,5.5,3.7,'#ddcf5a');eyes(c,7.5,2.5,1.2,.5);}for(const y of [-3,-1,1.5])line(c,[[-4,y*1.5],[2+f*4,y]],'#4a3b2a',1.3);dot(c,0,4.5,1.4,'#ece33a');c.restore();lit(c,mix(20,34,f),0,40,.34);c.restore();
}
// Head over heels. Everything is pinned to one ball, so it all goes round together.
// Going over the top from the back: seat, shirt, head, belly, and the legs tucked in behind.
export function bloaterBall(c,p){
 const r=p.roll||0,f=p.full||0,R=30*(1+f*.17),H=Math.PI/2;c.save();c.translate(p.x,p.y);c.fillStyle='#10161a70';c.beginPath();c.ellipse(7,10,R*1.06,R,0,0,TAU);c.fill();c.rotate(p.a||0);
 const norm=a=>{a=(a+r)%TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a;},at=(a,l,k=1)=>{const q=norm(a);return [sin(q)*cos(l)*R*k,sin(l)*R*k,cos(q)];};
 const band=(a0,a1,col,edge)=>{for(const o of [-2*TAU,-TAU,0,TAU,2*TAU]){const A=(a0+r%TAU)+o,B=(a1+r%TAU)+o,x=clamp(A,-H,H),y=clamp(B,-H,H);if(y-x<.01)continue;c.fillStyle=col;c.beginPath();for(let i=0;i<=16;i++){const l=-H+i/16*Math.PI,j=edge&&A>-H?sin(i*2.6)*.07:0;c.lineTo(sin(clamp(x+j,-H,H))*cos(l)*R,sin(l)*R);}for(let i=16;i>=0;i--){const l=-H+i/16*Math.PI,j=edge&&B<H?sin(i*2.1)*.09:0;c.lineTo(sin(clamp(y+j,-H,H))*cos(l)*R,sin(l)*R);}c.fill();}};
 const run=(a0,a1,l0,l1,col,w)=>{let P=[];for(let i=0;i<=14;i++){const t=i/14,q=at(mix(a0,a1,t),mix(l0,l1,t));if(q[2]>0)P.push(q);else{if(P.length>1)line(c,P,col,w);P=[];}}if(P.length>1)line(c,P,col,w);};
 const limbs=front=>{for(const d of [-1,1]){const a=at(2.25,d*.5,1.02),b=at(1.85,d*.46,1.2);if((a[2]>0)===front){line(c,[a,b],BK,14);line(c,[a,b],BT,12);}if((b[2]>0)===front){dot(c,b[0],b[1],7.2,BK);dot(c,b[0],b[1],6,'#3a2c24');}}
  const h=at(.28,0,1.06);if((h[2]>-.1)===front){dot(c,h[0],h[1],11,BK);dot(c,h[0],h[1],10,BS);const e=at(.52,0,1.14);if(e[2]>.1){for(const y of [-3,3]){dot(c,e[0],e[1]+y,1.9,'#4d4309');dot(c,e[0],e[1]+y,1.25,'#f4ec22');lit(c,e[0],e[1]+y,6,.4);}dot(c,e[0]*1.04,0,1.7,'#3f1d10');}const t=at(.16,0,1.12);for(const y of [-3,0,3])line(c,[[t[0]-3,y*1.3],[t[0]+3,y]],'#4a3b2a',1.3);}};
 limbs(false);c.fillStyle=BS;c.strokeStyle=BK;c.lineWidth=1.7;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();c.save();c.clip();
 band(-2.3,-.02,BW,true);band(2.3,4,BT);run(2.3,2.301,-1.5,1.5,BK,1.5);run(3.98,3.981,-1.5,1.5,BK,1.5);run(-2.28,-1.2,-.3,0,BR,3.6);run(-2.28,-1.2,.3,0,BR,3.6);run(-1.2,.5,0,-.5,BR,3.6);run(-1.2,.5,0,.5,BR,3.6);run(.5,2.3,-.5,-.42,BR,3.6);run(.5,2.3,.5,.42,BR,3.6);run(3.2,3.7,-.62,-.62,BK,1.2);run(3.2,3.7,-.24,-.24,BK,1.2);run(3.2,3.7,.24,.24,BK,1.2);run(3.2,3.7,.62,.62,BK,1.2);
 const n=at(1.2,0);if(n[2]>-.3){glow(c,n[0],n[1],26+f*16,'250,244,50',clamp(n[2]+.35)*(.8+f*.2));if(n[2]>0){dot(c,n[0],n[1],2.8*Math.max(.4,n[2]),BK);}}
 for(const [x,y,z,v] of [[.8,-.75,1.15,-.45],[1.15,-.45,1.5,-.62],[.85,.72,1.25,.4],[1.25,.4,1.6,.6],[1.5,-.2,1.7,-.34]])run(x,z,y,v,'#f3ec2c',1.5);
 if(f>0){c.fillStyle=`rgba(252,246,90,${clamp(f*.55)})`;c.fillRect(-R,-R,R*2,R*2);}c.fillStyle='#4e441045';c.beginPath();c.rect(-60,-60,120,120);c.ellipse(-3,-5,R*.97,R*.9,0,0,TAU);c.fill('evenodd');c.restore();c.beginPath();c.arc(0,0,R,0,TAU);c.stroke();line(c,[[-R*.6,-R*.52],[-R*.34,-R*.74],[-R*.05,-R*.8]],'#ffffff60',2.4);
 for(const d of [-1,1]){const a=at(.5,d*1.02,1.03),b=at(1.1,d*.92,1.1);if(a[2]>-.2){line(c,[a,b],BK,10.5);line(c,[a,b],BS,8.5);dot(c,b[0],b[1],4.6,BS);}}
 limbs(true);lit(c,0,0,42+f*40,.22+f*.6);c.restore();
}
// One heap of dead flesh. All the edges go down first and the flesh goes over the top, so it is all one thing.
const FL={ink:'#241d0e',mid:'#c8b853',low:'#9c8b3a',hi:'#e2d68c',fold:'#4a3f16',goop:'#e4dc1c',gd:'#57510a',pus:'#f3ebb0'};
const PARTS=[
 {body:[[2,2,26],[-21,-19,25],[-34,-4,18],[-24,17,19],[6,22,23],[22,10,18],[14,-16,19],[-42,-22,11],[-8,-38,13],[-12,33,10],[24,27,9]],
  arms:[{a:-.72,l:[40,31,29],w:[22,14,9],bend:.36,f:5},{a:.98,l:[40,13],w:[24,13],bend:-.5,f:4},{a:1.9,l:[42,9],w:[10,6],bend:.5,f:3},{back:1,a:-2.3,l:[44,17],w:[15,10],bend:.25,f:4},{a:2.75,l:[44,15,13],w:[11,8,5],bend:-.65,f:3}],
  legs:[{a:-1.3,l:[36,6],w:[24,21]},{a:1.35,l:[40,7],w:[14,11]},{a:-2.85,l:[44,6],w:[17,14]}],head:1.62},
 {body:[[2,0,25],[-18,12,22],[-16,-16,21],[10,-15,17],[12,15,18],[-34,2,13],[-4,29,10]],arms:[{a:-.75,l:[34,28,22],w:[18,12,8],bend:.4,f:4},{a:1.1,l:[34,11],w:[15,9],bend:-.5,f:3},{a:2.6,l:[36,10],w:[9,6],bend:.5,f:3}],legs:[{a:-1.6,l:[32,6],w:[20,17]},{a:1.9,l:[32,7],w:[13,10]}],head:1.45},
 {body:[[0,0,25],[-18,-14,24],[-20,14,17],[12,13,21],[13,-13,15],[-37,-8,12],[6,-28,10]],arms:[{a:.8,l:[34,29,20],w:[19,12,8],bend:-.4,f:4},{a:-1.15,l:[34,9],w:[12,8],bend:.4,f:3}],legs:[{a:-2,l:[34,6],w:[14,11]},{a:1.7,l:[32,7],w:[19,16]}],head:1.45}];
export function abomination(c,p){
 const k=p.k||1,w=p.walk||0,th=p.reach||0,sq=p.squash||0,z=p.seed||0,M=PARTS[z],u=w*.7;c.save();c.translate(p.x,p.y);c.fillStyle='#10161a78';c.beginPath();c.ellipse(9*k,13*k,47*k,42*k,0,0,TAU);c.fill();c.rotate(p.a+sin(w*.5)*.1);c.scale(k*(1+sq),k*(1-sq*.5));
 // Bends a limb out from the middle, one length at a time.
 const reachOut=(q,i,amp,sp)=>{let a=q.a+sin(w*sp+i*1.9)*amp,x=cos(q.a)*12,y=sin(q.a)*12,P=[[x,y]];q.l.forEach((l,n)=>{const d=l+(n?sin(w*sp+i*2.3)*l*.14:0);x+=cos(a)*d;y+=sin(a)*d;P.push([x,y]);a+=q.bend!==undefined?q.bend+sin(w*sp*.8+i+n)*.12:0;});return [P,a];};
 const seg=(P,W,f,o)=>{for(let n=1;n<P.length;n++)line(c,[P[n-1],P[n]],f,W[n-1]+o);};
 const claw=(e,a,n,r,f,o)=>{for(let i=0;i<n;i++){const t=a+(i-(n-1)/2)*.48,l=r*(1.1+rnd(i+n+z)*.9);line(c,[e,[e[0]+cos(t)*l,e[1]+sin(t)*l]],f,r*.46+o);}};
 // Legs, underneath.
 const legs=M.legs.map((q,i)=>reachOut(q,i,.17,1));for(const o of [3,0])legs.forEach(([P],i)=>{const W=M.legs[i].w,e=P[P.length-1],f=o?FL.ink:FL.low;seg(P,W,f,o);dot(c,e[0],e[1],W[1]*.62+o/2,f);const a=Math.atan2(e[1],e[0]);for(let n=-1;n<2;n++)dot(c,e[0]+cos(a+n*.5)*W[1]*.62,e[1]+sin(a+n*.5)*W[1]*.62,W[1]*.2+o/2,f);});
 const arms=M.arms.map((q,i)=>{let [P,a]=reachOut(q,i,.13,.9);if(q.back&&th){const back=clamp(th*2),fwd=clamp(th*2-1),A=mix(q.a,-Math.PI*.98,back)+fwd*2.9,R=mix(33,68,fwd);P=[[cos(q.a)*14,sin(q.a)*14],[cos(A-.35)*mix(40,44,fwd),sin(A-.35)*mix(40,44,fwd)],[cos(A)*R,sin(A)*R]];a=A+(fwd<.1?Math.PI:0);}return [P,a,q];});
 const wob=(b,i)=>[b[0]+sin(u+i*2)*.9,b[1]+cos(u*.9+i*1.7)*.9,b[2]*(1+sin(u*1.3+i)*.018)];
 for(const o of [3.2,0]){const f=o?FL.ink:FL.mid;for(const [P,a,q] of arms){seg(P,q.w,f,o);const e=P[P.length-1],r=q.w[q.w.length-1];dot(c,e[0],e[1],r*.62+o/2,f);claw(e,a,q.f,r,f,o);}M.body.map(wob).forEach((b,i)=>{c.fillStyle=f;blobby(c,b[0],b[1],b[2]+o/2,31+i*5+z,11,.07);c.fill();});}
 // Loose skin where the limbs bend, and light along the top of them.
 for(const [P,,q] of arms)for(let n=1;n<P.length-1;n++){const [x,y]=P[n],a=Math.atan2(P[n+1][1]-P[n-1][1],P[n+1][0]-P[n-1][0])+Math.PI/2,r=q.w[n]*.42;for(const g of [-.16,.16])line(c,[[x+cos(a+g)*r*.25,y+sin(a+g)*r*.25],[x+cos(a+g*.4)*r,y+sin(a+g*.4)*r]],FL.fold,1);}
 for(const [P,,q] of arms)line(c,P.slice(0,-1).map(([x,y])=>[x-1,y-q.w[0]*.22]),'#e9dfa655',2);
 c.save();c.beginPath();for(const b of M.body){c.moveTo(b[0]+b[2],b[1]);c.arc(b[0],b[1],b[2],0,TAU);}c.clip();
 M.body.map(wob).forEach((b,i)=>{c.strokeStyle='#33290a42';c.lineWidth=4.5;c.beginPath();c.arc(b[0],b[1],b[2]-1.5,.15,1.9);c.stroke();c.strokeStyle=FL.fold;c.lineWidth=1.2;c.beginPath();c.arc(b[0],b[1],b[2]-.4,.35+i*.07,1.55);c.stroke();c.strokeStyle='#efe6ac80';c.lineWidth=1.8;c.beginPath();c.arc(b[0],b[1],b[2]-3.5,3.5,4.7);c.stroke();});c.fillStyle='#33290a38';c.beginPath();c.rect(-80,-80,160,160);c.ellipse(-8,-9,44,37,0,0,TAU);c.fill('evenodd');c.fillStyle='#7a5a4655';blobby(c,-16,15,9,z+3,8,.25);c.fill();blobby(c,14,-19,7,z+8,8,.25);c.fill();
 // Hump, backbone, ribs.
 c.fillStyle='#d9cd8266';blobby(c,-20,-20,17,z+12,11,.14);c.fill();for(let i=0;i<7;i++){const a=2.5+i*.36,x=-8+cos(a)*25,y=-6+sin(a)*23;dot(c,x+.8,y+1,3.3,'#3a2f0c70');dot(c,x,y,2.9,FL.hi);}
 for(let i=0;i<4;i++){const y=6+i*4.6;c.strokeStyle=FL.fold;c.lineWidth=1.4;c.beginPath();c.arc(-16,y-10,15-i,.5,1.5);c.stroke();c.strokeStyle='#e9dfa688';c.lineWidth=1;c.beginPath();c.arc(-16,y-11.600,15-i,.6,1.4);c.stroke();}
 // Rolls, piled up behind the head.
 [[14,20,1],[8,25,1.1],[1,29,1.05]].forEach(([x,r0,s],i)=>{const q=r0*s+sin(u+i)*.5;c.strokeStyle='#3a2f0c50';c.lineWidth=4.5;c.beginPath();c.arc(x-15,0,q+2,-.95+i*.1,.95-i*.12);c.stroke();c.strokeStyle=FL.ink;c.lineWidth=1.700;c.beginPath();c.arc(x-15,0,q,-.95+i*.1,.95-i*.12);c.stroke();c.strokeStyle='#e9dfa690';c.lineWidth=1.500;c.beginPath();c.arc(x-15,0,q-2.800,-.8+i*.1,.8-i*.1);c.stroke();});
 // Somebody, just under the surface.
 c.save();c.translate(-7,13+sin(u*.8));c.rotate(1.900);c.scale(1+sin(u*1.1)*.05,1);c.fillStyle='#e6dc9a70';c.beginPath();c.ellipse(0,0,6.600,8.600,0,0,TAU);c.fill();c.fillStyle='#4a3c12b0';for(const d of [-1,1]){c.beginPath();c.ellipse(d*2.500,-2.200,1.500,1.200,0,0,TAU);c.fill();}c.beginPath();c.ellipse(0,3.300,1.900,2.700+sin(u*1.1)*.5,0,0,TAU);c.fill();c.restore();
 for(const q of [[[-28,-6],[-19,-10],[-14,-20]],[[-19,-10],[-10,-7]],[[10,24],[16,18],[13,12]]])line(c,q,'#77761aaa',1.100);c.restore();
 // Boils, burst and not. Wet running out of the creases.
 (z?[[-20,-18,3.200,1],[-26,-10,2],[14,19,2.800,1],[16,-18,2.300],[-24,14,2.600,1],[-5,22,2]]:[[-30,-28,4,1],[-37,-21,2.300],[-25,-33,2],[21,24,3.400,1],[27,17,2],[21,-22,2.700],[-38,8,3.100,1],[-5,-42,2.700,1],[1,-36,1.800],[-13,35,2.600],[-28,24,2],[7,34,2.200]]).forEach(([x,y,r,q],i)=>{const g=r*(1+sin(u*1.500+i*2)*.08);dot(c,x,y,g+.9,FL.fold);dot(c,x,y,g,'#c9a95c');q?dot(c,x-.2,y-.2,g*.58,FL.pus):dot(c,x-g*.3,y-g*.35,g*.25,'#f6efc4');});
 for(const [x,y,a,l] of z?[[-20,-28,-2,8],[16,24,1.100,8],[-30,10,2.700,8]]:[[-26,-41,-2,10],[17,40,1.300,11],[-46,8,2.700,11],[-10,40,1.800,10],[6,-32,-1.100,9]]){const d=l*(.75+.25*sin(u*.9+x)),e=[x+cos(a)*d,y+sin(a)*d];line(c,[[x,y],e],FL.gd,4.600);dot(c,e[0],e[1],2.900,FL.gd);line(c,[[x,y],e],FL.goop,2.900);dot(c,e[0],e[1],2,FL.goop);}
 // The hole it keeps going back to.
 if(!z){c.fillStyle=FL.gd;blobby(c,-31,-3,8.500,5,10,.2);c.fill();c.fillStyle=FL.goop;blobby(c,-31,-3,7.200,5,10,.2);c.fill();c.fillStyle='#6b2a1c';blobby(c,-31,-3,4,9,8,.25);c.fill();lit(c,-31,-3,20,.3);}
 for(const [,,q] of arms)if(q.back&&th>.3&&th<.96){const [P]=arms.find(v=>v[2]===q),e=P[2];c.fillStyle='#6f690b';blobby(c,e[0],e[1],12.500,5,11,.3,1);c.fill();c.fillStyle='#ded61a';blobby(c,e[0]-.6,e[1]-.8,11,5,11,.3,1);c.fill();lit(c,e[0],e[1],20,.3);}
 abomHead(c,z?24:25,sin(w*.8)*1.400,sin(w*.8+1)*.16,M.head,u);
 lit(c,-6,-6,60,.17);c.restore();
}
// Too big, the wrong shape, and looking at you with the one good eye.
function abomHead(c,x,y,a,k,u){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);const L=[[0,0,8.400],[-3.500,-5.600,6.600],[4,4.600,6],[-4,5,5.500]];for(const o of [1.100,0])for(const [X,Y,r] of L)dot(c,X,Y,r+o,o?FL.ink:'#c6b65a');
 c.fillStyle='#33290a38';c.beginPath();c.ellipse(-1,7.500,8.500,4,.1,0,TAU);c.fill();
 // the lump on top, teeth and all
 const g=1+sin(u*1.200)*.03;dot(c,-3.600,-6.200,6.100*g,FL.fold);dot(c,-3.800,-6.500,5.700*g,'#d3c676');c.fillStyle='#4a1d14';c.beginPath();c.ellipse(-4.500,-7.500,2.300,1.400,.5,0,TAU);c.fill();for(const d of [-1.200,0,1.200])line(c,[[-4.500+d,-8.300+d*.5],[-4.400+d,-7.500+d*.5]],'#e9dfae',.7);for(const d of [0,1,2])line(c,[[-7+d,-10.500],[-9+d*1.300,-13+d*.4]],'#2f281c',.45);
 line(c,[[-6.500,4],[-3,1.800],[0,2.400]],FL.fold,.8);line(c,[[-8,8],[-4,5.800],[0,7]],FL.fold,.7);
 // mouth, jaw swinging
 const m=.5+.5*sin(u*1.600);c.fillStyle='#2c0f08';c.beginPath();c.moveTo(7.200,-3);c.quadraticCurveTo(11+m*1.800,2,6.500,9);c.quadraticCurveTo(4.800,3,7.200,-3);c.fill();for(const [X,Y] of [[7.400,-1.400],[6.800,1.200],[6.600,3.800],[6.500,6.400]])line(c,[[X,Y],[X+1.500,Y+.2]],'#e6dba0',.9);line(c,[[8.500,3],[12+m*2,4]],FL.goop,1);
 // eyes
 dot(c,4.300,-3.300,4,'#7d672c');dot(c,4.700,-3.300,3.400,'#f6f0b4');dot(c,5.700+sin(u*.7)*.4,-3.300+cos(u*.9)*.5,1.700,'#f0e412');dot(c,6,-3.300,.6,'#2b240a');line(c,[[2.600,-1.600],[3.800,-2.300]],'#a5402c',.35);dot(c,5.700,2.900,1.200,'#4d4309');dot(c,5.800,2.900,.85,'#f4ec22');dot(c,4.200,6.100,.9,'#4d4309');dot(c,4.300,6.100,.6,'#f4ec22');lit(c,5.500,-3.300,9,.5);lit(c,5.800,2.900,4,.4);
 dot(c,-7,2,1.400,'#c9a95c');dot(c,-7,2,.75,FL.pus);dot(c,1,8.500,1.200,'#c9a95c');c.restore();
}
export const rings=(c,x,y,u,n,far,col='243,245,106',span=null)=>{for(let i=0;i<n;i++){const q=u*1.500-i/n*.9;if(q<=0||q>=1)continue;c.strokeStyle=`rgba(${col},${(.75*(1-q)).toFixed(3)})`;c.lineWidth=1+4*(1-q);c.lineCap='round';c.beginPath();span?c.arc(x,y,8+q*far,span-.55,span+.55):c.arc(x,y,8+q*far,0,TAU);c.stroke();}};
// Down for good. They go the way the stone was going: on their backs if it came from
// in front, on their faces if it did not. `a` is where the head ends up.
export function fallen(c,p){
 const {k,t}=p,d=ramp(t,0,.34),pool=ramp(t,.25,3.2),face=p.back?1:0,S=k==='screamer',R=k==='runner',L=(R?TORN:PEOPLE)[p.who||0]||PEOPLE[0],coat=S?'#a9b9ad':L.coat,ink=S?'#3f4a42':L.ink,skin=S?'#d3cb2a':L.skin,leg=S?skin:R?'#2f3138':L.trim,hair=S?'#1d1a17':L.hair,w=i=>(rnd(p.n+i)-.5);
 c.save();c.translate(p.x,p.y);c.rotate(p.a);
 if(pool>0)splat(c,4+w(1)*8,w(2)*8,19+w(3)*5,p.n,pool);
 c.scale(1.12,1.12);c.fillStyle='#10161a55';c.beginPath();c.ellipse(-4*d,4,13+11*d,11,0,0,TAU);c.fill();
 for(const s of [-1,1]){const u=-5-17*d+w(4+s)*3,v=s*(4.5+2.4*d)+w(7+s)*3;line(c,[[-5,s*4],[u,v]],'#17150f',7.2);line(c,[[-5,s*4],[u,v]],leg,5.6);if(!S){line(c,[[u-1,v],[u-3.5,v+s*1.2]],'#17150f',6.4);line(c,[[u-1,v],[u-3.5,v+s*1.2]],R?'#a13c34':'#2a2622',4.8);}else dot(c,u-1,v,2.4,skin);}
 for(const s of [-1,1]){const wide=s>0?1:.55+rnd(p.n+9)*.5;arm(c,[[5,s*8],[5+w(10+s)*9*d,s*(8+7*d*wide)],[mix(13,2+w(12+s)*22,d),s*(6+14*d*wide)]],R||S?skin:coat,skin,S?3.2:4.4);}
 box(c,-9,-10,19,20,coat,6,ink);c.save();c.beginPath();c.roundRect(-9,-10,19,20,6);c.clip();
 if(S){for(const [x,y] of [[-6,-5],[2,5],[-4,7]])box(c,x-2.5,y-2,5,4,skin,1,ink);}else if(R){c.fillStyle=skin;c.beginPath();c.moveTo(-5,-3);c.lineTo(-1,-6);c.lineTo(3,-1);c.lineTo(0,4);c.lineTo(-5,3);c.fill();}else if(!face)line(c,[[-9,0],[9,0]],ink,1.1);if(L.vis&&!S&&!R)for(const y of [-6.2,6.2])line(c,[[-10,y],[11,y]],'#d9dcc8',2.4);
 if(!face&&t>.1){dot(c,3,w(20)*6,3.2*min1(t*3),'#6f690b');dot(c,3,w(20)*6,2.3*min1(t*3),'#d8d019');}c.fillStyle='#0d100838';c.fillRect(-10,4,24,8);c.restore();
 c.save();c.translate(mix(8,15.5,d),w(15)*3);c.rotate(w(16)*1.3*d);if(S||L.long&&!R)for(let i=0;i<9;i++){const q=(i-4)*.33;line(c,[[2,q*5],[9+rnd(p.n+i)*8,q*17]],i%3?hair:'#37322b',1.7);}
 dot(c,0,0,7.3,'#1c1912');dot(c,0,0,6.6,face?hair:skin);if(face){line(c,[[-3,-3],[1,-4]],'#ffffff1e',1.4);}else{c.fillStyle=hair;c.beginPath();c.arc(1.2,0,6.1,-1.25,1.25);c.quadraticCurveTo(1.5,0,3.1,-5.8);c.fill();for(const y of [-2.5,2.5]){dot(c,-.8,y,1.5,'#4d4309');dot(c,-.8,y,1.05,t<1?'#fbf75a':'#8d8636');if(t<1)lit(c,-.8,y,8*(1-t),.5*(1-t));}c.fillStyle='#35150f';c.beginPath();c.ellipse(-4,0,1.1,1.9,0,0,TAU);c.fill();}
 if(L.hat&&!S&&!R&&d<.9){dot(c,2,0,6.3,L.hat);}c.restore();
 if(L.hat&&!S&&!R&&d>=.9){dot(c,26,9,6.6,'#1c1912');dot(c,26,9,5.8,L.hat);line(c,[[21,9],[31,9]],'#ffffff22',1.5);}
 c.restore();
}
const min1=v=>v<1?v:1;
