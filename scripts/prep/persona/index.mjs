// Rebuilds the Persona set's art (art/original/) from the Japanese scans and writes the three Velvet Room register
// manuals: Persona, Persona 2: Innocent Sin and Persona 2: Eternal Punishment (plus Eternal Punishment's disc 2).
// Run from the repo root: npm run prep:persona
import fs from 'fs';
import { GAMES, build as boxes } from './1-boxes.mjs';
import { VOLS, build as manual } from './manual-velvet-room.mjs';
for (const [slug, G] of Object.entries(GAMES)) for (const f of Object.values(G.files))
  if (!fs.existsSync(`games/${slug}/art/${f}`)) { console.error(`Missing games/${slug}/art/${f}: run npm run fetch -- ps1 ${G.serial} and see art/README.md.`); process.exit(1); }
for (const slug of Object.keys(GAMES)) { console.log('·', slug); await boxes(slug); manual(VOLS[slug]); }
console.log('done');
