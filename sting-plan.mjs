// Mission 5 staging, matched to the existing Nene Works roads and container.
// None of the established industrial geometry is moved.
export const STING_PARK={x:6138,y:4740,a:0};
export const STING_STOP={x:6800,y:4650,a:-.25};
export const STING_HOME_PARK={x:3160,y:5020,a:-Math.PI/2};
export const STING_CONTAINER={x:6050,y:4840,w:190,h:62};
export const STING_TREES=[
 {x:5985,y:4240,r:32,t:.3},
 {x:6110,y:4250,r:31,t:.8},
 {x:6040,y:4255,r:33,t:.6},
 {x:6090,y:4190,r:30,t:.2}
];
// Trunks are solid; canopies deliberately overhang and obscure hidden actors.
// Shadow/leaf footprints have been checked clear of roads and loading areas.
export function stingTreeBlocked(x,y,r=10){return STING_TREES.some(t=>Math.hypot(x-t.x,y-t.y)<r+7);}

export const STING_OFFICER_HIDE=[{x:6091,y:4234},{x:5990,y:4265}];
export const STING_POLICE_HIDE=[{x:6140,y:4250,a:Math.PI/2},{x:5965,y:4220,a:-Math.PI/4}];
export const STING_POLICE_FINAL=[{x:6940,y:4535,a:Math.PI*3/4},{x:6660,y:4535,a:Math.PI/4}];
export const STING_REVEAL_PARK={x:6800,y:5000,a:-Math.PI/4};
export const STING_LAUNCH={x:7100,y:4350,a:-Math.PI/2};
export const STING_BOYS_FINAL=[{x:6800,y:4910},{x:6640,y:5030},{x:6925,y:5030}];
