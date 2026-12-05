// Rebuilds games/night-raid/art/ from the Japanese scans (art/psxdc/). Run from the repo root: npm run prep:night-raid
import fs from 'fs';
const A = 'games/night-raid/art/';
for (const f of ['psxdc/F-ALL.jpg', 'psxdc/B-ALL.jpg', 'psxdc/D-ALL.jpg', 'psxdc/I-ALL.jpg', 'launchbox/clear-logo.png'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front-disc', '2-grounds', '3-original', 'manual-thermo']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
