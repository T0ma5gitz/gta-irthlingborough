// Canvas lettering uses world units; keep signs readable when the camera pulls
// back, taking the backing-store/device-pixel scale out of the calculation.
export function readableSize(c,size,minPixels=11){
 const t=c.getTransform?.(),scale=t?Math.hypot(t.a,t.b):1;
 const display=c.canvas?.clientWidth,backing=c.canvas?.width;
 const zoom=scale*(display>0&&backing>0?display/backing:1);
 return Math.max(size,minPixels/Math.max(.2,zoom));
}
export function signText(c,s,x,y,size,color='#fff1db',font='Arial,sans-serif',width=Infinity){
 c.font=`800 ${size}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
 if(Number.isFinite(width))c.fillText(s,x,y,width);else c.fillText(s,x,y);
}

// Full-map names need a little breathing room on narrow phones. Move only the
// lettering, with a fine leader to its unchanged geographical anchor.
export function layoutMapLabels(labels,width,height,size,measure){
 const placed=[],margin=5,h=size*1.25+5;
 for(const label of [...labels].sort((a,b)=>a.y-b.y)){
  const w=Math.min(width-margin*2,measure(label.text)+10),bound=(v,min,max)=>Math.max(min,Math.min(max,v));
  const candidates=[{x:bound(label.x,w/2+margin,width-w/2-margin),y:bound(label.y,h/2+margin,height-h/2-margin)}];
  for(let y=h/2+margin;y<height-h/2-margin;y+=h+3)for(let x=w/2+margin;x<=width-w/2-margin;x+=size*2)candidates.push({x,y});
  let best=null,score=Infinity;
  for(const p of candidates){const rect={x:p.x-w/2,y:p.y-h/2,w,h};let overlap=0;for(const q of placed)overlap+=Math.max(0,Math.min(rect.x+w+3,q.x+q.w)-Math.max(rect.x-3,q.x))*Math.max(0,Math.min(rect.y+h+2,q.y+q.h)-Math.max(rect.y-2,q.y));const cost=(p.x-label.x)**2+(p.y-label.y)**2+overlap*1e6;if(cost<score){score=cost;best={...rect,text:label.text,anchorX:label.x,anchorY:label.y};}}
  placed.push(best);
 }
 return placed;
}
export function drawMapLabels(c,labels){
 const size=readableSize(c,15,11);c.save();c.font=`700 ${size}px Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';
 const placed=layoutMapLabels(labels,c.canvas.width,c.canvas.height,size,s=>c.measureText(s).width);
 for(const p of placed){const x=p.x+p.w/2,y=p.y+p.h/2;if(Math.hypot(x-p.anchorX,y-p.anchorY)>size*.8){c.strokeStyle='#fce4dc88';c.lineWidth=1;c.beginPath();c.moveTo(p.anchorX,p.anchorY);c.lineTo(x,y);c.stroke();}c.fillStyle='#293448b8';c.beginPath();c.roundRect(p.x,p.y,p.w,p.h,3);c.fill();c.fillStyle='#fff1e7';c.fillText(p.text,x,y);}
 c.restore();return placed;
}
