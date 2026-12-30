// What Lewis is playing: a day in a world made of blocks, start to finish.
// Drawn 112 wide and 63 high, the right way up for whoever holds the controller.
const W=112,H=63,DAY=56;
const box=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const rnd=n=>{const s=Math.sin(n*91.7)*43758.5453;return s-Math.floor(s);};
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
// One block face, with a few darker and lighter pixels in it.
function face(c,x,y,s,k,dark,light,seed){box(c,x,y,s+.3,s+.3,k);const p=s/5;for(let i=0;i<5;i++)box(c,x+Math.floor(rnd(seed+i)*5)*p,y+Math.floor(rnd(seed+i+.5)*5)*p,p,p,i%2?dark:light);}
const grass=(c,x,y,s,n)=>{face(c,x,y,s,'#8a5f3e','#6f4a30','#9c7150',n);box(c,x,y,s+.3,s*.3,'#6db344');for(let i=0;i<3;i++)box(c,x+i*s*.36,y+s*.3,s*.18,s*.14,'#5a9a37');};
const stone=(c,x,y,s,n)=>face(c,x,y,s,'#7d7f82','#6a6c70','#8f9194',n);
function tree(c,x,y,s,n){box(c,x+s*.35,y-s*1.9,s*.32,s*1.9,'#6b4b2c');for(const [u,v,w] of [[-.5,-2.5,2],[-.1,-3.2,1.2]])box(c,x+u*s,y+v*s,w*s,s*.9,n%2?'#3f8a3a':'#4a9a40');box(c,x-.1*s,y-2.4*s,.35*s,.35*s,'#357832');}
function sheep(c,x,y,s,t){const hop=Math.abs(Math.sin(t*4))*.6;y-=hop;for(const u of [.1,.75])box(c,x+u*s,y-s*.35,s*.18,s*.4,'#c9b6a0');box(c,x,y-s*.95,s,s*.65,'#f1eee8');box(c,x-s*.32,y-s*1.05,s*.4,s*.42,'#e3cdb6');box(c,x-s*.25,y-s*.92,s*.08,s*.08,'#20242a');}
function creeper(c,x,y,s,lit){const g=lit?'#eafbe6':'#5bb04c',d=lit?'#fff':'#469340';for(const u of [0,.55])box(c,x+u*s,y-s*.35,s*.45,s*.35,d);box(c,x+s*.18,y-s*1.35,s*.64,s,g);box(c,x,y-s*2.3,s,s*.95,g);const k='#142016';box(c,x+s*.16,y-s*2,s*.24,s*.24,k);box(c,x+s*.6,y-s*2,s*.24,s*.24,k);box(c,x+s*.38,y-s*1.76,s*.24,s*.32,k);box(c,x+s*.26,y-s*1.62,s*.14,s*.28,k);box(c,x+s*.6,y-s*1.62,s*.14,s*.28,k);}
// The hand in the corner, and whatever is in it.
function hand(c,tool,swing,bob){c.save();c.translate(94+bob,60+Math.abs(bob)*.6);c.rotate(-.5-swing*.9);c.translate(-swing*9,0);
 if(tool==='block')face(c,-9,-17,15,'#a9824f','#8d6a3e','#bd9762',3);
 else{box(c,-3,-34,4,34,'#7a5630');const k=tool==='diamond'?'#62e3dc':tool==='sword'?'#dfe6ea':'#c9ced2';if(tool==='axe'){box(c,-13,-36,13,11,k);box(c,-13,-36,3,11,'#eef2f4');}else if(tool==='sword'){box(c,-4,-42,6,28,k);box(c,-9,-15,16,3,'#5d4326');}else{box(c,-15,-37,28,5,k);box(c,-17,-33,5,6,k);box(c,10,-33,5,6,k);}}
 box(c,-5,-3,10,18,'#e0ab86');box(c,-5,5,10,12,'#2f8f9b');c.restore();}
function sky(c,k,t){box(c,0,0,W,H,mix('#7db7f2','#0c1130',k));if(k<.95){c.globalAlpha=1-k;for(let i=0;i<4;i++){const x=(i*41+t*1.6)%160-30;box(c,x,5+i%2*6,24,4,'#fff');box(c,x+5,3+i%2*6,12,3,'#fff');}c.globalAlpha=1;}
 if(k>.3){c.globalAlpha=k;for(let i=0;i<22;i++)box(c,rnd(i)*W,rnd(i+.3)*26,1,1,'#fff');box(c,80,6,8,8,'#e9edf5');c.globalAlpha=1;}else box(c,88-k*20,5+k*30,9,9,'#fff3b0');}
// Ground running away to a blocky horizon; far is how far he has walked.
function land(c,far,dark=0){
 for(let i=0;i<20;i++){const n=i+Math.floor(far*.25),x=i*7-(far*.25%1)*7,h=5+Math.floor(rnd(n)*4)*2.4;box(c,x,31-h,7.3,h+3,mix('#5f9b57','#141c33',dark));}
 box(c,0,31,W,H,mix('#6db344','#1b2f33',dark));
 for(let i=0;i<7;i++){const z=((i+far*.7)%7)/7,y=31+z*z*34;box(c,0,y,W,.5+z*1.2,mix('#5d9f39','#162a2d',dark));}
 for(let i=-6;i<7;i++){c.strokeStyle=mix('#5d9f39','#162a2d',dark);c.lineWidth=.6;c.beginPath();c.moveTo(W/2+i*6,31);c.lineTo(W/2+i*30,H);c.stroke();}
}
function hud(c,slot,hearts,gems){c.fillStyle='#ffffffb0';c.fillRect(W/2-3,30.5,6,1);c.fillRect(W/2-.5,28,1,6);
 box(c,22,54,68,9,'#1b1b1fb8');for(let i=0;i<7;i++)box(c,23.4+i*9.5,55.2,7.4,6.6,'#8b8b8f99');box(c,22.6+slot*9.5,54.4,9,8.2,'#ffffff66');
 for(const [i,k] of ['#c9ced2','#b08a58','#dfe6ea','#a9824f','#e8b04a','#62e3dc'].entries())if(i<5||gems)box(c,25+i*9.5,56.6,4.2,3.8,k);
 for(let i=0;i<8;i++)box(c,23+i*4,49.5,3,3,i<hearts?'#e5372f':'#3a2224');}
export function drawBlockGame(c,time){
 const t=time%DAY,b=(rate,k=1)=>Math.sin(time*rate)*k,swing=Math.max(0,Math.sin(time*7.5));
 if(t<13){// Across the plains. Sheep.
  const far=t*2.4;sky(c,0,time);land(c,far);
  for(let i=0;i<7;i++){const z=((i*.143+t*.075)%1),s=2+z*z*20,side=i%2?1:-1,x=W/2+side*(12+z*z*78)+(i%3-1)*8*z;tree(c,x-s/2,31+z*z*30,s,i);}
  const z=clamp((t-3)/8);if(t>3&&z<1){const s=3+z*z*22;sheep(c,30-z*z*46+z*10,33+z*z*30,s,t);sheep(c,68+z*z*26,34+z*z*24,s*.8,t+1);}
  hand(c,'axe',0,b(7,1.6));hud(c,0,8,false);
 }else if(t<21){// Timber.
  const u=t-13,gone=Math.floor(u/1.55);sky(c,0,time);land(c,31);tree(c,8,38,9,1);tree(c,92,36,7,2);
  for(let i=0;i<4;i++){const y=46-i*15;if(i<gone&&i<4){const f=u-(i+1)*1.55;if(f<1.1){const q=5*(1-f*.25);box(c,W/2-q/2+f*9,y+6-Math.sin(f*2.8)*9,q,q,'#a9824f');}}else{face(c,W/2-9,y,15.5,'#6b4b2c','#563b22','#7d5a37',i+5);if(i===gone){const k=(u%1.55)/1.55;c.strokeStyle='#1b120acc';c.lineWidth=.9;for(let n=0;n<k*7;n++){const a=n*2.4;c.beginPath();c.moveTo(W/2-1.5,y+7.5);c.lineTo(W/2-1.5+Math.cos(a)*7,y+7.5+Math.sin(a)*7);c.stroke();}}}}
  for(const [x,y,w] of [[W/2-34,-6,68],[W/2-24,-10,48]])box(c,x,y,w,12,'#3f8a3a');for(let i=0;i<9;i++)box(c,W/2-34+rnd(i)*62,rnd(i+.2)*5,5,3,i%2?'#4a9a40':'#357832');
  hand(c,'axe',swing,0);hud(c,0,8,false);
 }else if(t<34){// Down the mine, and then something blue.
  const u=t-21,s=16,step=Math.floor(u/1.3),shift=(u<1?0:0);box(c,0,0,W,H,'#2a2b2f');for(let i=0;i<7;i++)for(let j=0;j<4;j++)stone(c,i*s+shift,j*s-1,s,i*7+j);
  const ore=(i,j,k)=>{for(let n=0;n<5;n++)box(c,i*s+2+rnd(n+i)*10,j*s+1+rnd(n+j+.4)*10,2.6,2.6,k);};ore(1,1,'#26272a');ore(5,2,'#d8a888');ore(1,3,'#26272a');
  const cells=[[3,1],[3,2],[4,1],[4,2],[2,2],[2,1]],cut=Math.min(cells.length,step);for(let n=0;n<cut;n++)box(c,cells[n][0]*s,cells[n][1]*s-1,s+.3,s+.3,'#121317');
  const deep=u>8.2;if(deep){for(const [i,j] of [[3,1],[4,2],[2,2]]){stone(c,i*s+2,j*s+1,s-4,i+j);for(let n=0;n<5;n++)box(c,i*s+3.5+rnd(n+i)*7,j*s+2.5+rnd(n+j+.7)*7,2.6,2.6,n%2?'#62e3dc':'#b6fffa');}for(let n=0;n<6;n++){const q=(time*1.3+n*.37)%1;c.globalAlpha=Math.sin(q*Math.PI);box(c,34+rnd(n)*46,14+rnd(n+.5)*32,1.6,1.6,'#fff');}c.globalAlpha=1;}
  else if(cut<cells.length){const [i,j]=cells[cut],k=(u%1.3)/1.3;c.strokeStyle='#101114cc';c.lineWidth=.9;for(let n=0;n<k*8;n++){const a=n*2.4;c.beginPath();c.moveTo(i*s+8,j*s+7);c.lineTo(i*s+8+Math.cos(a)*7,j*s+7+Math.sin(a)*7);c.stroke();}if(k>.3)for(let n=0;n<4;n++)box(c,i*s+8+(rnd(n+cut)-.5)*22*k,j*s+8+k*k*18-6*k,1.8,1.8,'#8f9194');}
  const f=.8+.12*Math.sin(time*11)+.08*Math.sin(time*23),g=c.createRadialGradient(14,20,2,14,20,74);g.addColorStop(0,'rgba(255,196,96,'+.34*f+')');g.addColorStop(.5,'rgba(120,70,20,.05)');g.addColorStop(1,'rgba(0,0,8,.55)');c.fillStyle=g;c.fillRect(0,0,W,H);box(c,13,20,2.6,10,'#7a5630');box(c,12.6,16.5,3.4,4,'#ffd45a');
  hand(c,'pick',u<8?swing:u>10?swing:0,0);hud(c,0,8,u>11.3);if(u>11.3&&u<12.6)box(c,68.5,54-(u-11.3)*4,8,8,'#62e3dc88');
 }else if(t<46){// Night. Something is hissing.
  const u=t-34,k=ease(u/2.5)-ease((u-10.4)/1.6);sky(c,k,time);land(c,60+Math.min(u,5)*1.2,k*.9);tree(c,12,40,8,1);tree(c,88,37,6,2);
  const a=clamp((u-2.4)/5),boom=u-8.3;if(u>2.4&&boom<0){const s=3+a*a*15,hiss=u>6.9&&Math.sin(u*u*3.2)>0;creeper(c,W/2-s/2+Math.sin(u*2.6)*(1-a)*12,34+a*a*25,s*(u>6.9?1+(u-6.9)*.09:1),hiss);}
  if(boom>=0){for(let i=0;i<9;i++)box(c,W/2-30+i*7,44+Math.abs(i-4)*1.6,7,H-44,'#5d4027');if(boom<1.1){for(let i=0;i<16;i++){const q=boom*46*(.5+rnd(i));box(c,W/2+Math.cos(i*2.4)*q-3,42+Math.sin(i*2.4)*q*.7-3,6*(1.1-boom),6*(1.1-boom),i%3?'#cfd2d4':'#8a8d90');}c.globalAlpha=clamp(1-boom*3);box(c,0,0,W,H,'#fff');c.globalAlpha=1;}}
  hand(c,'sword',u>5&&u<8?swing:0,u<5?b(7,1.4):0);hud(c,2,boom>0?3:8,true);if(boom>0&&boom<.5){c.globalAlpha=.35;box(c,0,0,W,H,'#e5372f');c.globalAlpha=1;}
 }else{// Morning, and a house to put in front of it.
  const u=t-46;sky(c,0,time);land(c,66);tree(c,98,38,8,1);const all=[];for(let j=0;j<4;j++)for(let i=0;i<6;i++)if(!(i===2&&j<2)&&!(i===4&&j===1))all.push([i,j]);const n=Math.min(all.length,Math.floor(u*4.2));
  for(let q=0;q<n;q++){const [i,j]=all[q],fresh=u*4.2-q<1?1.5:0;face(c,24+i*8.6-fresh/2,44-j*8.6-fresh/2,8.6+fresh,j===3?'#8d5a3a':'#a9824f',j===3?'#744830':'#8d6a3e',j===3?'#a26c49':'#bd9762',q);}
  if(n===all.length){box(c,41.6,36,7.6,16.4,'#6b4527');box(c,47,44,1.2,1.4,'#e8c25a');box(c,58.6,35.8,8,8,'#b9e6f5');box(c,62.2,35.8,.8,8,'#6b4527');for(let i=0;i<7;i++)box(c,20+i*8.6,12.5+(i%2?0:0),8.8,6,'#7a3f35');box(c,28.6,7.5,43,5.4,'#8f4c40');sheep(c,80+Math.sin(u)*4,51,9,u);}
  hand(c,'block',n<all.length?swing*.6:0,0);hud(c,3,8,true);
 }
 // Each scene opens out of black, as it does when he blinks.
 const cut=Math.min(...[0,13,21,34,46,DAY].map(q=>Math.abs(t-q)));if(cut<.18){c.globalAlpha=1-cut/.18;box(c,0,0,W,H,'#000');c.globalAlpha=1;}
}
export const GAME_SIZE={w:W,h:H};
