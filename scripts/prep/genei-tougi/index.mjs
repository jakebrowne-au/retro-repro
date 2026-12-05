// Rebuilds games/genei-tougi/art/ from the Japanese scans (art/psxdc/). Run from the repo root: npm run prep:genei-tougi
import fs from 'fs';
const A = 'games/genei-tougi/art/';
for (const f of ['psxdc/F-ALL.jpg', 'psxdc/B-ALL.jpg', 'psxdc/D-ALL.jpg', 'psxdc/I-ALL.jpg', 'psxdc/ss2.jpg'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front-disc', '2-grounds']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
