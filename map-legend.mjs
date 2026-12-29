export function mapLegendHTML(racing=false,rides=false,jobs=false){
 const items=racing?[['teal','Next sector'],['gold','Your vehicle']]:[['gold','Objective'],['teal','Charlie'],['white','Gertrude'],...(rides?[['blue','Your rides']]:[]),...(jobs?[['purple','Odd job']]:[])];
 return '<span class="map-legend-items">'+items.map(([colour,label])=>`<span class="map-legend-pair"><i class="legend ${colour}" aria-hidden="true"></i>${label}</span>`).join('')+'</span><span class="map-return">Tap anywhere to return to the game</span>';
}
