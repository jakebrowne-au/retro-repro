// The manual page renderers read the booklet (B), its pictures (PIMG), the current bleed (BL),
// the platform spec (PSPEC) and the platform's cover page from here. bindManual() sets them before
// drawing. Definitions moved verbatim from legacy/ps1-manual-maker.html.
export let B = null, PIMG = {}, BL = { l: 0, r: 0, t: 0, b: 0 }, PSPEC = null, coverPage = null;
export function bindManual(o) { B = o.B; PIMG = o.PIMG || {}; PSPEC = o.spec; coverPage = o.coverPage; }
/** Runs fn with the bleed set to b, then restores it (was the save/restore inside pageCanvas). */
export function withBleed(b, fn) { const old = BL; BL = b; try { return fn(); } finally { BL = old; } }

export const SF='"Libre Franklin","Barlow Condensed",sans-serif',SMF='Archivo,"Roboto Condensed",Barlow,sans-serif',CF='"Lilita One","Libre Franklin",sans-serif';
export const INK='#231815',CREAM='#fbf3e4',P=Math.PI;
export const uid=()=>'p'+Math.random().toString(36).slice(2,8);
export const num=(v,d)=>{const n=parseFloat(v);return n>0?n:d};
export const dims=()=>[num(B.pw,123),num(B.ph,125)];
export const col=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:d;
export const ACC=()=>col(B.accent,'#c8202e'),ACC2=()=>col(B.accent2,'#4a2c20');
export const items=p=>String(p.items||'').split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(a=>a[0]);
export const MG=(idx,W)=>{const right=idx%2===0,x=right?10:8;return{right,x,w:W-18,x1:x+W-18}};
export const LS=(c,v)=>{if('letterSpacing' in c)c.letterSpacing=v};
export const flag=(pg,k)=>typeof pg[k]==='boolean'?pg[k]:k==='dropcap'?/^\s*story\s*$/i.test(pg.title||''):/tips/i.test(pg.title||'');
