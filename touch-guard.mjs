// Safari draws its own zoom/selection UI. Own native game touches before
// those recognisers run, rather than relying on viewport metadata alone.
const held = session => ['stick','pedal','hold'].includes(session.kind);
const touchId = touch => 'touch:' + touch.identifier;

export class TouchGuard {
  constructor(root,handlers,now=()=>performance.now()){
    this.root=root;this.handlers=handlers;this.now=now;this.sessions=new Map();this.cancelled=new Set();this.recent=[];
  }
  prevent(event){if(event.cancelable)event.preventDefault();}
  // Safari can interrupt a gesture without delivering its expected end event.
  // Reconcile against every remaining touch, including fingers on other controls.
  reconcile(event) {
    if (!event.touches) return;
    const active = new Set(Array.from(event.touches, touchId));
    for (const [id, session] of this.sessions) {
      if (!active.has(id)) this.release(session, true);
    }
    for (const id of this.cancelled) {
      if (!active.has(id)) this.cancelled.delete(id);
    }
  }
  release(session, cancelled) {
    this.sessions.delete(session.id);
    session.button?.classList?.remove('touch-pressed');
    if (held(session)) this.handlers.end(session, cancelled);
  }
  start(event){
    this.reconcile(event);this.gliding=null;
    // Range inputs need their native touch/keyboard behaviour. Capturing and
    // cancelling their first touch freezes Safari's thumb before input fires.
    const touches=Array.from(event.changedTouches||[]),native=t=>(t.target||event.target)?.closest?.('input,select,textarea');
    if(touches.length&&touches.every(native))return;
    this.prevent(event);
    const selection=this.root.ownerDocument?.getSelection?.();if(selection?.rangeCount)selection.removeAllRanges();
    for(const t of touches){
      if(native(t))continue;
      const id=touchId(t),descriptor=this.handlers.pick(t.target||event.target,t.clientX,t.clientY);
      const previous=this.sessions.get(id);
      if(previous)this.release(previous,true);
      this.cancelled.delete(id);
      const session={id,...descriptor,startX:t.clientX,startY:t.clientY,x:t.clientX,y:t.clientY,moved:false};
      this.sessions.set(id,session);
      if(held(session)){
        if(this.handlers.begin(session,t.clientX,t.clientY)===false){
          this.sessions.delete(id);
          this.cancelled.add(id);
        }
      }else session.button?.classList?.add('touch-pressed');
    }
  }
  move(event){
    this.reconcile(event);
    const touches=Array.from(event.changedTouches||[]);if(!touches.some(t=>this.sessions.has('touch:'+t.identifier)||this.cancelled.has('touch:'+t.identifier)))return;
    this.prevent(event);
    for(const t of touches){
      const s=this.sessions.get('touch:'+t.identifier);if(!s)continue;
      if(Math.hypot(t.clientX-s.startX,t.clientY-s.startY)>12){s.moved=true;s.button?.classList?.remove('touch-pressed');}
      if(['stick','pedal','hold'].includes(s.kind))this.handlers.move(s,t.clientX,t.clientY);
      else if(s.scroller?.dataset?.pan!==undefined)this.pan(s,t.clientX,t.clientY);
      else if(s.scroller){const horizontal=Math.abs(t.clientX-s.startX)>Math.abs(t.clientY-s.startY);let scroller=s.scroller;if(horizontal){while(scroller&&!(scroller.scrollWidth>scroller.clientWidth+1))scroller=scroller.parentElement;if(scroller)scroller.scrollLeft+=s.x-t.clientX;}else s.scroller.scrollTop+=s.y-t.clientY;}
      s.x=t.clientX;s.y=t.clientY;
    }
  }
  // A map follows the thumb both ways at once, and glides on a little when let go.
  // Held from where the drag began: Safari rounds scroll positions as they are read.
  pan(s,x,y){
    const box=s.scroller,now=this.now();
    if(!s.pan)s.pan={left:box.scrollLeft+s.x,top:box.scrollTop+s.y,vx:0,vy:0,at:now};
    const p=s.pan,dt=Math.max(1,now-p.at),mix=Math.min(1,dt/40);
    p.vx+=((s.x-x)/dt-p.vx)*mix;p.vy+=((s.y-y)/dt-p.vy)*mix;p.at=now;
    box.scrollLeft=p.left-x;box.scrollTop=p.top-y;
  }
  glide(box,p){
    if(typeof requestAnimationFrame!=='function'||this.now()-p.at>70||Math.hypot(p.vx,p.vy)<.12)return;
    let left=box.scrollLeft,top=box.scrollTop,last=this.now();
    const step=()=>{
      if(this.gliding!==step||!box.isConnected)return;
      const now=this.now(),dt=Math.min(40,now-last),slow=Math.exp(-dt/260);last=now;
      left+=p.vx*dt;top+=p.vy*dt;p.vx*=slow;p.vy*=slow;box.scrollLeft=left;box.scrollTop=top;
      if(Math.hypot(p.vx,p.vy)>.02)requestAnimationFrame(step);
    };
    this.gliding=step;requestAnimationFrame(step);
  }
  end(event,cancelled=false){
    const touches=Array.from(event.changedTouches||[]);
    if(touches.some(t=>this.sessions.has(touchId(t))||this.cancelled.has(touchId(t))))this.prevent(event);
    for(const t of touches){
      const id=touchId(t),s=this.sessions.get(id),wasCancelled=this.cancelled.delete(id);
      if(!s&&!wasCancelled)continue;
      this.recent.push({x:t.clientX,y:t.clientY,time:this.now()});this.recent=this.recent.filter(p=>this.now()-p.time<900).slice(-20);
      if(!s)continue;
      s.x=t.clientX;s.y=t.clientY;
      s.moved ||= Math.hypot(s.x-s.startX,s.y-s.startY)>12;
      this.release(s,cancelled);if(s.pan&&!cancelled)this.glide(s.scroller,s.pan);
      if(!held(s)&&!cancelled&&!s.moved){
        if(s.button&&this.handlers.canActivate(s.button,s.x,s.y))this.handlers.activate(s.button);
      }
    }
    this.reconcile(event);
  }
  ghostClick(event){
    if(event.target?.closest?.('input,select,textarea'))return false;
    // Keep keyboard/assistive activation (detail 0) and our own click intact.
    if(!event.isTrusted||event.detail===0)return false;
    return this.recent.some(p=>this.now()-p.time<900&&Math.hypot(event.clientX-p.x,event.clientY-p.y)<32);
  }
  reset(){
    for(const s of this.sessions.values()){this.cancelled.add(s.id);this.release(s,true);}
  }
  install(){
    const doc=this.root.ownerDocument,active={capture:true,passive:false};
    // Capture starts at the same level as ends, including Safari viewport retargets.
    doc.addEventListener('touchstart',e=>{if(this.root.contains?.(e.target)||e.target===this.root||this.handlers.acceptOutside?.(e))this.start(e);},active);
    doc.addEventListener('touchmove',e=>this.move(e),active);
    doc.addEventListener('touchend',e=>this.end(e),active);
    doc.addEventListener('touchcancel',e=>this.end(e,true),active);
    this.root.addEventListener('click',e=>{if(this.ghostClick(e)){this.prevent(e);e.stopImmediatePropagation();}},true);
    for(const event of ['selectstart','contextmenu','dragstart','dblclick','gesturestart','gesturechange','gestureend'])this.root.addEventListener(event,e=>this.prevent(e),active);
    this.root.dataset.touchGuard='active';return this;
  }
}

export function scrollContainer(target,root){
  for(let el=target;el&&el!==root;el=el.parentElement){
    const style=el.ownerDocument.defaultView.getComputedStyle(el);
    if(/auto|scroll/.test(style.overflowY)&&el.scrollHeight>el.clientHeight+1||/auto|scroll/.test(style.overflowX)&&el.scrollWidth>el.clientWidth+1)return el;
  }
  return null;
}
