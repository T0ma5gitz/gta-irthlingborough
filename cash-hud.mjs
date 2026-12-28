// Charlie's money. It is awarded in the middle of the screen, slides across to
// sit under the minimap, and stays there.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export const money=n=>'£'+Math.round(n).toLocaleString('en-GB');
let el=null,win=null,shown='';
export function paintCash(root,over,g,playing,reduced=false){
 const two=g?.story?.two,cash=playing&&two&&!two.grandma?two.cash:null,q=two?.quest,flying=playing&&q?.id==='charlie'?q.award:null;
 if(!el){if(cash==null&&flying==null)return;el=document.createElement('div');el.id='cashCount';el.hidden=true;root.append(el);win=document.createElement('div');win.id='cashAward';win.hidden=true;win.setAttribute('aria-hidden','true');win.innerHTML='<small>FIRST PRIZE</small><strong></strong>';over.append(win);}
 const text=cash==null?'':money(cash);if(text!==shown){shown=text;el.textContent=text;el.setAttribute('aria-label',text?'Charlie’s cash: '+text:'');}
 // Laid out before it lands, so there is somewhere to aim for.
 const place=cash!=null||flying!=null;el.hidden=!place;el.style.opacity=cash==null?'0':'';document.body.classList.toggle('has-cash',place);
 const paying=!!q?.paying;el.classList.toggle('paying',paying);
 if(flying==null){if(!win.hidden)win.hidden=true;return;}
 win.hidden=false;const big=win.querySelector('strong');big.textContent=money(flying.amount);const pop=reduced?1:clamp(flying.t/.28),f=reduced?(flying.t>1.9?1:0):ease((flying.t-1.75)/.95),to=el.getBoundingClientRect(),box=over.getBoundingClientRect(),W=box.width,H=box.height,x0=W/2,y0=H*.42,x1=to.left-box.left+to.width/2,y1=to.top-box.top+to.height/2,size=Math.min(92,W*.17),end=parseFloat(getComputedStyle(el).fontSize)||24,k=1+(end/size-1)*f,arc=Math.sin(f*Math.PI)*H*.06;
 big.style.fontSize=size+'px';win.querySelector('small').style.opacity=String(clamp(1-f*4)*pop);
 win.style.transform=`translate(${x0+(x1-x0)*f}px,${y0+(y1-y0)*f-arc}px) translate(-50%,-50%) scale(${k*(1+(1-pop)*.7)})`;win.style.opacity=String(pop);
}
