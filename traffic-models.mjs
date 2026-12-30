// Shared by ambient spawning, impact geometry, shadows and body artwork.
export const trafficModels={
 standard:{length:76,width:36,mass:1.3},
 saloon:{length:82,width:36,mass:1.3},
 hatchback:{length:65,width:34,mass:1.3},
 suv:{length:81,width:40,mass:1.3},
 coupe:{length:77,width:36,mass:1.3},
 van:{length:90,width:40,mass:1.3}
};
const models=Object.keys(trafficModels);
// Heavy goods never join the ordinary traffic, so they stay out of its draw.
Object.assign(trafficModels,{lorry:{length:90,width:46,mass:4.5},trailer:{length:186,width:50,mass:5},forklift:{length:56,width:34,mass:1.6},sleigh:{length:116,width:44,mass:3.4}});
// One of each, for one evening at Santa Pod.
Object.assign(trafficModels,{icecream:{length:94,width:44,mass:2},supercar:{length:84,width:40,mass:1.3},pickup:{length:86,width:38,mass:1.5},boxvan:{length:118,width:48,mass:2.6},caravan:{length:90,width:44,mass:1.1},muscle:{length:104,width:46,mass:1.75},podillac:{length:106,width:44,mass:1.75}});
const paints=['#868b90','#efece1','#356999','#ae3935','#e4ae35','#31353b'];
function pick(options,random,previous){
 const i=options.indexOf(previous),j=Math.floor(random*(options.length-(i<0?0:1)));
 return options[i>=0&&j>=i?j+1:j];
}
export function trafficFinish(roll,last){
 // Split one spawn roll so the population's seeded route and speed draws stay unchanged.
 const n=last?.model?models.length-1:models.length;
 return {model:pick(models,roll,last?.model),color:pick(paints,(roll*n)%1,last?.color)};
}

import {MPH_PER_UNIT} from './speed-units.mjs?v=71';

// Traffic keeps its original body type. These profiles are never ownership IDs.
function profile(name,topMPH,seconds,steer,brake,idleHz,redlineHz,filterHz,waveform='triangle'){
 const reverseSpeed=Math.round(topMPH*.94);
 return {name,steer,brake,reverseSpeed,driftDrag:32,driftGrip:2,driftMax:steer*.51,
  voice:{idleHz,redlineHz,filterHz,waveform,idleRPM:800,redlineRPM:redlineHz*39,
   topSpeed:topMPH/MPH_PER_UNIT,reverseSpeed,ratios:[.2,.4,.6,.8,1],
   gearSeconds:[.16,.18,.2,.22,.24].map(f=>f*seconds)}};
}
export const ROAD_CLASSES={
 standard:profile('Saloon',92,6.2,2.08,295,43,143,525),
 coupe:profile('Sports Coupé',105,5.05,2.32,320,53,194,610,'sawtooth'),
 suv:profile('4×4',84,7.2,1.78,275,32,121,460),
 van:profile('Commercial Van',73,8.4,1.55,260,26,103,320,'square'),
};
export function streetKey(v){return 'street-'+(v.model||'standard');}
export const streetProfiles=Object.fromEntries(models.map(model=>{
 const shape=trafficModels[model],spec=ROAD_CLASSES[model]||ROAD_CLASSES.standard;
 const name=model==='hatchback'?'Hatchback':model==='standard'?'Family car':spec.name;
 return [streetKey({model}),{...spec,...shape,name,model:name,axle:shape.length/2-14,track:shape.width/2-1}];
}));
const heavy=profile('Lorry',60,12,1.3,205,21,86,250,'square');
streetProfiles['street-lorry']={...heavy,...trafficModels.lorry,name:'Lorry',model:'Articulated lorry',axle:32,track:20};
streetProfiles['street-sleigh']={...heavy,voice:null,...trafficModels.sleigh,name:'Sleigh',model:'Sleigh',axle:36,track:17};
streetProfiles['street-trailer']={...heavy,voice:null,...trafficModels.trailer,name:'Trailer',model:'Trailer',axle:51,track:22};
streetProfiles['street-forklift']={...profile('Forklift',34,6,1.6,240,30,74,300,'square'),...trafficModels.forklift,name:'Forklift',model:'Forklift',axle:16,track:14};
for(const [id,name] of [['pickup','Pickup'],['boxvan','Box Van'],['caravan','Caravan'],['podillac','The Podillac']])streetProfiles['street-'+id]={...profile(name,60,8,1.8,260,27,95,330,'square'),...trafficModels[id],name,model:name,axle:trafficModels[id].length/2-16,track:trafficModels[id].width/2-2};
streetProfiles['street-icecream']={...profile('Ice Cream Van',56,8,1.9,260,27,92,330,'square'),...trafficModels.icecream,name:'Ice Cream Van',model:'Ice cream van',axle:30,track:20};
