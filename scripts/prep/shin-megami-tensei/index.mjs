// Rebuilds games/shin-megami-tensei/art/original/ from the Japanese scans (art/launchbox/, art/psxdc/).
// Run from the repo root: npm run prep:shin-megami-tensei
import fs from 'fs';
const A = 'games/shin-megami-tensei/art/';
for (const f of ['launchbox/box-front-japan.jpg', 'launchbox/clear-logo-japan.png', 'psxdc/hires-B-ALL.jpg', 'psxdc/hires-D-ALL.jpg'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: run npm run fetch -- ps1 SLPS-03170 and see art/README.md.`); process.exit(1); }
for (const step of ['1-original', 'manual-devil-analyze']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('done');
