// Behind the food stalls at Santa Pod: three flattened cars, and a ramp at
// either end. Geometry only. The monster trucks have been at them already.
const rect=(x,y,w,h,more)=>({x,y,w,h,...more});
export const STUNT={x:11480,y:3484};
export const FLAT_CARS=[[-38,'#3f6c9c'],[0,'#c7913a'],[38,'#5a8f63']].map(([u,color],i)=>({x:STUNT.x+u,y:STUNT.y+(i-1)*2,a:-Math.PI/2+(i-1)*.05,color}));
export const FLAT=rect(STUNT.x-56,STUNT.y-33,112,66,{id:'flattened'});
// way: which direction you are going when you go up it.
export const KICKERS=[1,-1].map(way=>({way,lip:STUNT.x-way*60,foot:STUNT.x-way*134,y:STUNT.y,half:25}));
// The fourth one along is on the middle roof.
export const ON_ROOF={x:STUNT.x,y:STUNT.y-3};
