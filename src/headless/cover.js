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
  const DRAW = { front: (...a) => { bind(); return frames.front(...a); }, back: (...a) => { bind(); return frames.back(...a); }, disc: (...a) => { bind(); return frames.disc(...a); }, inside: (...a) => { bind(); return frames.inside(...a); } };
  bind();
  return { doc, S, IMG, LIMG, spec, DRAW, bind };
}

window.rrCover = async function build(slug, rawDoc, { psd = true } = {}) {
  await fontsReady();
  const { doc, S, spec, DRAW, bind } = await prepareCover(slug, rawDoc);
  const { piece, sheet } = createCoverExporters(DRAW);
  const out = {}, notes = [];
  const b = S.bleed ? 3 : 0;
  // cover.insideMap adds the inside of the front insert (platforms/ps1-pal/inside-park.js)
  for (const x of ['back', 'front', 'disc', ...(S.insideMap && getPlatform(doc.platform || 'ps1-pal').frames.inside ? ['inside'] : [])]) { bind(); out[`${x}.png`] = b64(await png300(piece(x, x === 'disc' ? 1 : b))); }
  bind();
  const sh = sheet();
  out['cover-sheet-A4.png'] = b64(await png300(sh));
  if (!sheet.fits) notes.push('These sizes run past the printable edge of A4, so print the back and front PNGs separately.');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  pdf.addImage(sh.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  out['cover-sheet-A4.pdf'] = b64(pdf.output('arraybuffer'));
  if (psd) for (const id of ['back', 'front']) { bind(); out[`${id}.psd`] = b64(coverPsd(id, { draw: DRAW[id], dim, bleed: b, spec, S })); }
  return { files: out, notes };
};
/** Just the pieces as 300 dpi PNGs, with no sheet, PDF or PSD: what `npm run snap` and `npm run diff` compare.
 *  Disc variants are included as disc-<n>.png, as the gallery shows them. */
window.rrPieces = async function pieces(slug, rawDoc) {
  await fontsReady();
  const { doc, S, DRAW, bind } = await prepareCover(slug, rawDoc);
  const { piece } = createCoverExporters(DRAW), out = {}, b = S.bleed ? 3 : 0;
  for (const x of ['back', 'front', 'disc', ...(S.insideMap && getPlatform(doc.platform || 'ps1-pal').frames.inside ? ['inside'] : [])]) { bind(); out[`${x}.png`] = b64(await png300(piece(x, x === 'disc' ? 1 : b))); }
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
  const { S, spec, DRAW, bind } = await prepareCover(slug, rawDoc);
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
