// Every ordinary car, van and lorry parked across the river. They are real
// vehicles, so any of them can be borrowed. Far from the player they sleep.
import {eastOpen} from './act.mjs?v=112';
import {LORRIES,STOP_CARS,FARM_CARS} from './yards-plan.mjs?v=135';
import {PARKED} from './pod-plan.mjs?v=125';
import {POWER_CARS} from './power-plan.mjs?v=122';
const models=['hatchback','saloon','standard','suv','hatchback','coupe','standard'];
export const EAST_PARKED=eastOpen?[...LORRIES.map(p=>({...p,sleeps:true})),...[...STOP_CARS,...FARM_CARS.filter(p=>!p.tree),...POWER_CARS,...PARKED].map((p,i)=>({sleeps:true,x:p.x,y:p.y,a:p.a,color:p.color,model:p.kind||models[(i*5+(i/7|0))%7]}))]:[];
