// "You Alright, Larry?": where everything stands. Numbers only, so the art,
// the rules and the checks all read the same yard.
import {bridgePoint,BRIDGE} from './east-plan.mjs?v=118';
import {OPTIONAL_INTERIORS} from './optional-interiors.mjs?v=118';
const PI=Math.PI;
export const LARRY='You Alright, Larry?';
// The gate, the way through it on foot, and just inside.
export const GATE={x:7051,y:3570},OUTSIDE={x:7051,y:3500},INSIDE={x:7058,y:3646};
// Parked right across it. Room for a boy; not for a car.
export const BLOCKADE=[{kind:'van',x:6985,y:3560,w:90,h:42,a:.03,color:'#e8b437'},{kind:'van',x:7117,y:3573,w:90,h:42,a:PI-.03,color:'#e9e6da'},{kind:'digger',x:7192,y:3560,w:104,h:54,a:-PI/2}];
// The gap is for feet. Nothing with wheels and an engine gets through it.
export const GATE_GAP={x:7051,y:3566,w:44,h:44,a:0};
export const BLOCKADE_CONES=[{x:7024,y:3524},{x:7079,y:3536},{x:6950,y:3522},{x:7146,y:3538}];
export const inWorks=p=>p.x>5480&&p.x<7920&&p.y>3592&&p.y<5570;
// Where he and the car go back to, having driven into it.
export const RUN_UP={x:6858,y:3340,a:.76};
export const FOUNDRY={x:5975,y:3830};
export const HOOK={x:655,y:52,stand:{x:655,y:104}};
// ---- Sneaking in ----------------------------------------------------------
export const VIEW={range:185,half:.4,near:27};
// Each worker walks his beat, has a look round at both ends, and turns back.
export const WATCH=[
 [[6955,3838],[6955,3640]],
 [[6800,3936],[6560,3936]],
 [[6740,3728],[6500,3700]],
 [[6345,3640],[6345,3872]],
 [[6190,3905],[5960,3905]],
 [[7180,4060],[6900,4080]],
 [[5850,4090],[6150,4060]]
];
// Stacks of this and that to hide behind. Centre, width, height, what it is.
export const COVER=[
 {x:6868,y:3752,w:66,h:42,kind:'pallets'},{x:6640,y:3812,w:70,h:36,kind:'pipes'},{x:6440,y:3752,w:44,h:62,kind:'pallets'},
 {x:6262,y:3716,w:62,h:42,kind:'skip'},{x:6216,y:3796,w:54,h:36,kind:'pallets'},{x:6480,y:4040,w:70,h:40,kind:'skip'}
];
// The vans across the gate are something to be behind as well.
export const YARD_COVER=[...COVER,...BLOCKADE.map(b=>Math.abs(Math.sin(b.a))>.5?{x:b.x,y:b.y,w:b.h,h:b.w}:{x:b.x,y:b.y,w:b.w,h:b.h})];
// ---- Inside the steelworks ------------------------------------------------
export const ROOM='nene-metalworks',ROOM_VIEW=150,DOORWAY={x:500,y:622,a:-PI/2};
export const ROOM_COVER=OPTIONAL_INTERIORS[ROOM].furniture.map(f=>({x:f.x+f.w/2,y:f.y+f.h/2,w:f.w,h:f.h}));
export const ROOM_WATCH=[
 [[445,337],[755,337]],
 [[720,600],[720,372]],
 [[880,232],[640,232]],
 [[130,560],[318,560]],
 [[335,225],[335,320]]
];
export const LOOKING_ON=[{x:7486,y:5078,a:.2},{x:7470,y:5112,a:-.1},{x:7122,y:5226,a:1.3},{x:7105,y:5196,a:1.5},{x:7612,y:5506,a:-2},{x:7646,y:5492,a:-2.3}];
export const FOREMAN={x:7520,y:5506,a:-1.6},DRIVER={x:7150,y:5488,a:-.7};
// ---- The loading yard -----------------------------------------------------
export const YARD={x:7560,y:4850},FORK_AT={x:7600,y:4796,a:PI/2};
// Where the boss stands while Larry finds his feet.
export const BESIDE={x:7506,y:4872,a:-.5};
export const SHUTTER={x:7745,y:5068,w:90,h:32};
export const TRUCK_STOP={x:7215,y:5420,a:PI},TAIL=TRUCK_STOP.x+25+178,FOOT={x:TAIL+44,y:TRUCK_STOP.y},DROP={x:FOOT.x+62,y:FOOT.y};
// Where each crate ends up along the deck: the far end first.
export const SLOTS=[58,14,-30].map(u=>TAIL-93-u);
export const TRUCK_OUT=[[7790,4990],[7790,5150],[7788,5236],[7758,5312],[7694,5378],[7600,5414],[7480,5420],[TRUCK_STOP.x,TRUCK_STOP.y]];
// One crate, one way round to the ramp. The forklift starts behind each.
export const CRATES=[
 {fork:{x:7600,y:4796,a:PI/2},crate:{x:7600,y:4910}},
 {fork:{x:7290,y:4806,a:PI/2},crate:{x:7290,y:4912}},
 {fork:{x:6916,y:4826,a:PI/2},crate:{x:6916,y:4934}}
];
const bar=(x1,y1,x2,y2)=>({kind:'barrier',x:(x1+x2)/2,y:(y1+y2)/2,w:Math.max(9,Math.abs(x2-x1)),h:Math.max(9,Math.abs(y2-y1)),a:0});
const stack=(kind,x,y,w,h)=>({kind,x,y,w,h,a:0});
export const CLUTTER=[
 // Second crate: down between the pipes.
 bar(7160,4746,7420,4746),bar(7160,4760,7160,4960),bar(7420,4760,7420,4960),stack('pipes',7189,5066,68,206),stack('pipes',7391,5066,68,206),
 // Third crate: past the tree, under the hook, below the locked container.
 bar(6852,4764,7008,4764),stack('pallets',6838,4844,34,60),stack('pipes',6838,4966,34,170),bar(7010,4776,7010,5106),
 bar(6786,5186,6786,5486),bar(6786,5498,6984,5498),stack('pallets',7038,5432,92,76)
];
export const WEST_WAY=CLUTTER.slice(5);
export const ICE={x:6916,y:5076,rx:54,ry:58};
export const CRANE={x:6938,y:5268,swing:78,period:4.4,r:15};
export const hookAt=t=>({x:CRANE.x+Math.sin(t/CRANE.period*PI*2)*CRANE.swing,y:CRANE.y,v:Math.cos(t/CRANE.period*PI*2)});
export const STROLL={y:5240,x1:7196,x2:7392,speed:40};
// ---- At the bridge --------------------------------------------------------
const facing=BRIDGE.angle+PI,lane=33;
// Half-way over, filling one lane, with the ramp towards the far bank.
const MID=505;
export const PULL_IN=bridgePoint(MID+10,-22);
export const PARKED={cab:{...bridgePoint(MID-110,lane),a:facing},bed:{...bridgePoint(MID,lane),a:facing},foot:{...bridgePoint(MID+117,lane),a:facing}};
export const CONES=[bridgePoint(MID+169,lane-24),bridgePoint(MID+169,lane+24)];
// Up on the grass before the bridge, where nobody has to drive round it.
export const SIGN=bridgePoint(BRIDGE.length+96,124);
export const LEWIS_AT=bridgePoint(MID+147,-26);
// Once he is out on the road, that is where he starts again.
export const SET_OFF={x:6800,y:3292,a:-2.02};
// ---- Shapes touching shapes -------------------------------------------------
// Boxes: centre, full size, angle.
const axes=b=>{const a=b.a||0;return [{x:Math.cos(a),y:Math.sin(a)},{x:-Math.sin(a),y:Math.cos(a)}];};
export function boxesTouch(p,q){
 const P=axes(p),Q=axes(q),dx=q.x-p.x,dy=q.y-p.y;
 return [...P,...Q].every(n=>Math.abs(dx*n.x+dy*n.y)<=(p.w*Math.abs(P[0].x*n.x+P[0].y*n.y)+p.h*Math.abs(P[1].x*n.x+P[1].y*n.y)+q.w*Math.abs(Q[0].x*n.x+Q[0].y*n.y)+q.h*Math.abs(Q[1].x*n.x+Q[1].y*n.y))/2);
}
export function boxNear(b,x,y,r){const [u,v]=axes(b),dx=x-b.x,dy=y-b.y,s=dx*u.x+dy*u.y,t=dx*v.x+dy*v.y;return Math.hypot(Math.max(0,Math.abs(s)-b.w/2),Math.max(0,Math.abs(t)-b.h/2))<r;}
// How far a line of sight gets before something is in the way.
export function sightLine(x,y,a,range,covers=COVER){
 let far=range;const dx=Math.cos(a),dy=Math.sin(a);
 for(const b of covers){
  let lo=0,hi=far;
  for(const [o,d,c,h] of [[x,dx,b.x,b.w/2],[y,dy,b.y,b.h/2]]){if(Math.abs(d)<1e-6){if(Math.abs(o-c)>h)lo=1/0;continue;}const p=(c-h-o)/d,q=(c+h-o)/d;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));}
  if(lo<hi&&lo<far)far=lo;
 }
 return far;
}
export function spots(w,p,covers=w.covers||COVER){
 const dx=p.x-w.x,dy=p.y-w.y,d=Math.hypot(dx,dy);if(d<VIEW.near)return true;if(d>(w.range||VIEW.range))return false;
 const to=Math.atan2(dy,dx);return Math.abs(Math.atan2(Math.sin(to-w.a),Math.cos(to-w.a)))<VIEW.half&&sightLine(w.x,w.y,to,d,covers)>=d-6;
}
// ---- The forklift -----------------------------------------------------------
// It turns about its front wheels, so the back end does the swinging.
export const FORK={length:56,width:34,axle:14,reach:47,radius:64,crate:{w:36,h:38},give:3};
export function forkShapes(p,loaded,give=FORK.give){
 const c=Math.cos(p.a),s=Math.sin(p.a),at=(d,w,h)=>({x:p.x+c*d,y:p.y+s*d,w:w-give*2,h:h-give*2,a:p.a});
 return loaded?[at(0,FORK.length,FORK.width),at(FORK.reach,FORK.crate.w,FORK.crate.h)]:[at(0,FORK.length,FORK.width),at(40,26,22)];
}
