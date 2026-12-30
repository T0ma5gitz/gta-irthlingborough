// The painters for each place over the river, called in one fixed order.
import {BROKEN,propBox} from './east-props.mjs?v=142';
import {eastOpen} from './act.mjs?v=112';
import {drawPowerGround,drawPowerStructures,drawPowerForeground,drawPowerActors,powerLights,powerSnow,powerShadow} from './power-art.mjs?v=142';
import {drawPodGround,drawPodActors,drawPodForeground,podShadow,podLights,podMap,podBare,podSnow} from './pod-art.mjs?v=142';
import {drawPrisonGround,drawPrisonStructures,drawPrisonActors,drawPrisonForeground,prisonLights,prisonShadow,prisonSnow,prisonBare} from './prison-art.mjs?v=144';
import {drawStopGround,drawStopStructures,drawStopForeground,stopShadow,stopLights,stopBare} from './stop-art.mjs?v=142';
import {drawScrapGround,drawScrapStructures,drawScrapActors,drawScrapForeground,scrapShadow,scrapLights,scrapBare} from './scrap-art.mjs?v=142';
import {drawBoatGround,drawBoatStructures,drawBoatActors,drawBoatForeground,boatShadow,boatLights,boatBare} from './boat-art.mjs?v=142';
import {drawTreeFarmGround,drawTreeFarmStructures,drawTreeFarmActors,drawTreeFarmForeground,treeFarmLights,treeFarmBare} from './treefarm-art.mjs?v=144';
import {drawBridgeLamps,bridgeLampLights} from './bridge-lamps.mjs?v=144';
import {PLACES} from './east-places.mjs?v=142';
import {box,cleared} from './east-kit.mjs?v=139';
const run=list=>eastOpen?(...args)=>{for(const f of list)f(...args);}:()=>{};
// Lights and shadows follow the game clock, so whatever casts them must too.
const timed=list=>{const f=run(list);return (c,g,a,_,...rest)=>f(c,g,a,g.time,...rest);};
export const sceneGround=run([drawPowerGround,drawPodGround,drawPrisonGround,drawStopGround,drawScrapGround,drawBoatGround,drawTreeFarmGround]);
export const sceneStructures=run([drawPowerStructures,drawPrisonStructures,drawStopStructures,drawScrapStructures,drawBoatStructures,drawTreeFarmStructures]);
export const sceneActors=timed([drawPowerActors,drawPodActors,drawPrisonActors,drawScrapActors,drawBoatActors,drawTreeFarmActors]);
export const sceneForeground=timed([drawBridgeLamps,drawPowerForeground,drawPodForeground,drawPrisonForeground,drawStopForeground,drawScrapForeground,drawBoatForeground,drawTreeFarmForeground]);
export const sceneLights=run([bridgeLampLights,powerLights,podLights,prisonLights,stopLights,scrapLights,boatLights,treeFarmLights]);
export const sceneShadows=run([powerShadow,podShadow,prisonShadow,stopShadow,scrapShadow,boatShadow]);
export const sceneSnow=run([powerSnow,podSnow,prisonSnow]);
export function sceneBare(c,a){if(!eastOpen)return;podBare(c,a);prisonBare(c,a);stopBare(c,a);scrapBare(c,a);boatBare(c,a);treeFarmBare(c,a);for(const p of PLACES)if(p.area.x<a.right&&p.area.x+p.area.w>a.left&&p.area.y<a.bottom&&p.area.y+p.area.h>a.top)for(const s of p.solids)if(!s.id&&!BROKEN.has(propBox(s)?.key))c.fillRect(s.x-1,s.y-1,s.w+2,s.h+2);if(!eastOpen)return;for(const p of PLACES)for(const s of p.swept||[])if(s.x<a.right&&s.x+s.w>a.left&&s.y<a.bottom&&s.y+s.h>a.top)cleared(c,s.x,s.y,s.w,s.h,.86);}
export function sceneMap(c){if(!eastOpen)return;for(const p of PLACES){box(c,p.area.x,p.area.y,p.area.w,p.area.h,p.tint||'#b9b6a8',30);if(p.id==='pod')podMap(c);for(const b of p.buildings)box(c,b.x,b.y,b.w,b.h,'#c7b6ac',4);for(const o of p.rounds||[])if(o.rx>40){c.fillStyle='#e4dccb';c.beginPath();c.ellipse(o.x,o.y,o.rx,o.ry,0,0,7);c.fill();}}}
