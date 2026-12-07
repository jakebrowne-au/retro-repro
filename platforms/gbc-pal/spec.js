// Game Boy Color PAL box: the same box and dieline as the Game Boy (platforms/gb-pal), with its own look defaults.
// PROVISIONAL, like gb-pal: Game Boy Color boxes are believed to share the Game Boy box size (box-protector makers
// sell one size for both). Measure a PAL Game Boy Color box before a final print.
import gb from '../gb-pal/spec.js';

export default {
  ...gb,
  id: 'gbc-pal',
  name: 'Game Boy Color PAL box',
  status: 'provisional',
  // Game Boy Color fronts keep the band and the Nintendo oval but are paler silver, and the GAME BOY COLOR wordmark
  // (images.logo, the horizontal file with COLOR in its own colours) is narrower: Super Mario Bros. Deluxe EU band
  // 0.193 (scan edge trimmed), wordmark x 0.050–0.150, y 0.090–0.985; Wario Land 3 EU wordmark x 0.055–0.150,
  // y 0.090–0.985. Band colour assumed from both scans (they read bluish to near white).
  front: {
    ...gb.front,
    band: { ...gb.front.band, col: '#e3e5e6', sheen: ['#f1f2f3', '#d6d9db'], ink: '#2b2c86' },
    logo: { ...gb.front.logo, x: 0.05, y: 0.09, w: 0.1, h: 0.895 },
  },
};
