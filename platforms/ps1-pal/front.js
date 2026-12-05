// PS1 PAL front booklet frame: art, logo box, PAL bar and the black band with the wordmark.
// Moved verbatim from legacy/ps1-cover-builder.html; measured values now come from spec.js (P).
import { S, IMG, P, SF, SMF, B, dim } from '../../src/render/cover/state.js';
import { art, dashed } from '../../src/render/cover/common.js';
import { containC } from '../../src/render/images.js';
import { wrap, fitFont } from '../../src/render/text.js';
import { frontChart } from '../../src/render/cover/pencil.js';
import { frontRibbon, frontMarquee, frontSash } from '../../src/render/cover/sweets.js';

export function drawFront(c,k,b,prev){
  const[W,H]=dim('front');c.save();c.scale(k,k);c.translate(b,b);
  c.fillStyle='#000';c.fillRect(-b,-b,W+2*b,H+2*b);
  // frontBand false: early PAL style (e.g. Resident Evil, 1996), art runs to the bottom with no black band.
  const hasBand=S.frontBand!==false,band=hasBand?H*P.front.band:H+b;if(S.frontMarquee)frontMarquee(c,k,b,W,band);else art(c,-b,-b,W+2*b,band+b);
  if(prev&&!IMG.art){c.fillStyle='rgba(255,255,255,.6)';c.font=`600 4px ${B}`;c.textAlign='center';c.textBaseline='middle';c.fillText('Drop front art here',W/2,band/2)}
  frontChart(c,k,band);
  if(S.frontRibbon)frontRibbon(c,k,W,band);if(S.frontSash)frontSash(c,k,W,band); // Harmful Park concepts (sweets.js)
  if(S.showTitle&&S.title){const mw=W*.62,sz=fitFont(c,S.title,800,SF(),15,6,mw,2);c.font=`800 ${sz}px ${SF()}`;
    const lines=wrap(c,S.title,mw);c.save();c.shadowColor='rgba(0,0,0,.75)';c.shadowBlur=2*k;c.fillStyle='#fff';c.textAlign='left';c.textBaseline='alphabetic';
    lines.forEach((l,i)=>c.fillText(l,W*.05,(hasBand?band-5:H-12)-(lines.length-1-i)*sz*.95));c.restore()}
  // cover.fpubBox: a white plate behind the right-hand logo, as behind the Sony Computer Entertainment mark on PAL fronts.
  const cx=W*.845,cw=W*.13,cy=(hasBand?band:H)-cw-(hasBand?3:4.5);if(IMG.fpub){if(S.fpubBox){const im=IMG.fpub,s2=Math.min(cw/im.width,cw/im.height),dw=im.width*s2,dh=im.height*s2,ox=cx+(cw-dw)/2,oy=cy+(cw-dh)/2;c.fillStyle='#fff';c.fillRect(ox-1,oy-1,dw+2,dh+2)}containC(c,IMG.fpub,cx,cy,cw,cw)}else if(prev)dashed(c,cx,cy,cw,cw,'publisher');
  const bx=W*P.front.logo.x,by=H*P.front.logo.y,bw=W*P.front.logo.w,bh=H*P.front.logo.h;
  // Developer and publisher logos stacked in the bottom-left corner above the band, as on PAL fronts (e.g. Crash Bandicoot 2).
  if(IMG.fpubL&&IMG.fpubL.length){let yb=(hasBand?band:H)-3.2;for(const im of [...IMG.fpubL].reverse()){const mw=W*.24,mh=12,s2=Math.min(mw/im.width,mh/im.height),dw=im.width*s2,dh=im.height*s2;if(S.fpubPlate!==false){c.fillStyle='#fff';c.fillRect(bx-.8,yb-dh-.8,dw+1.6,dh+1.6)}c.drawImage(im,bx,yb-dh,dw,dh);yb-=dh+3.8}}
  logoCorner(c,P.front,P.logoMark,IMG.logo,IMG.mark,bx,by,bw,bh,H*P.front.palBar.y,H*P.front.palBar.h,SMF(),prev);
  if(hasBand){
  c.fillStyle='#000';c.fillRect(-b,band,W+2*b,H-band+b);
  // Wordmark sits right-aligned in its band area (29.2 mm to 3.8 mm from the right trim), as on PAL fronts.
  const mx=P.front.wordmark.left,mw2=W-(S.wmRight!=null?+S.wmRight:P.front.wordmark.right)-mx,my=band+(H-band)*.12,mh=(H-band)*.76;
  if(IMG.mark){const s2=Math.min(mw2/IMG.mark.width,mh/IMG.mark.height),dw=IMG.mark.width*s2,dh=IMG.mark.height*s2;c.drawImage(IMG.mark,mx+mw2-dw,my+(mh-dh)/2,dw,dh)}else if(prev)dashed(c,mx,my,mw2,mh,'console wordmark');
  }
  // Digits and repro mark: 1.8 mm, kept above the trim (baselines H-3.6 and H-5.5) and left of the wordmark area.
  const mx=hasBand?P.front.wordmark.left:W*.6,tx0=W*.03,tmw=mx-1-tx0,small=t=>{let f=1.8;c.font=`400 ${f}px ${SMF()}`;while(c.measureText(t).width>tmw&&f>1.2)c.font=`400 ${f-=.05}px ${SMF()}`};
  const dg=S.frontDigits===false?'':String(S.ean).replace(/\D/g,'');
  const rp=S.frontRepro===false?'':S.repro;
  if(!hasBand&&(rp||dg)){small(rp);const w1=c.measureText(rp).width;small(dg);const w2=c.measureText(dg).width;c.fillStyle='rgba(0,0,0,.75)';c.fillRect(tx0-.8,H-7.3,Math.max(w1,w2)+1.6,4.4)}
  c.fillStyle='#c8c8c8';c.textAlign='left';c.textBaseline='alphabetic';
  if(dg){small(dg);c.fillText(dg,tx0,H-3.6)}if(rp){small(rp);c.fillText(rp,tx0,H-5.5)}
  c.restore();
}

// Front logo box and PAL bar, shared by the front booklet and the manual cover. f is spec.front.
// Matched to PAL front scans (Devil's Deception, Resident Evil, FF VI, Croc): one console logo fills the box with no
// second wordmark under it (spec.logoMark false), a thin light keyline (f.keyline), and the PAL bar set in a wide bold
// grotesque (f.palBar.text) with a hairline edge (f.palBar.stroke). The prototype's look is kept in tests/legacy-spec.js.
export function logoCorner(c,f,logoMark,logo,mark,bx,by,bw,bh,py,ph,smallFont,prev){
  c.fillStyle='#000';c.fillRect(bx,by,bw,bh);
  const p=bw*.08,withMark=!!mark&&(logoMark!==false||!logo);
  if(logo)containC(c,logo,bx+p,by+p,bw-2*p,(bh-2*p)*(withMark?.68:1));
  if(withMark)containC(c,mark,bx+p,by+bh*.74,bw-2*p,bh*.18);
  if(!logo&&!mark&&prev)dashed(c,bx+.6,by+.6,bw-1.2,bh-1.2,'logo');
  if(f.keyline){const kl=f.keyline;c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=kl;c.strokeRect(bx+kl/2,by+kl/2,bw-kl,bh-kl)}
  const t=f.palBar.text||{},st=f.palBar.stroke??.3;
  c.fillStyle='#fff';c.fillRect(bx,py,bw,ph);if(st){c.strokeStyle='#000';c.lineWidth=st;c.strokeRect(bx,py,bw,ph)}
  palText(c,bx+bw/2,py+ph/2+.15,ph,t,smallFont);
}

// "PAL" in the front bar's lettering (spec.front.palBar.text), centred at (cx, cy) in a bar ph tall. The spines and
// disc (and the back panel) use it too when spec.palMatch is set, so all three PAL bars read the same.
export function palText(c,cx,cy,ph,t,smallFont){
  c.save();c.translate(cx,cy);c.scale(t.stretch||1,1);
  c.fillStyle='#000';c.font=`700 ${ph*(t.size||.72)}px ${t.font||smallFont}`;c.textAlign='center';c.textBaseline='middle';c.fillText('PAL',0,0);c.restore();
}
