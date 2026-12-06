// Shared runner for the prep steps (scripts/prep/<slug>/): opens a headless page, injects the helpers below as window.H,
// hands the named files in as data URLs and writes back every PNG the step returns. Run from the repo root.
import { chromium } from 'playwright';
import fs from 'fs';
const mime = f => /\.png$/i.test(f) ? 'image/png' : 'image/jpeg';
export const HELPERS = `window.H={
  load:s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s}),
  canvas:(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},
  dil:(src,W,H,rad)=>{const o=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let X=0;X<W;X++){if(!src[y*W+X])continue;for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){const yy=y+dy,xx=X+dx;if(yy>=0&&yy<H&&xx>=0&&xx<W)o[yy*W+xx]=1}}return o},
  // Push-pull fill: every pixel set in mask is rebuilt from the unmasked pixels around it, with a soft blended edge and
  // a little grain, so printed matter lifted off a flat or mottled ground leaves no trace.
  fill:(d,W,H,mask,{grain=7,soft=4,seed=7}={})=>{
    let cw=W,ch=H,col=new Float32Array(W*H*3),wt=new Float32Array(W*H);const lev=[];
    for(let i=0;i<W*H;i++)if(!mask[i]){col[i*3]=d[i*4];col[i*3+1]=d[i*4+1];col[i*3+2]=d[i*4+2];wt[i]=1}
    lev.push({cw,ch,col,wt});
    while(cw>2&&ch>2){const nw=Math.ceil(cw/2),nh=Math.ceil(ch/2),nc=new Float32Array(nw*nh*3),nwt=new Float32Array(nw*nh);
      for(let y=0;y<ch;y++)for(let X=0;X<cw;X++){const i=y*cw+X,j=(y>>1)*nw+(X>>1),w=wt[i];if(!w)continue;nwt[j]+=w;nc[j*3]+=col[i*3]*w;nc[j*3+1]+=col[i*3+1]*w;nc[j*3+2]+=col[i*3+2]*w}
      for(let j=0;j<nw*nh;j++)if(nwt[j]){nc[j*3]/=nwt[j];nc[j*3+1]/=nwt[j];nc[j*3+2]/=nwt[j];nwt[j]=Math.min(1,nwt[j])}
      cw=nw;ch=nh;col=nc;wt=nwt;lev.push({cw,ch,col,wt})}
    for(let L=lev.length-2;L>=0;L--){const a=lev[L],b=lev[L+1];for(let y=0;y<a.ch;y++)for(let X=0;X<a.cw;X++){const i=y*a.cw+X;if(a.wt[i]>=1)continue;
      const fx=Math.min(b.cw-1,Math.max(0,X/2-.25)),fy=Math.min(b.ch-1,Math.max(0,y/2-.25)),x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(b.cw-1,x0+1),y1=Math.min(b.ch-1,y0+1),tx=fx-x0,ty=fy-y0,w0=1-a.wt[i];
      for(let k=0;k<3;k++){const v=(b.col[(y0*b.cw+x0)*3+k]*(1-tx)+b.col[(y0*b.cw+x1)*3+k]*tx)*(1-ty)+(b.col[(y1*b.cw+x0)*3+k]*(1-tx)+b.col[(y1*b.cw+x1)*3+k]*tx)*ty;a.col[i*3+k]=a.wt[i]?a.col[i*3+k]*a.wt[i]+v*w0:v}a.wt[i]=1}}
    const base=lev[0].col;
    const c1=H_.canvas(W,H),x1=c1.getContext('2d'),im=x1.createImageData(W,H);for(let i=0;i<W*H;i++)im.data[i*4+3]=mask[i]?255:0;x1.putImageData(im,0,0);
    const c2=H_.canvas(W,H),x2=c2.getContext('2d');x2.filter='blur('+soft+'px)';x2.drawImage(c1,0,0);const fa=x2.getImageData(0,0,W,H).data;
    let s=seed;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
    for(let i=0;i<W*H;i++){let t=Math.min(1,fa[i*4+3]/255*1.6);if(mask[i])t=1;if(t>0){const n=(rnd()-.5)*grain;for(let k=0;k<3;k++)d[i*4+k]=d[i*4+k]*(1-t)+(base[i*3+k]+n)*t}}
  },
  // White-ground key: flood from the border through near-white pixels, then a soft edge.
  keyWhite:(x,W,H,{min=226,chroma=34,seeds=null}={})=>{const id=x.getImageData(0,0,W,H),d=id.data;
    const bg=i=>{const r=d[i*4],g=d[i*4+1],b=d[i*4+2];return Math.min(r,g,b)>min&&Math.max(r,g,b)-Math.min(r,g,b)<chroma};
    const seen=new Uint8Array(W*H),st=seeds?seeds.slice():[];if(!seeds){for(let X=0;X<W;X++)st.push(X,(H-1)*W+X);for(let y=0;y<H;y++)st.push(y*W,y*W+W-1)}
    while(st.length){const i=st.pop();if(seen[i]||!bg(i))continue;seen[i]=1;const X=i%W,y=(i/W)|0;if(X>0)st.push(i-1);if(X<W-1)st.push(i+1);if(y>0)st.push(i-W);if(y<H-1)st.push(i+W)}
    for(let i=0;i<W*H;i++){if(!seen[i])continue;const mn=Math.min(d[i*4],d[i*4+1],d[i*4+2]);let a=Math.max(0,Math.min(1,(250-mn)/40));let edge=false;
      for(const j of [i-1,i+1,i-W,i+W])if(j>=0&&j<W*H&&!seen[j]){edge=true;break}d[i*4+3]=edge?Math.round(a*255):0;
      if(edge&&a>0)for(let k=0;k<3;k++)d[i*4+k]=Math.max(0,Math.min(255,(d[i*4+k]-(1-a)*255)/a))}
    x.putImageData(id,0,0);return seen},
  // White outline around everything opaque (radius in px), drawn behind the image.
  outline:(img,rad,col='#fff')=>{const W=img.width+rad*2+4,H=img.height+rad*2+4,c=H_.canvas(W,H),x=c.getContext('2d');
    const m=H_.canvas(W,H),mx=m.getContext('2d');for(let a=0;a<360;a+=10){const t=a*Math.PI/180;mx.drawImage(img,rad+2+Math.cos(t)*rad,rad+2+Math.sin(t)*rad)}
    for(let r=1;r<rad;r++)for(let a=0;a<360;a+=20){const t=a*Math.PI/180;mx.drawImage(img,rad+2+Math.cos(t)*r,rad+2+Math.sin(t)*r)}
    mx.globalCompositeOperation='source-in';mx.fillStyle=col;mx.fillRect(0,0,W,H);x.drawImage(m,0,0);x.drawImage(img,rad+2,rad+2);return c},
  trim:(c)=>{const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
    for(let y=0;y<c.height;y++)for(let X=0;X<c.width;X++)if(d[(y*c.width+X)*4+3]>8){if(X<x0)x0=X;if(X>x1)x1=X;if(y<y0)y0=y;if(y>y1)y1=y}
    const o=H_.canvas(x1-x0+1,y1-y0+1);o.getContext('2d').drawImage(c,-x0,-y0);return o},
};window.H_=window.H;`;
/** runIn(A, inputs, fn, vars): inputs maps names to files under the art folder A; fn runs in the page as fn(images, H) and
 *  returns { 'out.png': dataURL }, written back under A. vars (plain data) become globals in the page for fn to read. */
export async function runIn(A, inputs, fn, vars = {}) {
  const b = await chromium.launch(), p = await b.newPage();
  await p.addScriptTag({ content: HELPERS });
  const files = Object.fromEntries(Object.entries(inputs).map(([k, f]) => [k, `data:${mime(f)};base64,` + fs.readFileSync(A + f).toString('base64')]));
  const out = await p.evaluate(async ([files, src, vars]) => {
    Object.assign(window, vars);
    const imgs = {}; for (const [k, v] of Object.entries(files)) imgs[k] = await H.load(v);
    return await (0, eval)('(' + src + ')')(imgs, H);
  }, [files, fn.toString(), vars]);
  for (const [name, data] of Object.entries(out)) { fs.mkdirSync((A + name).replace(/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(A + name, Buffer.from(data.split(',')[1], 'base64')); }
  await b.close(); return Object.keys(out);
}
