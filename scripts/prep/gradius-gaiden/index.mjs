// Rebuilds games/gradius-gaiden/art/ from the Japanese scans and the key art (art/psxdc/, art/keyart/, art/launchbox/).
// Run from the repo root: npm run prep:gradius-gaiden
import fs from 'fs';
const A = 'games/gradius-gaiden/art/';
for (const f of ['keyart/key-art.jpg', 'keyart/restored-soares.jpg', 'launchbox/03-clear-logo-japan.png', 'psxdc/F-ALL.jpg', 'psxdc/D-ALL.jpg', 'psxdc/I-1.jpg', 'psxdc/I-2.jpg', 'psxdc/B-ALL.jpg'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put your scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front-disc', '2-cutouts', '3-original', 'manual-flight']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
