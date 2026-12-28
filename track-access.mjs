import {polishKioskRoof} from './building-exteriors.mjs?v=1';
import {CLUB_GATE} from './borough-layout.mjs?v=116';
export const TRACK_ACCESS_VERSION='respect-15-v1',TRACK_RESPECT=15;
export const TRACK_KIOSK={x:CLUB_GATE.x-141,y:CLUB_GATE.y+14,w:54,h:64};
export const TRACK_WINDOW={x:TRACK_KIOSK.x+TRACK_KIOSK.w+8,y:TRACK_KIOSK.y+36};
export const TRACK_BARRIER={x:CLUB_GATE.x-65,y:CLUB_GATE.y+15,w:130,h:8};
export const TRACK_PARKING={x:CLUB_GATE.x-58,y:CLUB_GATE.y+28,w:116,h:116};
export const inTrackParking=p=>p.x>=TRACK_PARKING.x&&p.x<=TRACK_PARKING.x+TRACK_PARKING.w&&p.y>=TRACK_PARKING.y&&p.y<=TRACK_PARKING.y+TRACK_PARKING.h;
const rectHit=(x,y,r,b)=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h;
export const trackKioskBlocked=(x,y,r)=>rectHit(x,y,r,TRACK_KIOSK);
export class TrackAccess {
 constructor(profile){this.profile=profile;this.lift=profile.circuitUnlocked?1:0;this.opening=false;this.pending=false;}
 get raised(){return this.profile.circuitUnlocked&&!this.opening;}
 near(g){return !g.interior&&!g.circuit.active&&!g.arrested&&(!g.riding||Math.abs(g.actor.speed)<55)&&Math.hypot(g.actor.x-TRACK_WINDOW.x,g.actor.y-TRACK_WINDOW.y)<135;}
 actionLabel(g){return !this.profile.circuitUnlocked&&this.near(g)?'TALK TO ATTENDANT':'';}
 interact(g){if(!this.actionLabel(g))return false;const allowed=(this.profile.respect||0)>=TRACK_RESPECT;this.pending=allowed;
  const line=['Attendant','WHILTON MILL · '+TRACK_RESPECT+' RESPECT',allowed?'Oh, you must be here for the race. Come on in!':'Sorry kid, this is for race drivers only.'];if(allowed)line.push({after:'track:grant'});g.emit('extraDialog',{lines:[line]});return true;
 }
 grant(g){if(!this.pending||this.profile.circuitUnlocked||(this.profile.respect||0)<TRACK_RESPECT)return false;this.pending=false;this.profile.circuitUnlocked=true;this.profile.circuitAccess=TRACK_ACCESS_VERSION;this.opening=true;this.lift=0;g.adventure.discover('club',g);g.emit('banner',{small:'WHILTON MILL',big:'RACETRACK UNLOCKED'});g.emit('save');return true;}
 step(dt){if(!this.profile.circuitUnlocked){this.lift=0;this.opening=false;return;}if(!this.opening){this.lift=1;return;}this.lift=Math.min(1,this.lift+dt/1.1);if(this.lift>=1-1e-8){this.lift=1;this.opening=false;}}
 blocked(x,y,r){return !this.raised&&rectHit(x,y,r,TRACK_BARRIER);}
}
// Kiosk and boom paint before road users. The kiosk is solid and its cutaway
// window shows the attendant; Charlie draws above the accessible outside edge.
export function drawTrackAccess(c,g,person){
 const k=TRACK_KIOSK,b=TRACK_BARRIER,box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 c.save();if(g.track?.raised){const p=TRACK_PARKING;c.strokeStyle='#b0e7d4';c.lineWidth=4;c.strokeRect(p.x,p.y,p.w,p.h);}box(k.x+7,k.y+8,k.w+4,k.h+4,'#20324844');box(k.x-3,k.y-3,k.w+6,k.h+6,'#405461');box(k.x,k.y,k.w,k.h,'#d7cbb6');box(k.x+7,k.y+27,k.w-14,30,'#687f86');
 person(c,{x:k.x+32,y:k.y+41,a:0},'#cfaa77',.78);box(k.x,k.y,k.w,22,'#758a8e');box(k.x+3,k.y+3,k.w-6,6,'#a2b4b0');polishKioskRoof(c,k);box(k.x+k.w-8,k.y+24,8,35,'#293d4b');box(k.x+k.w-5,k.y+25,5,33,'#88c0c988');box(k.x+k.w-10,k.y+57,10,4,'#b79370');
 c.font='700 8px Arial';c.textAlign='center';c.fillStyle='#f4e6cc';c.fillText('WHILTON',k.x+k.w/2,k.y+16);
 const lift=g.track?.lift||0,angle=lift*Math.PI/2,x=b.x+Math.cos(angle)*b.w,y=b.y-Math.sin(angle)*52;
 box(b.x-12,b.y-10,14,25,'#6a7c83');box(b.x-10,b.y-8,10,7,g.track?.raised?'#7cd3b3':'#e87780');
 c.strokeStyle='#29394c66';c.lineWidth=10;c.beginPath();c.moveTo(b.x+3,b.y+9);c.lineTo(x+4,y+9);c.stroke();
 c.strokeStyle='#f5e8d9';c.lineWidth=8;c.lineCap='butt';c.beginPath();c.moveTo(b.x,b.y);c.lineTo(x,y);c.stroke();c.strokeStyle='#d54c5c';c.setLineDash([11,12]);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(x,y);c.stroke();c.setLineDash([]);c.restore();
}
