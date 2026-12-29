// "Lunch at 3 a.m.": where everything and everybody is on the big night.
import {bridgePoint,BRIDGE} from './east-plan.mjs?v=128';
import {PARKED} from './larry-plan.mjs?v=128';
import {REPAIR_BAY,GRANDMA_DOOR,HOME} from './borough-layout.mjs?v=128';
const PI=Math.PI;
export const LUNCH='Grand Theft Grandma';
export const THREE_AM=180,NIGHT_SKY={rain:.55,wet:.8,cloud:.5,canopy:0};
// ---- Getting her out ------------------------------------------------------------
export const UNDER={x:510,y:280,a:PI/2};
export const SHED={x:3099,y:4903,w:122,h:32,cx:3160,line:4935};
export const ROLL=[{x:3160,y:4868,a:PI/2},{x:3160,y:5092,a:PI/2},{x:3136,y:5196,a:PI*.86}];
export const BESIDE={x:3150,y:5136,a:.8};
// Parked where a very loud car is bound to go past them. Two alarms, then no more.
export const SLEEPERS=[{x:2868,y:5108,a:PI,model:'hatchback',color:'#8a5f6d'},{x:3452,y:5404,a:.1,model:'hatchback',color:'#5f7f95'},{x:7560,y:1364,a:-.12,model:'saloon',color:'#a7a48f'},{x:4300,y:2720,a:0,model:'suv',color:'#6f8a72'}];
// ---- The power station ----------------------------------------------------------
export const CALL_BY={x:10246,y:1950,a:PI},ON_FOOT={x:10206,y:2020,a:PI*.95};
export const HOSTS=[{x:9500,y:2142,a:0},{x:9606,y:2146,a:PI}],HOSTS_IN=[{x:566,y:846,a:0},{x:716,y:846,a:PI}];
// ---- The yard -------------------------------------------------------------------
export const DOORSTEP={x:9176,y:6482};
export const HIDES=[{x:9176,y:6484,r:44},{x:9098,y:6692,r:42},{x:9272,y:6758,r:46},{x:9466,y:6728,r:46}];
export const LAUNDRY={x:9640,y:6640};
const wave=(t,s,p)=>Math.sin(t*s+p),beam=(t,at,r=60)=>({t,at,r});
export const BEAMS=[
 beam(2,t=>({x:9150+wave(t,1.05,0)*150,y:6590+wave(t,1.05,0)*16})),
 beam(4,t=>({x:9186+wave(t,.7,1)*26,y:6700+wave(t,1.35,1)*138})),
 beam(3,t=>({x:9364+wave(t,1.5,2.4)*34,y:6700+wave(t,1.5,2.4)*132})),
 beam(4,t=>({x:9552+wave(t,1.3,.4)*92,y:6716+wave(t,1.3,.4)*70})),
 beam(1,t=>({x:9552-wave(t,1.3,.4)*92,y:6664+wave(t,1.3,.4)*66}))
];
// Up the drive: one light walks its length, the other keeps crossing it.
export const DRIVE_BEAMS=[
 beam(1,t=>({x:9594+wave(t,.9,0)*18,y:6330+wave(t,.62,0)*250}),70),
 beam(3,t=>({x:9592+wave(t,1.12,1.2)*190,y:6190+wave(t,.5,2)*46}),66),
 beam(4,t=>({x:9600+wave(t,1.24,3)*170,y:6470}),64)
];
export const STOPS=[{x:9640,y:6640},{x:9612,y:6440},{x:9592,y:6170}],TOP={x:9590,y:6052};
export const LANE_EDGE=(x,y)=>x<9480||x>9702||y<6010||y>6700;
// ---- At the gates ---------------------------------------------------------------
export const GATE={x:9590,y:5932};
export const CAUGHT={x:9524,y:6054};
export const RUN_UP=[9590,5300],SKID={x:9622,y:6150};
// Nose to tail, right across the way out. There is no driving round it, only over it.
export const CORDON=[{x:9504,y:5796,a:2.1},{x:9676,y:5796,a:PI-2.1},{x:9590,y:5744,a:0}];
// The little gatehouse. Out of its door, between the laundry cart and the gates, to her.
export const LODGE_DOOR={x:9760,y:6070},GATE_RUN=[{x:9738,y:6086},{x:9668,y:6072},{x:9616,y:6016},{x:9550,y:5993}],GATE_FLEE=[{x:9430,y:5964},{x:8864,y:5962}];
// A torch is held out in front, in the right hand, and points where he does.
export const torchAt=p=>({x:p.x+Math.cos(p.a)*17-Math.sin(p.a)*7,y:p.y+Math.sin(p.a)*17+Math.cos(p.a)*7-(p.lift||0)});
// ---- Police on the roads ----------------------------------------------------------
const across=(x,y,a,n)=>({x:x-Math.sin(a)*n,y:y+Math.cos(a)*n});
const block=(x,y,a)=>({x,y,a,cars:[{...across(x,y,a,-35),a:a+PI/2+.3},{...across(x,y,a,40),a:a-PI/2+.25}],men:[{...across(x,y,a,-88)},{...across(x,y,a,92)}],cones:[-66,-4,70].map(n=>{const p=across(x,y,a,n);return {x:p.x+Math.cos(a)*74,y:p.y+Math.sin(a)*74};})});
export const BLOCKS=[block(10020,3267,1.92),block(8871,1851,1.72)];
export const INSIDE_GATES={x:9616,y:6120,a:-PI/2},BEFORE_BRIDGE={x:9700,y:850,a:PI};
// ---- The jump ---------------------------------------------------------------------
export const FACING=BRIDGE.angle+PI,LANE=33;
export const RAMP={foot:642,top:412,min:372,land:-190,stop:-560};
export const FOOT=PARKED.foot;
// The other lane is full of what is left over.
export const SPARE=[{...bridgePoint(545,-24),w:58,h:78,a:BRIDGE.angle},{...bridgePoint(470,-44),w:58,h:40,a:BRIDGE.angle}];
export const EDGE_CARS=[{along:968,across:-38,a:.16},{along:986,across:30,a:-.12},{along:1096,across:0,a:0}];
// ---- Home again -------------------------------------------------------------------
export const FIT_BAY={x:4050,y:2676,a:-PI/2},WAITING={x:3938,y:2650,a:.6};
// In along the shop front and through his own door, well clear of whoever is in the bay.
export const SHOP_DOOR={x:4224,y:2580},WAY_IN=[{x:3956,y:2600},{x:4222,y:2600},SHOP_DOOR];
export const inBay=c=>c.x>REPAIR_BAY.x-10&&c.x<REPAIR_BAY.x+REPAIR_BAY.w+10&&c.y>REPAIR_BAY.y-10&&c.y<REPAIR_BAY.y+REPAIR_BAY.h+14;
export const DROP={x:4950,y:4742},HER_PATH=[{x:4900,y:4690},{x:4730,y:4680},{x:GRANDMA_DOOR.x,y:GRANDMA_DOOR.y+18}];
export const DRIVEWAY={x:3160,y:5030},FRONT_DOOR={x:HOME.x,y:HOME.y};
// It pulls out, on a Sunday.
export const SPREAD={x:293,y:282,w:172,h:106};
export const TABLE={charlie:{x:281,y:335,a:0},lewis:{x:348,y:269,a:PI/2},isaac:{x:410,y:269,a:PI/2},dad:{x:477,y:335,a:PI},grandma:{x:379,y:401,a:-PI/2}};
