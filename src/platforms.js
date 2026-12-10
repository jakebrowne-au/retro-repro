// Platform registry: settings name a platform by id, and everything console-specific comes from here.
// `npm run new:platform -- <id>` adds a folder under platforms/ and a line below.
import ps1Pal from '../platforms/ps1-pal/index.js';
import ps1Jewel from '../platforms/ps1-jewel/index.js';
import gbPal from '../platforms/gb-pal/index.js';
import gbcPal from '../platforms/gbc-pal/index.js';
import gbaPal from '../platforms/gba-pal/index.js';

export const PLATFORMS = {
  'ps1-pal': ps1Pal,
  'ps1-jewel': ps1Jewel,
  'gb-pal': gbPal,
  'gbc-pal': gbcPal,
  'gba-pal': gbaPal,
  // new:platform inserts here
};

export function getPlatform(id) {
  const p = PLATFORMS[id];
  if (!p) throw new Error(`Unknown platform "${id}". Known: ${Object.keys(PLATFORMS).join(', ')}`);
  return p;
}

/** A game's spec: the platform spec with the game's specOverrides deep-merged on top. */
export function resolveSpec(id, overrides) {
  const merge = (a, b) => {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return b === undefined ? a : b;
    const out = { ...a };
    for (const k of Object.keys(b)) out[k] = merge(a ? a[k] : undefined, b[k]);
    return out;
  };
  // The visual tests set globalThis.__rrSpecOverrides to the prototype's values where the spec has since been
  // corrected from real scans, so the refactor can still be compared pixel for pixel with legacy/.
  const test = globalThis.__rrSpecOverrides && globalThis.__rrSpecOverrides[id];
  return merge(merge(getPlatform(id).spec, test || {}), overrides || {});
}
