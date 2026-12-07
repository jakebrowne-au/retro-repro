// Moved verbatim from legacy/ps1-manual-maker.html. Only imports and exports were added; the cover page comes from the platform (platforms/<name>/manual.js).
import { B, PIMG, BL, SF, SMF, INK, P, uid, dims, ACC, ACC2, items, MG, LS, flag, coverPage } from './state.js';
import { wrap, wrapW } from '../text.js';
import { tint } from '../colour.js';
import { ginghamCells } from '../patterns.js';
import { cover, containC, rr, dot } from '../images.js';
import { iconKind, icon } from './icons.js';
import { pControls } from './controls.js';
import { PICNIC, picnicFolio } from './picnic.js';
import { QUEST, questFolio } from './quest.js';
import { ARK, arkFolio } from './ark.js';
import { BLUEPRINT, blueprintFolio } from './blueprint.js';
import { RAIDTHEME, raidFolio } from './raid.js';
import { STORYBOOK, storybookFolio } from './storybook.js';
import { THUNDERTHEME, thunderFolio } from './thunder.js';
import { SYSTEMTHEME, systemFolio } from './system.js';
import { LOCALISED, localisedFolio, TWORALPHS, tworalphsFolio, drawBlocks } from './layout.js';
import { PARODIUSTHEME, parodiusFolio } from './parodius.js';

export function strip(c,W,y1){if(B.trim)ginghamCells(c,ACC(),-BL.l,-BL.t,W+BL.r,y1);else{c.fillStyle=ACC();c.fillRect(-BL.l,-BL.t,W+BL.l+BL.r,y1+BL.t)}}
export function tabHead(c,text,x,maxW){const a2=ACC2(),T=String(text||'').toUpperCase();if(!T)return;let sz=4.6;const setF=()=>{c.font=`800 ${sz}px ${SF}`;LS(c,(sz*.03)+'px')};setF();
  while(c.measureText(T).width+6>maxW&&sz>2.4){sz-=.1;setF()}
  const w=c.measureText(T).width+6,y=4,h=9,ym=y+h/2,n=.9;
  c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,ym-n);c.arc(x+w,ym,n,-P/2,P/2,true);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.lineTo(x,ym+n);c.arc(x,ym,n,P/2,-P/2,true);c.closePath();
  c.fillStyle='#fff';c.fill();c.lineWidth=.25;c.strokeStyle=a2;c.stroke();
  c.fillStyle=a2;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(T,x+3,ym+sz*.36);LS(c,'0px')}
export function header(c,pg,W,M){strip(c,W,10.8);tabHead(c,pg.title,M.x,M.w)}
export function bullet(c,x,y){const a=ACC(),t=tint(a,.45),s=.85;[[0,0,'#ffffff'],[1,0,t],[0,1,t],[1,1,a]].forEach(([i,j,f])=>{c.fillStyle=f;c.fillRect(x+i*s,y+j*s,s,s)});c.strokeStyle=a;c.lineWidth=.12;c.strokeRect(x,y,2*s,2*s)}
export function flow(c,text,x,y,w,maxY,o={}){const size=o.size||2.75,lh=size*1.32;c.textAlign='left';c.textBaseline='alphabetic';let over=false;
  const paras=String(text||'').split(/\n\s*\n/).map(p=>p.replace(/\s*\n\s*/g,' ').trim()).filter(Boolean);
  paras.forEach((para,pi)=>{if(over)return;let t=para,ind=o.bullets?3.4:0,dw=0,dl=0;const top=y;
    if(o.drop&&pi===0&&t.length>1){if(y+lh*2>maxY){over=true;return}const ch=t[0];t=t.slice(1).trimStart();c.font=`800 10px ${SF}`;const m=c.measureText(ch).actualBoundingBoxAscent||7.2,fs=10*6/m;
      c.font=`800 ${fs}px ${SF}`;dw=c.measureText(ch).width+1;dl=2;c.fillStyle=ACC();c.fillText(ch,x+ind,y+size*.8+lh)}
    c.font=`400 ${size}px ${SMF}`;const lines=wrapW(c,t,i=>w-ind-(i<dl?dw:0));
    lines.forEach((l,i)=>{if(over)return;if(y+lh>maxY){over=true;return}if(o.bullets&&i===0)bullet(c,x+.2,y+size*.8-size*.66);
      c.fillStyle=INK;c.font=`400 ${size}px ${SMF}`;c.fillText(l,x+ind+(i<dl?dw:0),y+size*.8);y+=lh});
    if(dl)y=Math.max(y,top+dl*lh);y+=lh*.45});
  return{y,over}}
export function sideImgs(pg){return[pg.id,pg.id+':s1',pg.id+':s2'].map(k=>PIMG[k]).filter(Boolean)}
export function sidebar(c,pg,ims,x,y0,y1){const fw=33,fh=24.75,cs=2.1,clh=2.6,gap=3.5,caps=String(pg.caption||'').split('|').map(s=>s.trim());c.font=`italic 400 ${cs}px ${SMF}`;
  const bl=ims.map((im,i)=>({im,cap:caps[i]?wrap(c,caps[i],fw).slice(0,3):[]}));
  const tot=()=>bl.reduce((s,b)=>s+fh+(b.cap.length?1.3+b.cap.length*clh:0),0)+gap*(bl.length-1);
  while(tot()>y1-y0&&bl.some(b=>b.cap.length))bl.forEach(b=>{if(b.cap.length)b.cap.pop()});while(tot()>y1-y0&&bl.length>1)bl.pop();
  let y=pg.imgPos==='top'?y0:y1-tot();
  for(const b of bl){cover(c,b.im,x,y,fw,fh);c.strokeStyle=INK;c.lineWidth=.25;c.strokeRect(x,y,fw,fh);y+=fh;
    if(b.cap.length){y+=1.3;c.fillStyle=INK;c.font=`italic 400 ${cs}px ${SMF}`;c.textAlign='left';c.textBaseline='alphabetic';for(const l of b.cap){c.fillText(l,x,y+cs*.8);y+=clh}}y+=gap}}
export function pBack(c,pg,W,H,k,prev){const a2=ACC2();c.fillStyle=a2;c.fillRect(-BL.l,-BL.t,W+BL.l+BL.r,H+BL.t+BL.b);strip(c,W,10.8);
  const t=pg.title||B.title||'';let sz=6;c.font=`800 ${sz}px ${SF}`;while(c.measureText(t).width>W-20&&sz>3.5)c.font=`800 ${sz-=.1}px ${SF}`;
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';c.fillText(t,W/2,H*.42);c.fillStyle=ACC();c.fillRect(W/2-6,H*.42+3,12,.6);
  const lb=17,lx=W-8-lb,ly=H-8-lb;c.fillStyle='#000';c.fillRect(lx,ly,lb,lb);
  if(PIMG.logo)containC(c,PIMG.logo,lx+1.5,ly+1.5,lb-3,(lb-3)*(PIMG.mark?.68:1));if(PIMG.mark)containC(c,PIMG.mark,lx+1.5,ly+lb*.74,lb-3,lb*.18);
  if(!PIMG.logo&&!PIMG.mark&&prev){c.save();c.strokeStyle='rgba(255,255,255,.45)';c.setLineDash([1,.8]);c.lineWidth=.25;c.strokeRect(lx+1.2,ly+1.2,lb-2.4,lb-2.4);c.fillStyle='rgba(255,255,255,.6)';c.font=`400 2px ${SMF}`;c.textAlign='center';c.textBaseline='middle';c.fillText('Logo',lx+lb/2,ly+lb/2);c.restore()}
  c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#fff';c.font=`600 2.2px ${SMF}`;c.fillText(B.serial||'',8,H-8);
  c.font=`400 2px ${SMF}`;c.fillStyle='#ffffff';const lines=wrap(c,pg.body||'',lx-4-8).filter(Boolean),lh=2.6;lines.forEach((l,i)=>c.fillText(l,8,H-8-4-(lines.length-1-i)*lh))}
export function pText(c,pg,W,H,k,prev,idx){const M=MG(idx,W);header(c,pg,W,M);const ims=sideImgs(pg);let x=M.x,w=M.w;
  if(ims.length){w=64;x=M.right?M.x:M.x1-64;sidebar(c,pg,ims,M.right?M.x1-33:M.x,20,H-12)}
  return flow(c,pg.body,x,20,w,H-12,{drop:flag(pg,'dropcap'),bullets:flag(pg,'bullets')}).over}
export function pWarning(c,pg,W,H,k,prev,idx){const M=MG(idx,W);header(c,pg,W,M);const bx=M.x,by=19,bw=M.w,bb=H-12,ix=bx+4,iw=bw-8,size=2.3,lh=size*1.32,subs={2:'PRECAUTIONS',3:'HANDLING YOUR DISC'};
  c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#000';
  c.font=`800 3.4px ${SF}`;LS(c,'.1px');c.fillText('EPILEPSY WARNING',ix,by+6.4);LS(c,'0px');c.fillRect(ix,by+8,iw,.3);let y=by+10.4,over=false;
  String(pg.body||'').split(/\n\s*\n/).map(p=>p.replace(/\s*\n\s*/g,' ').trim()).filter(Boolean).forEach((p,i)=>{if(over)return;
    if(subs[i]){y+=lh*.25;if(y+3.4>bb-3){over=true;return}c.fillStyle='#000';c.font=`800 2.4px ${SF}`;LS(c,'.07px');c.fillText(subs[i],ix,y+2);LS(c,'0px');y+=3.5}
    c.font=`400 ${size}px ${SMF}`;c.fillStyle=INK;for(const l of wrap(c,p,iw)){if(y+lh>bb-2.5){over=true;break}c.fillText(l,ix,y+size*.8);y+=lh}y+=lh*.45});
  c.strokeStyle='#000';c.lineWidth=.3;c.strokeRect(bx,by,bw,(over?bb:Math.min(bb,y+3))-by);return over}
export function pContents(c,pg,W,H,k,prev,idx){const M=MG(idx,W);header(c,pg,W,M);const a=ACC(),a2=ACC2();
  const rows=B.pages.map((p,i)=>[p,i]).filter(([p,i])=>i!==idx&&!['cover','back','notes','contents'].includes(p.type)&&(p.title||'').trim());
  if(!rows.length)return false;const top=21,bot=H-14,pitch=Math.min(8.5,(bot-top)/rows.length),px=M.x+2.2,tx=M.x+6.5,size=Math.min(3.1,pitch*.42);
  c.save();c.strokeStyle=a2;c.lineWidth=.5;c.lineCap='round';c.setLineDash([.01,1.1]);c.beginPath();c.moveTo(px,top+pitch/2);c.lineTo(px,top+pitch*(rows.length-.5));c.stroke();c.restore();
  rows.forEach(([p,i],n)=>{const yc=top+pitch*(n+.5),bl=yc+size*.36;c.fillStyle=a;dot(c,px,yc,1.7);c.fillStyle='#fff';dot(c,px,yc,.6);
    c.font=`600 ${size}px ${SMF}`;c.textAlign='right';c.textBaseline='alphabetic';c.fillStyle=a2;const ns=String(i+1);c.fillText(ns,M.x1,bl);const nx=M.x1-c.measureText(ns).width-1.4;
    c.textAlign='left';c.fillStyle=INK;let t=p.title.trim();while(t.length>1&&c.measureText(t).width>nx-tx-3)t=t.slice(0,-2)+'…';c.fillText(t,tx,bl);
    c.fillStyle='#9b8a82';for(let x=tx+c.measureText(t).width+1.6;x<nx;x+=1.05)dot(c,x,bl-.25,.17)});
  return false}
export function pCredits(c,pg,W,H,k,prev,idx){const M=MG(idx,W);header(c,pg,W,M);const cx=M.x+M.w/2,lines=String(pg.body||'').split('\n').map(s=>s.trim()).filter(Boolean);
  c.font=`600 3.4px ${SMF}`;const L=lines.map(l=>{const m=l.match(/^([^:]{1,60}):\s*(.+)$/);return m?{role:m[1].toUpperCase(),name:wrap(c,m[2],M.w)}:{role:'',name:wrap(c,l,M.w)}});
  const hOf=e=>(e.role?3.6:0)+e.name.length*4.4+4.5,total=L.reduce((s,e)=>s+hOf(e),0);let y=20+Math.max(4,(H-14-20-total+4.5)*.5),over=false;
  c.textAlign='center';c.textBaseline='alphabetic';
  for(const e of L){if(y+hOf(e)-4.5>H-14){over=true;break}if(e.role){c.fillStyle=ACC();c.font=`600 2.2px ${SMF}`;LS(c,'.18px');c.fillText(e.role,cx,y+1.8);LS(c,'0px');y+=3.6}
    c.fillStyle=INK;c.font=`600 3.4px ${SMF}`;for(const n of e.name){c.fillText(n,cx,y+2.8);y+=4.4}y+=4.5}
  return over}
export function pNotes(c,pg,W,H,k,prev,idx){const M=MG(idx,W);header(c,pg,W,M);c.strokeStyle='#c9c9c9';c.lineWidth=.2;for(let y=27;y<H-13;y+=7){c.beginPath();c.moveTo(M.x,y);c.lineTo(M.x1,y);c.stroke()}}
// rich description: "Special:" text on its own bold line, point values (500, 50,000) in bold main colour
export function descRuns(d){const s=String(d||''),m=s.match(/^([\s\S]*?)\s*\bSpecial:\s*([\s\S]*)$/i);
  const words=(t,b)=>t.split(/\s+/).filter(Boolean).map(w=>{const n=w.match(/^(\d{1,3}(?:,\d{3})+|\d{3,})(\D*)$/);return n?[{t:n[1],b:1,a:1},...(n[2]?[{t:n[2],b}]:[])]:[{t:w,b}]});
  const out=[words(m?m[1]:s,0)];if(m&&m[2].trim())out.push([[{t:'Special:',b:1,a:1}],...words(m[2],1)]);return out.filter(p=>p.length)}
export const pFont=(p,size)=>`${p.b?600:400} ${size}px ${SMF}`;
export function wordW(c,wd,size){let w=0;for(const p of wd){c.font=pFont(p,size);w+=c.measureText(p.t).width}return w}
export function richLines(c,paras,maxW,size){c.font=`400 ${size}px ${SMF}`;const sp=c.measureText(' ').width,out=[];
  for(const words of paras){let cur=[],cw=0;for(const wd of words){const ww=wordW(c,wd,size);if(cur.length&&cw+sp+ww>maxW){out.push(cur);cur=[wd];cw=ww}else{cw+=(cur.length?sp:0)+ww;cur.push(wd)}}if(cur.length)out.push(cur)}return out}
export function drawRich(c,line,x,y,size){c.font=`400 ${size}px ${SMF}`;const sp=c.measureText(' ').width,a=ACC();c.textAlign='left';c.textBaseline='alphabetic';
  for(const wd of line){for(const p of wd){c.font=pFont(p,size);c.fillStyle=p.a?a:INK;c.fillText(p.t,x,y);x+=c.measureText(p.t).width}x+=sp}}
export function pEntries(c,pg,W,H,k,prev,idx){const M=MG(idx,W);header(c,pg,W,M);const its=items(pg),a=ACC(),a2=ACC2(),weap=/weapon/i.test(pg.title||''),T=11,tx=M.x+T+3.5,tw=M.x1-tx,top=20,maxY=H-12,gap=3.6,d0=weap?7:4.8;
  let size=2.6,L=[],hs=[];for(size of[2.6,2.45,2.3,2.15]){L=its.map(([,d])=>richLines(c,descRuns(d),tw,size));hs=L.map(ls=>Math.max(T,d0+ls.length*size*1.32));if(top+hs.reduce((s,h)=>s+h,0)+gap*(its.length-1)<=maxY)break}
  const lh=size*1.32;let y=top,over=false;
  its.forEach(([name],i)=>{if(over)return;if(y+hs[i]>maxY){over=true;return}const im=PIMG[pg.id+':'+i],kind=iconKind(name);
    if(im){c.fillStyle='#fff';c.fillRect(M.x,y,T,T);containC(c,im,M.x,y,T,T)}else if(kind)icon(c,kind,M.x,y,T);
    else{c.fillStyle=a2;rr(c,M.x,y,T,T,1.5);c.fill();c.fillStyle='#fff';c.font=`800 6px ${SF}`;c.textAlign='center';c.textBaseline='middle';c.fillText((name[0]||'?').toUpperCase(),M.x+T/2,y+T/2+.3)}
    c.fillStyle=a;c.font=`800 3.6px ${SF}`;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(name,tx,y+2.9);
    if(weap){for(let p=0;p<4;p++){c.fillStyle=a;dot(c,tx+.65+p*2,y+4.85,.62)}c.fillStyle=a2;c.font=`600 1.7px ${SMF}`;LS(c,'.1px');c.fillText('POWER 1–4',tx+8.4,y+5.45);LS(c,'0px')}
    let dy=y+d0;for(const ln of L[i]){drawRich(c,ln,tx,dy+size*.8,size);dy+=lh}
    y+=hs[i]+gap;if(i<its.length-1){c.strokeStyle='#e4d8d1';c.lineWidth=.2;c.beginPath();c.moveTo(M.x,y-gap/2);c.lineTo(M.x1,y-gap/2);c.stroke()}});
  return over}
export const RENDER={cover:(...a)=>coverPage(...a),warning:pWarning,contents:pContents,text:pText,controls:pControls,entries:pEntries,credits:pCredits,notes:pNotes,back:pBack,layout:(c,pg)=>drawBlocks(c,pg.blocks,()=>false)};
export function drawPage(c,pg,idx,k,prev,ky){const[W,H]=dims();c.save();c.scale(k,ky||k);c.translate(BL.l,BL.t);c.fillStyle='#fff';c.fillRect(-BL.l,-BL.t,W+BL.l+BL.r,H+BL.t+BL.b);
  const TH=B.theme==='picnic'?PICNIC:B.theme==='quest'?QUEST:B.theme==='ark'?ARK:B.theme==='blueprint'?BLUEPRINT:B.theme==='raid'?RAIDTHEME:B.theme==='storybook'?STORYBOOK:B.theme==='thunder'?THUNDERTHEME:B.theme==='system'?SYSTEMTHEME:B.theme==='localised'?LOCALISED:B.theme==='tworalphs'?TWORALPHS:B.theme==='parodius'?PARODIUSTHEME:null;let over=false;try{over=(pg.type==='cover'&&pg.palCover&&TH!==LOCALISED?LOCALISED.cover:(TH||RENDER)[pg.type]||(TH||RENDER).text)(c,pg,W,H,k,prev,idx)}catch(e){console.error(e)}LS(c,'0px');
  if(TH&&pg.type!=='cover'&&pg.type!=='back')(TH===QUEST?questFolio:TH===ARK?arkFolio:TH===BLUEPRINT?blueprintFolio:TH===RAIDTHEME?raidFolio:TH===STORYBOOK?storybookFolio:TH===THUNDERTHEME?thunderFolio:TH===SYSTEMTHEME?systemFolio:TH===LOCALISED?localisedFolio:TH===TWORALPHS?(pg.folio===false?localisedFolio:tworalphsFolio):TH===PARODIUSTHEME?parodiusFolio:picnicFolio)(c,idx,W,H);else if(pg.type!=='cover'&&pg.type!=='back'){const x=idx%2===0?W-7:7,y=H-7;c.fillStyle=ACC();dot(c,x,y,2);c.fillStyle='#fff';c.font=`600 2.2px ${SMF}`;c.textAlign='center';c.textBaseline='middle';c.fillText(String(idx+1),x,y+.12)}
  c.restore();return over}
export function paged(){const p=B.pages.slice();while(p.length%4){const at=p.length&&p[p.length-1].type==='back'?p.length-1:p.length;p.splice(at,0,{id:uid(),type:'notes',title:'Notes'})}return p}
