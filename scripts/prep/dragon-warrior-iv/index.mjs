// Rebuilds games/dragon-warrior-iv/art/ from the scans and Toriyama's illustration (art/launchbox/, art/psxdc/). Run
// from the repo root: npm run prep:dragon-warrior-iv
import fs from 'fs';
const A = 'games/dragon-warrior-iv/art/';
for (const f of ['launchbox/logo-chosen.jpg', 'launchbox/toriyama-frame.jpg', 'psxdc/D.jpg'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
