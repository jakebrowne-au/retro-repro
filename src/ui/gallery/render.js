// Live rendering for the viewer: the same code as the build, one game at a time (the renderers share bound state), with
// the results kept as object URLs so flicking back and forth costs nothing. Piece ids match the files `npm run snap`
// and `npm run build:game` write (front, back, disc, disc-1…, inside, manual-01…), so built, approved and live images
// line up.
import { prepareCover } from '../../headless/cover.js';
import { prepareManual } from '../../headless/manual.js';
import { fontsReady } from '../../headless/common.js';
import { createCoverExporters } from '../../render/export/sheet.js';
import { dims } from '../../render/manual/state.js';
import { migrate, coverSettings } from '../../schema/migrate.js';
import { EX } from '../../schema/cover-defaults.js';
import { getPlatform, resolveSpec } from '../../platforms.js';
import { dim, bindCover } from '../../render/cover/state.js';

const K = 300 / 25.4;
const url = cv => new Promise(r => cv.toBlob(b => r(URL.createObjectURL(b)), 'image/png'));
let queue = Promise.resolve();
const serial = fn => (queue = queue.then(fn, fn)); // one render at a time
const docs = new Map(), covers = new Map(), manuals = new Map();

export async function loadDoc(slug) {
  if (!docs.has(slug)) docs.set(slug, fetch(`/api/games/${slug}`).then(r => r.json()));
  return docs.get(slug);
}

/** The pieces a game has, without rendering: from the platform's piece list, the disc variants and the manual pages. */
export async function listPieces(slug) {
  const raw = await loadDoc(slug), doc = migrate(raw), out = [];
  if (doc.cover) {
    const S = coverSettings(doc, EX), platform = getPlatform(doc.platform || 'ps1-pal'), spec = resolveSpec(doc.platform || 'ps1-pal', doc.specOverrides);
    bindCover({ S, IMG: {}, spec });
    const list = platform.pieces ? platform.pieces(S) : ['front', 'back', 'disc'].map(id => ({ id, label: id, kind: id === 'disc' ? 'disc' : 'rect', bleed: id === 'disc' ? 1 : 0 }));
    for (const p of list) out.push({ ...p, group: 'Cover', size: dim(p.id), spec, sp: parseFloat(S.sp) || spec.case.sp });
    const disc = list.find(p => p.kind === 'disc');
    (doc.cover.discVariants || []).forEach((v, i) => out.push({ ...disc, id: `disc-${i + 1}`, label: v.name || `Disc variant ${i + 1}`, group: 'Disc variations', size: [118, 118], spec }));
  }
  if (doc.manual?.pages?.length) {
    // Notes pages are added to make a multiple of four, as paged() in src/render/manual/pages.js does.
    const n = Math.ceil(doc.manual.pages.length / 4) * 4;
    const spec = resolveSpec(doc.platform || 'ps1-pal', doc.specOverrides), pw = parseFloat(doc.manual.pw) || spec.manual?.pw || 119, ph = parseFloat(doc.manual.ph) || spec.manual?.ph || 119;
    for (let i = 0; i < n; i++) out.push({ id: `manual-${String(i + 1).padStart(2, '0')}`, label: i === 0 ? 'Manual cover' : `Page ${i + 1}`, kind: 'page', bleed: 0, group: 'Manual', size: [pw, ph], spec, page: i });
  }
  return out;
}

/** Renders a game's cover pieces (and disc variants): { front: url, back: url, … }. */
export function renderCover(slug) {
  if (!covers.has(slug)) covers.set(slug, serial(async () => {
    await fontsReady();
    const raw = await loadDoc(slug), doc = migrate(raw);
    if (!doc.cover) return {};
    const out = {}, list = await listPieces(slug);
    const p = await prepareCover(slug, raw), { piece } = createCoverExporters(p.DRAW);
    for (const x of list.filter(x => x.group === 'Cover')) { p.bind(); out[x.id] = await url(piece(x.id, x.bleed)); }
    for (const [i, v] of (doc.cover.discVariants || []).entries()) {
      const d2 = structuredClone(raw); Object.assign(d2.cover, v.cover || {}); Object.assign(d2.images, v.images || {}); delete d2.cover.discVariants;
      const p2 = await prepareCover(slug, d2); p2.bind();
      out[`disc-${i + 1}`] = await url(createCoverExporters(p2.DRAW).piece('disc', 1));
    }
    return out;
  }));
  return covers.get(slug);
}

/** Renders every manual page at 300 dpi: { 'manual-01': url, … }. */
export function renderManual(slug) {
  if (!manuals.has(slug)) manuals.set(slug, serial(async () => {
    await fontsReady();
    const raw = await loadDoc(slug);
    if (!raw.manual) return {};
    const { bind, drawPage, paged } = await prepareManual(slug, raw);
    bind();
    const [W, H] = dims(), out = {};
    for (const [i, pg] of paged().entries()) {
      bind();
      const cv = document.createElement('canvas'); cv.width = Math.round(W * K); cv.height = Math.round(H * K);
      drawPage(cv.getContext('2d'), pg, i, K, false);
      out[`manual-${String(i + 1).padStart(2, '0')}`] = await url(cv);
    }
    return out;
  }));
  return manuals.get(slug);
}

/** Live image for one piece. */
export async function livePiece(slug, id) {
  const set = id.startsWith('manual-') ? await renderManual(slug) : await renderCover(slug);
  return set[id] || null;
}

/** Forget a game's renders (after its settings change). */
export function forget(slug) { docs.delete(slug); covers.delete(slug); manuals.delete(slug); }
