import {box,dot,line} from './effect-draw.mjs?v=95';
import {cover,winter} from './season.mjs?v=112';
import {inArea} from './frame-space.mjs?v=90';
const leaves=['#55854b','#8fb948','#aec957','#457142','#71974b'];
const petals={asters:['#e49f39','#bd5b32','#ad7aa3'],wildflowers:['#ffe6ad','#d29897','#ffb343'],roses:['#fbdddb','#ce5474','#fff4c5'],flowerbed:['#b68b63','#d6bc83','#a19169']};
const palette={
 metal:['#424949','#88969a','#ccd3c8'],red:['#a92320','#eb4b39','#7a2121'],glass:['#cef6ff','#89cac9'],
 splinter:['#986340','#d2a967','#805337'],slat:['#ba905f','#967150'],soil:['#694433','#907251'],
 spark:['#fffdbc','#ffbf54'],letter:['#fffae7','#fff','#e3eef4'],leaf:leaves,straw:['#e6aa43','#dbbe6f']
};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const metal=k=>['signal','lamp','sign','board','post','machine','clock'].includes(k);
const soft=k=>k==='shrub'||k==='flowers'||k==='straw';
// Christmas things: a nudge sets them swinging and the bulbs stuttering, a
// proper hit leaves baubles, tinsel and dead lights all over the road.
const festive={
 fir:{bauble:46,tinsel:30,needle:34,bulb:20,sound:'woodHit'},minifir:{bauble:14,tinsel:9,needle:16,bulb:8,sound:'woodHit'},
 mast:{tinsel:12,bulb:14,metal:6,sound:'poleHit'},strand:{bulb:9,tinsel:3},hedge:{needle:12,bulb:11},cane:{candy:7,sound:'hollowTap'},
 deer:{bulb:14,metal:4,sound:'hollowTap'},gift:{paper:12,tinsel:4,sound:'paperRush'}
};
Object.assign(palette,{bauble:['#d8343d','#e8b84c','#3f7fd0','#45a866','#c9d4dc','#b45cc8'],tinsel:['#f4cf62','#e9eef2','#e0525a','#7fd0a0'],
 needle:['#24563f','#3f7d58','#2f6b4c'],bulb:['#ffe2a6','#ff5a5e','#5cdc78','#6aa2ff','#ffc23c'],candy:['#f7f3ea','#d8343d'],paper:['#b8323b','#2f6f55','#3b5f9c','#f2d68a','#7a4b86'],snow:['#ffffff','#eaf2f7','#d6e4ee']});
const ornament=k=>k==='bauble'||k==='bulb';
export class Fragments {
 bits=[];pool=[];sounds=[];time=0;played=0;
 sound(g,p,kind,level,delay=0){
  const volume=level*Math.max(0,1-Math.hypot(p.x-g.mapActor.x,p.y-g.mapActor.y)/730)**2;
  if(volume<.018||this.sounds.length>=16)return;
  this.sounds.push({kind,level:volume,at:this.time+delay});
 }
 burst(s,kind,count,power,origin=s){
  const {t}=s,key=t.key;
  const colors=kind==='edging'?[key.bed?'#8c8865':key.kind==='asters'?'#965e43':key.kind==='roses'?'#b2a287':'#845335']:
   kind==='petal'?petals[key.kind||key.bed?.asset]||['#f7b442','#b43938','#f7dca5']:
   kind==='leaf'&&t.kind==='shrub'?['#6c8244','#9aa953','#536844']:palette[kind];
  for(let i=0;i<count;i++){
   const edge=kind==='edging',paper=kind==='letter',light=paper||['tinsel','needle','paper','snow'].includes(kind)||kind==='leaf'||kind==='petal'||kind==='straw',slat=kind==='slat',spark=kind==='spark';
   if(this.bits.length>=230){
    const j=this.bits.findIndex(b=>!b.important);
    this.pool.push(this.bits.splice(Math.max(0,j),1)[0]);
   }
   const u=Math.random(),phase=Math.random()*6.28,f=(.45+u)*power;
   const push=(slat?105:76)*f,scatter=(spark?155:85)*f;
   const life=edge?9+u*2:spark?.26+u*.32:kind==='snow'?.5+u*.5:kind==='bauble'?9+u*5:kind==='tinsel'?8+u*4:kind==='bulb'?5+u*4:slat?7+u:paper?5+u*2:2.4+u*2;
   const p=this.pool.pop()||{};
   Object.assign(p,{kind,light,rest:false,important:paper||slat||edge||kind==='bauble'||kind==='tinsel',stone:edge&&(!!key.bed||key.kind==='roses'),phase,life,max:life,color:pick(colors),
    x:edge?t.x+(i/(count-1)-.5)*(key.bed?key.right-key.left:24):origin.x,y:edge?t.y+(i%2?1:-1)*t.r*.71:origin.y,z:origin.z??(['leaf','needle','bauble','tinsel','bulb'].includes(kind)?Math.random()*t.h*.8:paper?25:6),
    vx:s.dx*push+Math.cos(phase)*scatter,vy:s.dy*push+Math.sin(phase)*scatter,
    vz:(spark?36:light?92:70)+Math.random()*power*(light?109:151),
    angle:phase,spin:(Math.random()-.5)*(light?12:22),w:(edge?13:slat?31:paper?12:kind==='bauble'?8.5:kind==='bulb'?3.6:kind==='tinsel'?17:kind==='needle'?5:light?6:spark?5:kind==='red'?9:5)*(.74+u*.64)});
   this.bits.push(p);
  }
 }
 impact(g,s,h,blow){
  const k=s.t.kind,b=s.broken,v=Math.min(1.28,.22+blow*.81),n=b?13:blow>.4?5:2;
  const burst=(kind,count)=>this.burst(s,kind,count,v,h);
  const sound=(kind,delay=0,level=.62)=>this.sound(g,h,kind,level*v,delay);
  // Whatever was lying on it comes down in one soft lump.
  if(winter&&cover.depth>.2&&!['flowers','strand','gift'].includes(k)&&!s.shaken){s.shaken=true;burst('snow',Math.round((k==='fir'?26:k==='tree'?18:9)*cover.depth));}
  const f=festive[k];
  if(f){
   const share=b?1:blow>.35?.24:.09;
   for(const kind of ['bauble','tinsel','needle','bulb','candy','paper','metal'])if(f[kind])burst(kind,Math.max(b||kind==='bauble'||kind==='needle'?1:0,Math.round(f[kind]*share)));
   sound(f.sound||'leafRush');if(f.needle)sound('leafRush',.03,.5);
   if(f.bulb){sound('wireSnap',.09,b?.6:.3);if(b||blow>.35){burst('spark',b?8:3);sound('glassScatter',.13,b?.62:.3);}}
   if(b&&f.bauble){sound('glassScatter',.34,.45);sound('woodSnap',.07);sound('earthThud',.2,.4);}
   return;
  }
  if(metal(k)){
   sound(k==='post'?'hollowTap':'poleHit');
   if(blow>.35||b){burst(k==='post'?'red':'metal',n);burst('spark',b?9:3);sound('poleStrain',.055);}
   if(s.lit&&k==='lamp')sound('wireSnap',.1);
   if(k==='post'&&b){burst('letter',12);burst('soil',5);sound('paperRush',.14);}
   if((k==='signal'||k==='clock'||k==='machine'||k==='lamp')&&b){burst('glass',10);sound('glassScatter',.12);}
   if(b&&k==='board')burst('splinter',8);
  }else if(k==='wood'||k==='crate'){
   burst('splinter',n);sound('woodHit');
   if(b||s.damage>.35){burst('slat',b?5:1);burst('soil',4);sound('woodSnap',.052);}
  }else{
   sound('leafRush',0,.54);
   burst(k==='straw'?'straw':'leaf',soft(k)?n:n*2);
   if(k==='flowers'){
    burst('petal',n);
    const key=s.t.key;
    if(b&&key.kind!=='wildflowers'){
     burst('edging',blow>2?5:3);
     sound(key.bed||key.kind==='roses'?'earthThud':'woodSnap',.035,.42);
    }
   }
   if(!soft(k)){sound('woodHit');if(b){burst('splinter',10);sound('woodSnap',.083);}}
   if(b){burst('soil',6);sound('earthThud',.1,.3);}
  }
 }
 land(g,s){
  const force=Math.min(1,-s.vz/148),k=s.t.kind;
  if(soft(k)||['strand','hedge','gift','cane'].includes(k))return;
  this.sound(g,s,metal(k)?'metalDrop':'earthThud',.57*force);
  if(metal(k)&&Math.hypot(s.vx,s.vy)>28){
   this.burst(s,'spark',6,force);this.sound(g,s,'metalSlide',force*.46,.087);
   s.scrape=.19;
  }
 }
 step(g,dt){
  this.time+=dt;this.played=Math.max(0,this.played-dt*26);
  for(let i=this.sounds.length-1;i>=0;i--){
   const a=this.sounds[i];if(a.at>this.time)continue;
   if(this.played<5){g.emit('workshopSound',{kind:a.kind,options:{level:a.level,rate:.94+Math.random()*.12}});this.played++;}
   this.sounds.splice(i,1);
  }
  let n=0;
  for(const p of this.bits){
   if((p.life-=dt)<=0){this.pool.push(p);continue;}
   this.bits[n++]=p;if(p.rest)continue;
   const age=p.max-p.life,air=p.light&&p.z>0,phase=p.phase+age*(6+p.w*.3);
   const drag=Math.exp(-dt*(p.z>0?(air?2:.71):5.4*(1-.25*g.clock.light.wet)));
   p.vx*=drag;p.vy*=drag;p.spin*=drag;
   p.x+=(p.vx+(air?Math.sin(phase)*34:0))*dt;p.y+=p.vy*dt;
   p.angle+=(p.spin+(air?Math.cos(phase)*3:0))*dt;
   p.vz=Math.max(p.light?-42:-450,p.vz-dt*(p.light?204:535));p.z+=p.vz*dt;
   if(p.z<=0){
    if(p.important&&!p.light&&p.vz< -84)this.sound(g,p,p.stone?'earthThud':'woodHit',.14);
    p.z=0;p.vz=!p.light&&p.vz< -38?-p.vz*(p.kind==='bauble'?.52:.33):0;
    if(!p.vz&&Math.abs(p.vx)+Math.abs(p.vy)<3)p.rest=true;
   }
  }
  this.bits.length=n;
 }
}

function fragment(c,p){
 const w=p.w,h=p.kind==='letter'?w*.65:p.kind==='spark'?1:p.kind==='slat'?5:w*.48;
 c.globalAlpha*=Math.min(1,p.life/(p.kind==='spark'?.15:.69));
 c.translate(p.x,p.y-p.z);c.rotate(p.angle);
 if(p.z>0)c.scale(1,.28+.72*Math.abs(Math.cos(p.phase+(p.max-p.life)*9)));
 if(p.kind==='letter'){
  c.fillStyle='#76534e';c.fillRect(-w/2-.6,-h/2-.6,w+1.2,h+1.2);
  c.fillStyle=p.color;c.fillRect(-w/2,-h/2,w,h);
  line(c,[{x:-w/2,y:-h/2},{x:0,y:1},{x:w/2,y:-h/2}],'#9e8780',.9);
  c.fillStyle='#b54036';c.fillRect(w*.21,-h*.4,2,2);
 }else if(p.kind==='edging'){
  box(c,-w/2,-3,w,8,p.stone?'#5c5946':'#603e30',1);
  box(c,-w/2,-4,w,6,p.color,1);
  c.fillStyle='#fff2b960';c.fillRect(-w/2+1,-4,w-2,1.4);
  line(c,[{x:w*.2,y:-4},{x:w*.08,y:-1},{x:w*.27,y:2}],'#44382b98',1);
 }else if(p.kind==='slat'){
  box(c,-w/2,-2,w,6,'#64462e',1);box(c,-w/2,-3,w,4,p.color,1);dot(c,w*.37,-1,1,'#4e493e');
 }else if(ornament(p.kind)){
  const r=w*.5;c.fillStyle=p.color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  if(p.kind==='bauble'){c.strokeStyle='#26303a55';c.lineWidth=.8;c.stroke();c.fillStyle='#d9b45b';c.fillRect(-1.3,-r-1.6,2.6,2.2);c.fillStyle='#ffffffc8';c.beginPath();c.arc(-r*.34,-r*.36,r*.27,0,Math.PI*2);c.fill();}
  else if(p.life>p.max-1.1&&Math.sin(p.life*47+p.phase)>-.2){c.fillStyle='#fffbe6';c.fillRect(-1,-1,2,2);}
 }else if(p.kind==='tinsel'){
  c.strokeStyle=p.color;c.lineWidth=2.6;c.lineCap='round';c.setLineDash([1.2,1.7]);c.beginPath();c.moveTo(-w*.6,0);c.bezierCurveTo(-w*.25,-w*.55,w*.1,w*.6,w*.6,-w*.1);c.stroke();c.lineWidth=.8;c.setLineDash([]);c.strokeStyle='#ffffff90';c.stroke();
 }else if(p.kind==='paper'){
  c.fillStyle=p.color;c.fillRect(-w/2,-h/2,w,h*1.3);c.fillStyle='#ffffff45';c.fillRect(-w/2,-h/2,w*.4,h*1.3);
 }else if(p.light){
  c.fillStyle=p.color;c.beginPath();c.ellipse(0,0,w*.57,h*.61,0,0,Math.PI*2);c.fill();
 }else{
  c.fillStyle=p.color;c.fillRect(-w/2,-h/2,w,h);
  if(p.kind==='spark'){c.fillStyle='#fffcd3';c.fillRect(-w/2,-1,2,2);}
 }
}

function damaged(c,s,paint){
 const {t,age,damage,broken}=s,k=t.kind,night=c.night;
 const swing=c.still?0:s.swing*Math.sin(age*21)*Math.exp(-age*3.8);
 const lean=Math.min(.8,damage*.66+.034)+swing;
 c.save();
 if(broken){
  c.night=null;
  const tree=['tree','sapling','fir','minifir'].includes(k),u=Math.min(1,age/(tree?.54:.39)),fall=1-(1-u)**2;
  c.translate(s.x,s.y-s.z);
  c.scale(1,1-.53*fall);
  c.rotate(tree?s.fall*fall+Math.sin(s.rot)*.12:s.rot+s.fall*fall);
  c.scale(1,soft(k)?.35+.65*(1-fall):1-.6*Math.sin(u*Math.PI)**2);
  c.translate(-t.x,-t.y);
  if(k==='clock'){
   // The brass dial comes off the mast, with its last arrival reading frozen.
   c.save();c.translate(t.x,t.y-42);c.translate(fall*(s.dx*32+16),fall*(s.dy*30+25));
   c.rotate(s.rot*1.74);c.translate(-t.x,-t.y+42);
   c.beginPath();c.arc(t.x,t.y-42,17.5,0,Math.PI*2);c.clip();paint(c);c.restore();
   c.beginPath();c.rect(t.x-16,t.y-25,32,30);c.clip();
  }
  if(k==='wood'||k==='post'){
   // Only the frame or plinth remains intact. Slats and red panels fly separately.
   const w=t.key.w||74;
   c.beginPath();
   if(k==='post')c.rect(t.x-14,t.y-10,28,14);
   else if(t.key.a)c.rect(t.x-10,t.y-20,10,40);
   else c.rect(t.x-w/2,t.y+1,w,t.h*.54);
   c.clip();
  }
 }else{
  const dx=s.dx*lean,dy=Math.min(.58,Math.abs(s.dy*lean)*.62+lean*lean*.38);
  c.translate(t.x,t.y);
  if(k==='wood'||k==='post')c.rotate(dx*.33+s.dy*lean*.22);
  c.transform(1,0,-dx,1-dy,0,0);c.translate(-t.x,-t.y);
  const phase=k==='lamp'||festive[k]?s.flash:age;
  const flicker=!c.still&&phase<.32+damage*.9&&Math.sin(phase*59)+Math.sin(phase*32)<-.18;
  c.bent={y:t.y,dx,dy,off:s.failed||flicker};
  if(night){
   c.night=s.failed||flicker?null:Object.create(night);
   if(c.night){
    c.night.lamp=(x,y,h)=>night.lamp(x+dx*(t.y-y),y+dy*(t.y-y),h*(1-dy));
    c.night.glow=(x,y,...args)=>night.glow(x+dx*(t.y-y),y+dy*(t.y-y),...args);
    c.night.caster=(...args)=>night.caster(...args);
   }
  }
  if(k==='wood'&&t.key.asset==='bench'&&damage>.35){
   const p=t.key;c.beginPath();c.rect(p.x-3,p.y-3,p.w+6,p.h+6);c.rect(p.x,p.y+5,p.w,3);if(damage>.72)c.rect(p.x,p.y+10,p.w,3);c.clip('evenodd');
  }
 }
 c.failedFixture=s.failed||!!(night&&!c.night);if(broken)c.bent={y:t.y,dx:0,dy:0,off:true};paint(c);c.bent=null;c.failedFixture=false;c.restore();c.night=night;
}


export function sceneryLayer(c,scene,key,paint){
 const s=scene?.states.get(key);
 if(!s)return paint(c);
 if(!s.broken)damaged(c,s,paint);
 else if(!s.paint)s.paint=paint;
}
export function drawDebris(c,g,area,air){
 const scene=g.scenery;
 if(!air)scene.view=area;
 for(const s of scene.states.values()){
  if(!s.broken||!s.paint||!inArea(area,s,200)||s.t.kind==='flowers'||!!(s.z||s.vz)!==air)continue;
  c.save();c.globalAlpha=.22;c.fillStyle='#233238';
  c.beginPath();c.ellipse(s.x,s.y+5,Math.max(s.t.r,s.t.h*.3),s.t.r*.68,s.rot,0,Math.PI*2);c.fill();c.restore();
  damaged(c,s,s.paint);
 }
 for(const p of scene.debris.bits)if(inArea(area,p,100)&&!!(p.z||p.vz)===air){
  c.save();fragment(c,p);c.restore();
 }
}
