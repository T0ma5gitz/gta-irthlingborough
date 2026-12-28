import {squeezed} from './nooks.mjs?v=112';
import {farmStaticBlocked,FARM_OFFICE_DOOR} from './farm-plan.mjs?v=71';
import {SKYLINE_CONTAINER} from './treasure-plan.mjs?v=71';
// District geometry and the approved farm-access reroute. Established buildings,
// pitches, entrances and lake boundaries remain fixed.
export const REC_EXTENSION={x:140,y:140,w:2250,h:2670};
export const COURT={x:620,y:650,w:700,h:450,gate:{x:970,y:1120,width:120}};
export const FARM={x:160,y:3020,w:1510,h:2590,name:'Cross Way Farm'};
export const CROP_FIELDS=[{x:180,y:3510,w:330,h:1000,color:'#a9b18b'},{x:180,y:4800,w:1150,h:760,color:'#b9b084'},{x:970,y:3040,w:520,h:360,color:'#9eae81'},{x:1280,y:3650,w:220,h:1000,color:'#a3b594'}];
export const PADDOCK={x:650,y:3870,w:530,h:600,gate:{x:915,y:4470,width:120}};
export const WORKS={x:5500,y:3570,w:2420,h:1990,name:'Nene Works',gate:{x:7080,y:3570,width:280}};
export const WORKS_GROUND=[[5520,3600],[7890,3600],[7890,5520],[5500,5520],[5510,4300]].map(([x,y])=>({x,y}));
export const OUTSKIRT_ROADS=[
 {id:'rec-outer-loop',surface:'dirt',width:72,p:[[2420,2080],[2330,1350],[2100,650],[1800,300],[1020,250],[400,350],[230,900],[250,1700],[430,2350],[940,2680],[1770,2760],[2080,2520],[2230,2260],[2420,2080]]},
 {id:'rec-court-west',surface:'dirt',width:62,p:[[430,2350],[580,2000],[690,1530],[970,1260],[970,1120]]},
 {id:'rec-court-east',surface:'dirt',width:62,p:[[2100,650],[1830,890],[1610,1190],[1250,1370],[970,1350],[970,1220],[970,1120]]},
 {id:'farm-access',surface:'road',width:112,p:[[2570,3070],[2580,3240],[2420,3325],[2180,3300],[1900,3240],[1570,3280],[1250,3500]]},
 {id:'farm-yard-loop',surface:'dirt',width:84,p:[[1250,3500],[900,3570],[500,3740],[500,4550],[850,4810],[1200,4690],[1330,4050],[1250,3500]]},
 {id:'farm-allotments',surface:'dirt',width:66,p:[[1250,3500],[1000,3440],[650,3430],[300,3440]]},
 {id:'farm-paddock-gate',surface:'dirt',width:54,p:[[850,4810],[915,4600],[915,4470]]},
 {id:'works-access',surface:'road',width:120,p:[[6630,2640],[6750,2800],[6750,3230],[7070,3590],[7130,3820],[7130,3970]]},
 {id:'works-west-bend',surface:'road',width:126,p:[[7130,3970],[6800,3900],[6100,3960],[5740,4330],[5890,4920],[6200,5190],[6550,5110],[6800,4650]]},
 {id:'works-east-run',surface:'road',width:126,p:[[6800,4650],[7230,4700],[7560,4490],[7520,4040],[7130,3970]]},
 {id:'works-south-switchbacks',surface:'dirt',width:112,p:[[6800,4650],[7200,4940],[7520,5120],[7320,5390],[6860,5460],[6590,5260],[6800,4650]]},
 {id:'works-cut-through',surface:'road',width:96,p:[[6800,4650],[6460,4460],[6460,4190],[6800,3900]]},
 {id:'works-container-alley',surface:'road',width:88,p:[[7230,4700],[7160,4400],[7100,4160],[7130,3970]]}
];
const apronControls=[[6040,4350],[6170,4315],[6310,4330],[6340,4370],[6355,4440],[6355,4530],[6330,4600],[6280,4640],[6180,4650],[6070,4620],[6020,4570],[6005,4490],[6010,4415]];
function roundedLoop(controls){const out=[];for(let i=0;i<controls.length;i++){const a=controls[(i-1+controls.length)%controls.length],b=controls[i],c=controls[(i+1)%controls.length],d=controls[(i+2)%controls.length];for(let j=0;j<6;j++){const t=j/6,t2=t*t,t3=t2*t;out.push({x:.5*(2*b[0]+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),y:.5*(2*b[1]+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)});}}return out;}
export const OUTSKIRT_PAVING=[{id:'works-skidpad',x:6000,y:4310,w:390,h:345,points:roundedLoop(apronControls)},{id:'works-loading',x:7280,y:4220,w:350,h:250},{id:'rec-basketball',x:COURT.x,y:COURT.y,w:COURT.w,h:COURT.h}];
export const PARK_BENCHES=[{id:'court-south',x:830,y:1178,a:0},{id:'court-east',x:1440,y:850,a:-Math.PI/2},{id:'rec-west-fork',x:450,y:2050,a:-Math.PI/2}];
export function benchBounds(b,pad=0){const vertical=Math.abs(Math.sin(b.a))>.5;return{x:b.x-(vertical?12:40)-pad,y:b.y-(vertical?40:12)-pad,w:(vertical?24:80)+pad*2,h:(vertical?80:24)+pad*2};}
export const OUTSKIRT_BUILDINGS=[
 {id:'farm-cottage',x:200,y:3650,w:200,h:145,kind:'cottage',color:'#ad8b6a'},
 {id:'farm-barn',x:230,y:4750,w:250,h:200,kind:'barn',color:'#8b7662'},
 {id:'farm-store',x:430,y:5140,w:260,h:135,kind:'barn',color:'#786a61'},
 {id:'works-foundry',x:5770,y:3620,w:410,h:180,kind:'foundry',color:'#866f67'},
 {id:'works-garage',x:7610,y:3650,w:260,h:220,kind:'warehouse',color:'#7a8182'},
 {id:'works-machine-shop',x:6740,y:4130,w:190,h:220,kind:'warehouse',color:'#85837a'},
 {id:'works-east-warehouse',x:7700,y:4730,w:180,h:370,kind:'warehouse',color:'#72818a'},
 {id:'works-office',x:5510,y:3760,w:190,h:140,kind:'office',color:'#9a8175'}
];
export const CONTAINERS=[
 {x:6950,y:4230,w:62,h:175,color:'#a96753'},
 {x:7290,y:4340,w:62,h:175,color:'#657f7d'},
 {x:7330,y:3805,w:210,h:62,color:'#a59061'},
 {x:6050,y:4840,w:190,h:62,color:'#76858b'},
 {...SKYLINE_CONTAINER}
];
export const TYRE_ISLANDS=[{x:6270,y:4480,r:31},{x:7490,y:4320,r:27}];
export const OUTSKIRT_SIGNS=[{x:1570,y:3490,w:270,h:84,title:'CROSS WAY FARM',subtitle:'ALLOTMENTS · PADDOCK'},{x:6570,y:3620,w:335,h:84,title:'NENE WORKS',subtitle:'LIGHT INDUSTRY. HEAVY EXCUSES.',industrial:true}];
export const OUTSKIRT_NPCS=[{x:930,y:3310,a:1.7,color:'#c7b17e',role:'gardener'}];
function fenceRect(r,gap){const x=r.x,y=r.y,w=r.w,h=r.h,g=gap||r.gate;return [
 {a:{x,y},b:{x:x+w,y}},{a:{x,y},b:{x,y:y+h}},{a:{x:x+w,y},b:{x:x+w,y:y+h}},
 {a:{x,y:y+h},b:{x:g.x-g.width/2,y:y+h}},{a:{x:g.x+g.width/2,y:y+h},b:{x:x+w,y:y+h}}
 ];}
export const COURT_FENCES=fenceRect({x:COURT.x-20,y:COURT.y-20,w:COURT.w+40,h:COURT.h+40,gate:COURT.gate});
export const PADDOCK_FENCES=fenceRect(PADDOCK);
export const WORKS_FENCES=[
 {a:{x:WORKS.x,y:WORKS.y},b:{x:WORKS.gate.x-WORKS.gate.width/2,y:WORKS.y}},
 {a:{x:WORKS.gate.x+WORKS.gate.width/2,y:WORKS.y},b:{x:WORKS.x+WORKS.w,y:WORKS.y}},
 {a:{x:WORKS.x,y:WORKS.y},b:{x:WORKS.x,y:WORKS.y+WORKS.h}},
 {a:{x:WORKS.x+WORKS.w,y:WORKS.y},b:{x:WORKS.x+WORKS.w,y:WORKS.y+WORKS.h}},
 {a:{x:WORKS.x,y:WORKS.y+WORKS.h},b:{x:WORKS.x+WORKS.w,y:WORKS.y+WORKS.h}}
];
const rectHit=(x,y,r,b)=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h;
export function segmentDistance(x,y,s){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,t=Math.max(0,Math.min(1,((x-s.a.x)*dx+(y-s.a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-s.a.x-dx*t,y-s.a.y-dy*t);}
const fences=[...COURT_FENCES,...PADDOCK_FENCES,...WORKS_FENCES];
export function outskirtsBlocked(x,y,r=10){
 if(farmStaticBlocked(x,y,r))return true;
 const officeThreshold=r<18&&Math.abs(x-FARM_OFFICE_DOOR.x)<25&&y>FARM_OFFICE_DOOR.y-18;
 if(OUTSKIRT_BUILDINGS.some(b=>!(b.id==='farm-cottage'&&officeThreshold)&&rectHit(x,y,r,b))||CONTAINERS.some(b=>rectHit(x,y,r,b)))return true;
 if(TYRE_ISLANDS.some(b=>Math.hypot(x-b.x,y-b.y)<r+b.r))return true;
 return !squeezed(x,y,r)&&fences.some(s=>segmentDistance(x,y,s)<r+3);
}
export function outskirtsDistrict(p){if(p.x>WORKS.x&&p.y>WORKS.y&&p.y<WORKS.y+WORKS.h)return'NENE WORKS';if(p.x<FARM.x+FARM.w&&p.y>FARM.y&&p.y<FARM.y+FARM.h)return'CROSS WAY FARM';if(p.x<2390&&p.y<2810)return'THE REC';return null;}
export const OUTSKIRT_PLACES=[{x:970,y:800,name:'THE REC',type:'park'},{x:900,y:3700,name:'CROSS WAY FARM',type:'farm'},{x:6800,y:4400,name:'NENE WORKS',type:'industrial'}];
export function sceneryClear(x,y,r=0){
 if(OUTSKIRT_BUILDINGS.some(b=>rectHit(x,y,r+25,b))||CONTAINERS.some(b=>rectHit(x,y,r+20,b)))return false;
 if(PARK_BENCHES.some(b=>rectHit(x,y,r+18,benchBounds(b))))return false;
 if(OUTSKIRT_SIGNS.some(b=>rectHit(x,y,r+15,b))||CROP_FIELDS.some(b=>rectHit(x,y,r+5,b)))return false;
 if(OUTSKIRT_PAVING.some(b=>rectHit(x,y,r+18,b)))return false;
 if(rectHit(x,y,r+18,COURT)||rectHit(x,y,r+15,{x:300,y:3030,w:590,h:330}))return false;
 if(TYRE_ISLANDS.some(b=>Math.hypot(x-b.x,y-b.y)<r+b.r+15))return false;
 return !fences.some(s=>segmentDistance(x,y,s)<r+12);
}
