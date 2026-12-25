// One slot beneath the race controls prevents transient messages overlapping.
export class RaceFeedback {
 constructor(){this.text='';this.until=0;}
 notify(text,now){this.text=text;this.until=now+3500;}
 frame({now=0,trackLimit=false,playing=true}={}){if(!playing)return null;if(trackLimit)return {text:'TRACK LIMITS · LAP INVALID',kind:'warning'};if(this.until>now)return {text:this.text,kind:'notice'};return null;}
}
