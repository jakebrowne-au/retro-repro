// Headless manual renderer: the same page and PDF code as the manual maker's export buttons.
import { migrate, manualSettings } from '../schema/migrate.js';
import { getPlatform, resolveSpec } from '../platforms.js';
import { bindManual, uid } from '../render/manual/state.js';
import { drawPage, paged } from '../render/manual/pages.js';
import { buildManualPdf, bookletPages } from '../render/export/manual-pdf.js';
import { loadGameImages } from '../ui/games.js';
import { b64, fontsReady } from './common.js';

/** Binds a game's manual for drawing. Also used by the audit. */
export async function prepareManual(slug, rawDoc) {
  const doc = migrate(rawDoc);
  if (!doc.manual) throw new Error(`games/${slug} has no manual settings`);
  const B = manualSettings(doc);
  if (!Array.isArray(B.pages) || !B.pages.length) throw new Error('the manual has no pages');
  B.pages.forEach(p => { p.id = p.id || uid(); });
  const images = await loadGameImages(slug, doc, window.__rrGamesBase || '/games/');
  const platform = getPlatform(doc.platform || 'ps1-pal');
  const bind = () => bindManual({ B, PIMG: images.manual, spec: resolveSpec(doc.platform || 'ps1-pal', doc.specOverrides), coverPage: platform.manual.coverPage });
  bind();
  return { doc, B, bind, drawPage, paged, images };
}

window.rrManual = async function build(slug, rawDoc, opts = {}) {
  await fontsReady();
  const { B, bind } = await prepareManual(slug, rawDoc);
  const out = {}, notes = [];
  for (const mode of ['print', 'read']) {
    bind();
    const r = await buildManualPdf(mode, { B });
    if (r.error) notes.push(r.error); else out[`manual-${mode === 'print' ? 'print' : 'reading'}.pdf`] = b64(r.data);
  }
  // opts.booklet: the A5 booklet's pages as PNGs, which build-game makes into a CMYK PDF
  let booklet;
  if (opts.booklet) { bind(); const b = bookletPages(); booklet = { ...b, pages: b.pages.map(p => ({ right: p.right, png: p.png.split(',')[1] })) }; }
  return { files: out, notes, booklet };
};
/** Every page (with notes pages added, as printed) as a 300 dpi PNG: what `npm run snap` and `npm run diff` compare. */
window.rrManualPages = async function pages(slug, rawDoc) {
  await fontsReady();
  const { dims } = await import('../render/manual/state.js');
  const { bind } = await prepareManual(slug, rawDoc);
  bind();
  const [W, H] = dims(), K = 300 / 25.4, out = {};
  for (const [i, pg] of paged().entries()) {
    bind();
    const cv = document.createElement('canvas'); cv.width = Math.round(W * K); cv.height = Math.round(H * K);
    drawPage(cv.getContext('2d'), pg, i, K, false);
    out[`manual-${String(i + 1).padStart(2, '0')}.png`] = await new Promise(r => cv.toBlob(bl => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(bl); }, 'image/png'));
  }
  return out;
};
window.rrReady = true;

/** Draws every page (with notes pages added, as printed) with a recording context. */
window.rrAuditManual = async function audit(slug, rawDoc) {
  await fontsReady();
  const { recorder } = await import('./record.js');
  const { dims } = await import('../render/manual/state.js');
  const { B, bind } = await prepareManual(slug, rawDoc);
  bind();
  const [W, H] = dims(), pages = paged(), out = [];
  pages.forEach((pg, i) => {
    bind();
    const cv = document.createElement('canvas'); cv.width = Math.ceil(W); cv.height = Math.ceil(H);
    const r = recorder(cv.getContext('2d'));
    const over = drawPage(r.ctx, pg, i, 1, false);
    out.push({ index: i, type: pg.type, title: pg.title || '', over: !!over, texts: r.texts });
  });
  return { W, H, title: B.title, pages: out, spec: (await import('../render/manual/state.js')).PSPEC };
};
