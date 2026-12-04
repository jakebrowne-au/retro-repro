// Moved verbatim from legacy/ps1-cover-builder.html. Only imports and exports were added.
import { LIMG, SEL, SF, SMF } from './state.js';
import { wrap } from '../text.js';
import { dashed } from './common.js';

// Free-layout layer: an image (optionally background-removed) or a wrapped text block.
export function drawLayer(c,L,k,prev){
  if(L.kind==='img'){const e=LIMG[L.id],src=e&&(e.keyed||e.img);
    if(src){c.save();c.translate(L.x+(L.flip?L.w:0),L.y);if(L.flip)c.scale(-1,1);c.drawImage(src,0,0,L.w,L.h);c.restore()}else if(prev)dashed(c,L.x,L.y,L.w,L.h,'re-add image')}
  else{const fam=L.font==='title'?SF():SMF(),pad=L.box?1.2:0;c.font=`${L.bold} ${L.size}px ${fam}`;const lines=wrap(c,L.text,L.w-2*pad),lh=L.size*1.22;L.h=lines.length*lh+(L.box?1.8:0);
    if(L.box){c.fillStyle='rgba(255,255,255,.94)';c.fillRect(L.x,L.y,L.w,L.h)}
    c.save();if(!L.box){c.shadowColor='rgba(0,0,0,.65)';c.shadowBlur=1.1*k}c.fillStyle=L.color;c.textBaseline='top';c.textAlign=L.align;
    const tx=L.align==='center'?L.x+L.w/2:L.align==='right'?L.x+L.w-pad:L.x+pad;lines.forEach((l,i)=>c.fillText(l,tx,L.y+(L.box?1:0)+i*lh));c.restore()}
  if(prev&&L.id===SEL){c.save();c.strokeStyle='#e6007e';c.lineWidth=.35;c.setLineDash([]);c.strokeRect(L.x,L.y,L.w,L.h);c.fillStyle='#e6007e';c.fillRect(L.x+L.w-1.8,L.y+L.h-1.8,3.6,3.6);c.restore()}
}
