// PS1 PAL manual: the front cover page repeats the front booklet frame (logo box, PAL bar, band).
// Moved verbatim from legacy/ps1-manual-maker.html; measured values now come from spec.js (PSPEC).
import { B, PIMG, BL, PSPEC, SMF, CF, ACC } from '../../src/render/manual/state.js';
import { cover, containC } from '../../src/render/images.js';
import { logoCorner } from './front.js';

// pg.band false: early PAL style, cover art to the bottom edge with no black band or console wordmark.
export function pCover(c,pg,W,H,k,prev){const hasBand=pg.band!==false,band=hasBand?H*PSPEC.front.band:H+BL.b,a=ACC(),t=B.title||'';
  if(PIMG.cover)cover(c,PIMG.cover,-BL.l,-BL.t,W+BL.l+BL.r,band+BL.t);else{c.fillStyle=a;c.fillRect(-BL.l,-BL.t,W+BL.l+BL.r,band+BL.t);
    let sz=16;c.font=`400 ${sz}px ${CF}`;while(c.measureText(t).width>W-16&&sz>6)c.font=`400 ${sz-=.25}px ${CF}`;c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,band*.55);
    if(prev){c.font=`400 3px ${SMF}`;c.fillText('Add cover art in Booklet settings',W/2,band*.55+12)}}
  const bx=W*PSPEC.front.logo.x,by=H*PSPEC.front.logo.y,bw=W*PSPEC.front.logo.w,bh=H*PSPEC.front.logo.h;
  logoCorner(c,PSPEC.front,PSPEC.logoMark,PIMG.logo,PIMG.mark,bx,by,bw,bh,H*PSPEC.front.palBar.y,H*PSPEC.front.palBar.h,SMF,false);
  // Publisher logos on the art above the band, as on PAL manual covers: manual.pages "cover:pub" bottom left, "cover:fpub"
  // (the Sony Computer Entertainment mark) bottom right, sized like the front booklet's.
  {const base=hasBand?band:H;if(PIMG['cover:fpub']){const cw=W*.13;containC(c,PIMG['cover:fpub'],W*.845,base-cw-3,cw,cw)}
   if(PIMG['cover:pub']){const im=PIMG['cover:pub'],s2=Math.min(W*.24/im.width,9/im.height),dw=im.width*s2,dh=im.height*s2;c.drawImage(im,W*.025,base-3.2-dh,dw,dh)}}
  if(hasBand){
  c.fillStyle='#000';c.fillRect(-BL.l,band,W+BL.l+BL.r,H-band+BL.b);
  // console wordmark: right-aligned in the band, x 29.2 to W-3.8
  const mx=PSPEC.front.wordmark.left,mw=Math.max(1,W-PSPEC.front.wordmark.right-mx),my=band+(H-band)*.12,mh=(H-band)*.76;
  // spec.manualMarkCentre: centred in the band as on PAL manual covers (Tekken 3), clear of the small print at the left
  const MW=PSPEC.manualMarkCentre&&PSPEC.front.manualWordmark,bh=H-band;
  // spec.front.manualWordmark: sized as on the Crash Bandicoot 2 PAL manual, nearly filling the band
  if(PIMG.mark&&MW){const im=PIMG.mark,s=Math.min(W*MW.maxW/im.width,bh*MW.h/im.height),dw=im.width*s,dh=im.height*s;c.drawImage(im,Math.min(W-3.5-dw,Math.max(3.5,W*MW.cx-dw/2)),band+bh*MW.top,dw,dh)}
  else if(PIMG.mark&&PSPEC.manualMarkCentre){const im=PIMG.mark,cw2=W-52,s=Math.min(cw2/im.width,mh/im.height),dw=im.width*s,dh=im.height*s;c.drawImage(im,(W-dw)/2,my+(mh-dh)/2,dw,dh)}
  else if(PIMG.mark){const im=PIMG.mark,s=Math.min(mw/im.width,mh/im.height),dw=im.width*s,dh=im.height*s;c.drawImage(im,mx+mw-dw,my+(mh-dh)/2,dw,dh)}
  else if(prev){c.save();c.strokeStyle='rgba(255,255,255,.4)';c.setLineDash([1.2,1]);c.lineWidth=.3;c.strokeRect(mx,my,mw,mh);c.restore()}
  }
  else{c.font=`400 1.8px ${SMF}`;c.fillStyle='rgba(0,0,0,.75)';c.fillRect(W*.03-.8,H-8.2,c.measureText('Fan-made reproduction').width+1.6,5)}
  // With the large wordmark the small print runs in one line under its baseline, at the right; otherwise bottom left.
  if(hasBand&&PSPEC.manualMarkCentre&&PSPEC.front.manualWordmark){c.fillStyle='#c8c8c8';c.font=`400 1.5px ${SMF}`;c.textAlign='right';c.textBaseline='alphabetic';c.fillText('Instruction manual · Fan-made reproduction',W-5,H-3.8);c.textAlign='left';return}
  c.fillStyle='#c8c8c8';c.font=`400 1.8px ${SMF}`;c.textAlign='left';c.textBaseline='alphabetic';c.fillText('Instruction manual',W*.03,H-6.2);c.fillText('Fan-made reproduction',W*.03,H-4)}
