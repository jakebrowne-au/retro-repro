// Rebuilds games/raiden-dx/art/ from the Japanese scans (art/launchbox/) and writes the manual into settings.json.
// Run from the repo root: npm run prep:raiden-dx
// 1-front and 2-ground are the first pass (art/front.png, disc-art.png, seibu.png, back-ground.png; kept as
// games/raiden-dx-thunder). “Original, in English” (art/original/) builds on them: original.mjs (front, back panel, disc,
// SEIBU KAIHATSU), strip.mjs (the stage for the manual) and manual-long-stage.mjs (the One long stage manual).
import fs from 'fs';
const A = 'games/raiden-dx/art/';
for (const f of ['launchbox/front.png', 'launchbox/disc.png', 'launchbox/back.jpg'])
  if (!fs.existsSync(A + f)) { console.error(`Missing ${A + f}: put the scans in art/ first (see art/README.md).`); process.exit(1); }
for (const step of ['1-front', '2-ground']) { console.log('·', step); await import(`./${step}.mjs`); }
{ const { build } = await import('./original.mjs'); console.log('·', (await build()).join(', ')); }
{ const { build } = await import('./strip.mjs'); console.log('·', (await build()).join(', ')); }
{ const { build } = await import('./manual-long-stage.mjs'); build(); }
console.log('done');
