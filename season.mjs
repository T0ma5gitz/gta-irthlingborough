// One switch for the whole look of the borough. Act 2 is winter: bare trees,
// frosty grass, Christmas lights, and snow where the summer showers were.
// Summer is kept whole for later: set SEASON to 'summer' and summer.mjs,
// rain-art.mjs, wet-ground.mjs and rain-audio.mjs take over again.
export const SEASON='winter';
export const winter=SEASON==='winter';
// Presentation state, refreshed once per drawn frame. depth is the lying snow
// (0–1), fall the snow in the air. Simulation keeps using light.wet and rain.
export const cover={depth:0,fall:0};
const frosted={
 // Grass, woods and banks
 '#97bf6c':'#9ba88a','#92c16c':'#98a688','#92bd68':'#98a587','#95be6b':'#9caa8c','#88b75c':'#93a280','#8abb63':'#97a685',
 '#dfffab22':'#eef4e61c','#ebf2ce':'#e6eadb','#d0d9c1':'#dfe4d6',
 '#569054':'#74866f','#639a55bd':'#7f9078bd','#68934f00':'#84947c00','#78a453':'#83937a',
 '#99ac68':'#9a9f82','#cdb28b':'#b5a48d','#649355':'#7f8b76','#e2d29b':'#d3d2c4',
 '#83a78d80':'#8d9c8d80','#83a78d00':'#8d9c8d00','#98ac8c':'#a0aa97','#91ad86':'#9aa78f','#a3b58e':'#a9b39d',
 '#94a88e':'#a0ab9b','#9eac91':'#a6af9f','#9eb19b':'#a6b2a3',
 // Allotments and lake plants, cut back for the cold months
 '#628570':'#7a7c68','#77996c':'#8a8a70','#4c897b':'#8f8568','#5e8b77':'#6b7d6c',
 // Maps
 '#588b53':'#748674','#72937b':'#8c9c90','#84977b':'#969f90','#526f70':'#5d7078','#65babc':'#7fb3c4','#c6b99b':'#c8c0b0',
 '#466b69':'#59707a'
};
export const tone=colour=>winter&&frosted[colour]||colour;
