// The journal. A page is one of these, and the book opens on the newest:
//  notes    {title, text, sketch}
//  sketches {title, sketch}
//  enemies  {title, sketch, text, attacks:[…], weaknesses:[…]}
// `sketch` is the inside of an svg, 240 by 170, drawn in pencil (currentColor).
import {safe} from './phone-pages.mjs?v=169';
export const SECTIONS={notes:'Notes',sketches:'Sketches',enemies:'Enemies'};
export class Journal{
 constructor(){this.pages={notes:[],sketches:[],enemies:[]};this.at={notes:0,sketches:0,enemies:0};this.open='notes';}
 add(section,page){this.pages[section].push(page);this.at[section]=this.pages[section].length-1;this.open=section;}
 turn(way){const k=this.open,n=this.pages[k].length,to=Math.max(0,Math.min(n-1,this.at[k]+way));if(to===this.at[k])return false;this.at[k]=to;return true;}
}
const words=t=>String(t||'').split('\n').filter(Boolean).map(l=>'<p>'+safe(l)+'</p>').join('');
const NONE='<p class="jn-none">Nothing in here yet</p>',drawing=(s,cls='')=>'<figure class="jn-sketch '+cls+'">'+(s?'<svg viewBox="0 0 240 170" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+s+'</svg>':NONE)+'</figure>';
const list=(title,l)=>'<section class="jn-list"><h4>'+title+'</h4>'+(l?.length?'<ul>'+l.map(t=>'<li>'+safe(t)+'</li>').join('')+'</ul>':'<i></i><i></i>')+'</section>';
function paper(k,p){
 const head='<h3>'+(p?safe(p.title):'&nbsp;')+'</h3>';
 if(k==='enemies')return head+drawing(p?.sketch,'jn-card')+words(p?.text)+'<div class="jn-lists">'+list('Attacks',p?.attacks)+list('Weaknesses',p?.weaknesses)+'</div>';
 if(k==='sketches')return drawing(p?.sketch,'jn-full')+(p?'<h3>'+safe(p.title)+'</h3>':'');
 return p?head+words(p.text)+(p.sketch?drawing(p.sketch):''):'';
}
export function journalPage(j){
 const k=j.open,l=j.pages[k],n=j.at[k],p=l[n];
 return '<div class="jn-tabs" role="tablist" aria-label="Journal">'+Object.entries(SECTIONS).map(([id,name])=>'<button role="tab" data-go="Journal/'+id+'" aria-selected="'+(id===k)+'">'+name+'</button>').join('')+'</div>'+
  '<article class="jn-page jn-'+k+(p?'':' jn-blank')+'"><div class="jn-ink">'+paper(k,p)+'</div>'+(p||k!=='notes'?'':NONE)+'</article>'+
  '<nav class="jn-foot"><button data-go="Journal/back" aria-label="Previous page"'+(n>0?'':' disabled')+'>‹</button><span>'+(l.length?n+1+' / '+l.length:'')+'</span><button data-go="Journal/on" aria-label="Next page"'+(n<l.length-1?'':' disabled')+'>›</button></nav>';
}
