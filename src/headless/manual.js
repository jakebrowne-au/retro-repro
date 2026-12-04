// Headless manual renderer: the same page and PDF code as the manual maker's export buttons.
import { migrate, manualSettings } from '../schema/migrate.js';
import { getPlatform, resolveSpec } from '../platforms.js';
import { bindManual, uid } from '../render/manual/state.js';
import { drawPage, paged } from '../render/manual/pages.js';
import { buildManualPdf } from '../render/export/manual-pdf.js';
import { loadGameImages } from '../ui/games.js';
import { b64, fontsReady } from './common.js';

/** Binds a game's manual for drawing. Also used by the audit. */
export async function prepareManual(slug, rawDoc) {
  const doc = migrate(rawDoc);
  if (!doc.manual) throw new Error(`games/${slug} has no manual settings`);
  const B = manualSettings(doc);
  if (!Array.isArray(B.pages) || !B.pages.length) throw new Error('the manual has no pages');
  B.pages.forEach(p => { p.id = p.id || uid(); });
  const images = await loadGameImages(slug, doc);
  const platform = getPlatform(doc.platform || 'ps1-pal');
  const bind = () => bindManual({ B, PIMG: images.manual, spec: resolveSpec(doc.platform || 'ps1-pal', doc.specOverrides), coverPage: platform.manual.coverPage });
  bind();
  return { doc, B, bind, drawPage, paged };
}

window.rrManual = async function build(slug, rawDoc) {
  await fontsReady();
  const { B, bind } = await prepareManual(slug, rawDoc);
  const out = {}, notes = [];
  for (const mode of ['print', 'read']) {
    bind();
    const r = await buildManualPdf(mode, { B });
    if (r.error) notes.push(r.error); else out[`manual-${mode === 'print' ? 'print' : 'reading'}.pdf`] = b64(r.data);
  }
  return { files: out, notes };
};
window.rrReady = true;
