// Put away at the back of the garage at home: not on the map, and not in
// anybody's way, until somebody picks one or asks for it. Moving it is enough.
export const BAY={x:3160,y:4900,a:Math.PI/2},KEPT=['clio','panda','kart','f1','skyline','motocross','podmobile'];
export const stored=v=>!!v&&v.x===BAY.x&&v.y===BAY.y;
// Six months on, everything he has collected is indoors.
export function putAway(save){
 const mine=save.extras?.profile?.garageVehicles||[];
 for(const id of KEPT)if(mine.includes(id)&&save[id]){Object.assign(save[id],BAY,{speed:0});if(id==='kart')save.kartAtTrack=false;if(save.impounded===id)save.impounded=null;}
 if(mine.includes(save.activeVehicle)&&save.activeVehicle!=='rs3')save.activeVehicle='rs3';save.activeBike='bicycle';return save;
}
