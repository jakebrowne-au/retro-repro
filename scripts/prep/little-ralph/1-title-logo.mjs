import { chromium } from 'playwright';
import fs from 'fs';
const A='games/little-ralph/art/';
const rd=f=>'data:image/jpeg;base64,'+fs.readFileSync(A+f).toString('base64');
const b=await chromium.launch();const p=await b.newPage();
const out=await p.evaluate(async ({F,B})=>{
  const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
  const [f,bk]=await Promise.all([load(F),load(B)]);
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const dilA=(a,W,H,rad)=>{const o=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let m=0;for(let dy=-rad;dy<=rad;dy++){const yy=y+dy;if(yy<0||yy>=H)continue;for(let dx=-rad;dx<=rad;dx++){const xx=x+dx;if(xx<0||xx>=W||dx*dx+dy*dy>rad*rad)continue;const v=a[yy*W+xx];if(v>m)m=v}}o[y*W+x]=m}return o};
  // ---- 1. title logo keyed off the white back cover ----
  const LX=330,LY=10,LW=1000,LH=300;
  const lc=canvas(LW,LH),lx=lc.getContext('2d');lx.drawImage(bk,LX,LY,LW,LH,0,0,LW,LH);
  const li=lx.getImageData(0,0,LW,LH),ld=li.data,al=new Float32Array(LW*LH);
  for(let i=0;i<LW*LH;i++){const r=ld[i*4],g=ld[i*4+1],bb=ld[i*4+2],mn=Math.min(r,g,bb);let a=(246-mn)/70;a=Math.max(0,Math.min(1,a));al[i]=a;
    if(a>0){for(let k=0;k<3;k++){ld[i*4+k]=Math.max(0,Math.min(255,(ld[i*4+k]-(1-a)*255)/a))}}ld[i*4+3]=Math.round(a*255)}
  // stray marks: the bit of the character's hair at bottom left, and anything under the English line
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){if((x<60&&y>230)||y>292){ld[(y*LW+x)*4+3]=0;al[y*LW+x]=0}}
  lx.putImageData(li,0,0);
  // whole logo with a light keyline: holes inside letters (white in the print) filled light, English line recoloured cream
  const JH=256,solid=new Float32Array(LW*LH);for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){solid[y*LW+x]=(y<JH&&al[y*LW+x]>.55)?1:0}
  let ring=dilA(solid,LW,LH,5);
  // flood the outside through low ring alpha; unreached low-alpha pixels are holes
  {const seen=new Uint8Array(LW*LH),st=[];for(let x=0;x<LW;x++){st.push(x,(LH-1)*LW+x)}for(let y=0;y<LH;y++){st.push(y*LW,y*LW+LW-1)}
   while(st.length){const i=st.pop();if(seen[i]||ring[i]>.5)continue;seen[i]=1;const x=i%LW,y=(i/LW)|0;if(x>0)st.push(i-1);if(x<LW-1)st.push(i+1);if(y>0)st.push(i-LW);if(y<LH-1)st.push(i+LW)}
   for(let i=0;i<LW*LH;i++)if(!seen[i]&&((i/LW)|0)<JH-4)ring[i]=1}
  const mk=(withEn)=>{const c1=canvas(LW,LH),x1=c1.getContext('2d'),im=x1.createImageData(LW,LH);
    for(let i=0;i<LW*LH;i++){im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=244;im.data[i*4+3]=Math.round(ring[i]*255)}x1.putImageData(im,0,0);
    const c2=canvas(LW,withEn?LH:JH+6),x2=c2.getContext('2d');x2.filter='blur(0.8px)';x2.drawImage(c1,0,0);x2.filter='none';
    const top=canvas(LW,LH),tx=top.getContext('2d');tx.drawImage(lc,0,0);const ti=tx.getImageData(0,0,LW,LH);
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const i=(y*LW+x)*4;if(y>=JH){if(!withEn)ti.data[i+3]=0;else if(withEn==='dark'){ti.data[i]=58;ti.data[i+1]=40;ti.data[i+2]=30;ti.data[i+3]=Math.min(255,ti.data[i+3]*1.6)}else{ti.data[i]=246;ti.data[i+1]=236;ti.data[i+2]=214;ti.data[i+3]=Math.min(255,ti.data[i+3]*1.6)}}}
    tx.putImageData(ti,0,0);x2.drawImage(top,0,0);return c2.toDataURL('image/png')};
  const full=mk(true),jp=mk(false),dark=mk('dark');
  return {full,jp,dark};
},{F:rd('scans/jp-F.jpg'),B:rd('scans/jp-B.jpg')});
fs.writeFileSync(A+'title-logo.png',Buffer.from(out.full.split(',')[1],'base64'));
// title-logo-dark.png: the English line in dark brown, for light grounds (the Little Ralph back)
fs.writeFileSync(A+'title-logo-dark.png',Buffer.from(out.dark.split(',')[1],'base64'));
fs.writeFileSync(A+'title-logo-jp.png',Buffer.from(out.jp.split(',')[1],'base64'));
await b.close();
