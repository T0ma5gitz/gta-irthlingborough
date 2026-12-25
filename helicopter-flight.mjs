export const HELICOPTER_FLIGHT={approachSeconds:12,radius:240,orbitSeconds:8,orbitsBeforeCommand:2,transitionPause:.9};
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=t=>t*t*(3-2*t);
export function prepareFlight(h,p,orbiting=false){
 if(['flightAge','orbitTime','theta','startRadius','a'].every(k=>Number.isFinite(h[k]))&&h.startRadius>=HELICOPTER_FLIGHT.radius&&h.flightAge>=0&&h.orbitTime>=0)return h;
 const dx=h.x-p.x,dy=h.y-p.y,r=Math.hypot(dx,dy);
 Object.assign(h,{a:Number.isFinite(h.a)?h.a:0,flightAge:Math.max(0,Number.isFinite(h.flightAge)?h.flightAge:orbiting?HELICOPTER_FLIGHT.approachSeconds:0),orbitTime:Math.max(0,Number.isFinite(h.orbitTime)?h.orbitTime:orbiting?HELICOPTER_FLIGHT.orbitsBeforeCommand*HELICOPTER_FLIGHT.orbitSeconds:0),theta:r>20?Math.atan2(dy,dx):-Math.PI/4,startRadius:Math.max(HELICOPTER_FLIGHT.radius,r)});
 return h;
}
export function stepFlight(h,p,dt,{orbiting=false}={}){
 prepareFlight(h,p,orbiting);const old={x:h.x,y:h.y};
 h.flightAge+=dt;const f=clamp(h.flightAge/HELICOPTER_FLIGHT.approachSeconds,0,1),blend=smooth(f),omega=TAU/HELICOPTER_FLIGHT.orbitSeconds;
 h.theta+=omega*blend*dt;
 const r=HELICOPTER_FLIGHT.radius+(h.startRadius-HELICOPTER_FLIGHT.radius)*(1-blend);
 // Track the player in world space, with a safe, constant orbital clearance.
 // No interception point ever sits on Charlie or his vehicle.
 h.x=p.x+Math.cos(h.theta)*r;h.y=p.y+Math.sin(h.theta)*r;
 if(f>=1)h.orbitTime+=dt;
 const heading=Math.atan2(h.y-old.y,h.x-old.x),turn=Math.atan2(Math.sin(heading-h.a),Math.cos(heading-h.a));
 if(Math.hypot(h.x-old.x,h.y-old.y)>.01)h.a+=clamp(turn,-1.6*dt,1.6*dt);
 h.approach=clamp((r-HELICOPTER_FLIGHT.radius)/(2600-HELICOPTER_FLIGHT.radius),0,1);
 return h.orbitTime>=HELICOPTER_FLIGHT.orbitsBeforeCommand*HELICOPTER_FLIGHT.orbitSeconds-1e-8;
}
// Two tangent edges and a separate pool of light avoid the old full-ellipse
// path closing through itself and leaving a hard diagonal across the beam.
export function spotlightGeometry(h,p,rx=76,ry=44){
 const dx=(h.x-p.x)/rx,dy=(h.y-p.y)/ry,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),off=Math.acos(Math.min(1,1/Math.max(1,d)));
 return {rx,ry,edges:[a-off,a+off].map(t=>({x:p.x+Math.cos(t)*rx,y:p.y+Math.sin(t)*ry}))};
}
