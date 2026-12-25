const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class HeldButton {
 constructor(){this.reset();}
 reset(){this.pointerId=null;}
 begin(id){if(this.pointerId!==null)return false;this.pointerId=id;return true;}
 end(id){if(id!==this.pointerId)return false;this.reset();return true;}
 get pressed(){return this.pointerId!==null;}
}

// A brake application that begins in motion can never turn into reverse.
// The caller may also reject reverse for a slide within an existing gesture.
export class BrakeLatch {
  constructor(){this.reset();}
  reset(){this.held=false;this.reverse=false;}
  sample(pressed,speed,allowReverse=true){
    if(!pressed){this.reset();return false;}
    if(!this.held)this.reverse=allowReverse&&Math.abs(speed)<=.1;
    this.held=true;return this.reverse;
  }
}

// The right thumb owns one pedal gesture, independent of the left stick.
// Crossing a button boundary transfers the input without another touch-down.
export class PedalGesture {
  constructor(){this.reset();}
  reset(){this.pointerId=null;this.mode=null;this.reverseAllowed=false;this.chordId=null;this.chordMode=null;}
  pressed(mode){return this.mode===mode||this.chordMode===mode;}
  begin(id,mode,speed=0,allowChord=false,allowDrift=false){
    if(!['up','down','brake'].includes(mode))return false;
    if(this.pointerId!==null){
      const launch=allowChord&&['up','down'].includes(this.mode)&&['up','down'].includes(mode);
      const powerSlide=allowDrift&&['up','brake'].includes(this.mode)&&['up','brake'].includes(mode);
      if(!(launch||powerSlide)||id===this.pointerId||this.chordId!==null||mode===this.mode)return false;
      this.chordId=id;this.chordMode=mode;this.reverseAllowed=false;return true;
    }
    this.pointerId=id;this.mode=mode;this.reverseAllowed=mode==='down'&&Math.abs(speed)<=.1;return true;
  }
  move(id,mode){
    if(this.chordId!==null)return id===this.pointerId||id===this.chordId;
    if(id!==this.pointerId)return false;
    if(mode!==this.mode)this.reverseAllowed=false;
    this.mode=['up','down','brake'].includes(mode)?mode:null;return true;
  }
  end(id){
    if(id===this.chordId&&id!==null){this.chordId=null;this.chordMode=null;this.reverseAllowed=false;return true;}
    if(id!==this.pointerId)return false;
    if(this.chordId!==null){this.pointerId=this.chordId;this.mode=this.chordMode;this.chordId=null;this.chordMode=null;this.reverseAllowed=false;return true;}
    this.reset();return true;
  }
  static resolve(x,y,rects,current='up'){
    const gas=rects.find(r=>r.mode==='up');if(!gas)return current;
    if(x>=gas.left&&x<=gas.right&&y>=gas.top&&y<=gas.bottom)return 'up';
    const left=(gas.left+gas.right)/2-x,up=(gas.top+gas.bottom)/2-y;
    if(left>0||up>0){
      if(left===up&&['down','brake'].includes(current))return current;
      return left>=up?'down':'brake';
    }
    // Acceleration resumes only inside GAS, even after a very large swipe.
    return current;
  }
}

// A single pointer owns the stick. Other fingers remain free for the pedals.
export class FloatingStick {
  constructor(radius=55,deadzone=.12){this.radius=radius;this.deadzone=deadzone;this.reset();}
  reset(){this.pointerId=null;this.x=0;this.y=0;this.axisX=0;this.axisY=0;this.knobX=0;this.knobY=0;this.driving=false;}
  begin(id,x,y,driving=false){if(this.pointerId!==null)return false;this.pointerId=id;this.x=x;this.y=y;this.driving=driving;return true;}
  move(id,x,y,driving=this.driving){
    if(id!==this.pointerId)return false;
    this.driving=driving;let dx=(x-this.x)/this.radius,dy=driving?0:(y-this.y)/this.radius;
    if(driving)dx=clamp(dx,-1,1);
    const length=Math.hypot(dx,dy),bounded=Math.min(1,length);
    if(length>1){dx/=length;dy/=length;}
    this.knobX=dx*this.radius;this.knobY=dy*this.radius;
    const strength=bounded<=this.deadzone?0:(bounded-this.deadzone)/(1-this.deadzone);
    const normal=Math.hypot(dx,dy)||1;this.axisX=dx/normal*strength;this.axisY=driving?0:dy/normal*strength;
    return true;
  }
  end(id){if(id!==this.pointerId)return false;this.reset();return true;}
}
