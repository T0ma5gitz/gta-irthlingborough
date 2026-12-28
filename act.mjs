// Which act the borough is dressed for. A load-time constant, like SEASON:
// moving between acts saves the game and reloads the page. The save says which
// act it belongs to; ?act=1 or ?act=2 overrides it for checking either one.
export const SAVE_KEY='ward-borough-v4';
const asked=typeof location==='object'&&location?.search?new URLSearchParams(location.search).get('act'):null;
function savedAct(){try{return JSON.parse(localStorage.getItem(SAVE_KEY))?.act===2?2:1;}catch{return 1;}}
export const ACT=asked==='2'?2:asked==='1'?1:savedAct();
export const eastOpen=ACT>=2;
