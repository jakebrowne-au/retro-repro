// Rebuilds games/sexy-parodius/art/ from the Japanese scans (art/launchbox/). Run from the repo root:
// npm run prep:sexy-parodius
import fs from 'fs';
const A = 'games/sexy-parodius/art/';
for (const f of ['launchbox/ps-front.jpg', 'launchbox/saturn-back.jpg', 'launchbox/saturn-disc.png'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-grounds', '2-front']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
