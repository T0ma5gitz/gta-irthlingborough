// "A Day at the Pod": where everything happens, and the three events themselves.
import {REPAIR,REPAIR_BAY} from './borough-layout.mjs?v=125';
import {STRIP,BOWL,PAD,TYRES} from './pod-plan.mjs?v=125';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const POD_DAY='A Day at the Pod',FEE=9800,PRIZE=10000;
export {REPAIR as BAY,REPAIR_BAY};
// The middle one of Ward Autos' three shutters, and the wall beside it.
export const DOOR={x:4042,y:2537,w:98,h:38},POSTER={x:4017,y:2540,w:24,h:32};
export const ROLLED_OUT={x:4091,y:2648};
export const EVENING=1086,LATE=1126,EVENING_SKY={rain:.16,wet:.1,cloud:.2,canopy:0};
// He pulls up behind the pits; everything after that happens in the paddock.
export const ARRIVE={x:10850,y:5325},PARK={x:10770,y:4958,a:0},HIS_SPOT={x:10906,y:5030,a:PI},LEANING={x:10906,y:5004,a:-PI*.62},MEET={x:10862,y:4966,a:.95};
// Nose up to the bowl's south gate, between the cones, with everybody else who wants to enter.
export const ENTRY={x:11480,y:2812,a:-PI/2};
export const CASH_AT={x:10850,y:5325,a:PI};
// The strip. The board over the finish has had her name on it all along.
export const LANE={me:STRIP.lanes[1],him:STRIP.lanes[0]},GRID=STRIP.start+44,FINISH=STRIP.finish,LENGTH=GRID-FINISH;

// ---- Drag: one car, five gears and a needle -----------------------------------
export const TOPS=[0,112,202,292,382,470],PULL=[0,96,66,51,41,31];
export const GREEN=[null,[.72,.95],[.78,.95],[.82,.95],[.84,.95]];
export class DragCar{
 constructor(power=1){this.power=power;this.s=0;this.v=0;this.gear=1;this.off=true;this.kick=0;this.bog=0;this.gap=0;this.limit=0;this.time=null;this.shifts=[];}
 get rev(){return this.off?0:clamp(.16+.84*this.v/TOPS[this.gear],0,1.02);}
 // How far round the dial the needle is: the green is drawn on the same scale.
 get needle(){return this.v/TOPS[this.gear];}
 launch(wait){this.off=false;if(wait<.3){this.kick=.55;this.v=26;return 'perfect';}if(wait<.55){this.kick=.25;this.v=18;return 'good';}return 'slow';}
 shift(){
  if(this.off||this.gear>=5||this.gap>0)return null;const n=this.needle,[a,b]=GREEN[this.gear],how=n>=a&&n<=b?'perfect':n<a-.1?'early':n>=1&&this.limit>.25?'late':'good';
  this.gear++;this.gap=how==='perfect'?.05:.13;this.limit=0;if(how==='perfect'){this.kick=.55;this.bog=0;this.v+=9;}else{this.bog=n<a?.66:.8;this.kick=0;}this.shifts.push(how);return how;
 }
 step(dt){
  if(this.off)return;this.kick=Math.max(0,this.kick-dt);this.bog=Math.max(0,this.bog-dt);
  if(this.gap>0){this.gap-=dt;this.v-=this.v*.03*dt;}
  else{const n=this.needle;if(n>=1){this.limit+=dt;this.v=TOPS[this.gear]*(1-.012*Math.abs(Math.sin(this.limit*38)));}
   else this.v+=PULL[this.gear]*this.power*(.82+.3*Math.sin(Math.min(1,n)*PI*.72))*(this.kick>0?1.42:1)*(this.bog>0?.3:1)*dt;}
  this.s+=this.v*dt;
 }
 brake(dt){this.off=true;this.v=Math.max(0,this.v-290*dt);this.s+=this.v*dt;}
}
// He is good, every time. One bad change can be forgiven; two cannot.
export const RIVAL_RUNS=[{wait:.4,power:.79,at:[.9,.9,.9,.9]},{wait:.36,power:.795,at:[.9,.9,.9,.9]},{wait:.34,power:.8,at:[.9,.9,.9,.9]}];
export class RivalDriver{
 constructor(run){this.plan=RIVAL_RUNS[clamp(run,0,2)];this.car=new DragCar(this.plan.power);this.gone=false;}
 step(dt,since){const c=this.car;if(!this.gone&&since>=this.plan.wait){this.gone=true;c.launch(this.plan.wait);}
  if(this.gone&&c.gear<5){const at=this.plan.at[c.gear-1];if(at<=1?c.needle>=at:c.limit>(at-1)*2.6)c.shift();}c.step(dt);}
}
export const showTime=s=>s.toFixed(3);

// ---- Drift: twice round the tyre stacks ------------------------------------------
const [T1,T2,T3]=TYRES;
export const DRIFT_START={x:11186,y:4430,a:-PI/2},LAPS=2,DRIFT_TARGET=3500;
export const GATES=[
 [11182,4030],[T1.x-96,T1.y-118],[T1.x+70,T1.y-128],[11486,3910],[11520,4060],[T2.x+30,T2.y+128],[T2.x+128,T2.y+4],[T2.x+34,T2.y-126],[11496,3850],[11520,4080],[T3.x+118,T3.y+20],[T3.x+34,T3.y+136],[T3.x-130,T3.y+110],[11196,4270]
].map(([x,y])=>({x,y,r:112}));
// The painted line: a smooth loop through the middle of every gate.
function loop(points,n=12){const out=[],m=points.length;for(let i=0;i<m;i++){const p=[points[(i+m-1)%m],points[i],points[(i+1)%m],points[(i+2)%m]];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*p[1][j]+(p[2][j]-p[0][j])*t+(2*p[0][j]-5*p[1][j]+4*p[2][j]-p[3][j])*t*t+(3*p[1][j]-p[0][j]-3*p[2][j]+p[3][j])*t*t*t);out.push({x:f('x'),y:f('y')});}}return out;}
export const DRIFT_LINE=loop(GATES),PER_GATE=12;
// The way in from the car park is closed while somebody is out there.
export const LANE_SHUT={x:11167,y:4604,w:116,h:16,a:0};
export const onPad=(p,e=0)=>p.x>PAD.x-e&&p.x<PAD.x+PAD.w+e&&p.y>PAD.y-e&&p.y<PAD.y+PAD.h+e;
// How far from the middle of the painted track, and how far is too far.
export const TRACK=82;
export const offLine=p=>{let best=1e9;for(const q of DRIFT_LINE){const d=(p.x-q.x)**2+(p.y-q.y)**2;if(d<best)best=d;}return Math.sqrt(best);};
// Points are only his once she grips again. Until then they are on the table:
// he can straighten up and bank them, or throw her into another and risk the lot.
export const BANK_AFTER=.85;
export class DriftScore{
 constructor(){this.score=0;this.pending=0;this.mult=1;this.chain=0;this.links=0;this.grip=0;this.gate=0;this.lap=1;this.done=false;this.best=1;this.hot=false;this.off=0;this.last=null;}
 // How much of the time he has to decide in is left.
 get deciding(){return this.pending>0&&!this.hot?Math.max(0,1-this.grip/BANK_AFTER):0;}
 end(kind,why=''){this.last={kind,why,points:Math.floor(this.pending)};if(kind==='bank')this.score+=Math.floor(this.pending);this.pending=0;this.chain=0;this.links=0;this.mult=1;this.grip=0;return kind;}
 // Sliding fast enough and far enough sideways, this very moment?
 step(dt,p,speed,slip,hit){
  const said=[];if(this.done)return said;const side=Math.abs(slip),v=Math.abs(speed),was=this.hot;this.off=offLine(p);const wide=this.off>TRACK;this.hot=side>.15&&v>70&&!wide&&!hit;
  if((hit||wide)&&this.pending>0){said.push(this.end('lost',hit?'hit':'off'));}
  else if(this.hot){
   if(!was&&this.pending>0&&this.grip>.12){this.links++;said.push('link');}this.grip=0;this.chain+=dt;const m=this.mult;this.mult=Math.min(5,1+this.links+Math.floor(this.chain/1.6));if(this.mult>m)said.push('up');this.best=Math.max(this.best,this.mult);
   this.pending+=Math.min(side,.9)*v*dt*this.mult*1.35;
  }else if(this.pending>0&&(this.grip+=dt)>=BANK_AFTER)said.push(this.end('bank'));
  const q=GATES[this.gate];if(Math.hypot(p.x-q.x,p.y-q.y)<q.r){this.gate++;if(this.gate===GATES.length){this.gate=0;if(this.lap>=LAPS){if(this.pending>0)said.push(this.end('bank'));this.done=true;said.push('done');}else{this.lap++;said.push('lap');}}else said.push('gate');}
  return said;
 }
}
export const inArena=(x,y,r)=>((x-BOWL.x)/(BOWL.rx-r))**2+((y-BOWL.y)/(BOWL.ry-r))**2<1;
