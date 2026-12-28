// A small picture of the whole winter map (made by scripts/ground-survey.cjs),
// only ever seen in motion while the camera crosses the borough.
export const SURVEY={west:0,width:12000,height:7200,scale:.16};
export function openSurvey(src){
 const image=new Image(),out={ready:false,image,draw(c,cell,size){
  const k=image.naturalWidth/SURVEY.width,x=Math.max(cell.x,0),y=cell.y,w=Math.min(size-(x-cell.x),SURVEY.width-x),h=Math.min(size,SURVEY.height-y);
  if(w>0&&h>0)c.drawImage(image,x*k,y*k,w*k,h*k,x,y,w+.5,h+.5);
 }};
 image.decoding='async';image.onload=()=>{out.ready=true;};image.src=src;return out;
}
