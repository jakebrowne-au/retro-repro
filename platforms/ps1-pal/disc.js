// PS1 PAL disc label: 118 mm, printed to 120 mm with bleed, stopping at the hub.
// Moved verbatim from legacy/ps1-cover-builder.html; measured values now come from spec.js (P).
// The disc centre stays at (59, 59), half the 118 mm diameter.
import { S, IMG, P, SF, SMF, num } from '../../src/render/cover/state.js';
import { art, dashed, logoBox } from '../../src/render/cover/common.js';
import { cover, containC } from '../../src/render/images.js';
import { wrap, fitFont } from '../../src/render/text.js';
import { hexOk, rgbOf, lumOf } from '../../src/render/colour.js';
import { palText } from './front.js';
import { gingham } from '../../src/render/patterns.js';
import { discRing } from '../../src/render/cover/pencil.js';
import { discGround } from '../../src/render/cover/sweets.js';

/* PAL-style legal arc: centred on the bottom edge (angle +pi/2), laid out counter-clockwise so it reads
   left to right with glyph tops toward the hub, kept within about 200 degrees; the font shrinks to fit, never below 1.2 mm, then truncates with an ellipsis. */
export function ringText(c,txt,R,size,fam,color){
  const maxL=R*200*Math.PI/180;txt=String(txt).trim();
  c.save();c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';let f=size;c.font=`500 ${f}px ${fam}`;
  while(c.measureText(txt).width>maxL&&f>1.2){f=Math.max(1.2,f-.05);c.font=`500 ${f}px ${fam}`}
  if(c.measureText(txt).width>maxL){while(txt.length>1&&c.measureText(txt+'…').width>maxL)txt=txt.slice(0,-1);txt=txt.trimEnd()+'…'}
  const L=c.measureText(txt).width;let a=Math.PI/2+L/R/2;
  for(const ch of txt){const cw=c.measureText(ch).width;a-=cw/2/R;c.save();c.translate(59+R*Math.cos(a),59+R*Math.sin(a));c.rotate(a-Math.PI/2);c.fillText(ch,0,0);c.restore();a-=cw/2/R}
  c.restore();
}
/* Disc ink: black discs always take light ink, silver discs dark (white on bare silver vanishes); Auto picks from the disc colour (or the art's average tone). */
export function discInkCol(st){
  if(st==='black')return'#fff';if(st==='silver')return'#111';
  if(S.discInk==='light')return'#fff';if(S.discInk==='dark')return'#111';
  if(st==='colour')return lumOf(rgbOf(hexOk(S.discCol)?S.discCol:'#5b3a2c'))>.32?'#111':'#fff';
  if(st==='art'){try{const t=document.createElement('canvas');t.width=t.height=24;const tc=t.getContext('2d');tc.scale(24/118,24/118);
    if(IMG.discArt)cover(tc,IMG.discArt,0,0,118,118,1,0,0);else art(tc,0,0,118,118);
    const p=tc.getImageData(0,0,24,24).data;let s=0;for(let i=0;i<p.length;i+=4)s+=lumOf([p[i],p[i+1],p[i+2]]);return s/(p.length/4)>.4?'#111':'#fff'}catch(e){return'#fff'}}
  return'#111'}
export function drawDisc(c,k,b,prev){
  // b is bleed: the export passes 1 (a 120 mm canvas) and the art/colour runs out to radius 60; Epson Print CD masks it.
  const R=P.disc.d/2,RA=prev?R:60,r=num(S.hub,P.disc.hub)/2,st=S.disc_style;c.save();c.scale(k,k);c.translate(b,b);
  if(prev){const g=c.createConicGradient?c.createConicGradient(0,59,59):null;if(g){['#cfd3d6','#f4f5f6','#b7bcc0','#eef0f1','#c4c9cc','#cfd3d6'].forEach((col,i)=>g.addColorStop(i/5,col));c.fillStyle=g}else c.fillStyle='#d9dcde';c.beginPath();c.arc(59,59,R,0,7);c.fill()}
  c.save();c.beginPath();c.arc(59,59,RA,0,7);c.arc(59,59,r,0,7);c.clip('evenodd');
  if(st==='art'){if(IMG.discArt)cover(c,IMG.discArt,-1,-1,120,120,1,0,0);else art(c,-1,-1,120,120)}else if(st==='black'){c.fillStyle='#0b0b0b';c.fillRect(-1,-1,120,120)}else if(st==='colour'){c.fillStyle=hexOk(S.discCol)?S.discCol:'#5b3a2c';c.fillRect(-1,-1,120,120)}else if(st==='gingham')gingham(c,-1,-1,120,120,S.discCol||S.ginCol);else discGround(c,st);
  discRing(c,59,59,54.4); // cover.discTicks: a pencil scale round the top of the disc (under the logo)
  // cover.discLogo: the back's title logo (images.tlogo) set across the top of the disc, as on many Japanese discs;
  // cover.discLogoBox "x,y,w,h" (mm) moves or resizes it.
  if(S.discLogo&&(IMG.tlK||IMG.tlogo)){const lg=IMG.tlK||IMG.tlogo;c.save();if(st!=='silver'){c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=.8}const lb=String(S.discLogoBox||'27,13.5,64,19').split(',').map(Number);containC(c,lg,lb[0],lb[1],lb[2],lb[3]);c.restore()}
  const ink=discInkCol(st);
  if(S.discRing){c.strokeStyle='#111';c.lineWidth=1;c.beginPath();c.arc(59,59,P.disc.hubRing,0,7);c.stroke()}
  if(S.discTitle&&S.title){const sz=fitFont(c,S.title,800,SF(),9,4,60,2);c.font=`800 ${sz}px ${SF()}`;const lines=wrap(c,S.title,60);
    c.save();if(st==='art'){c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=1.5*k;c.fillStyle='#fff'}else c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';
    lines.forEach((l,i)=>c.fillText(l,59,30-(lines.length-1-i)*sz*.95));c.restore()}
  const bx=P.disc.logo.x,by=P.disc.logo.y,bs=P.disc.logo.size;
  c.fillStyle=ink;c.font=`700 1.8px ${SMF()}`;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(String(S.serial).replace(/\s+/,'-')+' #',bx+bs/2,41.2);c.fillStyle='#000';c.fillRect(bx,by,bs,bs);logoBox(c,bx,by,bs,bs,prev);
  if(P.palMatch){const pb=P.front.palBar,st=pb.stroke??.3;c.fillStyle='#fff';c.fillRect(bx,63.5,bs,2.2);if(st){c.strokeStyle='#000';c.lineWidth=st;c.strokeRect(bx,63.5,bs,2.2)}palText(c,bx+bs/2,63.5+2.2*.545,2.2,pb.text||{},SMF());c.textAlign='center';c.textBaseline='middle'}
  else{c.fillStyle='#fff';c.fillRect(bx,63.5,bs,2.2);c.strokeStyle='#000';c.lineWidth=.25;c.strokeRect(bx,63.5,bs,2.2);c.fillStyle='#000';c.font=`700 1.6px ${SMF()}`;c.textAlign='center';c.textBaseline='middle';c.fillText('PAL',bx+bs/2,64.7)}
  const cdI=IMG.discCd||IMG.cd;if(cdI)containC(c,cdI,17.6,71.5,13,6.2);else if(prev)dashed(c,17.6,71.5,13,6.2,'disc logo');
  if((IMG.discPub||IMG.pub))containC(c,IMG.discPub||IMG.pub,78.5,44.2,17,4.8);else if(prev)dashed(c,78.5,44.2,17,4.8,'developer');
  // cover.discFpub false keeps the front's right-hand publisher logo off the disc, for discs whose own art fills that
  // corner (Gradius Gaiden's title logo); images.discPub (beside the hub) can carry the publisher instead.
  // images.discFpub gives the disc its own copy of that logo, and cover.discFpubBox "x,y,w,h" (mm) moves it.
  const fpI=IMG.discFpub||IMG.fpub,[fbx,fby,fbw,fbh]=String(S.discFpubBox||'76,78.5,12.5,16.5').split(',').map(Number);if(fpI&&S.discFpub!==false){if(S.fpubBox){const im=fpI,s2=Math.min(fbw/im.width,fbh/im.height),dw=im.width*s2,dh=im.height*s2;c.fillStyle='#fff';c.fillRect(fbx+(fbw-dw)/2-.8,fby+(fbh-dh)/2-.8,dw+1.6,dh+1.6)}containC(c,fpI,fbx,fby,fbw,fbh)}else if(prev&&S.discFpub!==false)dashed(c,fbx,fby,fbw,fbh,'publisher');
  c.fillStyle=ink;c.font=`500 1.5px ${SMF()}`;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(S.pub+' · '+S.repro,59,S.discFootY!=null?+S.discFootY:97.4); // cover.discFootY (mm) moves this line clear of art
  if(S.ring)ringText(c,String(S.legal).replace(/\s*\n\s*/g,' ')+'  '+S.repro,P.disc.ringTextR,1.35,SMF(),ink);
  c.restore();
  if(prev){c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=.25;c.beginPath();c.arc(59,59,R,0,7);c.stroke();c.beginPath();c.arc(59,59,r,0,7);c.stroke();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(59,59,7.5,0,7);c.fill();c.globalCompositeOperation='source-over'}
  c.restore();
}
