// Read back from a save, ignoring anything that is not in the expected shape.
export function readPhoneMemory(saved){
 const out={},seen=saved?.seen,news=saved?.news;
 if(seen&&typeof seen==='object'&&!Array.isArray(seen)){
  out.seen={};
  for(const app of ['Progression','Compendium','Bag','iCar','Records'])if(Array.isArray(seen[app]))out.seen[app]=seen[app].filter(k=>typeof k==='string'&&k.length<200).slice(0,400);
  if(Number.isFinite(seen.score?.percent)&&Number.isFinite(seen.score?.respect))out.seen.score={percent:seen.score.percent,respect:seen.score.respect,...(Number.isFinite(seen.score.second)?{second:seen.score.second}:{})};
 }
 if(news&&typeof news==='object'){out.news={};for(const app of ['Progression','Compendium','Photos'])if(Number.isSafeInteger(news[app])&&news[app]>0)out.news[app]=Math.min(99,news[app]);}
 out.memories=[...new Set((Array.isArray(saved?.memories)?saved.memories:[]).filter(id=>typeof id==='string'&&id.length<40))].slice(0,20);
 if(['phone','done'].includes(saved?.photoTour))out.photoTour=saved.photoTour;
 return out;
}
