// Rebuilds games/little-ralph/art/ from the Japanese scans (art/scans/jp-F, jp-B, jp-I.jpg) and the psxdatacenter
// screenshots (art/psxdc/ss1-20.jpg), and the 1999 manual pages when its scans are in art/manual-1999/scans/ (step 7).
// Run from the repo root: npm run prep:little-ralph
import fs from 'fs';
const A='games/little-ralph/art/';
for(const f of ['scans/jp-F.jpg','scans/jp-B.jpg','scans/jp-I.jpg'])
  if(!fs.existsSync(A+f)){console.error(`Missing ${A+f}: put your scans in art/scans/ first.`);process.exit(1)}
for(const step of ['1-title-logo','2-front-disc','3-cutouts','5-hires-back','4-crops','6-hires-front',...(fs.existsSync(A+'manual-1999/scans/Manual-01-02.png')?['7-manual-1999']:[])]){
  console.log('·',step);await import(`./${step}.mjs`);
}
console.log('done');
