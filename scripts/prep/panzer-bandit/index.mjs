// Rebuilds games/panzer-bandit/art/ from the Japanese scans (art/launchbox/). Run from the repo root:
// npm run prep:panzer-bandit
import fs from 'fs';
const A = 'games/panzer-bandit/art/';
for (const f of ['launchbox/front.jpg', 'launchbox/disc.png'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
