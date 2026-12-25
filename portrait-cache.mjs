// The decoded node is the displayed node. Recreating an <img> from its URL can
// defer SVG decoding until after the first visible dialogue frame on iOS.
const images=new Map();
const emergencyFace='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#afc7c5"/><path d="M14 96q0-29 34-29t34 29" fill="#708da5"/><ellipse cx="48" cy="43" rx="25" ry="30" fill="#d5a47d"/><path d="M23 35Q17 5 48 10q31-5 25 25L60 24 41 29 31 23z" fill="#554238"/><circle cx="38" cy="43" r="3" fill="#465345"/><circle cx="58" cy="43" r="3" fill="#465345"/><path d="M39 60q9 7 18 0" fill="none" stroke="#805e50" stroke-width="2"/></svg>');
export function warmPortrait(src,fallback=emergencyFace){
 if(images.has(src))return images.get(src);
 const entry={ready:false,src,image:null,promise:null};images.set(src,entry);
 if(typeof Image==='undefined'){entry.ready=true;entry.promise=Promise.resolve(entry);return entry;}
 const img=new Image();entry.image=img;img.decoding='sync';img.loading='eager';
 entry.promise=new Promise(resolve=>{
  let settled=false,retried=false;
  const done=()=>{if(settled)return;settled=true;entry.ready=true;resolve(entry);};
  const recover=()=>{
   if(retried){
    // A denied image decoder must not leave a blank face or trap the story.
    // The code-native fallback is already our own same-style face artwork.
    const svg=new DOMParser().parseFromString(decodeURIComponent((fallback.startsWith('data:image/svg+xml,')?fallback:emergencyFace).split(',').slice(1).join(',')),'image/svg+xml').documentElement;
    svg.setAttribute('role','img');entry.image=svg;img.onload=img.onerror=null;done();return;
   }
   retried=true;entry.src=fallback;img.src=fallback;
  };
  img.onload=()=>{if(img.decode)img.decode().then(done,recover);else done();};
  img.onerror=recover;img.src=src;
 });return entry;
}
export function cachedPortraitSource(src){return images.get(src)?.src||src;}
export function warmPortraitMarkup(html,fallback){
 const src=/\bsrc="([^"]+)"/.exec(html)?.[1];return src?warmPortrait(src.replace(/&amp;/g,'&'),fallback):null;
}
export function portraitBatch(markups){const entries=markups.map(html=>warmPortraitMarkup(html)).filter(Boolean);return {ready:entries.every(e=>e.ready),promise:Promise.all(entries.map(e=>e.promise))};}
