// Patch 9 widens only the western margin. Existing map coordinates stay fixed.
export const WORLD_WEST=-45;
export const WORLD_EDGE=25;
export const OUTSIDE_WORLD_COLOUR='#34363d';
// This is a final world-space mask, above scenery/actors and below screen UI.
// Collision and map coordinates remain unchanged.
export function shadeWorldPerimeter(c,camera,w,h,worldWidth=8000,worldHeight=7200){
 const left=camera.x-w/(2*camera.zoom)-1,right=camera.x+w/(2*camera.zoom)+1,top=camera.y-h/(2*camera.zoom)-1,bottom=camera.y+h/(2*camera.zoom)+1;
 c.save();c.fillStyle=OUTSIDE_WORLD_COLOUR;
 if(left<WORLD_WEST)c.fillRect(left,top,WORLD_WEST-left,bottom-top);
 if(right>worldWidth-WORLD_EDGE)c.fillRect(worldWidth-WORLD_EDGE,top,right-worldWidth+WORLD_EDGE,bottom-top);
 if(top<WORLD_EDGE)c.fillRect(left,top,right-left,WORLD_EDGE-top);
 if(bottom>worldHeight-WORLD_EDGE)c.fillRect(left,worldHeight-WORLD_EDGE,right-left,bottom-worldHeight+WORLD_EDGE);
 c.restore();
}
