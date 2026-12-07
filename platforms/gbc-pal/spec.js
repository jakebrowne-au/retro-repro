// Game Boy Color PAL box: the same box and dieline as the Game Boy (platforms/gb-pal), with its own look defaults.
// PROVISIONAL, like gb-pal: Game Boy Color boxes are believed to share the Game Boy box size (box-protector makers
// sell one size for both). Measure a PAL Game Boy Color box before a final print.
import gb from '../gb-pal/spec.js';

export default {
  ...gb,
  id: 'gbc-pal',
  name: 'Game Boy Color PAL box',
  status: 'provisional',
  // Assumed: Game Boy Color boxes use a lighter band with dark lettering; a game sets cover.gbBand / gbInk to match
  // its own box, and images.logo takes the owner's Game Boy Color logo file.
  front: { ...gb.front, band: { ...gb.front.band, col: '#f2f2f2', ink: '#1b1b1b' } },
};
