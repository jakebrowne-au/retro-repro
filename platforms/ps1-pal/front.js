// PS1 PAL front booklet frame: art, logo box, PAL bar and the black band with the wordmark.
// Moved verbatim from legacy/ps1-cover-builder.html; measured values now come from spec.js (P).
import { S, IMG, P, SF, SMF, B, dim } from '../../src/render/cover/state.js';
import { art, dashed, logoBox } from '../../src/render/cover/common.js';
import { containC } from '../../src/render/images.js';
import { wrap, fitFont } from '../../src/render/text.js';

export function drawFront(c,k,b,prev){
  const[W,H]=dim('front');c.save();c.scale(k,k);c.translate(b,b);
  c.fillStyle='#000';c.fillRect(-b,-b,W+2*b,H+2*b);
  // frontBand false: early PAL style (e.g. Resident Evil, 1996), art runs to the bottom with no black band.
  const hasBand=S.frontBand!==false,band=hasBand?H*P.front.band:H+b;art(c,-b,-b,W+2*b,band+b);
  if(prev&&!IMG.art){c.fillStyle='rgba(255,255,255,.6)';c.font=`600 4px ${B}`;c.textAlign='center';c.textBaseline='middle';c.fillText('Drop front art here',W/2,band/2)}
  if(S.showTitle&&S.title){const mw=W*.62,sz=fitFont(c,S.title,800,SF(),15,6,mw,2);c.font=`800 ${sz}px ${SF()}`;
    const lines=wrap(c,S.title,mw);c.save();c.shadowColor='rgba(0,0,0,.75)';c.shadowBlur=2*k;c.fillStyle='#fff';c.textAlign='left';c.textBaseline='alphabetic';
    lines.forEach((l,i)=>c.fillText(l,W*.05,(hasBand?band-5:H-12)-(lines.length-1-i)*sz*.95));c.restore()}
  const cx=W*.845,cw=W*.13,cy=(hasBand?band:H)-cw-(hasBand?3:4.5);if(IMG.fpub)containC(c,IMG.fpub,cx,cy,cw,cw);else if(prev)dashed(c,cx,cy,cw,cw,'publisher');
  const bx=W*P.front.logo.x,by=H*P.front.logo.y,bw=W*P.front.logo.w,bh=H*P.front.logo.h;c.fillStyle='#000';c.fillRect(bx,by,bw,bh);logoBox(c,bx,by,bw,bh,prev);
  const py=H*P.front.palBar.y,ph=H*P.front.palBar.h;c.fillStyle='#fff';c.fillRect(bx,py,bw,ph);c.strokeStyle='#000';c.lineWidth=.3;c.strokeRect(bx,py,bw,ph);
  c.fillStyle='#000';c.font=`700 ${ph*.72}px ${SMF()}`;c.textAlign='center';c.textBaseline='middle';c.fillText('PAL',bx+bw/2,py+ph/2+.15);
  if(hasBand){
  c.fillStyle='#000';c.fillRect(-b,band,W+2*b,H-band+b);
  // Wordmark sits right-aligned in its band area (29.2 mm to 3.8 mm from the right trim), as on PAL fronts.
  const mx=P.front.wordmark.left,mw2=W-P.front.wordmark.right-mx,my=band+(H-band)*.12,mh=(H-band)*.76;
  if(IMG.mark){const s2=Math.min(mw2/IMG.mark.width,mh/IMG.mark.height),dw=IMG.mark.width*s2,dh=IMG.mark.height*s2;c.drawImage(IMG.mark,mx+mw2-dw,my+(mh-dh)/2,dw,dh)}else if(prev)dashed(c,mx,my,mw2,mh,'console wordmark');
  }
  // Digits and repro mark: 1.8 mm, kept above the trim (baselines H-3.6 and H-5.5) and left of the wordmark area.
  const mx=hasBand?P.front.wordmark.left:W*.6,tx0=W*.03,tmw=mx-1-tx0,small=t=>{let f=1.8;c.font=`400 ${f}px ${SMF()}`;while(c.measureText(t).width>tmw&&f>1.2)c.font=`400 ${f-=.05}px ${SMF()}`};
  const dg=String(S.ean).replace(/\D/g,'');
  if(!hasBand){small(S.repro);const w1=c.measureText(S.repro).width;small(dg);const w2=c.measureText(dg).width;c.fillStyle='rgba(0,0,0,.75)';c.fillRect(tx0-.8,H-7.3,Math.max(w1,w2)+1.6,4.4)}
  c.fillStyle='#c8c8c8';c.textAlign='left';c.textBaseline='alphabetic';
  small(dg);c.fillText(dg,tx0,H-3.6);small(S.repro);c.fillText(S.repro,tx0,H-5.5);
  c.restore();
}
