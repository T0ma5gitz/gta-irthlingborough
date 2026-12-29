// "Any Old Iron": where everything in the scrapyard stands on the morning after
// the derby, and what the magnet crane can reach. Geometry only.
import {SCRAP,CRANE,CRUSHER,DOG} from './yards-plan.mjs?v=141';
const UP=-Math.PI/2,PI=Math.PI;
export const REACH={near:98,far:374,left:SCRAP.x+44,right:SCRAP.x+SCRAP.w-92,top:SCRAP.y+92,bottom:SCRAP.y+SCRAP.h-58};
export const PIT={x:CRUSHER.x+98,y:CRUSHER.y+43,w:138,h:56};
// Parked with the arm over the heaps, well out of everybody's way.
export const REST={x:9096,y:5096};
// Nobody has parked any of these. They were tipped.
export const WRECKS=[
 {id:'pickup',model:'pickup',color:'#4f6f8c',no:51,x:9150,y:4796,a:UP+.05},
 {id:'saloon',model:'saloon',color:'#7c8f5a',no:27,x:9206,y:4800,a:-UP-.06},
 {id:'purple',model:'hatchback',color:'#8d5f93',no:66,x:9258,y:4794,a:UP-.08},
 {id:'gold',model:'hatchback',color:'#c2a24a',no:8,x:9348,y:4806,a:UP+.07},
 {id:'muscle',model:'muscle',color:'#17191e',podfather:true,x:9404,y:4800,a:UP-.04},
 {id:'boxvan',model:'boxvan',color:'#e7e2d3',no:14,x:9318,y:4886,a:.05},
 {id:'van',model:'van',color:'#a5553f',no:33,x:9264,y:5088,a:-.1},
 {id:'icecream',model:'icecream',color:'#d8382e',x:9446,y:4894,a:.09},
 {id:'caravan',model:'caravan',color:'#efe9da',x:9330,y:5024,a:PI-.05}
];
// The last of them, all stuck to one magnet at the same time.
export const REST_OF=['pickup','saloon','purple','van','boxvan'];
export const BOSS={dog:{x:9500,y:4802,a:-2.2},own:{x:9394,y:4828,a:.1},wait:{x:9510,y:4840,a:PI},ask:{x:9462,y:4846,a:.1},jam:{x:9478,y:5012},pull:{x:9390,y:4998,a:-.6},work:{x:9438,y:5008,a:-.35},after:{x:9500,y:4782,a:PI*.62}};
// Where the owner can stand and shout, wherever the magnet has got to.
export const SPOTS=[[9438,5008],[9476,4966],[9306,4938],[9060,5012],[9150,4868],[9354,5082],[9240,5062],[9500,4802],[9570,4856],[9394,4828],[9320,4800],[9540,5012],[9040,4870]].map(([x,y])=>({x,y,a:0}));
export const TALK={x:9554,y:4846,a:PI};
// The plug, the cab, a pile of old mattresses, and a barrow for one cube.
export const PLUG={x:9420,y:4980,w:26,h:16};
export const CAB={x:9264,y:4986};
export const MATTRESS={x:9338,y:5142,w:74,h:46};
export const BARROW={x:9622,y:5030};
export const OUTLET={x:9632,y:5094};
// Where he put it down, and where it stays.
export const PITCH={x:9064,y:4914,a:PI};
// Back to the cab with an empty magnet, and he can climb down again.
export const HOME_SPOT={x:9304,y:5010};
export const KENNEL={x:DOG.x+18,y:DOG.y+14,over:{x:9458,y:4738}};
export const DRIVE={x:9502,y:4838,a:PI};
export const BOSS_CAR={x:9634,y:4760,a:PI,model:'saloon',color:'#6b5a2f'};
// Room on the stack for a few more, in the order they are spat out.
export const STACK=[[9676,5138],[9676,5106,1],[9676,5030,1],[9640,5202,1],[9676,5138,1],[9676,5238,1]].map(([x,y,up])=>({x,y:y-(up?17:0),base:y,up:!!up}));
export const BIG_CUBE={x:9640,y:5150};
export const HANDS=[
 {id:'yard-1',x:9466,y:4766,a:PI*.7,kit:'hivis'},
 {id:'yard-boots',x:9148,y:5046,a:-.6,kit:'hivis'},
 {id:'yard-3',x:9604,y:4900,a:3,kit:'hat',color:'#5a6b4d'},
 {id:'yard-4',x:9548,y:4770,a:PI*.7,kit:'hivis'}
];
// Bits and pieces that turn out to have had some iron in them. Where each one
// is lying, and where on the magnet it ends up.
export const JUNK=[
 ['wheel',9018,5082,-72,-6],['bin',9306,4938,70,-2],['trolley',9150,5172,-88,30],['bath',9060,5106,86,34],['washer',9222,5150,-40,66],
 ['wheel',9268,5168,44,76],['bike',9560,4950,-98,58],['wheel',9640,4938,98,8],['pipe',9090,5180,-60,84],['bin',9400,4966,16,86],['drum',9592,4950,74,62],['wheel',8996,5160,-30,-16]
].map(([kind,x,y,u,v],i)=>({kind,x,y,u,v,i}));
// How the big things hang: across, down, and which way they are facing.
export const HANG={boxvan:[2,12,.1],pickup:[-56,20,1.25],saloon:[54,24,-1.05],purple:[-24,50,.45],van:[32,58,2.55],own:[2,92,-.16],dog:[66,-8,.12],boots:[-74,44,0]};
export const HIGH=96,JAMMED=130,TOUCH=14;
export const inYard=(p,pad=0)=>p.x>SCRAP.x-pad&&p.x<SCRAP.x+SCRAP.w+pad&&p.y>SCRAP.y-pad&&p.y<SCRAP.y+SCRAP.h+pad;
export {SCRAP,CRANE,CRUSHER};
