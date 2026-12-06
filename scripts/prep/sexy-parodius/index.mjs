// Rebuilds games/sexy-parodius/art/ from the Japanese scans (art/launchbox/). Run from the repo root:
// npm run prep:sexy-parodius
import fs from 'fs';
const A = 'games/sexy-parodius/art/';
for (const f of ['launchbox/ps-front.jpg', 'launchbox/saturn-back.jpg', 'launchbox/saturn-disc.png', 'launchbox/ps-disc.png', 'launchbox/clear-logo-eu.png'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-grounds', '2-front']) { console.log('·', step); await import(`./${step}.mjs`); }
// Original, in English (art/original/): the box, then the agency ledger manual. 1-grounds and 2-front are the first pass,
// kept as games/sexy-parodius-nouveau, and original.mjs builds on 2-front's front.png.
{ const { build } = await import('./original.mjs'); console.log('·', (await build()).join(', ')); }
{ const { build } = await import('./manual-ledger.mjs'); build(); }
console.log('done');
