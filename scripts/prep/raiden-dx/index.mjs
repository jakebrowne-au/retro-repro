// Rebuilds games/raiden-dx/art/ from the Japanese scans (art/launchbox/). Run from the repo root:
// npm run prep:raiden-dx
import fs from 'fs';
const A = 'games/raiden-dx/art/';
for (const f of ['launchbox/front.png', 'launchbox/disc.png'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front', '2-ground']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
