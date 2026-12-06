// Rebuilds the DonPachi set's art (art/original/) and writes the two TATE manuals. Run: npm run prep:donpachi
import { GAMES, build as boxes } from './1-boxes.mjs';
import { build as manual } from './manual-tate.mjs';
for (const slug of Object.keys(GAMES)) { console.log('·', slug); await boxes(slug); manual(slug); }
