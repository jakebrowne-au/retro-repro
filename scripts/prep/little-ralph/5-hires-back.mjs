// From the owner's high-res back scan (art/scans/jp-B-hires.png, 3247 × 2762) when it is there: a sharper cut-out of
// Ralph and Leticia (character.png). Always: the light back ground (back-bg.png), the warm white of the Japanese back
// with the game's own rooftop townscape (screenshot ss4, stage 2) washed out and fading up from the bottom, and the
// NEW logo with a white outline for the front (publisher-new-outline.png).
import { chromium } from 'playwright';
import fs from 'fs';
const A='games/little-ralph/art/';
const uri=(f,m)=>`data:${m};base64,`+fs.readFileSync(A+f).toString('base64');
const hasHi=fs.existsSync(A+'scans/jp-B-hires.png');
const b=await chromium.launch();const p=await b.newPage();
const out=await p.evaluate(async ({HI,TOWN,PUB})=>{
  const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const R={};
  // ---- character cut-out from the high-res scan, keyed off its white ground ----
  if(HI){const bk=await load(HI),X0=20,Y0=560,W=760,H=1300;const c=canvas(W,H),x=c.getContext('2d');x.drawImage(bk,X0,Y0,W,H,0,0,W,H);
    const id=x.getImageData(0,0,W,H),d=id.data;
    // blank the neighbouring screenshot frames and the title's English line
    for(let y=0;y<H;y++)for(let X=0;X<W;X++){const sx=X+X0,sy=y+Y0;if((sx>705&&sy>1355)||(sx>790&&sy>905)||sy<590&&sx>700){const i=(y*W+X)*4;d[i]=d[i+1]=d[i+2]=252}}
    const bgd=i=>{const r=d[i*4],g=d[i*4+1],bb=d[i*4+2];return Math.min(r,g,bb)>222&&Math.max(r,g,bb)-Math.min(r,g,bb)<26};
    const seen=new Uint8Array(W*H),st=[];for(let X=0;X<W;X++){st.push(X,(H-1)*W+X)}for(let y=0;y<H;y++){st.push(y*W,y*W+W-1)}
    while(st.length){const i=st.pop();if(seen[i]||!bgd(i))continue;seen[i]=1;const X=i%W,y=(i/W)|0;if(X>0)st.push(i-1);if(X<W-1)st.push(i+1);if(y>0)st.push(i-W);if(y<H-1)st.push(i+W)}
    for(let i=0;i<W*H;i++){if(seen[i]){const mn=Math.min(d[i*4],d[i*4+1],d[i*4+2]);let a=(252-mn)/34;a=Math.max(0,Math.min(1,a));
      let edge=false;for(const j of [i-1,i+1,i-W,i+W]){if(j>=0&&j<W*H&&!seen[j]){edge=true;break}}d[i*4+3]=edge?Math.round(a*255):0;
      if(edge&&a>0)for(let k=0;k<3;k++)d[i*4+k]=Math.max(0,Math.min(255,(d[i*4+k]-(1-a)*255)/a))}}
    x.putImageData(id,0,0);
    // trim to the figures
    let x0=W,y0=H,x1=0,y1=0;for(let y=0;y<H;y++)for(let X=0;X<W;X++)if(d[(y*W+X)*4+3]>20){x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    const t=canvas(x1-x0+9,y1-y0+9);t.getContext('2d').drawImage(c,x0-4,y0-4,t.width,t.height,0,0,t.width,t.height);R.character=t.toDataURL('image/png')}
  // ---- light back ground with the townscape ----
  {const tw=await load(TOWN),W=1500,H=1450,c=canvas(W,H),x=c.getContext('2d');
    x.fillStyle='#fdf9f0';x.fillRect(0,0,W,H);
    // warm glow behind the title, as behind the Japanese logo
    const g=x.createRadialGradient(W/2,170,20,W/2,170,760);g.addColorStop(0,'rgba(255,214,120,.55)');g.addColorStop(.45,'rgba(255,232,180,.22)');g.addColorStop(1,'rgba(255,240,215,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
    // rooftops: the right of ss4 (no sprites), mirrored to fill the width, softened and washed out
    const band=canvas(296,214),bx=band.getContext('2d');bx.drawImage(tw,172,24,148,214,148,0,148,214);bx.save();bx.translate(148,0);bx.scale(-1,1);bx.drawImage(tw,172,24,148,214,0,0,148,214);bx.restore();
    const bh=W*214/296,by=H-bh+40,tc=canvas(W,Math.round(bh)),tx=tc.getContext('2d');tx.imageSmoothingQuality='high';tx.filter='blur(2.5px) saturate(.85)';tx.drawImage(band,0,0,W,bh);tx.filter='none';
    tx.globalCompositeOperation='destination-in';const fade=tx.createLinearGradient(0,0,0,bh);fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(.42,'rgba(0,0,0,.55)');fade.addColorStop(1,'rgba(0,0,0,.8)');tx.fillStyle=fade;tx.fillRect(0,0,W,bh);
    x.drawImage(tc,0,by);
    // wash towards the paper colour so type and boxes stay crisp over it
    x.fillStyle='rgba(253,249,240,.38)';x.fillRect(0,by,W,bh);
    R.bg=c.toDataURL('image/png')}
  // ---- NEW logo with a white outline, for use over the front art ----
  {const lg=await load(PUB),pad=10,W=lg.width+2*pad,H=lg.height+2*pad,c=canvas(W,H),x=c.getContext('2d');
    const m=canvas(W,H),mx=m.getContext('2d');mx.drawImage(lg,pad,pad);mx.globalCompositeOperation='source-in';mx.fillStyle='#fff';mx.fillRect(0,0,W,H);
    for(let a=0;a<24;a++){const r=6,dx=Math.cos(a/24*Math.PI*2)*r,dy=Math.sin(a/24*Math.PI*2)*r;x.drawImage(m,dx,dy)}
    x.drawImage(lg,pad,pad);R.pubO=c.toDataURL('image/png')}
  return R;
},{HI:hasHi?uri('scans/jp-B-hires.png','image/png'):null,TOWN:uri('psxdc/ss4.jpg','image/jpeg'),PUB:uri('publisher-new.png','image/png')});
const w=(f,k)=>{if(out[k])fs.writeFileSync(A+f,Buffer.from(out[k].split(',')[1],'base64'))};
w('character.png','character');w('back-bg.png','bg');w('publisher-new-outline.png','pubO');
await b.close();
