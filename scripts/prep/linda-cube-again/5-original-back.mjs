// The Original edition's back (art/original/back-hands.png), redrawn after Jake turned down the copied Japanese back
// (6 December 2026): the same deep red and white handprints as the front and disc, so the three pieces read as one.
// 103 x 128 mm at 600 dpi: the PAL panel left of the black right column, with 3 mm bleed top and bottom (trim at y 3).
// - the front's own logo (its English captions included), keyed off the red, at the top
// - the tagline, spaced capitals in white
// - three white-bordered prints of the Tanaka art from the Japanese back's scenario panels, captioned A, B and C
// - the blurb in white
// - one of the front's handprints, faint, running off the lower right
// logo-black.png, the keyed logo on its own, is the manual cover's.
// The foot (y 113 mm down) stays clear for the PAL feature row and footer.
import { runIn } from '../lib/run.mjs';
import { A } from './run.mjs';
const BLURB = 'In eight years a meteor two hundred kilometres across will strike the planet Neo Kenya, and nothing will survive. Then a being who calls itself a god sends an ark – and one instruction: bring aboard a male and a female of every animal species.\n\nRanger Ken Challenger and his childhood friend Linda take up the hunt. Track, fight and capture 120 kinds of beast through eight years of changing seasons, while the colony falls apart around you. Three scenarios, three very different Lindas.';
await runIn(A, { FE: 'original/front.png', B: 'scans/jp-B.jpg', HP: 'handprint.png' }, async ({ FE, B, HP }, H) => {
  let LOGO; const K = 600 / 25.4, M = v => Math.round(v * K), W = M(103), Ht = M(128), c = H.canvas(W, Ht), x = c.getContext('2d');
  const SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif', RED = [210, 43, 35];
  // ground: the disc's red with a fine grain, as printed card
  x.fillStyle = `rgb(${RED})`; x.fillRect(0, 0, W, Ht);
  { const id = x.getImageData(0, 0, W, Ht), d = id.data; let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < W * Ht; i++) { const n = (rnd() - .5) * 9; d[i * 4] += n; d[i * 4 + 1] += n * .6; d[i * 4 + 2] += n * .6; } x.putImageData(id, 0, 0); }
  // the handprint, faint, off the lower right (the right hand of the pair, from the front)
  { const sw = HP.width * .52, sx = HP.width - sw, hw = M(92), hh = hw * HP.height / sw; x.save(); x.globalAlpha = .18; x.translate(M(64), M(62)); x.rotate(-.18); x.drawImage(HP, sx, 0, sw, HP.height, 0, 0, hw, hh); x.restore(); }
  // the logo, keyed off the front by darkness (front.png: x 255-1255, y 612-932)
  { const lx0 = 255, ly0 = 612, lsw = 1000, lsh = 320, lc = H.canvas(lsw, lsh), lx = lc.getContext('2d'); lx.drawImage(FE, -lx0, -ly0);
    const li = lx.getImageData(0, 0, lsw, lsh); for (let i = 0; i < lsw * lsh; i++) { const v = (li.data[i * 4] + li.data[i * 4 + 1] + li.data[i * 4 + 2]) / 3; li.data[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (150 - v) / 70))); } lx.putImageData(li, 0, 0);
    const lw = M(64), lh = lw * lsh / lsw; x.drawImage(lc, (W - lw) / 2, M(8), lw, lh); LOGO = lc.toDataURL('image/png'); }
  const spaced = (t, cx, y, ls) => { const ws = [...t].map(ch => x.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + ls * (t.length - 1); let px = cx - tot / 2; [...t].forEach((ch, i) => { x.fillText(ch, px, y); px += ws[i] + ls; }); };
  x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = `600 ${M(2.5)}px ${SANS}`; spaced('FOR THOSE WHO WANT AN RPG LIKE NOTHING BEFORE.', W / 2, M(35.5), M(.55));
  // three prints: crops of the scenario panels on the Japanese back (scan px: x, y, w, h)
  const prints = [[[170, 300, 340, 255], 'A', 'Merry Xmas'], [[960, 290, 340, 255], 'B', 'Happy Child'], [[700, 838, 340, 255], 'C', 'Astro Ark']];
  const pw = M(28.5), ph = pw * .75, gap = (W - M(6) - pw * 3) / 2, py = M(41);
  prints.forEach(([[sx, sy, sw, sh], l, name], i) => { const px = M(3) + i * (pw + gap), b = M(1.1), tilt = [-.025, .018, -.012][i];
    x.save(); x.translate(px + pw / 2, py + ph / 2); x.rotate(tilt); x.shadowColor = 'rgba(40,0,0,.45)'; x.shadowBlur = M(1.2); x.shadowOffsetY = M(.4);
    x.fillStyle = '#f7f3ec'; x.fillRect(-pw / 2 - b, -ph / 2 - b, pw + 2 * b, ph + 2 * b + M(4.2)); x.shadowColor = 'transparent';
    x.drawImage(B, sx, sy, sw, sh, -pw / 2, -ph / 2, pw, ph);
    x.fillStyle = '#2a1715'; x.font = `800 ${M(2.2)}px ${SANS}`; x.textAlign = 'left'; x.fillText(`SCENARIO ${l}`, -pw / 2, ph / 2 + M(3.4));
    x.font = `500 ${M(2.2)}px ${SANS}`; x.textAlign = 'right'; x.fillText(name, pw / 2, ph / 2 + M(3.4)); x.restore(); });
  x.textAlign = 'left';
  // the blurb
  { const tx = M(6), tw = W - M(12); let y = py + ph + M(10.5); x.fillStyle = '#fff'; x.font = `500 ${M(2.55)}px ${SANS}`; x.textBaseline = 'top'; const lh = M(3.5);
    for (const para of BLURB.split('\n\n')) { const words = para.split(' '); let ln = ''; const lines = [];
      for (const w of words) { const t = ln ? ln + ' ' + w : w; if (x.measureText(t).width > tw) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln);
      lines.forEach((l, i) => x.fillText(l, tx, y + i * lh)); y += lines.length * lh + M(1.8); } }
  // eight years: a thin rule of eight ticks under the blurb, the last one the impact
  { const y = M(108), x0 = M(6), x1 = W - M(6); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = M(.22); x.beginPath(); x.moveTo(x0, y); x.lineTo(x1, y); x.stroke();
    x.font = `600 ${M(1.7)}px ${SANS}`; x.fillStyle = 'rgba(255,255,255,.85)'; x.textBaseline = 'top'; x.textAlign = 'center';
    for (let i = 0; i <= 8; i++) { const tx = x0 + (x1 - x0) * i / 8; x.beginPath(); x.moveTo(tx, y - M(.9)); x.lineTo(tx, y + M(.9)); x.stroke(); x.fillText(i === 8 ? 'IMPACT' : `YEAR ${i + 1}`, tx, y + M(1.4)); } }
  return { 'original/back-hands.png': c.toDataURL('image/png'), 'original/logo-black.png': LOGO };
}, { BLURB });
