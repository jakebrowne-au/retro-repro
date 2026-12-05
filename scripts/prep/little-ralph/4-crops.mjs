// Portrait crops for the manual's Who's who page, the two Japanese back prints, and 4× nearest-neighbour screenshots.
import { chromium } from 'playwright';
import fs from 'fs';
const A='games/little-ralph/art/';
const crops=[
  // [source, output, x, y, w, h, scale, smooth]
  // portraits as fractions of character.png (first cut 368 × 680 px), so a sharper cut-out keeps the same framing
  ['character.png','portrait-ralph.png',52/368,226/680,140/368,140/368,1,false,true],
  ['character.png','portrait-leticia.png',148/368,8/680,130/368,130/368,1,false,true],
  ['scans/jp-B.jpg','jp-back-duel.png',438,714,402,202,2,true],
  ['scans/jp-B.jpg','jp-back-pharaoh.png',952,500,408,220,2,true],
];
for(const f of fs.readdirSync(A+'psxdc'))if(/^ss\d+\.jpg$/.test(f))crops.push(['psxdc/'+f,'psxdc/'+f.replace('.jpg','-4x.png'),0,0,320,240,4,false]);
const b=await chromium.launch();const p=await b.newPage();
for(let [src,out,x,y,w,h,sc,smooth,frac] of crops){
  if(!fs.existsSync(A+src)){console.warn('skipped (no '+src+')');continue}
  if(frac){const {execSync}=await import('child_process');const [iw,ih]=execSync(`sips -g pixelWidth -g pixelHeight '${A+src}'`).toString().match(/\d+$/gm).map(Number);x=Math.round(x*iw);y=Math.round(y*ih);w=Math.round(w*iw);h=Math.round(h*iw)}
  const mime=src.endsWith('.png')?'image/png':'image/jpeg';
  const r=await p.evaluate(async ({s,x,y,w,h,sc,smooth})=>{const i=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
    const c=document.createElement('canvas');c.width=w*sc;c.height=h*sc;const g=c.getContext('2d');g.imageSmoothingEnabled=smooth;g.imageSmoothingQuality='high';
    g.drawImage(i,x,y,w,h,0,0,w*sc,h*sc);return c.toDataURL('image/png')},{s:`data:${mime};base64,`+fs.readFileSync(A+src).toString('base64'),x,y,w,h,sc,smooth});
  fs.writeFileSync(A+out,Buffer.from(r.split(',')[1],'base64'));
}
await b.close();
