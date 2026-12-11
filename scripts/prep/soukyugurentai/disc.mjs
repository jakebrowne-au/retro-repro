// Terra Diver: Oubu Sortie (Soukyugurentai: Oubushutsugeki), “Original, in English” (research/soukyugurentai.md).
// No scan of the PS1 disc is online, so the disc is built from the concept until Jake scans the real one:
// the N.A.L.S. lock-on (“No blind spot All range Laser System”, the arcade flyer's own words) as a radar sweep round the
// hole, in the Oubu's yellow on black. Range rings, the web fanning out ahead of the craft, four locked targets in red,
// the kanji logo (LaunchBox clear logo, its kana reading taken out) and TERRA DIVER · OUBU SORTIE set under it.
// Writes games/soukyugurentai/art/original/disc-art.png (1,400 px for the 120 mm disc) and logo-kanji.png.
import fs from 'fs';
import { runIn } from '../lib/run.mjs';
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(`fonts/open/${f}.woff2`).toString('base64');
const FONTS = { COND: font('barlow-condensed-latin-800-normal'), BAR: font('barlow-latin-600-normal'), MONO: font('share-tech-mono-latin-400-normal') };
export const FILES = { L: 'launchbox/clear-logo-ps1.png' };

export async function build() {
  const A = 'games/soukyugurentai/art/';
  for (const f of Object.values(FILES)) if (!fs.existsSync(A + f)) throw new Error(`Missing ${A}${f} (LaunchBox clear logo, PS1).`);
  return runIn(A, FILES, async (I, H) => {
    for (const [k, w] of [['COND', '800'], ['BAR', '600'], ['MONO', '400']]) { const ff = new FontFace('S_' + k, `url(${FONTS[k]})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const R = {}, ctx = c => c.getContext('2d', { willReadFrequently: true });
    // ---- the kanji logo without its kana: whitish pixels in the reading's box go, and the green stripes behind them
    // are mended along their own rows from the nearest stripe pixel either side ----
    const L = I.L, lw = L.width, lh = L.height, lc = H.canvas(lw, lh), lx = ctx(lc); lx.drawImage(L, 0, 0);
    const id = lx.getImageData(0, 0, lw, lh), d = id.data, gone = new Uint8Array(lw * lh);
    for (let y = 146; y < Math.min(lh, 174); y++) for (let x = 96; x < 296; x++) { const i = y * lw + x, r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      if (d[i * 4 + 3] > 20 && Math.min(r, g, b) > 120) gone[i] = 1; }
    const g2 = H.dil(gone, lw, lh, 1);
    for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { const i = y * lw + x; if (!g2[i]) continue; let src = -1;
      for (let k = 1; k < 40 && src < 0; k++) for (const xx of [x - k, x + k]) if (xx >= 0 && xx < lw && !g2[y * lw + xx]) { src = y * lw + xx; break; }
      for (let j = 0; j < 4; j++) d[i * 4 + j] = src < 0 ? 0 : d[src * 4 + j]; }
    lx.putImageData(id, 0, 0); const LOGO = H.trim(lc); R['original/logo-kanji.png'] = LOGO.toDataURL('image/png');

    // ---- the disc ----
    const S = 1400, mm = S / 120, c = H.canvas(S, S), x = ctx(c), cx = S / 2, cy = S / 2;
    const YEL = '#f2b822', RED = '#e5261b', GRN = '#9fe08a';
    x.fillStyle = '#0b0a09'; x.fillRect(0, 0, S, S);
    // range rings and the bearing ticks of a radar
    x.strokeStyle = YEL; for (const [r, w, a] of [[21, .5, .9], [30, .3, .55], [39, .3, .55], [48, .3, .55], [57, .6, .9]]) { x.globalAlpha = a; x.lineWidth = w * mm; x.beginPath(); x.arc(cx, cy, r * mm, 0, 2 * Math.PI); x.stroke(); }
    x.globalAlpha = .8; x.lineWidth = .25 * mm;
    for (let i = 0; i < 72; i++) { const t = i / 72 * 2 * Math.PI, r0 = (i % 6 ? 55.4 : 53.6) * mm, r1 = 57 * mm; x.beginPath(); x.moveTo(cx + Math.cos(t) * r0, cy + Math.sin(t) * r0); x.lineTo(cx + Math.cos(t) * r1, cy + Math.sin(t) * r1); x.stroke(); }
    // the web: a cone fanning out ahead of the craft (up the disc), filled faintly and ruled with its strands
    const a0 = -Math.PI / 2 - .62, a1 = -Math.PI / 2 + .62, R0 = 20 * mm, R1 = 57 * mm;
    const gr = x.createRadialGradient(cx, cy, R0, cx, cy, R1); gr.addColorStop(0, 'rgba(242,184,34,.34)'); gr.addColorStop(1, 'rgba(242,184,34,.04)');
    x.globalAlpha = 1; x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, R1, a0, a1); x.arc(cx, cy, R0, a1, a0, true); x.closePath(); x.fill();
    x.strokeStyle = YEL; x.globalAlpha = .7; x.lineWidth = .22 * mm;
    for (let i = 0; i <= 12; i++) { const t = a0 + (a1 - a0) * i / 12; x.beginPath(); x.moveTo(cx + Math.cos(t) * R0, cy + Math.sin(t) * R0); x.lineTo(cx + Math.cos(t) * R1, cy + Math.sin(t) * R1); x.stroke(); }
    // locked targets: red brackets on four points inside the web, with the lock lines back to the craft
    const tg = [[-.4, 50], [-.12, 43], [.22, 52], [.46, 35]];
    for (const [da, r] of tg) { const t = -Math.PI / 2 + da, px = cx + Math.cos(t) * r * mm, py = cy + Math.sin(t) * r * mm, s = 2.1 * mm;
      x.globalAlpha = .55; x.strokeStyle = RED; x.lineWidth = .2 * mm; x.setLineDash([.8 * mm, .6 * mm]); x.beginPath(); x.moveTo(cx + Math.cos(t) * R0, cy + Math.sin(t) * R0); x.lineTo(px, py); x.stroke(); x.setLineDash([]);
      x.globalAlpha = 1; x.lineWidth = .45 * mm; x.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.moveTo(px + sx * s, py + sy * s * .45); x.lineTo(px + sx * s, py + sy * s); x.lineTo(px + sx * s * .45, py + sy * s); }
      x.stroke(); }
    // the logo and the English title, under the hole, clear of the PAL logo (left), the legal arc and the foot line
    const LW = 44 * mm, LH = LW * LOGO.height / LOGO.width, ly = cy + 22 * mm; x.globalAlpha = 1;
    x.drawImage(LOGO, cx - LW / 2, ly, LW, LH);
    x.font = `600 ${2.7 * mm}px S_BAR`; x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; if ('letterSpacing' in x) x.letterSpacing = `${.45 * mm}px`;
    x.fillText('TERRA DIVER · OUBU SORTIE', cx, Math.min(ly + LH + 4.2 * mm, cy + 47 * mm));
    if ('letterSpacing' in x) x.letterSpacing = `${.25 * mm}px`; x.font = `400 ${1.75 * mm}px S_MONO`; x.fillStyle = GRN;
    x.fillText('N.A.L.S. · NO BLIND SPOT ALL RANGE LASER SYSTEM', cx, cy - 50 * mm);
    R['original/disc-art.png'] = c.toDataURL('image/png');
    return R;
  }, { FONTS });
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) console.log(await build());
