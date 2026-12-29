// Pictures for the two splash screens that introduce the brothers.
import {portraitOf} from './brother-look.mjs?v=131';
// Lewis's own pair, drawn like everything else in the borough: flat colours, one
// thick dark outline, and the thing that matters, a wheel in the heel.
const shoe=`<g stroke="#17131f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<circle cx="42" cy="107" r="14" fill="#ff8fab"/><circle cx="42" cy="107" r="4.5" fill="#fff1e8" stroke-width="3"/>
<path d="M21 42Q18 27 31 27Q39 27 43 34Q62 44 81 36L95 15Q103 7 112 15L123 35L160 59Q192 65 196 91H20Q11 66 21 42Z" fill="#343441"/>
<path d="M160 59Q192 65 196 91H150Q145 71 160 59Z" fill="#fff7ee"/>
<path d="M21 42Q16 66 20 91H48Q52 72 40 60Q28 54 21 42Z" fill="#fff7ee"/>
<path d="M14 88H198Q206 88 204 98Q201 111 187 111H74Q66 111 63 104Q57 90 42 90Q27 90 22 103Q12 102 14 88Z" fill="#fff7ee"/></g>
<path d="M62 78Q84 80 102 66T140 64" stroke="#fff7ee" stroke-width="9" stroke-linecap="round" fill="none"/>
<path d="M92 24L82 42M29 34Q34 33 38 39" stroke="#5a5a6d" stroke-width="4" stroke-linecap="round" fill="none"/>
<g stroke="#17131f" stroke-width="9" stroke-linecap="round"><path d="M104 38L122 30M114 48L132 40M126 57L143 49"/></g><g stroke="#fff7ee" stroke-width="5" stroke-linecap="round"><path d="M104 38L122 30M114 48L132 40M126 57L143 49"/></g>
<path d="M76 101H186" stroke="#c9c3d1" stroke-width="4" stroke-linecap="round"/>`;
const placed=(x,y,s,a)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${shoe}</g>`;
export const HEELYS_PICTURE=`<svg viewBox="0 0 250 150" role="img" aria-label="Lewis’s black and white Heelys, with a wheel in the heel"><ellipse cx="132" cy="138" rx="92" ry="7" fill="#0d0a1655"/><g stroke="#77ded8" stroke-width="5" stroke-linecap="round"><path d="M8 58H34M2 80H26M12 102H30"/></g>${placed(66,2,.8,-7)}${placed(38,24,.94,-4)}</svg>`;
export const switchDemo=touch=>`<div class="switch-demo" aria-hidden="true"><i class="sd-me"><img src="${portraitOf('charlie')}?v=112" alt=""></i><i class="sd-a"><img src="${portraitOf('lewis')}?v=112" alt=""></i><i class="sd-b"><img src="${portraitOf('isaac')}?v=112" alt=""></i><b class="${touch?'':'mouse'}"></b></div>`;
