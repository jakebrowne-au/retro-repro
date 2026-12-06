// Rebuilds games/zanac-x-zanac/art/ from the Japanese scans and writes the Head to tail manual into settings.json.
// Run from the repo root: npm run prep:zanac-x-zanac
// The first pass (art/front.png, disc-art.png, compile.png, stars.png; games/zanac-x-zanac-system) comes from
// 1-front.mjs; “Original, in English” (art/original/) builds on its disc.
import fs from 'fs';
import { A } from './run.mjs';
for (const f of ['launchbox/front.jpg', 'launchbox/clear-logo.png', 'launchbox/disc.png', 'launchbox/back.jpg', 'psxdc/ss16.jpg'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
console.log('· 1-front'); await import('./1-front.mjs');
const { build } = await import('./original.mjs'); console.log('·', (await build()).join(', '));
const { write } = await import('./manual-head-to-tail.mjs'); write();
console.log('done');
