// Rebuilds Baroque's art (art/original/) from the Japanese scans and writes The descent manual into settings.json.
// Run from the repo root: npm run prep:baroque
import { build as boxes } from './boxes.mjs';
import { build as manual } from './manual-descent.mjs';
console.log('·', (await boxes()).join(', '));
manual();
console.log('done');
