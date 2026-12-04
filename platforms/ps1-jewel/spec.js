// Standard CD jewel case, from the prototype's "Standard CD jewel case" preset.
// Uses the PS1 PAL frame renderers; only the case size differs.
import pal from '../ps1-pal/spec.js';

export default {
  ...pal,
  id: 'ps1-jewel',
  name: 'Standard CD jewel case',
  status: 'preset',
  case: { fw: 120, fh: 120, bw: 151, bh: 118, sp: 6.5, strip: 14 },
  inside: { trayFloor: null, spineDepth: null, bookletOpening: [120, 120] },
};
