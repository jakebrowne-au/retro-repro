// PS1 PAL back inlay frame: two spines, the panel (PAL, Free or Simple layout) and the black right column.
// Moved verbatim from legacy/ps1-cover-builder.html. The measured values now come from spec.js (P);
// the DOM side effect in drawBack (touch-action on the preview) moved to the editor.
import { S, IMG, P, SF, SMF, B, num, dim } from '../../src/render/cover/state.js';
import { art, dashed, logoBox } from '../../src/render/cover/common.js';
import { drawLayer } from '../../src/render/cover/layers.js';
import { cover, containC } from '../../src/render/images.js';
import { wrap, fitFont, justify, vtext } from '../../src/render/text.js';
import { gingham } from '../../src/render/patterns.js';
import { ean13 } from '../../src/render/barcode.js';
import { featIcon, kindOf } from '../../src/render/icons.js';
import { food } from '../../src/render/manual/picnic.js';
import { dialogue, fruit } from '../../src/render/manual/quest.js';
import { stone, button, sayText, framed } from '../../src/render/manual/ark.js';
import { blackGrid, neonText, meterCell, NEON, MONO, up, framed as neonFramed } from '../../src/render/manual/blueprint.js';
import { RAID, glowText as raidGlow, spaced as raidSpaced, hudFrame, waveScene } from '../../src/render/manual/raid.js';
import { THU, TALL, titleText as thuTitle, framed as thuFramed, bar as thuBar, plate as thuPlate, weaponsScene } from '../../src/render/manual/thunder.js';
import { SYS, SQUARE, titleText as sysTitle, slash as sysSlash, framed as sysFramed, chip as sysChip, chipsScene } from '../../src/render/manual/system.js';
import { PAR, ROUND, titleText as parTitle, tilted, bellsScene } from '../../src/render/manual/parodius.js';
import { iconKind } from '../../src/render/manual/icons.js';
import { palText } from './front.js';
import { eighteenBack } from './back-eighteen.js';
import { valentineBack, parkBack, backGround, featBadge } from './back-park.js';
import { parchment, frame, rule, ribbon, medallion, PARCH, GOLD, INKB, ROYAL, CRIMSON } from '../../src/render/ornament.js';

export function spine(c,x,sp,H,prev){
  c.fillStyle='#000';c.fillRect(x,-50,sp,H+100);
  const bw=sp*P.spine.logoShare,bh=bw*P.spine.logoAspect,bx=x+(sp-bw)/2,by=P.spine.logoTop;
  c.strokeStyle='#fff';c.lineWidth=.3;c.strokeRect(bx,by,bw,bh);logoBox(c,bx,by,bw,bh,prev);
  const py=by+bh+P.spine.palGap,ph=P.spine.palH;c.fillStyle='#fff';c.fillRect(bx,py,bw,ph);
  if(P.palMatch){palText(c,x+sp/2,py+ph*.545,ph,P.front.palBar.text||{},SMF());c.textAlign='center';c.textBaseline='middle'}
  else{c.fillStyle='#000';c.font=`700 ${ph*.8}px ${SMF()}`;c.textAlign='center';c.textBaseline='middle';c.fillText('PAL',x+sp/2,py+ph/2+.1)}
  const parts=String(S.serial).trim().split(/\s+/).filter(Boolean),ssz=Math.min(sp*P.spine.serialShare,P.spine.serialMax);c.fillStyle='#fff';c.textBaseline='alphabetic';
  let yy=H-P.spine.serialBaseline;for(let i=parts.length-1;i>=0;i--){let f=ssz;c.font=`700 ${f}px ${SMF()}`;while(c.measureText(parts[i]).width>sp-1.4&&f>1)c.font=`700 ${f-=.1}px ${SMF()}`;c.fillText(parts[i],x+sp/2,yy);yy-=ssz*P.spine.serialStep}
  let catEnd=yy-2;
  // cover.spineNo (opt-in): a series number in a small white hexagon above the serial, so a set lines up on the shelf
  // (DonPachi set, 6 December 2026). Standard spine lettering is unchanged.
  if(S.spineNo){const r=sp*.3,cx=x+sp/2,cy=catEnd-r;c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;c[i?'lineTo':'moveTo'](cx+r*Math.cos(a),cy+r*Math.sin(a))}c.closePath();c.strokeStyle='#fff';c.lineWidth=.35;c.stroke();
    c.fillStyle='#fff';c.font=`700 ${r*1.05}px ${SMF()}`;c.textAlign='center';c.textBaseline='middle';c.fillText(String(S.spineNo),cx,cy+r*.06);c.textBaseline='alphabetic';catEnd-=2*r+2.5}
  c.font=`400 1.8px ${SMF()}`;const cl=S.cat?c.measureText(S.cat).width:0;
  if(S.cat){c.textAlign='right';vtext(c,S.cat,x+sp/2,catEnd,c.font,'#fff',Math.PI/2)}
  const top=py+ph+3,bot=catEnd-cl-4,mw=bot-top;let sz=Math.min(sp*P.spine.titleShare,P.spine.titleMax);
  c.font=`800 ${sz}px ${SF()}`;while(c.measureText(S.spine).width>mw&&sz>2)c.font=`800 ${sz-=.1}px ${SF()}`;
  c.textAlign='center';vtext(c,S.spine,x+sp/2,(top+bot)/2,c.font,'#fff',Math.PI/2);c.textAlign='left';c.textBaseline='alphabetic';
}
/* Fan reproduction panel for the age-rating slot: an original design (no ratings-body marks), laid out like a
   PAL rating panel: a header line, two boxed statements and a round seal. */
export function reproBadge(c,x,y,w,h){
  c.save();c.fillStyle='#d6ebf3';c.strokeStyle='#1d3f5e';c.lineWidth=.25;rrect(c,x,y,w,h,1.2);c.fill();c.stroke();
  c.fillStyle='#1d3f5e';c.textAlign='center';c.textBaseline='alphabetic';c.font=`700 1.9px ${SMF()}`;c.fillText('FAN REPRODUCTION · NOT FOR RESALE',x+w/2,y+2.7,w-2);
  const bx=x+1.2,bw=w*.6,bh=(h-5.6)/2;
  ['Not an official release','For display and personal use'].forEach((t,i)=>{const by=y+3.6+i*(bh+.8);c.fillStyle='#fff';rrect(c,bx,by,bw,bh,.8);c.fill();c.stroke();
    c.fillStyle='#1d3f5e';let f=1.9;c.font=`700 ${f}px ${SMF()}`;const ls=t.split(' ');const l1=ls.slice(0,Math.ceil(ls.length/2)).join(' '),l2=ls.slice(Math.ceil(ls.length/2)).join(' ');
    while(Math.max(c.measureText(l1).width,c.measureText(l2).width)>bw-1.4&&f>1.3)c.font=`700 ${f-=.05}px ${SMF()}`;c.fillText(l1,bx+bw/2,by+bh/2-.2);c.fillText(l2,bx+bw/2,by+bh/2+f*.95)});
  const r=Math.min((w-bw-3.2)/2,(h-5)/2),cx=x+w-1.2-r,cy=y+3.4+(h-3.4)/2;c.fillStyle='#1d3f5e';c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
  c.strokeStyle='#fff';c.lineWidth=.3;c.beginPath();c.arc(cx,cy,r-.7,0,7);c.stroke();c.fillStyle='#fff';c.font=`800 ${r*.48}px ${SMF()}`;c.fillText('FAN',cx,cy-.1);c.font=`800 ${r*.42}px ${SMF()}`;c.fillText('MADE',cx,cy+r*.5);
  c.restore();
}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
/* Feature box text: one line if it fits, else two balanced lines (every word kept), shrinking the font if needed. Leaves c.font set. */
export function featLines(c,f,maxW){const font=fs=>c.font=`600 ${fs}px ${SMF()}`;let fs=2.3;font(fs);if(c.measureText(f).width<=maxW)return{lines:[f],fs};
  const ws=f.split(/\s+/).filter(Boolean),best=()=>{let b=[f],bm=c.measureText(f).width;for(let i=1;i<ws.length;i++){const l1=ws.slice(0,i).join(' '),l2=ws.slice(i).join(' '),m=Math.max(c.measureText(l1).width,c.measureText(l2).width);if(m<bm){bm=m;b=[l1,l2]}}return[b,bm]};
  fs=ws.length>1?num(S.featFs2,2.1):2.3;font(fs);let[lines,m]=best();while(m>maxW&&fs>1.6){font(fs-=.05);[lines,m]=best()}return{lines,fs}}
/* Menu-card back for gingham covers (backStyle 'menu'): a tagline ribbon, tilted snapshot prints with white borders,
   a cream menu card holding the blurb and an optional "on the menu" line (S.menu, one item per line), and the
   character cut-out drawn last so it can step over the card's edge. Everything stays inside the left panel. */
function menuBack(c,k,lx,lw,y,bottom,drawCh,prev){
  const ink='#4a2c20',cream='#fbf3e4',red='#c8202e';
  if(S.tag){c.save();c.font=`800 2.6px ${SMF()}`;const t=String(S.tag).toUpperCase(),tw=Math.min(lw-8,c.measureText(t).width+8),tx=lx+(lw-tw)/2,rh=4.4;
    c.fillStyle=ink;c.beginPath();c.moveTo(tx-2.2,y);c.lineTo(tx+tw+2.2,y);c.lineTo(tx+tw,y+rh/2);c.lineTo(tx+tw+2.2,y+rh);c.lineTo(tx-2.2,y+rh);c.lineTo(tx,y+rh/2);c.closePath();c.fill();
    c.fillStyle=cream;c.textAlign='center';c.textBaseline='middle';c.fillText(t,lx+lw/2,y+rh/2+.15,tw-2);c.restore();y+=rh+2.6}
  const n=3,g=3,fw=(lw-2*g-2)/n,pad=1.1,iw=fw-2*pad,ih=iw*.75,fh=ih+2*pad+1.6,tilt=[-3,2.2,-1.8];
  for(let i=0;i<n;i++){const cx=lx+1+i*(fw+g)+fw/2,cy=y+fh/2+(i===1?1.2:0);c.save();c.translate(cx,cy);c.rotate(tilt[i]*Math.PI/180);
    c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=1.4*k;c.shadowOffsetY=.4*k;c.fillStyle='#fff';c.fillRect(-fw/2,-fh/2,fw,fh);c.restore();
    if(IMG.shots[i])cover(c,IMG.shots[i],-fw/2+pad,-fh/2+pad,iw,ih,1,0,0);else if(prev)dashed(c,-fw/2+pad,-fh/2+pad,iw,ih,'screenshot',true);c.restore()}
  y+=fh+4;
  // Menu card: blurb, then the menu line. The font shrinks until it fits above the feature row.
  const cw=lw*.6,cx=lx,pd=3,tw=cw-2*pd,paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean),
    items=String(S.menu||'').split('\n').map(s=>s.trim()).filter(Boolean),maxH=bottom-1.5-y;
  // Every menu item with a food doodle (potato, ice cream, pie, jelly…) is served on a little plate instead of a text line.
  const plates=items.length>0&&items.length<=5&&items.every(t=>iconKind(t));
  let fs=2.3,lay;
  const layout=f=>{c.font=`500 ${f}px ${SMF()}`;const lh=f*1.28,ps=paras.map(p=>wrap(c,p,tw));let h=pd+ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.45;
    if(items.length)h+=f*1.2+2.4+(plates?f*1.1+9.6:f*1.6+f*1.3);return{lh,ps,h:h+pd}};
  while((lay=layout(fs)).h>maxH&&fs>1.7)fs-=.05;
  const ch=Math.min(lay.h,maxH);
  c.save();c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=1.2*k;c.fillStyle=cream;c.fillRect(cx,y,cw,ch);c.restore();
  c.strokeStyle=ink;c.lineWidth=.35;c.strokeRect(cx,y,cw,ch);c.lineWidth=.15;c.strokeRect(cx+.9,y+.9,cw-1.8,ch-1.8);
  let ty=y+pd;c.fillStyle='#2b1a12';c.textAlign='left';c.textBaseline='top';c.font=`500 ${fs}px ${SMF()}`;
  lay.ps.forEach(ls=>{ls.forEach(l=>{c.fillText(l,cx+pd,ty);ty+=lay.lh});ty+=lay.lh*.45});
  if(items.length){ty+=1.2;const t=String(S.menuTitle||'On the menu').toUpperCase();c.font=`800 ${fs*.95}px ${SMF()}`;c.fillStyle=red;c.textAlign='center';
    const mx=cx+cw/2,tw2=c.measureText(t).width;c.fillText(t,mx,ty);c.strokeStyle=red;c.lineWidth=.2;c.setLineDash([.4,.6]);
    for(const [a,b] of [[cx+pd,mx-tw2/2-1.5],[mx+tw2/2+1.5,cx+cw-pd]]){c.beginPath();c.moveTo(a,ty+fs*.45);c.lineTo(b,ty+fs*.45);c.stroke()}c.setLineDash([]);
    ty+=fs*1.2+1.2;
    if(plates){const n2=items.length,cell=(tw)/n2,ps2=Math.min(7.6,cell-1.6);items.forEach((t,i)=>{const px=cx+pd+i*cell+cell/2,py=ty+ps2/2;
      c.fillStyle='#fff';c.beginPath();c.arc(px,py,ps2/2,0,7);c.fill();c.strokeStyle=ink;c.lineWidth=.18;c.stroke();c.strokeStyle='#e9a7ad';c.lineWidth=.3;c.beginPath();c.arc(px,py,ps2/2-.7,0,7);c.stroke();
      food(c,iconKind(t),px-ps2/2+1.1,py-ps2/2+1.1,ps2-2.2,{a:red,a2:ink});c.fillStyle=ink;c.font=`800 ${fs*1.1}px ${SF()}`;c.textAlign='center';c.textBaseline='top';c.fillText(t,px,ty+ps2+.9,cell-.4)});}
    else{let f2=fs*1.25;const line=items.join('  ·  ');c.font=`800 ${f2}px ${SF()}`;while(c.measureText(line).width>tw&&f2>1.6)c.font=`800 ${f2-=.05}px ${SF()}`;
    c.fillStyle=ink;c.fillText(line,mx,ty)}}
  // No character cut-out: the fourth and fifth screenshots fill the column beside the menu card as taped prints.
  const extra=IMG.shots.slice(3,5);if(!IMG.chK&&extra.length){const rx=cx+cw+3.5,rw=lx+lw-rx-1,top=y+.5,room=bottom-1.5-top,n=extra.length,gap=3.4,pad2=1.1;
    let pw=rw-2*pad2,ph=pw*.75;if(n*(ph+2*pad2)+(n-1)*gap>room){ph=(room-(n-1)*gap)/n-2*pad2;pw=ph/.75}
    extra.forEach((im,i)=>{const pcx=rx+rw/2+(i%2?-1:1),pcy=top+i*(ph+2*pad2+gap)+(ph+2*pad2)/2;c.save();c.translate(pcx,pcy);c.rotate((i%2?2.6:-2.2)*Math.PI/180);
      c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=1.4*k;c.shadowOffsetY=.4*k;c.fillStyle='#fff';c.fillRect(-pw/2-pad2,-ph/2-pad2,pw+2*pad2,ph+2*pad2);c.restore();
      cover(c,im,-pw/2,-ph/2,pw,ph,1,0,0);c.fillStyle='rgba(242,178,58,.8)';c.save();c.rotate(-.07);c.fillRect(-4.5,-ph/2-pad2-1.3,9,2.6);c.restore();c.restore()})}
  featBadge(c,lx,lw,bottom); // cover.badge: a sourced extra in the feature row's gap
  drawCh();
}
/* Quest back (backStyle 'quest', on a picture or plain ground): the tagline and blurb in the game's black, white-edged
   dialogue boxes, up to four screenshots in orange frames overlapping as on the Japanese back cover, the character
   cut-out standing beside them, and an optional fruit-chain line (S.chain, values split by |, S.chainTitle). */
function questBack(c,k,lx,lw,y,bottom,drawCh,prev){
  if(S.tag){c.save();c.font=`700 2.5px ${SMF()}`;const t=String(S.tag),tw=Math.min(lw*.66,c.measureText(t).width+6),h=5;dialogue(c,lx,y,tw,h,{tail:'left',r:1.2,edge:.35});
    c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(t,lx+tw/2,y+h/2+.1,tw-3);c.restore();y+=h+4.2}
  const cw=lw*.64,sw=cw*.5,sh=sw*.75,fr=.8,pos=[[0,0],[cw-sw,2.6],[cw*.05,sh*.86],[cw-sw-cw*.03,sh*.86+3.4]],n=Math.min(4,Math.max(IMG.shots.length,prev?4:0));
  for(let i=0;i<n;i++){const[px,py]=pos[i],x=lx+px+fr,yy=y+py+fr;c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=1.2*k;c.shadowOffsetY=.4*k;c.fillStyle='#e8902a';c.fillRect(x-fr,yy-fr,sw+2*fr,sh+2*fr);c.restore();
    if(IMG.shots[i])cover(c,IMG.shots[i],x,yy,sw,sh,1,0,0);else if(prev)dashed(c,x,yy,sw,sh,'screenshot')}
  if(n)y+=pos[n-1][1]+sh+2*fr+4;
  drawCh();
  const paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean),vals=String(S.chain||'').split('|').map(s=>s.trim()).filter(Boolean),
    bw=lw*.7,pd=2.6,tw=bw-2*pd,maxH=bottom-1.5-y,fs0=vals.length?7.6:0;
  let fs=2.25,lay;const layout=f=>{c.font=`500 ${f}px ${SMF()}`;const lh=f*1.3,ps=paras.map(p=>wrap(c,p,tw));return{lh,ps,h:2*pd+ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.4+(vals.length?fs0+2:0)}};
  while((lay=layout(fs)).h>maxH&&fs>1.85)fs-=.05;
  const bh=Math.min(lay.h,maxH);dialogue(c,lx,y,bw,bh,{tail:'side',r:1.8,edge:.45});
  let ty=y+pd;c.fillStyle='#fff';c.textAlign='left';c.textBaseline='top';c.font=`500 ${fs}px ${SMF()}`;lay.ps.forEach(ls=>{ls.forEach(l=>{c.fillText(l,lx+pd,ty);ty+=lay.lh});ty+=lay.lh*.4});
  if(vals.length){const n2=vals.length+1,cell=tw/n2,s=Math.min(4.2,cell-1.2),fy=y+bh-pd-fs0+2.2;c.font=`800 1.85px ${SMF()}`;c.fillStyle='#f7b733';c.textAlign='left';c.textBaseline='alphabetic';
    c.fillText(String(S.chainTitle||'Fruit chain').toUpperCase(),lx+pd,fy-.2);
    for(let i=0;i<n2;i++){const cx=lx+pd+cell*(i+.5),heart=i===n2-1;fruit(c,heart?'heart':i%7,cx,fy+s/2+.6,s);c.fillStyle=heart?'#ff8fb0':'#fff';c.font=`800 1.8px ${SMF()}`;c.textAlign='center';c.fillText(heart?(S.heartNote||'Heart'):vals[i],cx,fy+s+2.5)}}
}
/* Ark back (backStyle 'ark', on a picture or plain ground), from Linda Cube Again's own screens: the tagline on the
   game's green menu button, four screenshots in granite frames, the character cut-out beside them, and the blurb in the
   speckled granite window the game speaks in, white text with a drop shadow. */
function arkBack(c,k,lx,lw,y,bottom,drawCh,prev){
  if(S.tag){c.save();const fs=2.5;c.font=`700 ${fs}px ${SMF()}`;const t=String(S.tag),tw=Math.min(lw*.7,c.measureText(t).width+7);button(c,lx,y,tw,5.4,t,fs);c.restore();y+=5.4+3.4}
  const cw=lw*(+S.arkShotW||.62),g=2.6,sw=(cw-g)/2,sh=sw*.75,n=Math.min(4,Math.max(IMG.shots.length,prev?4:0));
  for(let i=0;i<n;i++){const x=lx+1.1+(i%2)*(sw+g),yy=y+1.1+Math.floor(i/2)*(sh+g);if(IMG.shots[i])framed(c,IMG.shots[i],x,yy,sw,sh);else if(prev)dashed(c,x,yy,sw,sh,'screenshot')}
  if(n)y+=Math.ceil(n/2)*(sh+g)+2.6;
  drawCh();
  const paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean),bw=lw*.74,pd=3,tw=bw-2*pd,maxH=bottom-1.5-y;
  let fs=2.3,lay;const layout=f=>{c.font=`500 ${f}px ${SMF()}`;const lh=f*1.32,ps=paras.map(p=>wrap(c,p,tw));return{lh,ps,h:2*pd+ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.4}};
  while((lay=layout(fs)).h>maxH&&fs>1.85)fs-=.05;
  const bh=Math.min(lay.h,maxH);stone(c,lx,y,bw,bh,{edge:.55});
  let ty=y+pd;c.textAlign='left';c.textBaseline='top';c.font=`500 ${fs}px ${SMF()}`;lay.ps.forEach(ls=>{ls.forEach(l=>{sayText(c,l,lx+pd,ty);ty+=lay.lh});ty+=lay.lh*.4});
}
/* Blueprint back (backStyle 'blueprint', on a picture ground), from Gradius Gaiden's inlay: the tagline as neon lettering
   in a black grid bar, three screenshots in black frames edged in the four fighters' colours with optional captions
   (S.shotCaps, split by |), the blurb in a black grid window with a cyan edge, the fighters' line drawings in a row
   (S.fighters, their names split by |, drawn from the images.shots after the screenshots) and the game's power meter
   as a strip of six cells (S.meter, split by |; S.meterLit, the lit cell) when there is room for them. */
function blueprintBack(c,k,lx,lw,y,bottom,drawCh,prev){
  const cols=[NEON.cyan,NEON.pink,NEON.green,NEON.lavender];
  if(S.tag){const t=String(S.tag).toUpperCase(),h=5.2;c.font=`400 3px ${MONO}`;const tw=Math.min(lw,c.measureText(t).width+8),tx=lx+(lw-tw)/2;blackGrid(c,tx,y,tw,h,2.6);c.strokeStyle=NEON.cyan;c.lineWidth=.3;c.strokeRect(tx+.15,y+.15,tw-.3,h-.3);
    neonText(c,t,lx+lw/2,y+h/2+1.05,NEON.cyan,3,{align:'center',maxW:tw-3});y+=h+3.2}
  const n=Math.min(+S.bpShots||3,4),g=2.6,sw=(lw-2-g*(n-1))/n,sh=sw*.75,caps=String(S.shotCaps||'').split('|').map(s=>s.trim());
  for(let i=0;i<n;i++){const x=lx+1+i*(sw+g);if(IMG.shots[i])neonFramed(c,IMG.shots[i],x,y+.9,sw,sh,cols[i%4]);else if(prev)dashed(c,x,y+.9,sw,sh,'screenshot');
    if(caps[i]){c.fillStyle=cols[i%4];c.font=`400 1.75px ${MONO}`;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(caps[i].toUpperCase(),x+sw/2,y+sh+4,sw+1)}}
  y+=sh+(caps.some(Boolean)?6:3.4);
  drawCh();
  const meter=String(S.meter||'').split('|').map(s=>s.trim()).filter(Boolean),mh=meter.length?9:0;
  const paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean),bw=lw,pd=3,tw=bw-2*pd,maxH=bottom-1.5-y-mh;
  let fs=2.35,lay;const layout=f=>{c.font=`500 ${f}px ${SMF()}`;const lh=f*1.32,ps=paras.map(p=>wrap(c,p,tw));return{lh,ps,h:2*pd+ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.4}};
  while((lay=layout(fs)).h>maxH&&fs>1.85)fs-=.05;
  const bh=Math.min(lay.h,maxH);c.save();c.globalAlpha=.86;blackGrid(c,lx,y,bw,bh,3);c.restore();c.strokeStyle=NEON.cyan;c.lineWidth=.3;c.strokeRect(lx+.15,y+.15,bw-.3,bh-.3);
  let ty=y+pd;c.fillStyle='#eef4ff';c.textAlign='left';c.textBaseline='top';c.font=`500 ${fs}px ${SMF()}`;lay.ps.forEach(ls=>{ls.forEach(l=>{c.fillText(l,lx+pd,ty);ty+=lay.lh});ty+=lay.lh*.4});
  y+=bh;
  // S.fighters (names split by |): line drawings from the shots after the first S.bpShots, in a row under the blurb
  const fn=String(S.fighters||'').split('|').map(s=>s.trim()).filter(Boolean),fims=IMG.shots.slice(n,n+fn.length),room=bottom-1.5-y-(mh?7:0);
  if(fn.length&&fims.length&&room>9){const fw=lw/fn.length,ih=Math.min(room-5.4,fw*.95);fn.forEach((t,i)=>{const cx=lx+fw*(i+.5),im=fims[i];
    if(im){c.save();c.shadowColor=cols[i%4];c.shadowBlur=.5;containC(c,im,cx-fw/2+1.5,y+2.6,fw-3,ih);c.restore()}neonText(c,up(t),cx,y+2.6+ih+2.4,cols[i%4],1.8,{align:'center',maxW:fw-1})});y+=ih+5}
  if(meter.length){const my=y+1.6,nm=meter.length,cw=(lw-(nm-1)*.8)/nm,ch=4.2,lit=+S.meterLit||0;
    meter.forEach((t,i)=>meterCell(c,lx+i*(cw+.8),my,cw,ch,t.toUpperCase(),i===lit,2))}
}
/* Raid back (backStyle 'raid', on a picture ground such as the Night Raid nebula), from the game's own look: the
   tagline in widely spaced glowing capitals, four screenshots in the game's bracketed frames with captions
   (S.shotCaps, split by |), the blurb in a dark window edged in the title lettering's cyan and red, the WAVE gauge
   diagram from the manual (S.waveSteps, S.waveNote) and a row of
   short callouts (S.callouts, split by |) as glowing chips when there is room. */
function raidBack(c,k,lx,lw,y,bottom,drawCh,prev){
  if(S.tag){raidSpaced(c,S.tag,lx+lw/2,y+3.2,3.1,lw-4,{align:'center'});y+=7}
  const n=4,g=2.4,sw=(lw-2.4-g*(n-1))/n,sh=sw*.75,caps=String(S.shotCaps||'').split('|').map(s=>s.trim());
  for(let i=0;i<n;i++){const x=lx+1.2+i*(sw+g);if(IMG.shots[i])hudFrame(c,IMG.shots[i],x,y+1.2,sw,sh);else if(prev)dashed(c,x,y+1.2,sw,sh,'screenshot');
    if(caps[i]){c.fillStyle='#ffe4ea';c.font=`500 1.8px ${SMF()}`;c.textAlign='center';c.textBaseline='alphabetic';wrap(c,caps[i],sw+1).slice(0,2).forEach((l,j)=>c.fillText(l,x+sw/2,y+sh+4.6+j*2.2))}}
  y+=sh+(caps.some(Boolean)?8.6:4);
  drawCh();
  const chips=String(S.callouts||'').split('|').map(s=>s.trim()).filter(Boolean),chH=chips.length?7.4:0;
  const paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean),bw=lw,pd=3,tw=bw-2*pd,maxH=bottom-1.5-y-chH;
  let fs=2.35,lay;const layout=f=>{c.font=`500 ${f}px ${SMF()}`;const lh=f*1.32,ps=paras.map(p=>wrap(c,p,tw));return{lh,ps,h:2*pd+ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.4}};
  while((lay=layout(fs)).h>maxH&&fs>1.85)fs-=.05;
  const bh=Math.min(lay.h,maxH);c.fillStyle='rgba(12,4,12,.78)';c.fillRect(lx,y,bw,bh);
  const eg=c.createLinearGradient(lx,0,lx+bw,0);eg.addColorStop(0,RAID.cyan);eg.addColorStop(.5,'#fff');eg.addColorStop(1,RAID.red);c.strokeStyle=eg;c.lineWidth=.3;c.strokeRect(lx+.15,y+.15,bw-.3,bh-.3);
  let ty=y+pd;c.fillStyle='#f6eef2';c.textAlign='left';c.textBaseline='top';c.font=`500 ${fs}px ${SMF()}`;lay.ps.forEach(ls=>{ls.forEach(l=>{c.fillText(l,lx+pd,ty);ty+=lay.lh});ty+=lay.lh*.4});
  y+=bh;
  // the Hug Launcher in three steps (S.waveSteps, split by |), as in the manual, when there is room for it
  // (it takes the callouts' place when there is room for one or the other only)
  const wh=Math.min(30,bottom-1.5-y-2.4);let showChips=true;
  if(S.waveSteps&&wh>=20){const both=wh-chH>=20,h=both?Math.min(30,wh-chH):wh;waveScene(c,{waveNote:S.waveNote,waveSteps:S.waveSteps,waveH:h},{x:lx,w:lw,x1:lx+lw,glass:true},y+2.4+h);y+=2.4+h;showChips=both}
  if(showChips&&chips.length&&bottom-1.5-y>=chH-.5){const cy=y+2.2,h=4.2,gap=1.6;c.font=`400 1.85px ${MONO}`;const ws=chips.map(t=>c.measureText(t.toUpperCase()).width+4),tot=ws.reduce((a,b)=>a+b,0)+gap*(chips.length-1);
    let x=lx+Math.max(0,(lw-tot)/2);chips.forEach((t,i)=>{if(x+ws[i]>lx+lw+.01)return;c.fillStyle='rgba(12,4,12,.7)';c.fillRect(x,cy,ws[i],h);c.strokeStyle=i%2?RAID.red:RAID.cyan;c.lineWidth=.25;c.strokeRect(x+.12,cy+.12,ws[i]-.24,h-.24);
      raidGlow(c,t.toUpperCase(),x+ws[i]/2,cy+h/2+.65,i%2?RAID.red:RAID.cyan,1.85,{font:MONO,align:'center',glow:.5});x+=ws[i]+gap})}
}
/* Thunder back (backStyle 'thunder', on a picture ground such as the Raiden DX lavender sky and lettering), from the
   Japanese box back: the slogan in tall dark capitals over the yellow-to-red bar, four screenshots in thin violet
   frames with captions, the blurb on a dark violet panel, the power-up items diagram from the manual (S.weaponSteps,
   S.weaponNote) when there is room, and a row of short callouts (S.callouts, split by |) on course select plates. */
function thunderBack(c,k,lx,lw,y,bottom,drawCh,prev){
  if(S.tag){thuTitle(c,String(S.tag).toUpperCase(),lx+lw/2,y+5,5,{align:'center',maxW:lw-4,col:THU.ink,edge:'#fff'});thuBar(c,lx+lw*.15,y+6.3,lw*.7,.8);y+=9}
  const n=4,g=2.6,sw=(lw-2.4-g*(n-1))/n,sh=sw*.75,caps=String(S.shotCaps||'').split('|').map(s=>s.trim());
  for(let i=0;i<n;i++){const x=lx+1.2+i*(sw+g);if(IMG.shots[i])thuFramed(c,IMG.shots[i],x,y+1.2,sw,sh);else if(prev)dashed(c,x,y+1.2,sw,sh,'screenshot');
    if(caps[i]){c.font=`600 1.8px ${SMF()}`;const ls=wrap(c,caps[i],sw+1).slice(0,2);c.fillStyle='rgba(36,26,78,.85)';c.fillRect(x-.6,y+sh+2.6,sw+1.2,ls.length*2.2+1.2);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';ls.forEach((l,j)=>c.fillText(l,x+sw/2,y+sh+4.6+j*2.2))}}
  y+=sh+(caps.some(Boolean)?9:4);
  drawCh();
  const chips=String(S.callouts||'').split('|').map(s=>s.trim()).filter(Boolean),chH=chips.length?7:0;
  const paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean),bw=lw,pd=3.2,tw=bw-2*pd,maxH=bottom-1.5-y-chH;
  let fs=2.35,lay;const layout=f=>{c.font=`500 ${f}px ${SMF()}`;const lh=f*1.32,ps=paras.map(p=>wrap(c,p,tw));return{lh,ps,h:2*pd+ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.4}};
  while((lay=layout(fs)).h>maxH&&fs>1.85)fs-=.05;
  const bh=Math.min(lay.h,maxH);c.fillStyle='rgba(36,26,78,.86)';c.fillRect(lx,y,bw,bh);c.strokeStyle=THU.lav;c.lineWidth=.4;c.strokeRect(lx+.2,y+.2,bw-.4,bh-.4);
  let ty=y+pd;c.fillStyle='#fff';c.textAlign='left';c.textBaseline='top';c.font=`500 ${fs}px ${SMF()}`;lay.ps.forEach(ls=>{ls.forEach(l=>{c.fillText(l,lx+pd,ty);ty+=lay.lh});ty+=lay.lh*.4});
  y+=bh;
  const wh=Math.min(26,bottom-1.5-y-2.4);let showChips=true;
  if(S.weaponSteps&&wh>=20){const both=wh-chH>=20,h=both?Math.min(26,wh-chH):wh;weaponsScene(c,{weaponNote:S.weaponNote,weaponSteps:S.weaponSteps,weaponH:h},{x:lx,w:lw,x1:lx+lw},y+2.4+h);y+=2.4+h;showChips=both}
  if(showChips&&chips.length&&bottom-1.5-y>=chH-.5){const cy=y+2.4,h=4.4,gap=1.6;c.font=`400 2.2px ${TALL}`;const ws=chips.map(t=>c.measureText(t.toUpperCase()).width+4.4),tot=ws.reduce((a,b)=>a+b,0)+gap*(chips.length-1);
    let x=lx+Math.max(0,(lw-tot)/2);chips.forEach((t,i)=>{if(x+ws[i]>lx+lw+.01)return;thuPlate(c,x,cy,ws[i],h,t.toUpperCase(),i===0,2.2);x+=ws[i]+gap})}
}
/* Storybook back for parchment covers (backStyle 'tome'): an italic tagline, three gilt-framed screenshots, the blurb
   set straight on the parchment in a book face, and the chapters (S.menu, one per line) as gilt medallions with roman
   numerals. The character cut-out is drawn last. Everything stays inside the left panel. */
function tomeBack(c,k,lx,lw,y,bottom,drawCh,prev){
  const GA=f=>`400 ${f}px "EB Garamond",Georgia,serif`,GI=f=>`italic 400 ${f}px "EB Garamond",Georgia,serif`;
  if(S.tag){c.save();c.font=GI(3.1);c.fillStyle=CRIMSON;c.textAlign='center';c.textBaseline='top';c.fillText(S.tag,lx+lw/2,y-.6,lw-6);c.restore();y+=4.6}
  const n=3,g=2.6,fw=(lw-8-2*g)/n,fh=fw*.75;for(let i=0;i<n;i++){const fx=lx+4+i*(fw+g);c.fillStyle=GOLD;c.fillRect(fx-.7,y-.7,fw+1.4,fh+1.4);c.fillStyle=INKB;c.fillRect(fx,y,fw,fh);
    if(IMG.shots[i])cover(c,IMG.shots[i],fx,y,fw,fh,1,0,0);else if(prev)dashed(c,fx,y,fw,fh,'screenshot')}
  y+=fh+3.4;
  const items=String(S.menu||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,7),medH=items.length?13.5:0,tx=lx+4,tw=lw-8,paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean);
  let fs=3,lay;const layout=f=>{c.font=GA(f);const lh=f*1.2,ps=paras.map(p=>wrap(c,p,tw));return{lh,ps,h:ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.4}};
  const room=bottom-2-medH-y;while((lay=layout(fs)).h>room&&fs>2)fs-=.05;
  y+=Math.max(0,(room-lay.h)*.15);
  c.fillStyle=INKB;c.textAlign='left';c.textBaseline='top';c.font=GA(fs);lay.ps.forEach(ls=>{ls.forEach(l=>{c.fillText(l,tx,y);y+=lay.lh});y+=lay.lh*.4});
  if(items.length){const my=bottom-medH-1.6,t=String(S.menuTitle||'Chapters').toUpperCase();c.font=`800 2.1px ${SF()}`;const tw2=c.measureText(t).width;rule(c,lx+6,lx+lw/2-tw2/2-2,my+1,GOLD);rule(c,lx+lw/2+tw2/2+2,lx+lw-6,my+1,GOLD);
    c.fillStyle=CRIMSON;c.textAlign='center';c.textBaseline='middle';c.fillText(t,lx+lw/2,my+1.1);
    const cell=(lw-8)/items.length,r=Math.min(3.3,cell/2-.6);items.forEach((nm,i)=>{const cx=lx+4+cell*(i+.5),cy=my+3.2+r;medallion(c,cx,cy,r,i+1,{col:i%2?CRIMSON:ROYAL,font:f=>`800 ${f}px ${SF()}`});
      let f=2.05;c.font=`600 ${f}px "EB Garamond",Georgia,serif`;while(c.measureText(nm).width>cell-.6&&f>1.5)c.font=`600 ${f-=.05}px "EB Garamond",Georgia,serif`;c.fillStyle=INKB;c.textAlign='center';c.textBaseline='top';c.fillText(nm,cx,cy+r+.8)})}
  drawCh();
}
function systemBack(c,k,lx,lw,y,bottom,drawCh,prev){
  if(S.tag){sysTitle(c,String(S.tag).toUpperCase(),lx+lw/2,y+4.4,3.8,{align:'center',maxW:lw-4});sysSlash(c,lx+lw*.3,y+5.8,lw*.4,.8);y+=8.6}
  const n=4,g=2.6,sw=(lw-2.4-g*(n-1))/n,sh=sw*.75,caps=String(S.shotCaps||'').split('|').map(s=>s.trim());
  for(let i=0;i<n;i++){const x=lx+1.2+i*(sw+g);if(IMG.shots[i])sysFramed(c,IMG.shots[i],x,y+1.2,sw,sh);else if(prev)dashed(c,x,y+1.2,sw,sh,'screenshot');
    if(caps[i]){c.font=`600 1.8px ${SMF()}`;const ls=wrap(c,caps[i],sw+1).slice(0,2);c.fillStyle='rgba(14,27,68,.88)';c.fillRect(x-.6,y+sh+2.6,sw+1.2,ls.length*2.2+1.2);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';ls.forEach((l,j)=>c.fillText(l,x+sw/2,y+sh+4.6+j*2.2))}}
  y+=sh+(caps.some(Boolean)?9:4);
  drawCh();
  const chips=String(S.callouts||'').split('|').map(s=>s.trim()).filter(Boolean),chH=chips.length?7:0;
  const paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean),bw=lw,pd=3.2,tw=bw-2*pd,maxH=bottom-1.5-y-chH;
  let fs=2.35,lay;const layout=f=>{c.font=`500 ${f}px ${SMF()}`;const lh=f*1.32,ps=paras.map(p=>wrap(c,p,tw));return{lh,ps,h:2*pd+ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.4}};
  while((lay=layout(fs)).h>maxH&&fs>1.85)fs-=.05;
  const bh=Math.min(lay.h,maxH);c.fillStyle='rgba(8,14,36,.84)';c.fillRect(lx,y,bw,bh);c.strokeStyle=SYS.plateEdge;c.lineWidth=.35;c.strokeRect(lx+.2,y+.2,bw-.4,bh-.4);c.fillStyle=SYS.teal;c.fillRect(lx,y,bw,.35);
  let ty=y+pd;c.fillStyle='#fff';c.textAlign='left';c.textBaseline='top';c.font=`500 ${fs}px ${SMF()}`;lay.ps.forEach(ls=>{ls.forEach(l=>{c.fillText(l,lx+pd,ty);ty+=lay.lh});ty+=lay.lh*.4});
  y+=bh;
  // the eight numbered sub-weapon items (S.chipSteps, split by |) when there is room for them
  const wh=Math.min(34,bottom-1.5-y-2.4);let showChips=true;
  if(S.chipSteps&&wh>=22){const both=wh-chH>=22,h=both?Math.min(34,wh-chH):wh;chipsScene(c,{chipNote:S.chipNote,chipSteps:S.chipSteps,chipKind:S.chipKind,chipH:h},{x:lx,w:lw,x1:lx+lw},y+2.4+h);y+=2.4+h;showChips=both}
  if(showChips&&chips.length&&bottom-1.5-y>=chH-.5){const cy=y+2.4,h=4.4,gap=1.6;c.font=`700 1.8px ${SQUARE}`;const ws=chips.map(t=>c.measureText(t.toUpperCase()).width+6.4),tot=ws.reduce((a,b)=>a+b,0)+gap*(chips.length-1);
    let x=lx+Math.max(0,(lw-tot)/2);chips.forEach((t,i)=>{if(x+ws[i]>lx+lw+.01)return;c.fillStyle='rgba(14,27,68,.88)';c.fillRect(x,cy,ws[i],h);c.strokeStyle=SYS.plateEdge;c.lineWidth=.22;c.strokeRect(x+.12,cy+.12,ws[i]-.24,h-.24);
      sysChip(c,x+2,cy+h/2,2.6,'','orange');c.font=`700 1.8px ${SQUARE}`;c.fillStyle=SYS.chrome;c.textAlign='center';c.textBaseline='middle';c.fillText(t.toUpperCase(),x+2.2+ws[i]/2,cy+h/2+.1);x+=ws[i]+gap})}
}
/* Parodius back (backStyle 'parodius', on a picture ground such as the Sexy Parodius clouds), from the game's own
   look: the tagline in the title's round red lettering, four screenshots tipped this way and that in green edges as on
   the Japanese box back, captions on pink, the blurb on a cream panel edged in pink, the bells diagram from the manual
   (S.bellSteps, S.bellNote) when there is room, and a row of short callouts (S.callouts, split by |) as yellow and pink
   pills. */
function parodiusBack(c,k,lx,lw,y,bottom,drawCh,prev){
  if(S.tag){parTitle(c,S.tag,lx+lw/2,y+4.4,3.9,{align:'center',maxW:lw-4});y+=8}
  const n=4,g=3,sw=(lw-3-g*(n-1))/n,sh=sw*.75,caps=String(S.shotCaps||'').split('|').map(s=>s.trim()),tilt=[-2.2,1.8,-1.6,2.2];
  for(let i=0;i<n;i++){const x=lx+1.5+i*(sw+g);if(IMG.shots[i])tilted(c,IMG.shots[i],x,y+1.6,sw,sh,tilt[i]);else if(prev)dashed(c,x,y+1.6,sw,sh,'screenshot');
    if(caps[i]){c.font=`600 1.8px ${SMF()}`;const ls=wrap(c,caps[i],sw+1).slice(0,2);c.fillStyle=PAR.pink;c.beginPath();c.roundRect(x-.6,y+sh+3.3,sw+1.2,ls.length*2.2+1.2,1);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';ls.forEach((l,j)=>c.fillText(l,x+sw/2,y+sh+5.3+j*2.2))}}
  y+=sh+(caps.some(Boolean)?9.6:4.6);
  drawCh();
  const chips=String(S.callouts||'').split('|').map(s=>s.trim()).filter(Boolean),chH=chips.length?7:0;
  const paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean),bw=lw,pd=3.2,tw=bw-2*pd,maxH=bottom-1.5-y-chH;
  let fs=2.35,lay;const layout=f=>{c.font=`500 ${f}px ${SMF()}`;const lh=f*1.32,ps=paras.map(p=>wrap(c,p,tw));return{lh,ps,h:2*pd+ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*lh*.4}};
  while((lay=layout(fs)).h>maxH&&fs>1.85)fs-=.05;
  const bh=Math.min(lay.h,maxH);c.fillStyle='rgba(255,250,240,.94)';c.strokeStyle=PAR.pink;c.lineWidth=.6;c.beginPath();c.roundRect(lx+.3,y+.3,bw-.6,bh-.6,2.4);c.fill();c.stroke();
  let ty=y+pd;c.fillStyle=PAR.ink;c.textAlign='left';c.textBaseline='top';c.font=`500 ${fs}px ${SMF()}`;lay.ps.forEach(ls=>{ls.forEach(l=>{c.fillText(l,lx+pd,ty);ty+=lay.lh});ty+=lay.lh*.4});
  y+=bh;
  const wh=Math.min(27,bottom-1.5-y-2.4);let showChips=true;
  if(S.bellSteps&&wh>=20){const both=wh-chH>=20,h=both?Math.min(27,wh-chH):wh;bellsScene(c,{bellNote:S.bellNote,bellSteps:S.bellSteps,bellH:h},{x:lx,w:lw,x1:lx+lw},y+2.4+h);y+=2.4+h;showChips=both}
  if(showChips&&chips.length&&bottom-1.5-y>=chH-.5){const cy=y+2.4,h=4.2,gap=1.6;c.font=`700 1.95px ${ROUND}`;const ws=chips.map(t=>c.measureText(t).width+4.4),tot=ws.reduce((a,b)=>a+b,0)+gap*(chips.length-1);
    let x=lx+Math.max(0,(lw-tot)/2);chips.forEach((t,i)=>{if(x+ws[i]>lx+lw+.01)return;c.fillStyle=i%2?PAR.pink:PAR.gold;c.beginPath();c.roundRect(x,cy,ws[i],h,h/2);c.fill();c.strokeStyle='#fff';c.lineWidth=.35;c.stroke();
      c.fillStyle=i%2?'#fff':PAR.red;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x+ws[i]/2,cy+h/2+.1);x+=ws[i]+gap})}
}
export function drawBackPal(c,k,b,prev){
  const[W,H]=dim('back'),sp=num(S.sp,13),P0=sp,P1=W-sp,PW=P1-P0,RC=Math.min(P.back.rightColumn.max,PW*P.back.rightColumn.maxShare),MX=P1-RC;
  c.save();c.scale(k,k);c.translate(b,b);
  c.fillStyle='#000';c.fillRect(-b,-b,W+2*b,H+2*b);
  const PM=S.backBg==='parchment'&&!IMG.panel,GH=(S.backBg==='gingham'||PM)&&!IMG.panel,AE=(S.rcBlack||GH)?MX:P1;
  c.save();c.beginPath();c.rect(P0,-b,AE-P0,H+2*b);c.clip();
  if(IMG.panel)cover(c,IMG.panel,P0,-b,AE-P0,H+2*b,1,0,0);
  else if(PM){parchment(c,P0,-b,AE-P0,H+2*b,23);frame(c,P0+1.6,1.6,AE-P0-3.2,H-P.back.feature.top-2.2)}
  else if(GH)gingham(c,P0,-b,AE-P0,H+2*b,S.ginCol);
  else if(S.backFill)backGround(c,P0,-b,AE-P0,H+2*b); // cover.backFill: a flat ground (back-park.js)
  else if(IMG.bg)cover(c,IMG.bg,P0,-b,AE-P0,H+2*b,1,0,0);
  else{art(c,P0,-b,AE-P0,H+2*b);c.fillStyle='rgba(10,8,6,.8)';c.fillRect(P0,-b,AE-P0,H+2*b)}
  c.restore();
  c.save();c.beginPath();c.rect(-b,-b,sp+b,H+2*b);c.clip();spine(c,0,sp,H,prev);c.restore();
  c.save();c.beginPath();c.rect(P1,-b,sp+b,H+2*b);c.clip();spine(c,P1,sp,H,prev);c.restore();
  const m=2.6,lx=P0+m,lw=MX-m-lx,bottom=H-13;
  if(S.layout==='free'&&!IMG.panel){c.save();c.beginPath();c.rect(P0,-b,MX-P0,H+2*b);c.clip();for(const L of S.layers)drawLayer(c,L,k,prev);c.restore()}
  else if(!IMG.panel){
    const MENU=GH&&S.backStyle==='menu',QB=!GH&&S.backStyle==='quest',AB=!GH&&S.backStyle==='ark',BP=!GH&&S.backStyle==='blueprint',RB=!GH&&S.backStyle==='raid',SB=!GH&&S.backStyle==='system',TB=!GH&&S.backStyle==='thunder',EB=!GH&&S.backStyle==='eighteen',VB=!GH&&S.backStyle==='valentine',PB=!GH&&S.backStyle==='park',PRB=!GH&&S.backStyle==='parodius',drawCh=()=>{if(IMG.chK){const ih=H*num(S.chS,1),iw=ih*IMG.chK.width/IMG.chK.height,ccx=P0+(MX-P0)*num(S.chX,.7),ccy=H*num(S.chY,.55);
      c.save();c.beginPath();c.rect(P0,0,MX-P0,H-12);c.clip();c.translate(ccx,ccy);if(S.chFlip)c.scale(-1,1);c.drawImage(IMG.chK,-iw/2,-ih/2,iw,ih);c.restore()}};if(!MENU&&!QB&&!AB&&!BP&&!RB&&!SB&&!TB&&!EB&&!VB&&!PB&&!PRB&&!(PM&&S.backStyle==='tome'))drawCh();
    let y=3;const th=13;
    if(IMG.tlK){const s2=num(S.tlS,1),w2=lw*s2,h2=th*Math.max(s2,.6);containC(c,IMG.tlK,lx+(lw-w2)/2,y,w2,h2)}
    else if(PM){const sz=fitFont(c,S.title,800,SF(),9,4.5,lw-10,1);c.save();c.font=`800 ${sz}px ${SF()}`;c.fillStyle=INKB;c.textAlign='center';c.textBaseline='middle';c.fillText(S.title,lx+lw/2,y+th/2+.6);rule(c,lx+8,lx+lw-8,y+th+.6);c.restore()}
    else if(GH){const sz=fitFont(c,S.title,800,SF(),9.5,5,lw-6,1);c.save();c.font=`800 ${sz}px ${SF()}`;const tw0=Math.min(lw,c.measureText(S.title).width+7),tx0=lx+(lw-tw0)/2;
      c.fillStyle='#fbf3e4';c.fillRect(tx0,y,tw0,th);c.strokeStyle='#4a2c20';c.lineWidth=.2;c.strokeRect(tx0,y,tw0,th);c.fillStyle='#4a2c20';c.textAlign='center';c.textBaseline='middle';c.fillText(S.title,lx+lw/2,y+th/2+.2);c.restore()}
    else{const sz=fitFont(c,S.title,800,SF(),11,6,lw,1);c.save();c.font=`800 ${sz}px ${SF()}`;c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=1.5*k;c.fillText(S.title,lx+lw/2,y+th/2);c.restore()}
    y+=th+3;if(PM&&S.backStyle==='tome')tomeBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(MENU)menuBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(QB)questBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(AB)arkBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(BP)blueprintBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(RB)raidBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(SB)systemBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(TB)thunderBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(EB)eighteenBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(VB)valentineBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(PB)parkBack(c,k,lx,lw,y,bottom,drawCh,prev);else if(PRB)parodiusBack(c,k,lx,lw,y,bottom,drawCh,prev);else{const g=2.2,sw=(lw-2*g)/3,sh=sw*.75;
    for(let i=0;i<3;i++){const sx2=lx+i*(sw+g);if(IMG.shots[i]){cover(c,IMG.shots[i],sx2,y,sw,sh,1,0,0);c.strokeStyle=GH?'#4a2c20':'rgba(255,255,255,.45)';c.lineWidth=.2;c.strokeRect(sx2,y,sw,sh)}else if(prev)dashed(c,sx2,y,sw,sh,'screenshot',GH)}
    y+=sh+3;const paras=String(S.blurb).split(/\n\s*\n/).map(s=>s.replace(/\n/g,' ').trim()).filter(Boolean);
    const ic=(IMG.flags.length||prev)?6:0,tx=lx+(ic?ic+2.2:1.2),tw=lx+lw-tx-1.4,lhh=2.95;c.font=`500 2.3px ${SMF()}`;
    paras.forEach((p,i)=>{if(y>bottom-5)return;const lines=wrap(c,p,tw),rh=Math.max(lines.length*lhh+1.5,ic*.66+1.4);
      if(ic){const fy=y+(rh-ic*.66)/2;if(IMG.flags[i])cover(c,IMG.flags[i],lx,fy,ic,ic*.66,1,0,0);else if(prev)dashed(c,lx,fy,ic,ic*.66,'',GH)}
      const rx0=tx-1.2,rw0=lx+lw-tx+1.2;
      if(GH){c.fillStyle='#fbf3e4';c.fillRect(rx0,y,rw0,rh);c.strokeStyle='#4a2c20';c.lineWidth=.2;c.strokeRect(rx0,y,rw0,rh);c.fillStyle='#2b1a12'}
      else{c.fillStyle='rgba(255,255,255,.94)';c.fillRect(rx0,y,rw0,rh);c.fillStyle='#111'}
      c.textAlign='left';c.textBaseline='top';
      lines.forEach((l,j)=>c.fillText(l,tx,y+.95+j*lhh));y+=rh+1.6});}
  }else if(prev){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.25;c.setLineDash([1,1]);c.strokeRect(P0+.3,.3,MX-P0-.6,bottom-.6);c.setLineDash([])}
  const feats=String(S.feat).split('\n').map(s=>s.trim()).filter(Boolean).slice(0,4),fh=P.back.feature.h,fy=H-P.back.feature.top;let fx=lx;
  const fend=(IMG.pub||prev)?MX-m-19:MX-m;
  for(const f of feats){const kd=kindOf(f),iw=kd?fh:0,fl=featLines(c,f,17);const tw=Math.max(...fl.lines.map(l=>c.measureText(l).width))+2.6;
    if(fx+iw+tw>fend)break;
    if(kd){c.fillStyle='#f1e3c4';c.fillRect(fx,fy,iw,fh);featIcon(c,kd,fx+.5,fy+.5,fh-1)}
    c.fillStyle='#fff';c.fillRect(fx+iw,fy,tw,fh);c.fillStyle='#111';c.textAlign='left';c.textBaseline='middle';
    fl.lines.forEach((l,i)=>c.fillText(l,fx+iw+1.3,fy+fh/2+(i-(fl.lines.length-1)/2)*fl.fs*1.08));
    c.strokeStyle='#7a7a7a';c.lineWidth=.15;c.strokeRect(fx,fy,iw+tw,fh);fx+=iw+tw+P.back.feature.gap}
  if(IMG.pub)containC(c,IMG.pub,MX-m-18,fy-.4,18,fh+.8);else if(prev)dashed(c,MX-m-18,fy,18,fh,'publisher',GH);
  // Footer baseline H-3.8; the PAL box (10.8 x 1.7 mm) has its top at H-4.9 beside it.
  c.font=`500 2.5px ${SMF()}`;const ftw=c.measureText(S.foot).width,pbx=lx+ftw+2,pbw=P.back.palBox.w,pbh=P.back.palBox.h,pby=H-P.back.palBox.top;
  if(GH&&S.foot){c.fillStyle='#fbf3e4';c.fillRect(lx-1,H-6.2,ftw+14.8,3.4);c.strokeStyle='#4a2c20';c.lineWidth=.2;c.strokeRect(lx-1,H-6.2,ftw+14.8,3.4)}
  c.fillStyle=GH||S.backLight?'#2b1a12':'#fff';c.textAlign='left';c.textBaseline='alphabetic';c.fillText(S.foot,lx,H-P.back.footBaseline);
  c.fillStyle='#fff';c.fillRect(pbx,pby,pbw,pbh);if(GH||S.backLight){c.strokeStyle='#000';c.lineWidth=.15;c.strokeRect(pbx,pby,pbw,pbh)}if(P.palMatch){palText(c,pbx+pbw/2,pby+pbh*.545,pbh,P.front.palBar.text||{},SMF());c.textAlign='center';c.textBaseline='middle'}else{c.fillStyle='#000';c.font=`700 ${pbh*.8}px ${SMF()}`;c.textAlign='center';c.textBaseline='middle';c.fillText('PAL',pbx+pbw/2,pby+pbh/2+.08)}
  const rx=MX+P.back.rightColumn.pad,rw=RC-2*P.back.rightColumn.pad;let ry=3.4;const lbw=Math.min(rw*.48,14.2),lbh=lbw*1.02,lbx=rx+(rw-lbw)/2;
  c.fillStyle='#000';c.fillRect(lbx,ry,lbw,lbh);c.strokeStyle='#fff';c.lineWidth=.3;c.strokeRect(lbx,ry,lbw,lbh);logoBox(c,lbx,ry,lbw,lbh,prev);ry+=lbh+3.6;
  // Reversed small print: 1.9 mm, weight 500, justified (last line of each paragraph ragged).
  c.font=`500 1.9px ${SMF()}`;c.fillStyle='#fff';c.textAlign='left';c.textBaseline='top';ry=justify(c,S.legal,rx,ry,rw,2.25)+2;
  let rb=H-P.back.barcode.bottom;
  if(String(S.ean).replace(/\D/g,'').length>=12){const eh=P.back.barcode.h;rb-=eh;c.fillStyle='#fff';c.fillRect(rx,rb,rw,eh);ean13(c,S.ean,rx+1,rb+1.6,rw-2,eh-3,SMF());rb-=2}
  if(String(S.warn).trim()){const ls2=String(S.warn).split('\n'),head=ls2[0];c.font=`700 2.45px ${SMF()}`;const body=wrap(c,ls2.slice(1).join(' '),rw-3).filter(Boolean);
    let hs=4;c.font=`800 ${hs}px ${SMF()}`;while(c.measureText(head).width>rw-3&&hs>2)c.font=`800 ${hs-=.1}px ${SMF()}`;
    // At least 20 mm tall; the text block (head cap top to last body baseline) is centred vertically.
    const cH=hs*.71+(body.length?3.4+(body.length-1)*2.8:0),hh=Math.max(P.back.notice.minH,cH+4);rb-=hh;c.fillStyle='#e3141b';c.fillRect(rx,rb,rw,hh);
    const hb=rb+(hh-cH)/2+hs*.71;c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';c.fillText(head,rx+rw/2,hb);
    c.font=`700 2.45px ${SMF()}`;body.forEach((l,i)=>c.fillText(l,rx+rw/2,hb+3.4+i*2.8));rb-=1.6}
  // Compact disc logo slot (reuses the disc logo upload) below the small print, about y 50-61 mm.
  let topLim=ry;
  if(IMG.cd){const cs=+S.cdScale||1,cw2=20*cs,ch2=7.5*cs,cy2=Math.min(Math.max(50,ry+1),rb-ch2-1);if(cy2>=ry-.5){containC(c,IMG.cd,rx+(rw-cw2)/2,cy2,cw2,ch2);topLim=cy2+ch2+1.5}}
  // Badges stack upward from just above the notice box, keeping their top-to-bottom upload order.
  const av=rb-topLim,n=IMG.badges.length;
  if(n&&av>2){const gap=1.6,bh2=Math.min(16,(av-gap*(n-1))/n),y0=rb-(n*bh2+(n-1)*gap);IMG.badges.forEach((im,i)=>containC(c,im,rx,y0+i*(bh2+gap),rw,bh2))}else if(!n&&S.reproBadge&&av>14){reproBadge(c,rx,rb-Math.min(16,av),rw,Math.min(16,av))}else if(!n&&prev&&av>8){const dh=Math.min(av,24);dashed(c,rx,rb-dh,rw,dh,'badges')}
  if(prev){c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=.25;c.setLineDash([1,1]);for(const fx2 of[P0,P1]){c.beginPath();c.moveTo(fx2,0);c.lineTo(fx2,H);c.stroke()}}
  c.restore();
}
export function drawBack(c,k,b,prev){return S.layout==='simple'?drawBackSimple(c,k,b,prev):drawBackPal(c,k,b,prev)}
export function drawBackSimple(c,k,b,prev){
  const[W,H]=dim('back'),sp=num(S.sp,6.5);c.save();c.scale(k,k);c.translate(b,b);
  c.fillStyle='#000';c.fillRect(-b,-b,W+2*b,H+2*b);
  c.save();c.beginPath();c.rect(-b,-b,sp+b,H+2*b);c.clip();spine(c,0,sp,H);c.restore();
  c.save();c.beginPath();c.rect(W-sp,-b,sp+b,H+2*b);c.clip();spine(c,W-sp,sp,H);c.restore();
  const x0=sp+7,x1=W-sp-7,w=x1-x0;let y=8;
  const tsz=fitFont(c,S.title,800,SF(),11,6,w,1);c.font=`800 ${tsz}px ${SF()}`;c.fillStyle='#fff';c.textAlign='left';c.textBaseline='top';c.fillText(S.title,x0,y);y+=tsz+1;
  if(S.tag){c.font=`600 3.6px ${B}`;c.fillStyle='#d6d6d6';for(const l of wrap(c,S.tag,w)){c.fillText(l,x0,y);y+=4.4}}
  y+=3;c.fillStyle='#fff';c.fillRect(x0,y,w,.3);y+=4;
  const shots=IMG.shots.slice(0,4),has=shots.length>0||prev;
  const tw=has?w*.52:w,gx=x0+tw+4,gw=x1-gx;
  c.font=`400 3.15px ${SMF()}`;c.fillStyle='#ececec';let ty=y;
  for(const l of wrap(c,S.blurb,tw)){c.fillText(l,x0,ty);ty+=4.25}
  ty+=2.5;c.font=`700 3px ${SMF()}`;
  for(const f of String(S.feat).split('\n').filter(Boolean)){c.fillStyle='#e6007e';c.fillRect(x0,ty+.9,1.4,1.4);c.fillStyle='#fff';c.fillText(f,x0+3,ty);ty+=4.2}
  if(has){const cw=(gw-2.5)/2,ch=cw*.75;
    for(let i=0;i<4;i++){const sxp=gx+(i%2)*(cw+2.5),syp=y+Math.floor(i/2)*(ch+2.5);
      if(shots[i])cover(c,shots[i],sxp,syp,cw,ch,1,0,0);else if(prev)dashed(c,sxp,syp,cw,ch,'screenshot')}}
  const by=H-15;c.fillStyle='#444';c.fillRect(x0,by,w,.25);
  c.font=`400 2.5px ${SMF()}`;c.fillStyle='#a8a8a8';c.textBaseline='top';
  wrap(c,S.pub+' · Fan-made cover, not affiliated with the original publisher or platform holder.',w*.62).forEach((l,i)=>c.fillText(l,x0,by+3+i*3.2));
  c.font=`700 2.9px ${SMF()}`;const rw=c.measureText(S.repro).width+5;c.strokeStyle='#fff';c.lineWidth=.35;c.strokeRect(x1-rw,by+2.6,rw,6);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(S.repro,x1-rw/2,by+5.7);
  if(prev){c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=.25;c.setLineDash([1,1]);for(const fx of[sp,W-sp]){c.beginPath();c.moveTo(fx,0);c.lineTo(fx,H);c.stroke()}}
  c.restore();
}
