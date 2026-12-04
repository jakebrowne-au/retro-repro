// Manual PDFs: the saddle-stitch print imposition (A4 landscape, 3 mm bleed, crop marks, fold ticks,
// 50 mm ruler) and the reading copy. Moved verbatim from exportPdf in legacy/ps1-manual-maker.html;
// the download and status messages stayed in the editor. Uses the same jsPDF 2.5.1 as the prototype.
import { jsPDF } from 'jspdf';
import { dims, withBleed } from '../manual/state.js';
import { drawPage, paged } from '../manual/pages.js';

// scale each axis from the rounded canvas size so the artwork reaches every edge (no half-covered pixel row)
export function pageCanvas(pg,i,K,bleed){const[W,H]=dims(),b=bleed||{l:0,r:0,t:0,b:0},cv=document.createElement('canvas');cv.width=Math.round((W+b.l+b.r)*K);cv.height=Math.round((H+b.t+b.b)*K);
  // scale each axis from the rounded canvas size so the artwork reaches every edge (no half-covered pixel row)
  const kx=cv.width/(W+b.l+b.r),ky=cv.height/(H+b.t+b.b);withBleed(b,()=>drawPage(cv.getContext('2d'),pg,i,kx,false,ky));return cv}

export async function buildManualPdf(mode,{B,status=()=>{}}){
  {const [W,H]=dims(),K=300/25.4,pages=paged(),N=pages.length,E=3;let doc;
    if(mode==='print'&&(2*W+2*E>280||H+2*E>195)){return{error:`At ${W} × ${H} mm a two-page spread with bleed is ${2*W+2*E} × ${H+2*E} mm, which won’t fit on landscape A4 (about 280 × 195 mm usable). Reduce the page size or use the reading copy.`}}
    if(mode==='print'){doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
      for(let s=0;s<N/2;s++){const[l,r]=s%2===0?[N-1-s,s]:[s,N-1-s];const cv=document.createElement('canvas'),half=Math.round((W+E)*K);cv.width=2*half;cv.height=Math.round((H+2*E)*K);const c=cv.getContext('2d');
        c.drawImage(pageCanvas(pages[l],l,K,{l:E,r:0,t:E,b:E}),0,0);c.drawImage(pageCanvas(pages[r],r,K,{l:0,r:E,t:E,b:E}),half,0);if(s)doc.addPage();
        const x=(297-2*W)/2,y=(210-H)/2;doc.addImage(cv.toDataURL('image/png'),'PNG',x-E,y-E,2*W+2*E,H+2*E,undefined,'FAST');doc.setLineWidth(.1);
        for(const[px,py,sx,sy]of[[x,y,-1,-1],[x+2*W,y,1,-1],[x,y+H,-1,1],[x+2*W,y+H,1,1]]){doc.line(px+sx*(E+.5),py,px+sx*(E+5.5),py);doc.line(px,py+sy*(E+.5),px,py+sy*(E+5.5))}
        doc.line(x+W,y-E-.5,x+W,y-E-5.5);doc.line(x+W,y+H+E+.5,x+W,y+H+E+5.5);doc.setFontSize(7);doc.setTextColor(110);
        const fy=Math.min(y+H+E+8,206);doc.text(`${B.title} manual · sheet ${Math.floor(s/2)+1} ${s%2?'back':'front'} · pages ${l+1} and ${r+1} · double-sided, flip on short edge, 100%, trim at the marks`,x,fy);
        if(s===0){// 50 mm scale ruler in the A4 margin: above the crop marks, or below the footer when the top margin is too tight
          let ry=y-E-9;if(ry<5)ry=fy+6<=206?fy+6:5;doc.setDrawColor(0);doc.setLineWidth(.2);doc.line(x,ry,x+50,ry);
          for(let m=0;m<=50;m+=5)doc.line(x+m,ry,x+m,ry-(m%10?1:m%50?1.6:2.4));
          doc.setFontSize(6.5);doc.setTextColor(0);doc.text('50 mm – check at 100%',x+52,ry-.2);doc.setLineWidth(.1);doc.setTextColor(110)}status(`Rendered sheet side ${s+1} of ${N/2}…`);await new Promise(r=>setTimeout(r,0))}}
    else{doc=new jsPDF({orientation:W>H?'l':'p',unit:'mm',format:[W,H]});pages.forEach((pg,i)=>{if(i)doc.addPage([W,H],W>H?'l':'p');doc.addImage(pageCanvas(pg,i,K).toDataURL('image/png'),'PNG',0,0,W,H,undefined,'FAST')})}
    return{data:doc.output('arraybuffer'),N}}}

// Booklet pages for a print shop's own saddle stitching (Officeworks booklets: A5, 300 dpi, CMYK): each page is drawn
// with bleed on its three outer edges only, and none at the spine, where it meets its neighbour on the fold. Odd
// pages (1, 3, …) are right-hand pages, so the spine is on their left. The PDF itself is put together in Node
// (scripts/lib/booklet-pdf.js), which converts to CMYK and adds the crop marks as vector lines in black only.
export const BOOKLET_BLEED = 3;
export function bookletPages(){const[W,H]=dims(),K=300/25.4,E=BOOKLET_BLEED,pages=paged();
  return{W,H,E,pages:pages.map((pg,i)=>{const right=i%2===0;return{right,png:pageCanvas(pg,i,K,{l:right?0:E,r:right?E:0,t:E,b:E}).toDataURL('image/png')}})}}
