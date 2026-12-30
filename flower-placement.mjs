import {PAVING,roadConflicts,segmentHitsRect,overlap,expand,bounds} from './borough-plan.mjs?v=145';
import {nodes,inPoly} from './terrain.mjs?v=145';
import {makeJunctionPatches} from './road-joins.mjs?v=71';
import {OUTSKIRT_PAVING} from './outskirts-plan.mjs?v=142';

// Match the painted kerbs and dirt shoulders, including the curved junction mouths.
const shoulders=[...makeJunctionPatches(nodes,17).filter(p=>p.surface==='road'),...makeJunctionPatches(nodes,6).filter(p=>p.surface==='dirt')];
const paved=[...PAVING,...OUTSKIRT_PAVING].filter(p=>p.id!=='school-field').map(p=>({...p,bounds:bounds(p)}));
function touchesPolygon(rect,points){
 const corners=[{x:rect.x,y:rect.y},{x:rect.x+rect.w,y:rect.y},{x:rect.x+rect.w,y:rect.y+rect.h},{x:rect.x,y:rect.y+rect.h}];
 return corners.some(p=>inPoly(p.x,p.y,points))||points.some((p,i)=>segmentHitsRect(p,points[(i+1)%points.length],rect));
}
export function flowerClearOfRoutes(x,y,radius=6){
 const rect={x:x-radius,y:y-radius,w:radius*2,h:radius*2},edge=expand(rect,3);
 if(roadConflicts(rect,3).length)return false;
 if(shoulders.some(p=>overlap(edge,p.bounds)&&touchesPolygon(edge,p.points)))return false;
 return !paved.some(p=>overlap(edge,p.bounds)&&(!p.points||touchesPolygon(edge,p.points)));
}
