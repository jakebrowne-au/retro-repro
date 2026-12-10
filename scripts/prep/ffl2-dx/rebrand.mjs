// Final Fantasy Legend II DX, straight rebrand of the Sunsoft box (games/ffl2-dx). The art is Jake's own scan, untouched
// except for two additions: a gold "DX" set after "LEGEND II" on the front and after the title on the back. The silver
// Game Boy band is cut off (the Game Boy Color band is drawn by the box renderer). Writes games/ffl2-dx/art/original/:
//   front.png   the front's art area (right of the band) with DX
//   back-bg.png the whole back with DX beside the title
//   end.png     the box colour as an end strip
// Run: node scripts/prep/ffl2-dx/rebrand.mjs
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const A = '/Users/owner/Documents/claude/retro-repro/games/ffl2-dx/art/';
const FILES = { F: 'scans/front-us.jpg', B: 'scans/back-us.jpg' };
console.log(await runIn(A, FILES, async (I, H) => {
  const ff = new FontFace('Cinzel', `url(data:font/woff2;base64,${CINZEL})`, { weight: '800' }); await ff.load(); document.fonts.add(ff);
  const R = {}, CX = 272;
  const gold = (c, y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); [['#fff6c8', 0], ['#f4d568', .25], ['#d9a02a', .55], ['#9a5a12', .8], ['#e8b640', 1]].forEach(([col, t]) => g.addColorStop(t, col)); return g; };
  const dx = (c, x, base, cap) => { // "DX" left edge x, baseline, cap height; Cinzel set, gold with an amber edge like the logo's
    c.save(); c.translate(x, 0); c.scale(.8, 1); x = 0; c.font = `800 ${cap / .7}px Cinzel`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round';
    c.lineWidth = cap * .09; c.strokeStyle = '#7a4608'; c.strokeText('DX', x, base); c.fillStyle = gold(c, base - cap, base); c.fillText('DX', x, base);
    c.lineWidth = cap * .025; c.strokeStyle = 'rgba(255,246,200,.85)'; c.strokeText('DX', x, base - cap * .015); c.restore(); };
  // front
  const f = H.canvas(1370 - CX, 1370), fc = f.getContext('2d'); fc.drawImage(I.F, CX, 0, 1370 - CX, 1370, 0, 0, 1370 - CX, 1370);
  dx(fc, 1030 - CX, 1186, 130); R['original/front.png'] = f.toDataURL('image/png');
  // back
  const b = H.canvas(I.B.width, I.B.height), bc = b.getContext('2d'); bc.drawImage(I.B, 0, 0); dx(bc, 1262, 186, 96); R['original/back-bg.png'] = b.toDataURL('image/png');
  // end strip: the front's blue, sampled
  const e = H.canvas(1600, 300), ec = e.getContext('2d'), s = H.canvas(1, 1).getContext('2d'); s.drawImage(I.F, 300, 260, 12, 12, 0, 0, 1, 1); const [r, g2, b2] = s.getImageData(0, 0, 1, 1).data;
  const gr = ec.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, `rgb(${r},${g2},${b2})`); gr.addColorStop(1, `rgb(${r * .8 | 0},${g2 * .8 | 0},${b2 * .85 | 0})`); ec.fillStyle = gr; ec.fillRect(0, 0, 1600, 300); R['original/end.png'] = e.toDataURL('image/png');
  return R;
}, { CINZEL: fs.readFileSync('fonts/open/cinzel-latin-800-normal.woff2').toString('base64') }));
