// Transient driver assists: never restored from a saved game.
export const DRS_TOP_MPH=130;
export const LAUNCH_TOP_MPH=130;
export const LAUNCH_MULTIPLIER=1.5*1.4;
export const LAUNCH_CHARGE_SECONDS=2;
export class DriveAssist {
 constructor(){this.reset();}
 reset(){this.launch='idle';this.elapsed=0;this.readyAge=0;this.boostAge=0;this.restGrace=0;this.blockedChord=false;this.drs='off';this.drsNotice=0;}
 get staging(){return this.launch==='countdown'||this.launch==='ready';}
 get launchRev(){return this.staging?Math.min(.59,.10+.49*this.elapsed/.8):null;}
 get multiplier(){return this.launch==='boost'?LAUNCH_MULTIPLIER:1;}
 canStage(speed){return Math.abs(speed)<=.1||(this.restGrace>0&&Math.abs(speed)<30);}
 activateDRS({up=false,down=false,brake=false}={}){
  if(down||brake)return false;
  this.drs=up?'active':'armed';this.drsNotice=1.4;return true;
 }
 cancelLaunch(){this.launch='idle';this.elapsed=0;this.readyAge=0;this.boostAge=0;}
 cancelBoost(){if(this.launch==='boost')this.cancelLaunch();}
 step(dt,{type='rs3',speed=0,up=false,down=false,brake=false,topSpeed=Infinity}={}){
  dt=Math.max(0,dt);this.drsNotice=Math.max(0,this.drsNotice-dt);
  if(type==='f1'){
   this.cancelLaunch();this.restGrace=0;
   if(down||brake||(this.drs==='active'&&!up)){this.drs='off';this.drsNotice=0;}
   else if(this.drs==='armed'&&up)this.drs='active';
   return;
  }
  this.drs='off';this.drsNotice=0;
  if(type!=='rs3'){this.cancelLaunch();this.restGrace=0;this.blockedChord=false;return;}
  // A short allowance lets two real fingers arrive a few frames apart at rest.
  this.restGrace=Math.abs(speed)<=.1?.25:Math.max(0,this.restGrace-dt);
  const both=up&&down&&!brake;
  if(!both)this.blockedChord=false;
  if(this.staging){
   if(!both){
    if(this.launch==='ready'&&up&&!down&&!brake){this.launch='boost';this.boostAge=0;}
    else this.cancelLaunch();
   }else{
    this.elapsed+=dt;
    if(this.launch==='countdown'&&this.elapsed>=LAUNCH_CHARGE_SECONDS-1e-9){this.launch='ready';this.readyAge=0;}
    else if(this.launch==='ready')this.readyAge+=dt;
   }
  }else if(this.launch==='boost'){
   if(!up||down||brake)this.cancelLaunch();
  }else if(both&&!this.blockedChord){
   if(this.canStage(speed)){this.launch='countdown';this.elapsed=dt;this.readyAge=0;}
   else this.blockedChord=true;
  }
  if(this.launch==='boost'){this.readyAge+=dt;this.boostAge+=dt;}
 }
 get cue(){
  if(this.launch==='countdown')return {kind:'launch',title:'Boost pressure',value:'Hold GAS + BRAKE to build pressure',green:false};
  if(this.launch==='ready')return {kind:'launch',title:'1.5 bar — ready to launch',value:'GO GO GO!',green:true};
  if(this.drsNotice>0&&this.drs!=='off')return {kind:'drs',title:'DRS activated',value:'',green:true};
  return null;
 }
}
