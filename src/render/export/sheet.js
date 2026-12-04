// Moved verbatim from legacy/ps1-cover-builder.html. Only imports and exports were added; piece() and sheet() now take the draw functions as a parameter.
import { S, B, num, dim } from '../cover/state.js';
import { vtext } from '../text.js';
export const K=300/25.4;

export function marks(c,x,y,w,h,b,folds){c.strokeStyle='#000';c.lineWidth=.15;const o=b+1.5,L=5;
  for(const[px,py]of[[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){const sx=px===x?-1:1,sy=py===y?-1:1;c.beginPath();c.moveTo(px+sx*o,py);c.lineTo(px+sx*(o+L),py);c.moveTo(px,py+sy*o);c.lineTo(px,py+sy*(o+L));c.stroke()}
  for(const fx of folds){c.beginPath();c.moveTo(x+fx,y-o);c.lineTo(x+fx,y-o-L);c.moveTo(x+fx,y+h+o);c.lineTo(x+fx,y+h+o+L);c.stroke()}}
/** Returns { piece, sheet } bound to the given draw functions ({ front, back, disc }). */
export function createCoverExporters(DRAW) {
// Scale per axis from the rounded canvas size so the artwork fills every pixel row and column (no half-transparent edge).
function piece(id,b){const[w,h]=dim(id);const cv=document.createElement('canvas');cv.width=Math.round((w+2*b)*K);cv.height=Math.round((h+2*b)*K);
  const c=cv.getContext('2d');c.scale(cv.width/((w+2*b)*K),cv.height/((h+2*b)*K));DRAW[id](c,K,b,false);return cv}
function sheet(){const b=3;const cv=document.createElement('canvas');cv.width=Math.round(210*K);cv.height=Math.round(297*K);const c=cv.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
  const[BW,BH]=dim('back'),[FW,FH]=dim('front'),sp=num(S.sp,6.5);
  // Each piece needs its trim, bleed and crop-mark zone (bleed + 1.5 offset + 5 mm ticks) on every side.
  // Labels sit inside the zone under each piece, between the tick marks, so nothing overlaps.
  const ext=b+1.5+5,gap=2,totalH=BH+FH+4*ext+gap,top=(297-totalH)/2;
  // Trim positions snap to whole pixels so crop marks and piece edges land on pixel boundaries.
  const px=v=>Math.round(v*K)/K,bx=px((210-BW)/2),by=px(top+ext),fx=px((210-FW)/2),fy=px(by+BH+2*ext+gap);
  sheet.fits=top>=4&&(210-Math.max(BW,FW))/2-ext>=4;
  c.drawImage(piece('back',b),Math.round((bx-b)*K),Math.round((by-b)*K));c.drawImage(piece('front',b),Math.round((fx-b)*K),Math.round((fy-b)*K));
  c.save();c.scale(K,K);marks(c,bx,by,BW,BH,b,[sp,BW-sp]);marks(c,fx,fy,FW,FH,b,[]);
  const label=(t,x0,x1,y)=>{let f=2.6;c.font=`500 ${f}px ${B}`;while(c.measureText(t).width>x1-x0&&f>1.2)c.font=`500 ${f-=.1}px ${B}`;c.fillText(t,x0,y)};
  c.fillStyle='#555';c.textAlign='left';c.textBaseline='middle';
  label(`${S.title} · back inlay ${BW} × ${BH} mm, fold at the spine ticks`,bx+sp+2,bx+BW-sp-2,by+BH+b+1.5+2.5);
  label(`${S.title} · front booklet ${FW} × ${FH} mm · print at 100%, no scaling`,fx+2,fx+FW-2,fy+FH+b+1.5+2.5);
  // 50 mm scale ruler in the left margin beside the front booklet, clear of its crop marks.
  const rlx=Math.max(9,fx-ext-4),rly=px(fy+(FH-50)/2);c.strokeStyle='#000';c.lineWidth=.2;c.beginPath();c.moveTo(rlx,rly);c.lineTo(rlx,rly+50);
  for(let i=0;i<=50;i++){const tl=i%10===0?3:i%5===0?2:1;c.moveTo(rlx,rly+i);c.lineTo(rlx-tl,rly+i)}c.stroke();
  c.textAlign='center';vtext(c,'50 mm — check at 100%',rlx-4.6,rly+25,`500 2.2px ${B}`,'#555',-Math.PI/2);c.restore();return cv}
return { piece, sheet };
}
