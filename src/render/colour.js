// Moved verbatim from legacy/ps1-cover-builder.html and ps1-manual-maker.html. Only imports and exports were added.

export const hexOk=v=>/^#[0-9a-f]{6}$/i.test(String(v));
export const rgbOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const mixWhite=(h,t)=>'#'+rgbOf(h).map(v=>Math.round(v*t+255*(1-t)).toString(16).padStart(2,'0')).join('');
export const lumOf=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
export function tint(hex,p){const n=parseInt(hex.slice(1),16),m=v=>Math.round(v*p+255*(1-p)).toString(16).padStart(2,'0');return'#'+m(n>>16)+m(n>>8&255)+m(n&255)}
