// Everything that paints plants, grass or water imports it from here.
import * as summer from './summer.mjs?v=103';
import * as winterly from './winter.mjs?v=112';
import {winter} from './season.mjs?v=112';
const art=winter?winterly:summer;
export const {roadTexture,turf,canopy,shrub,bed,treeShade,buildingShade,lawn,verge,meadow,shoreline,lakeBed,sparkle}=art;
export const seasonAir=winter?winterly.seasonAir:summer.summerAir;
