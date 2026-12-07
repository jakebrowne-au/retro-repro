// Headless cover renderer: the same draw and export code as the cover builder's export buttons.
import { jsPDF } from 'jspdf';
import { EX } from '../schema/cover-defaults.js';
import { migrate, coverSettings } from '../schema/migrate.js';
import { getPlatform, resolveSpec } from '../platforms.js';
import { bindCover, num, dim } from '../render/cover/state.js';
import { keyImage } from '../render/images.js';
import { createCoverExporters } from '../render/export/sheet.js';
import { png300 } from '../render/export/png.js';
import { coverPsd } from '../render/export/psd.js';
import { loadGameImages } from '../ui/games.js';
import { b64, fontsReady } from './common.js';

/** Binds a game's cover for drawing. Returns { S, IMG, LIMG, spec, DRAW }. Also used by the audit. */
export async function prepareCover(slug, rawDoc) {
  const doc = migrate(rawDoc);
  if (!doc.cover) throw new Error(`games/${slug} has no cover settings`);
  const S = coverSettings(doc, EX);
  if (!Array.isArray(S.layers)) S.layers = [];
  const images = await loadGameImages(slug, doc, window.__rrGamesBase || '/games/');
  const IMG = { ch: null, chK: null, tlK: null, cd: null, discArt: null, art: null, logo: null, mark: null, bg: null, tlogo: null, panel: null, pub: null, fpub: null, discPub: null, discFpub: null, discCd: null, vs: null, shots: [], badges: [], flags: [], fpubL: [], ...images.cover };
  // As rekey() in the editor: background removal for the character art and the back title logo.
  IMG.chK = IMG.ch ? keyImage(IMG.ch, S.chKey, num(S.chTol, 14)) : null;
  IMG.tlK = IMG.tlogo ? keyImage(IMG.tlogo, S.tlKey, num(S.tlTol, 18)) : null;
  const LIMG = {};
  for (const L of S.layers) if (L.kind === 'img' && images.layers[L.id]) { const img = images.layers[L.id]; LIMG[L.id] = { img, keyed: L.key && L.key !== 'none' ? keyImage(img, L.key, +L.tol || 14) : null }; }
  const spec = resolveSpec(doc.platform || 'ps1-pal', doc.specOverrides);
  const frames = getPlatform(doc.platform || 'ps1-pal').frames;
  const bind = () => bindCover({ S, IMG, LIMG, SEL: null, spec });
  const DRAW = {};
  for (const id of Object.keys(frames)) DRAW[id] = (...a) => { bind(); return frames[id](...a); };
  bind();
  return { doc, S, IMG, LIMG, spec, DRAW, bind };
}

/** The cover pieces to export, as [id, bleed]: the platform's own list, or the PS1 back, front and disc. */
function exportPieces(doc, S) {
  const platform = getPlatform(doc.platform || 'ps1-pal'), b = S.bleed ? 3 : 0;
  if (platform.pieces && platform.sheet) return platform.pieces(S).map(p => [p.id, p.bleed]);
  return ['back', 'front', 'disc', ...(S.insideMap && platform.frames.inside ? ['inside'] : [])].map(x => [x, x === 'disc' ? 1 : b]);
}

window.rrCover = async function build(slug, rawDoc, { psd = true } = {}) {
  await fontsReady();
  const { doc, S, spec, DRAW, bind } = await prepareCover(slug, rawDoc);
  const { piece, sheet } = createCoverExporters(DRAW);
  const out = {}, notes = [];
  const b = S.bleed ? 3 : 0;
  // cover.insideMap adds the inside of the front insert (platforms/ps1-pal/inside-park.js)
  for (const [x, bl] of exportPieces(doc, S)) { bind(); out[`${x}.png`] = b64(await png300(piece(x, bl))); }
  const platform = getPlatform(doc.platform || 'ps1-pal');
  if (platform.sheet) {
    // A platform that prints one flat piece (the Game Boy box dieline) gets a PDF of that piece at 100% on the
    // smallest A-size sheet it fits, with crop marks, instead of the PS1 A4 back-and-front sheet.
    bind(); const id = platform.sheet, bl = exportPieces(doc, S).find(p => p[0] === id)[1], [w, h] = dim(id), cv = piece(id, bl);
    const m = 12, fw = w + 2 * bl + 2 * m, fh = h + 2 * bl + 2 * m, land = fw > fh, [sw, sh2] = [Math.max(fw, fh), Math.min(fw, fh)];
    const size = sw <= 297 && sh2 <= 210 ? 'a4' : sw <= 420 && sh2 <= 297 ? 'a3' : 'a2';
    const pdf = new jsPDF({ orientation: land ? 'landscape' : 'portrait', unit: 'mm', format: size });
    const PW = pdf.internal.pageSize.getWidth(), PH = pdf.internal.pageSize.getHeight(), x0 = (PW - w) / 2, y0 = (PH - h) / 2;
    pdf.addImage(cv.toDataURL('image/png'), 'PNG', x0 - bl, y0 - bl, w + 2 * bl, h + 2 * bl, undefined, 'FAST');
    pdf.setLineWidth(.15); const o = bl + 1.5, L = 5;
    for (const [px, py] of [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]]) { const sx = px === x0 ? -1 : 1, sy = py === y0 ? -1 : 1; pdf.line(px + sx * o, py, px + sx * (o + L), py); pdf.line(px, py + sy * o, px, py + sy * (o + L)); }
    pdf.setFontSize(7); pdf.text(`${S.title} · ${id} ${Math.round(w * 10) / 10} × ${Math.round(h * 10) / 10} mm · print at 100%, no scaling · fan-made reproduction`, x0, PH - 5);
    out[`${id}-${size.toUpperCase()}.pdf`] = b64(pdf.output('arraybuffer'));
    return { files: out, notes };
  }
  bind();
  const sh = sheet();
  out['cover-sheet-A4.png'] = b64(await png300(sh));
  if (!sheet.fits) notes.push('These sizes run past the printable edge of A4, so print the back and front PNGs separately.');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  pdf.addImage(sh.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  out['cover-sheet-A4.pdf'] = b64(pdf.output('arraybuffer'));
  if (psd && platform.psd !== false) for (const id of ['back', 'front']) { bind(); out[`${id}.psd`] = b64(coverPsd(id, { draw: DRAW[id], dim, bleed: b, spec, S })); }
  return { files: out, notes };
};
/** Just the pieces as 300 dpi PNGs, with no sheet, PDF or PSD: what `npm run snap` and `npm run diff` compare.
 *  Disc variants are included as disc-<n>.png, as the gallery shows them. */
window.rrPieces = async function pieces(slug, rawDoc) {
  await fontsReady();
  const { doc, S, DRAW, bind } = await prepareCover(slug, rawDoc);
  const { piece } = createCoverExporters(DRAW), out = {}, b = S.bleed ? 3 : 0;
  for (const [x, bl] of exportPieces(doc, S)) { bind(); out[`${x}.png`] = b64(await png300(piece(x, bl))); }
  for (const [i, v] of (doc.cover.discVariants || []).entries()) {
    const d2 = structuredClone(rawDoc); Object.assign(d2.cover, v.cover || {}); Object.assign(d2.images, v.images || {}); delete d2.cover.discVariants;
    const p2 = await prepareCover(slug, d2); p2.bind();
    out[`disc-${i + 1}.png`] = b64(await png300(createCoverExporters(p2.DRAW).piece('disc', 1)));
  }
  return out;
};
window.rrReady = true;

/** Draws each piece at 1 unit = 1 mm with a recording context and returns what was drawn. */
window.rrAuditCover = async function audit(slug, rawDoc) {
  await fontsReady();
  const { recorder } = await import('./record.js');
  const { doc, S, spec, DRAW, bind } = await prepareCover(slug, rawDoc);
  // The trim, spine and barcode checks below are written for PS1 inserts; other platforms skip them for now.
  if (getPlatform(doc.platform || 'ps1-pal').sheet) return { unsupported: true, spec };
  const pieces = {};
  for (const id of ['back', 'front', 'disc']) {
    bind();
    const [w, h] = dim(id), cv = document.createElement('canvas');
    cv.width = Math.ceil(w); cv.height = Math.ceil(h);
    const r = recorder(cv.getContext('2d'));
    DRAW[id](r.ctx, 1, 0, false);
    pieces[id] = { w, h, texts: r.texts, rects: r.rects };
  }
  const sp = num(S.sp, 13), P0 = sp, P1 = pieces.back.w - sp;
  const RC = Math.min(spec.back.rightColumn.max, (P1 - P0) * spec.back.rightColumn.maxShare);
  return { spec, settings: S, pieces, geometry: { sp, P0, P1, MX: P1 - RC, RC } };
};
