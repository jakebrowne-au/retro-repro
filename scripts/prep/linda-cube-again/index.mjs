// Rebuilds games/linda-cube-again/art/ from the Japanese scans (art/scans/, art/psxdc/). Run from the repo root:
// npm run prep:linda-cube-again
import fs from 'fs';
const A = 'games/linda-cube-again/art/';
for (const f of ['scans/jp-F.jpg', 'scans/jp-D.png', 'scans/art-ark.jpg', 'scans/clear-logo.png', 'psxdc/SCPS-10039-I-1.jpg', 'psxdc/SCPS-10039-I-2.jpg'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put your scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front-disc', '2-cutouts', '3-crops', '4-original', '5-original-back']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
