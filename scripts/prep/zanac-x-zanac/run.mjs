// Zanac x Zanac prep steps share the runner in scripts/prep/lib/run.mjs.
import { runIn } from '../lib/run.mjs';
export const A = 'games/zanac-x-zanac/art/';
export const run = (inputs, fn) => runIn(A, inputs, fn);
