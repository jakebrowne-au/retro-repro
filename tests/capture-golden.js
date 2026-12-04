// Renders every scenario from the untouched prototypes in legacy/ and stores the exports as
// the golden snapshots. npm test makes them on first run; re-run this after updating Chromium or fonts.
import path from 'node:path';
import fs from 'node:fs';
import { capture } from './harness.js';
const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'golden');
fs.rmSync(out, { recursive: true, force: true });
const errs = await capture('legacy', out);
if (Object.keys(errs).length) { console.error('Page errors:', errs); process.exit(1); }
console.log('Golden snapshots written to', out);
