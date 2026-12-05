import { chromium } from 'playwright';
import fs from 'fs';
const A='games/little-ralph/art/';
const b=await chromium.launch();const p=await b.newPage();
const out=await p.evaluate(async ({F,L,LF})=>{
  const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
  const [f,lg]=await Promise.all([load(F),load(L)]);const W=f.width,H=f.height;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(f,0,0);
  const id=x.getImageData(0,0,W,H),d=id.data;
  const dil=(src,rad)=>{const o=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let X=0;X<W;X++){if(!src[y*W+X])continue;for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){const yy=y+dy,xx=X+dx;if(yy>=0&&yy<H&&xx>=0&&xx<W)o[yy*W+xx]=1}}return o};
  const lim=X=>X>1000?338:383;
  let mk=new Uint8Array(W*H),bl=new Uint8Array(W*H);
  for(let y=0;y<390;y++)for(let X=40;X<1400;X++){if(y>lim(X))continue;const i=(y*W+X)*4,r=d[i],g=d[i+1],bb=d[i+2],l=.3*r+.59*g+.11*bb;
    if(l>100||(r>140&&r>bb+60))mk[y*W+X]=1;else if(bb>95&&bb>r+35&&l>45)bl[y*W+X]=1}
  // blue counts only as the letters' keyline, right beside the bronze and white (not the lightning glow)
  {const near=dil(mk,4);for(let i=0;i<W*H;i++)if(bl[i]&&near[i])mk[i]=1}
  let rm=dil(mk,7);
  const hair=(i)=>{const r=d[i*4],g=d[i*4+1],bb=d[i*4+2];return r>70&&r>g+12&&g>bb-5&&r-bb>35&&r<215};
  for(let y=0;y<H;y++)for(let X=0;X<W;X++){const i=y*W+X;if(y>lim(X)){rm[i]=0;continue}if(X>520&&X<820&&y>318&&hair(i)){rm[i]=0;continue}if(X>=0&&X<1432&&(y<112&&X>=20||(X<313&&X>=40)))rm[i]=1}
  // push-pull fill from dark sky pixels only
  const lev=[];let cw=W,ch=H,col=new Float32Array(W*H*3),wt=new Float32Array(W*H);
  for(let i=0;i<W*H;i++){const l0=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];if(!rm[i]&&l0<120&&!(d[i*4]>d[i*4+2]+50&&l0>85)){col[i*3]=d[i*4];col[i*3+1]=d[i*4+1];col[i*3+2]=d[i*4+2];wt[i]=1}}
  lev.push({cw,ch,col,wt});
  while(cw>2&&ch>2){const nw=Math.ceil(cw/2),nh=Math.ceil(ch/2),nc=new Float32Array(nw*nh*3),nwt=new Float32Array(nw*nh);
    for(let y=0;y<ch;y++)for(let X=0;X<cw;X++){const i=y*cw+X,j=(y>>1)*nw+(X>>1),w=wt[i];if(!w)continue;nwt[j]+=w;nc[j*3]+=col[i*3]*w;nc[j*3+1]+=col[i*3+1]*w;nc[j*3+2]+=col[i*3+2]*w}
    for(let j=0;j<nw*nh;j++){if(nwt[j]){nc[j*3]/=nwt[j];nc[j*3+1]/=nwt[j];nc[j*3+2]/=nwt[j];nwt[j]=Math.min(1,nwt[j])}}
    cw=nw;ch=nh;col=nc;wt=nwt;lev.push({cw,ch,col,wt})}
  for(let Lv=lev.length-2;Lv>=0;Lv--){const a=lev[Lv],bL=lev[Lv+1];for(let y=0;y<a.ch;y++)for(let X=0;X<a.cw;X++){const i=y*a.cw+X;if(a.wt[i]>=1)continue;
    const fx=Math.min(bL.cw-1,Math.max(0,X/2-.25)),fy=Math.min(bL.ch-1,Math.max(0,y/2-.25)),x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(bL.cw-1,x0+1),y1=Math.min(bL.ch-1,y0+1),tx=fx-x0,ty=fy-y0,w0=1-a.wt[i];
    for(let k=0;k<3;k++){const v=(bL.col[(y0*bL.cw+x0)*3+k]*(1-tx)+bL.col[(y0*bL.cw+x1)*3+k]*tx)*(1-ty)+(bL.col[(y1*bL.cw+x0)*3+k]*(1-tx)+bL.col[(y1*bL.cw+x1)*3+k]*tx)*ty;a.col[i*3+k]=a.wt[i]?a.col[i*3+k]*a.wt[i]+v*w0:v}a.wt[i]=1}}
  const base=lev[0].col;
  // soft blend of the fill
  const c1=document.createElement('canvas');c1.width=W;c1.height=H;const x1=c1.getContext('2d'),im=x1.createImageData(W,H);for(let i=0;i<W*H;i++)im.data[i*4+3]=rm[i]?255:0;x1.putImageData(im,0,0);
  const c2=document.createElement('canvas');c2.width=W;c2.height=H;const x2=c2.getContext('2d');x2.filter='blur(5px)';x2.drawImage(c1,0,0);const fa=x2.getImageData(0,0,W,H).data;
  // a little film grain so the fill doesn't look airbrushed
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const tm=new Uint8ClampedArray(W*H);
  for(let i=0;i<W*H;i++){let t=fa[i*4+3]/255*1.6;if(rm[i])t=Math.max(t,1);const yy=(i/W)|0,X=i%W,l0=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];
    if(!rm[i]&&X>=40&&X<1000&&yy>383&&yy<440&&!(X>520&&X<820&&hair(i))){const u=(440-yy)/57;t=Math.max(t,u*Math.sqrt(u)*Math.max(0,Math.min(1,(185-l0)/45)))}t=Math.min(1,t);if(t>0){tm[i]=t*255;const n=(rnd()-.5)*8;for(let k=0;k<3;k++)d[i*4+k]=d[i*4+k]*(1-t)+(base[i*3+k]+n)*t}}
  x.putImageData(id,0,0);
  const clean=document.createElement('canvas');clean.width=W;clean.height=H;clean.getContext('2d').drawImage(cv,0,0);
  // the fill and where it went, for 6-hires-front (which lays them over the 2818 px front)
  const fcl=document.createElement('canvas');fcl.width=1385;fcl.height=1165;fcl.getContext('2d').drawImage(cv,-8,0);
  const mc=document.createElement('canvas');mc.width=W;mc.height=H;{const mx=mc.getContext('2d'),mi=mx.createImageData(W,H);for(let i=0;i<W*H;i++){mi.data[i*4]=mi.data[i*4+1]=mi.data[i*4+2]=255;mi.data[i*4+3]=tm[i]}mx.putImageData(mi,0,0)}
  const fmk=document.createElement('canvas');fmk.width=1385;fmk.height=1165;fmk.getContext('2d').drawImage(mc,-8,0);
  // the clean logo, right of the PAL logo box (box right edge at x 263 of the 1385-wide crop), above the English line
  const lw=1060,lh=lw*lg.height/lg.width,lx=320,ly=382-lh;
  x.drawImage(lg,lx,ly,lw,lh);
  const fc=document.createElement('canvas');fc.width=1385;fc.height=1165;fc.getContext('2d').drawImage(cv,-8,0);
  // ---- disc: the whole cover art in a silver monochrome, as on the Japanese disc, with the full logo centred at the top ----
  const dc=document.createElement('canvas');dc.width=1400;dc.height=1400;const dx=dc.getContext('2d');
  {const cx=clean.getContext('2d'),ci=cx.getImageData(0,0,W,H),cd=ci.data;
   // lift the English line off the art (the logo carries its own)
   const em=new Uint8Array(W*H);for(let y=380;y<434;y++)for(let X=280;X<1192;X++){const i=y*W+X,l=.3*cd[i*4]+.59*cd[i*4+1]+.11*cd[i*4+2];if(l>150&&!(X>900&&y>440))em[i]=1}
   const er=dil(em,3);const known=i=>!er[i];
   // simple diffusion fill for the small text area
   for(let it=0;it<60;it++){for(let y=376;y<440;y++)for(let X=276;X<1196;X++){const i=y*W+X;if(!er[i])continue;let s=[0,0,0],n=0;for(const j of [i-1,i+1,i-W,i+W]){if(!er[j]||it>0){s[0]+=cd[j*4];s[1]+=cd[j*4+1];s[2]+=cd[j*4+2];n++}}if(n){cd[i*4]=s[0]/n;cd[i*4+1]=s[1]/n;cd[i*4+2]=s[2]/n}}}
   cx.putImageData(ci,0,0)}
  dx.drawImage(clean,0,0,W,H,(1400-W*1400/H)/2,0,W*1400/H,1400);
  // cover the Japanese PS mark in the corner with the art beside it, mirrored, under a soft vertical fade
  {const m=document.createElement('canvas');m.width=260;m.height=260;const mx=m.getContext('2d');mx.translate(260,0);mx.scale(-1,1);mx.drawImage(dc,880,1140,260,260,0,0,260,260);
   mx.setTransform(1,0,0,1,0,0);mx.globalCompositeOperation='destination-in';const g=mx.createLinearGradient(0,0,60,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');mx.fillStyle=g;mx.fillRect(0,0,260,260);
   dx.drawImage(m,1140,1140)}
  // the same disc without the logo baked in, for discs that set the logo in colour on top (cover.discLogo)
  const pc=document.createElement('canvas');pc.width=1400;pc.height=1400;pc.getContext('2d').drawImage(dc,0,0);
  const lgF=await load(LF);const fw=1000,fh=fw*lgF.height/lgF.width;dx.drawImage(lgF,(1400-fw)/2,150,fw,fh);
  const mono=cx2=>{const di=cx2.getImageData(0,0,1400,1400),dd=di.data;const lo=[34,31,30],hi=[236,231,222];
  for(let i=0;i<1400*1400;i++){let l=(.3*dd[i*4]+.59*dd[i*4+1]+.11*dd[i*4+2])/255;l=Math.pow(l,.85);for(let k=0;k<3;k++)dd[i*4+k]=lo[k]+(hi[k]-lo[k])*l}
  cx2.putImageData(di,0,0)};mono(dx);mono(pc.getContext('2d'));
  return {front:fc.toDataURL('image/png'),disc:dc.toDataURL('image/png'),discPlain:pc.toDataURL('image/png'),clean:fcl.toDataURL('image/png'),mask:fmk.toDataURL('image/png')};
},{LF:'data:image/png;base64,'+fs.readFileSync(A+'title-logo.png').toString('base64'),F:'data:image/jpeg;base64,'+fs.readFileSync(A+'scans/jp-F.jpg').toString('base64'),L:'data:image/png;base64,'+fs.readFileSync(A+'title-logo-jp.png').toString('base64')});
fs.writeFileSync(A+'front.png',Buffer.from(out.front.split(',')[1],'base64'));fs.writeFileSync(A+'disc-art.png',Buffer.from(out.disc.split(',')[1],'base64'));
fs.writeFileSync(A+'disc-art-plain.png',Buffer.from(out.discPlain.split(',')[1],'base64'));
fs.writeFileSync(A+'front-clean.png',Buffer.from(out.clean.split(',')[1],'base64'));fs.writeFileSync(A+'front-fillmask.png',Buffer.from(out.mask.split(',')[1],'base64'));
await b.close();
