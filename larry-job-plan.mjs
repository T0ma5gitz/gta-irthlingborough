// "Don't Lie, Larry": where everything stands in Nene Works that day. Numbers
// only, so the art, the rules and the checks all read the same yard.
import {COVER} from './larry-plan.mjs?v=144';
const PI=Math.PI;
export const LARRY_SAT={x:858,y:438,a:-PI/2},LARRY_UP={x:858,y:482};
// Where to leave the car: on the road, well short of the vans.
export const PARK={x:6862,y:3376};
export const SIGN={x:6800,y:3446};
// Shut behind him, right across the way out. Drawn between two posts.
export const GATES={x0:6936,x1:7224,y:3622,depth:16};
export const gateHolds=(x,y,r)=>y>3560-r&&y<GATES.y+GATES.depth/2+r&&x>GATES.x0-14-r&&x<GATES.x1+14+r;
// The telling off, and where Lewis stands when he comes back to it.
export const MEET={larry:{x:7026,y:3690,a:0},lewis:{x:6988,y:3702,a:0},boss:{x:7076,y:3693,a:PI},w1:{x:7114,y:3669,a:PI},w2:{x:7114,y:3718,a:PI}},MARK={x:7050,y:3742,a:-PI/2};
export const COMING={boss:{x:7116,y:3972},w1:{x:7152,y:3950},w2:{x:7156,y:3996}};
// What everybody ends up driving.
export const FORK_HOME={x:6952,y:3902,a:PI};
export const MACHINES=[
 {id:'boss',kind:'forklift',x:7196,y:3846,a:PI,color:'#e8792b',length:56,width:34,gap:108,who:'boss'},
 {id:'w1',kind:'dumper',x:7224,y:3908,a:PI,length:92,width:48,gap:196,who:'w1'},
 {id:'w2',kind:'roller',x:7250,y:3972,a:PI,length:84,width:46,gap:280,who:'w2'}
];
export const ARRIVALS=[{kind:'crane',length:124,width:50,back:156,beep:.8},{kind:'digger',length:104,width:54,back:142,beep:1.14},{kind:'forklift',length:56,width:34,back:118,beep:.96,color:'#3f86b5'},{kind:'forklift',length:56,width:34,back:118,beep:1.3,color:'#c9483c'}];
// His own little bay, off the road and nobody else's.
export const BOSS_CAR={x:6752,y:3778,a:PI/2,model:'coupe',color:'#7a1f3d'};
export const BEATS=[
 [[6560,4000],[6420,4000]],[[6640,3700],[6470,3688]],[[6345,3640],[6345,3850]],[[6190,3880],[5960,3880]],[[7010,4076],[6880,4086]],[[5850,4110],[6150,4080]],[[7440,3920],[7440,4000]],[[6500,4640],[6640,4760]]
];
// Wood, metal, and nothing anybody will miss. x, y, what, which way round.
export const PILES=[
 [6604,3932,'barrels',0],[6478,3880,'pallets',.2],[6408,3950,'planks',1.2],[6284,3930,'pipes',.4],[6120,3996,'barrels',0],[6016,4040,'planks',.6],[5886,4176,'pallets',.1],[5822,4300,'pipes',1.5],[5796,4440,'barrels',0],[5836,4620,'planks',1.3],[5872,4776,'pallets',.3],[5936,4930,'barrels',0],[6044,5060,'planks',.9],[6206,5160,'pipes',.3],[6384,5196,'pallets',0],[6540,5120,'barrels',0],[6640,4980,'planks',1.1],[6686,4836,'pallets',.2],[6790,4716,'barrels',0],
 [6636,4056,'planks',1.3],[6540,4180,'barrels',0],[6426,4290,'pallets',.2],[6436,4440,'planks',1.4],[6536,4560,'pipes',.7],[6702,4612,'barrels',0],[6902,4640,'planks',.1],[7050,4664,'pallets',0],
 [7196,4060,'barrels',0],[7192,4190,'planks',1.5],[7140,4330,'pipes',1.4],[7146,4480,'pallets',.1],[7196,4600,'barrels',0],[7380,3992,'planks',.2],[7524,4050,'barrels',0],[7648,4130,'pallets',.4],[7604,4270,'planks',0],[7624,4520,'pipes',1.2],[7500,4620,'barrels',0],[7332,4696,'planks',.1],
 [6400,4870,'barrels',0],[6906,4870,'planks',.5],[7056,4964,'pallets',0],[6900,5070,'barrels',0],[7204,4900,'planks',1],[7356,5004,'barrels',0],[6960,4030,'pallets',.3],[6250,4160,'planks',.4],[6100,4420,'barrels',0]
].map(([x,y,kind,a],i)=>({id:i,x,y,kind,a,r:21}));
export const SAND=[[6340,4040],[5960,4300],[6300,4350],[6180,5000],[6850,4790],[7296,4090],[7430,4500],[6560,4460],[7060,4180],[7520,4860]].map(([x,y])=>({x,y,r:40}));
export const LOOS=[[6528,3838],[6070,4130],[5906,4690],[6704,4700],[7452,4090],[7080,4560],[6560,4300],[6260,5080]].map(([x,y],i)=>({id:i,x,y,w:30,h:30}));
export const COVERED=COVER;
// Where he works from now on.
export const POST={x:7004,y:3706,a:-PI/2};
