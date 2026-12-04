// Portrait crops for the manual's Who's who page, the two Japanese back prints, and 4× nearest-neighbour screenshots.
import { chromium } from 'playwright';
import fs from 'fs';
const A='games/little-ralph/art/';
const crops=[
  // [source, output, x, y, w, h, scale, smooth]
  ['character.png','portrait-ralph.png',58,250,140,140,1,false],
  ['character.png','portrait-leticia.png',148,8,130,130,1,false],
  ['scans/jp-B.jpg','jp-back-duel.png',438,714,402,202,2,true],
  ['scans/jp-B.jpg','jp-back-pharaoh.png',952,500,408,220,2,true],
];
for(const f of fs.readdirSync(A+'psxdc'))if(/^ss\d+\.jpg$/.test(f))crops.push(['psxdc/'+f,'psxdc/'+f.replace('.jpg','-4x.png'),0,0,320,240,4,false]);
const b=await chromium.launch();const p=await b.newPage();
for(const [src,out,x,y,w,h,sc,smooth] of crops){
  if(!fs.existsSync(A+src)){console.warn('skipped (no '+src+')');continue}
  const mime=src.endsWith('.png')?'image/png':'image/jpeg';
  const r=await p.evaluate(async ({s,x,y,w,h,sc,smooth})=>{const i=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
    const c=document.createElement('canvas');c.width=w*sc;c.height=h*sc;const g=c.getContext('2d');g.imageSmoothingEnabled=smooth;g.imageSmoothingQuality='high';
    g.drawImage(i,x,y,w,h,0,0,w*sc,h*sc);return c.toDataURL('image/png')},{s:`data:${mime};base64,`+fs.readFileSync(A+src).toString('base64'),x,y,w,h,sc,smooth});
  fs.writeFileSync(A+out,Buffer.from(r.split(',')[1],'base64'));
}
await b.close();
