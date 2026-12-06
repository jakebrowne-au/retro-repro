// Rebuilds Gaia Seed's art (art/original/) from the Japanese scans and writes the Gaia's briefing manual into settings.json.
// Run from the repo root: npm run prep:gaia-seed
import { build as boxes } from './boxes.mjs';
import { build as manual } from './manual-briefing.mjs';
console.log('·', (await boxes()).join(', '));
manual();
console.log('done');
