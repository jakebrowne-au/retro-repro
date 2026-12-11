// Cotton 100%, “Original, in English”: Cotton's sweet shop (research/cotton-100.md). The front is the box painting cut
// out over a sweet-tin lid, the back a shelf of sweet jars holding the screenshots, the disc a boiled sweet.
// The teal harlequin and gold come from the game's own dialogue screens.
//   node scripts/prep/cotton-100/index.mjs
// Needs art/original/painting-4x.png: the painting, crop 380 × 380 px at (110, 74) of psxdc/F-ALL.jpg, doubled twice with
// Apple's on-device super resolution (upscale.swift, macOS 26). Writes front.png, back-panel.png and disc-art.png.
import { chromium } from 'playwright';
import fs from 'node:fs';
const art = 'games/cotton-100/art/', out = art + 'original/';
const uri = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const pics = { paint: uri(out + 'painting-4x.png', 'image/png'), soft: uri(out + 'painting-1x.png', 'image/png') };
for (const n of [5, 8, 9, 12, 13, 16, 18]) pics['s' + n] = uri(`${art}psxdc/ss${n}.jpg`, 'image/jpeg');
const fonts = { Lilita: 'lilita-one-latin-400-normal', Round: 'm-plus-rounded-1c-latin-500-normal', RoundB: 'm-plus-rounded-1c-latin-800-normal' };
const b = await chromium.launch(), p = await b.newPage();
p.on('console', m => console.log(m.text())); p.on('pageerror', e => { console.error(e); process.exitCode = 1; });
await p.setContent(`<style>${Object.entries(fonts).map(([k, f]) => `@font-face{font-family:${k};src:url(${uri(`fonts/open/${f}.woff2`, 'font/woff2')})}`).join('')}</style>`);
await p.addScriptTag({ path: 'scripts/prep/cotton-100/page.js' });
const res = await p.evaluate(a => window.make(a), { pics, fonts: Object.keys(fonts) });
for (const [k, v] of Object.entries(res)) { fs.writeFileSync(out + k, Buffer.from(v.split(',')[1], 'base64')); console.log('·', out + k); }
await b.close();
