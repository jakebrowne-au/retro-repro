// The cover renderers read the settings (S), loaded images (IMG, LIMG), the selected layer (SEL)
// and the platform spec (P) from here. bindCover() sets them before every draw, so the same
// renderer code runs in the editor and in the headless build. Definitions moved verbatim from
// legacy/ps1-cover-builder.html.
export let S = null, IMG = null, LIMG = {}, SEL = null, P = null;
export function bindCover(o) { S = o.S; IMG = o.IMG; LIMG = o.LIMG || {}; SEL = o.SEL ?? null; P = o.spec; }

export const F='"Barlow Condensed",sans-serif',B='Barlow,sans-serif';
export const SF=()=>`"${String(S.sf).replace(/"/g,'')}",${F}`,SMF=()=>`"${String(S.smf).replace(/"/g,'')}",${B}`;
export const num=(v,d)=>{const n=parseFloat(v);return n>0?n:d};
// A platform whose pieces are not PS1 inserts (a Game Boy box dieline) gives their sizes with spec.pieceDim(id).
export function dim(id){const pd=P&&P.pieceDim&&P.pieceDim(id);if(pd)return pd;return id==='front'||id==='inside'?[num(S.fw,120),num(S.fh,120)]:id==='back'?[num(S.bw,151),num(S.bh,118)]:[118,118]}
