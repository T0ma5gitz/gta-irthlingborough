// Match the actual fixed app surface, including standalone WebKit. Safari may
// report a toolbar resize without a window resize. Never add its offset twice.
export function measureViewport(win,rect){
 const v=win.visualViewport;
 const width=Math.max(1,rect.width||win.innerWidth);
 const height=Math.max(1,rect.height||win.innerHeight);
 const dpr=Math.min(win.devicePixelRatio||1,1.75,Math.sqrt(4200000/(width*height)));
 return {width,height,dpr,controlsWidth:Math.min(width,v?.width||width),
  controlsHeight:Math.min(height,v?.height||height)};
}

export function watchViewport(win,root,onChange){
 let prior=null,frame=null;
 function measure(){
  const next=measureViewport(win,root.getBoundingClientRect());
  if(prior&&Object.keys(next).every(k=>next[k]===prior[k]))return;
  const geometry=!prior||['width','height','controlsWidth','controlsHeight'].some(k=>next[k]!==prior[k]);
  prior=next;
  if(geometry){
   root.style.setProperty('--controls-width',next.controlsWidth+'px');
   root.style.setProperty('--controls-height',next.controlsHeight+'px');
  }
  onChange(next,geometry);
 }
 function enqueue(){
  if(frame===null)frame=win.requestAnimationFrame(()=>{frame=null;measure();});
 }
 for(const event of ['resize','orientationchange','pageshow'])win.addEventListener(event,enqueue);
 win.visualViewport?.addEventListener('resize',enqueue);
 win.screen?.orientation?.addEventListener?.('change',enqueue);
 if(win.ResizeObserver)new win.ResizeObserver(enqueue).observe(root);
 measure();
}
