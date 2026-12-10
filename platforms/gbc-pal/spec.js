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
  // Game Boy Color back, measured from the Super Mario Bros. Deluxe EU back (shares of the back's width / height).
  // A top row with a small title logo (x 0.10–0.27, y 0.01–0.10), “ONLY FOR” and the GAME BOY COLOR wordmark on a
  // pale badge (images.logo; x 0.545–0.71, y 0.015–0.085); text across the left 0.72 (y 0.11–0.76, six languages
  // on that box); three captioned screenshots down the right (x 0.74–0.97; y 0.12, 0.34, 0.56); no age-warning box
  // (it moves to the side). The footer matches the Game Boy back: barcode x 0.03–0.30, y 0.80–0.98; seal x 0.40–0.49,
  // y 0.76–0.86; seal wording x 0.33–0.58, y 0.90–0.98; Nintendo oval x 0.65–0.82, y 0.885–0.92.
  back: {
    ...gb.back,
    title: { x: 0.08, y: 0.012, w: 0.21, h: 0.085 },
    head: { y: 0.015, h: 0.07, only: { x: 0.36, w: 0.17 }, badge: { x: 0.545, w: 0.165 } },
    ce: null,
    text: { x: 0.03, y: 0.115, w: 0.69, bottom: 0.76 },
    shots: { n: 3, x: 0.74, y: 0.12, w: 0.23, gap: 0.013, aspect: 160 / 144, caption: 0.02 },
    note: null,
    serial: { x: 0.03, y: 0.785 },
    barcode: { x: 0.03, y: 0.8, w: 0.27, h: 0.18 },
    seal: { x: 0.4, y: 0.76, w: 0.09 },
    sealText: { x: 0.33, y: 0.895, w: 0.25 },
    oval: { x: 0.65, y: 0.885, w: 0.17, h: 0.038 },
    legal: { x: 0.6, y: 0.93, w: 0.27 },
  },
};
