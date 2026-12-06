// Rebuilds Devil Summoner: Soul Hackers's art (art/original/) from the Japanese scans and writes the GUMP operating
// manual. Disc 3 reuses the Persona set's Innocent Sin disc, so run npm run prep:persona first on a fresh checkout.
// Run from the repo root: npm run prep:soul-hackers
import fs from 'fs';
import { A, FILES, build as box } from './1-box.mjs';
import { build as manual } from './manual-gump.mjs';
for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) { console.error(`Missing ${A}${f}: run npm run fetch -- ps1 SLPS-01921 and see art/README.md (the psxdatacenter hi-res front and back are fetched by hand).`); process.exit(1); }
await box(); manual();
console.log('done');
