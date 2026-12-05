// Rebuilds games/silhouette-mirage/art/ from the Japanese scans (art/launchbox/). Run from the repo root:
// npm run prep:silhouette-mirage
import fs from 'fs';
const A = 'games/silhouette-mirage/art/';
for (const f of ['launchbox/saturn-front.jpg', 'launchbox/saturn-disc.png'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front', '2-grounds']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
