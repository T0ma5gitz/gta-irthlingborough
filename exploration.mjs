import {eastOpen} from './act.mjs?v=112';
import {ELIGIBLE_EXPLORATION} from './exploration-eligible.mjs?v=39';
// Compact, bounded exploration grids. Both map views share the same saved cells.
const MAP_EDGE=8400;
export const EXPLORATION_AREAS={town:{width:8000,height:7200,cell:64,radius:420*Math.sqrt(1.5)},east:{x0:8000,width:4000,height:7200,cell:64,radius:420*Math.sqrt(1.5)},circuit:{width:2600,height:1800,cell:48,radius:300*Math.sqrt(1.5)}};
export class Exploration {
 constructor(saved={}){this.layers={};for(const [id,spec] of Object.entries(EXPLORATION_AREAS)){const cols=Math.ceil(spec.width/spec.cell),rows=Math.ceil(spec.height/spec.cell),cells=new Uint8Array(cols*rows);for(const n of Array.isArray(saved?.[id])?saved[id]:[])if(Number.isInteger(n)&&n>=0&&n<cells.length)cells[n]=1;this.layers[id]={...spec,cols,rows,cells,revision:0,cache:null};}}
 reveal(p,id='town'){const l=this.layers[id];if(!l||!Number.isFinite(p?.x)||!Number.isFinite(p?.y))return false;let changed=id==='town'&&eastOpen&&p.x+l.radius>8000&&this.reveal(p,'east');if(l.x0)p={x:p.x-l.x0,y:p.y};const {radius:r,cell:s}=l;for(let y=Math.max(0,Math.floor((p.y-r)/s));y<=Math.min(l.rows-1,Math.floor((p.y+r)/s));y++)for(let x=Math.max(0,Math.floor((p.x-r)/s));x<=Math.min(l.cols-1,Math.floor((p.x+r)/s));x++)if(Math.hypot((x+.5)*s-p.x,(y+.5)*s-p.y)<=r&&!l.cells[y*l.cols+x]){l.cells[y*l.cols+x]=1;changed=true;}if(changed)l.revision++;return changed;}
 has(p,id='town'){if(id==='town'&&p.x>=8000)return eastOpen&&this.has({x:p.x-8000,y:p.y},'east');const l=this.layers[id];if(!l||p.x<0||p.y<0||p.x>=l.width||p.y>=l.height)return false;return !!l.cells[Math.floor(p.y/l.cell)*l.cols+Math.floor(p.x/l.cell)];}
 get progress(){const key=Object.values(this.layers).map(l=>l.revision).join(':');if(this.progressCache?.key===key)return this.progressCache.value;let total=0,revealed=0;for(const [id,indices]of Object.entries(ELIGIBLE_EXPLORATION)){const l=this.layers[id];total+=indices.length;for(const i of indices)if(l?.cells[i])revealed++;}const value={revealed,total,complete:total>0&&revealed===total,percent:total?Math.floor(revealed/total*100):0};this.progressCache={key,value};return value;}
 snapshot(){return Object.fromEntries(Object.entries(this.layers).map(([id,l])=>[id,Array.from(l.cells.keys()).filter(i=>l.cells[i])]));}
}
export function drawExplorationFog(c,view,exploration,id='town'){
 const l=exploration?.layers[id];if(!l)return;
 if(!l.cache||l.cache.revision!==l.revision){const canvas=l.cache?.canvas||document.createElement('canvas');canvas.width=l.cols;canvas.height=l.rows;const m=canvas.getContext('2d'),data=m.createImageData(l.cols,l.rows);for(let y=0;y<l.rows;y++)for(let x=0;x<l.cols;x++){const n=y*l.cols+x;if(l.cells[n])continue;const edge=[[-1,0],[1,0],[0,-1],[0,1]].some(([dx,dy])=>x+dx>=0&&x+dx<l.cols&&y+dy>=0&&y+dy<l.rows&&l.cells[(y+dy)*l.cols+x+dx]);data.data[n*4]=6;data.data[n*4+1]=8;data.data[n*4+2]=14;data.data[n*4+3]=edge?245:255;}m.putImageData(data,0,0);l.cache={canvas,revision:l.revision};}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(l.cache.canvas,view.x+(l.x0||0)*view.scale,view.y,l.cols*l.cell*view.scale,l.rows*l.cell*view.scale);
 // Act 1 has no map past the river, so its last column simply carries on.
 if(id==='town'&&!eastOpen&&view.scale)c.drawImage(l.cache.canvas,l.cols-1,0,1,l.rows,view.x+l.cols*l.cell*view.scale,view.y,(MAP_EDGE-l.cols*l.cell)*view.scale,l.rows*l.cell*view.scale);
 c.restore();if(id==='town'&&eastOpen)drawExplorationFog(c,view,exploration,'east');
}
