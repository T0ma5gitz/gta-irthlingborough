// Where the worst pizza in Northamptonshire is made, and where it gets eaten.
import {PIZZA,TABLES} from './pod-plan.mjs?v=148';
export const TABLE=TABLES[2];
export const PIZZA_TABLE={x:TABLE.x+30,y:TABLE.y+17};
// What nobody could finish.
export const LEFTOVERS={x:PIZZA_TABLE.x,y:PIZZA_TABLE.y};
export const COUNTER={x:PIZZA.x+64,y:PIZZA.y+PIZZA.h+22};
export const HATCH={x:PIZZA.x+16,y:PIZZA.y+56,w:96,h:22};
export const SEAT={x:PIZZA_TABLE.x,y:TABLE.y+37};
export const ROUND=[{x:TABLE.x-20,y:TABLE.y-18},{x:TABLE.x-20,y:TABLE.y+58},{x:SEAT.x,y:TABLE.y+58}];
export const HOP_TO={x:TABLE.x-6,y:TABLE.y+88};
