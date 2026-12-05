// Shin Megami Tensei prep steps share the runner in scripts/prep/lib/run.mjs.
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
export const A = 'games/shin-megami-tensei/art/';
// The English title face (Shippori Mincho B1, SIL OFL), handed to the page as a data URL.
export const FONT = 'data:font/woff2;base64,' + fs.readFileSync('fonts/open/shippori-mincho-b1-latin-800-normal.woff2').toString('base64');
export const run = (inputs, fn) => runIn(A, inputs, fn, { FONT });
