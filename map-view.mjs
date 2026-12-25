// North-up, equal-scale projection shared by the town and circuit maps.
// Canvas pixels may be high-DPI; visibleWidth is always measured in world units.
export function lookaheadWidth(viewportWidth,viewportHeight,zoom,mapAspect,minWidth=2200){
 const z=Math.max(.1,Number.isFinite(zoom)?zoom:1),aspect=Math.max(.1,mapAspect);
 // Both axes matter: on a portrait phone, the game sees much farther vertically.
 return Math.max(minWidth,viewportWidth/z*1.25,viewportHeight/z*aspect*1.25);
}
export function mapView(width,height,{actor,bounds,full=false,visibleWidth=1000,padding=12}){
 const scale=full?Math.min((width-2*padding)/bounds.width,(height-2*padding)/bounds.height):width/visibleWidth;
 const centre=full?{x:bounds.width/2,y:bounds.height/2}:actor;
 const x=width/2-centre.x*scale,y=height/2-centre.y*scale;
 return {scale,x,y,width:width/scale,height:height/scale,project:p=>({x:x+p.x*scale,y:y+p.y*scale})};
}
export function applyMapView(c,view){c.translate(view.x,view.y);c.scale(view.scale,view.scale);}
