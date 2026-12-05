// Rebuilds the series' built art (art/original/) from the Japanese scans (art/launchbox/, art/psxdc/) and writes the
// three Devil Analyze manuals: Shin Megami Tensei, II and if….
// Run from the repo root: npm run prep:shin-megami-tensei
import fs from 'fs';
const GAMES = [['shin-megami-tensei', 'SLPS-03170'], ['shin-megami-tensei-ii', 'SLPM-86924'], ['shin-megami-tensei-if', 'SLPM-87154']];
for (const [slug, serial] of GAMES) for (const f of ['launchbox/box-front-japan.jpg', 'launchbox/clear-logo-japan.png', 'psxdc/hires-B-ALL.jpg', 'psxdc/hires-D-ALL.jpg'])
  if (!fs.existsSync(`games/${slug}/art/${f}`)) { console.error(`Missing games/${slug}/art/${f}: run npm run fetch -- ps1 ${serial} and see art/README.md.`); process.exit(1); }
for (const step of ['1-original', '2-series']) { console.log('·', step); await import(`./${step}.mjs`); }
console.log('· manuals');
const { build, VOL1 } = await import('./manual-devil-analyze.mjs');
build(VOL1);
await import('./manual-vol2.mjs'); await import('./manual-vol3.mjs');
console.log('done');
