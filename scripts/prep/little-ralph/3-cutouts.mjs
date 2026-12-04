import { chromium } from 'playwright';
import fs from 'fs';
const A='games/little-ralph/art/';
const b=await chromium.launch();const p=await b.newPage();
const out=await p.evaluate(async ({B,I})=>{
  const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
  const [bk,ins]=await Promise.all([load(B),load(I)]);
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const R={};
  // ---- character art (Ralph and Leticia) from the back cover, keyed off the cream ground ----
  {const X0=82,Y0=262,W=368,H=680;const c=canvas(W,H),x=c.getContext('2d');x.drawImage(bk,X0,Y0,W,H,0,0,W,H);
   const id=x.getImageData(0,0,W,H),d=id.data;
   // blank the neighbouring screenshot frame and headline glyphs
   for(let y=0;y<H;y++)for(let X=0;X<W;X++){const sx=X+X0,sy=y+Y0;if((sx>423&&sy>392)||(sx>440)||(sx>370&&sy<285)){const i=(y*W+X)*4;d[i]=d[i+1]=d[i+2]=250}}
   const bgd=i=>{const r=d[i*4],g=d[i*4+1],bb=d[i*4+2];return Math.min(r,g,bb)>214&&Math.max(r,g,bb)-Math.min(r,g,bb)<30};
   const seen=new Uint8Array(W*H),st=[];for(let X=0;X<W;X++){st.push(X,(H-1)*W+X)}for(let y=0;y<H;y++){st.push(y*W,y*W+W-1)}
   while(st.length){const i=st.pop();if(seen[i]||!bgd(i))continue;seen[i]=1;const X=i%W,y=(i/W)|0;if(X>0)st.push(i-1);if(X<W-1)st.push(i+1);if(y>0)st.push(i-W);if(y<H-1)st.push(i+W)}
   // soft edge: background pixels next to the figure get partial alpha from how far they are from white
   for(let i=0;i<W*H;i++){if(seen[i]){const mn=Math.min(d[i*4],d[i*4+1],d[i*4+2]);let a=(250-mn)/40;a=Math.max(0,Math.min(1,a));
     let edge=false;const X=i%W,y=(i/W)|0;for(const j of [i-1,i+1,i-W,i+W]){if(j>=0&&j<W*H&&!seen[j]){edge=true;break}}d[i*4+3]=edge?Math.round(a*255):0;
     if(edge&&a>0)for(let k=0;k<3;k++)d[i*4+k]=Math.max(0,Math.min(255,(d[i*4+k]-(1-a)*255)/a))}}
   x.putImageData(id,0,0);R.character=c.toDataURL('image/png')}
  // ---- NEW Corporation logo from the inlay, keyed off the navy ----
  {const X0=500,Y0=925,W=400,H=140;const c=canvas(W,H),x=c.getContext('2d');x.drawImage(ins,X0,Y0,W,H,0,0,W,H);
   const id=x.getImageData(0,0,W,H),d=id.data;const w=canvas(W,H),wx=w.getContext('2d'),wi=wx.createImageData(W,H);
   for(let i=0;i<W*H;i++){const r=d[i*4],g=d[i*4+1],bb=d[i*4+2];// navy ~ (40,50,140); logo cyan ~ (40,170,220)
     let a=(g-75)/60;a=Math.max(0,Math.min(1,a));if(((i/W)|0)>128)a=0;d[i*4]=20;d[i*4+1]=165;d[i*4+2]=215;d[i*4+3]=Math.round(a*255);wi.data[i*4]=wi.data[i*4+1]=wi.data[i*4+2]=255;wi.data[i*4+3]=Math.round(a*255)}
   x.putImageData(id,0,0);wx.putImageData(wi,0,0);R.pub=c.toDataURL('image/png');R.pubW=w.toDataURL('image/png')}
  // ---- navy mottled ground from the inlay: the plain left and right strips joined with a soft seam ----
  {const c=canvas(840,1060),x=c.getContext('2d');x.drawImage(ins,0,20,420,1060,0,0,420,1060);x.save();x.translate(840,0);x.scale(-1,1);x.drawImage(ins,0,20,420,1060,0,0,420,1060);x.restore();R.bg=c.toDataURL('image/png')}
  // ---- manual back page art: the inlay's game-over sketch on its navy ground ----
  {const c=canvas(900,900),x=c.getContext('2d');x.drawImage(ins,256,40,900,900,0,0,900,900);R.mback=c.toDataURL('image/png')}
  return R;
},{B:'data:image/jpeg;base64,'+fs.readFileSync(A+'scans/jp-B.jpg').toString('base64'),I:'data:image/jpeg;base64,'+fs.readFileSync(A+'scans/jp-I.jpg').toString('base64')});
const w=(f,k)=>fs.writeFileSync(A+f,Buffer.from(out[k].split(',')[1],'base64'));
w('character.png','character');w('publisher-new.png','pub');w('publisher-new-white.png','pubW');w('back-bg.png','bg');w('manual-back-art.png','mback');
await b.close();
