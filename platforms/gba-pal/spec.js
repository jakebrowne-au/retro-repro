// Game Boy Advance PAL box: PROVISIONAL, a stand-in on the Game Boy box.
// Jake's ruling (11 December 2026): use the same dimensions as the Game Boy box (129 × 129 × 24 mm) for now. No
// GBA box has been measured and no online source for its size or layout was found, so everything else (dieline,
// front band, back, sides) is inherited from gb-pal and is ASSUMED. Replace each inherited block with measured
// values from a real PAL GBA box's scans (npm run measure -- reference/gba-pal/<scan> --width <mm>), then set
// status: 'measured'. Changing gb-pal's numbers moves this platform too until a block is overridden here.
import gb from '../gb-pal/spec.js';

export default {
  ...gb,
  id: 'gba-pal',
  name: 'Game Boy Advance PAL box',
  status: 'provisional',
};
