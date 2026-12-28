// A written notification, anchored beside Charlie. Opening the phone is always
// a deliberate button action; this state has no expiry or automatic advance.
export function phoneAlertFrame(g,camera,width,height,{playing=true,overlay='game',blocked=false,shakeX=0,shakeY=0}={}){
 if(!playing||overlay!=='game'||blocked||g.interior&&!g.story.two?.alerting||!(g.story.two?.alerting||g.story.followup.alerting||g.story.fifth&&g.story.sting.alerting))return null;
 return {x:(g.actor.x-camera.x)*camera.zoom+width/2+shakeX+48,y:(g.actor.y-camera.y)*camera.zoom+height/2+shakeY-8};
}
