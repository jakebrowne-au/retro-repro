// How sharply every image prints where it is used: draws a game's cover pieces and manual pages at 1 unit = 1 mm with
// the recording context (src/headless/record.js), and compares each image's source pixels with its printed size.
// The same code as the build, so the numbers match what goes to print.
import { prepareCover } from '../../headless/cover.js';
import { prepareManual } from '../../headless/manual.js';
import { fontsReady } from '../../headless/common.js';
import { recorder } from '../../headless/record.js';
import { migrate } from '../../schema/migrate.js';
import { dims } from '../../render/manual/state.js';
import { listPieces } from '../gallery/render.js';

/** The path an image element was loaded from, relative to the game folder, or under assets/ for shared files. */
function pathOf(el, slug) {
  const s = el?.__src || el?.currentSrc || el?.src;
  if (!s) return null;
  const u = decodeURIComponent(new URL(s, location.href).pathname), pre = `/games/${slug}/`;
  return u.startsWith(pre) ? u.slice(pre.length) : u.replace(/^\//, '');
}

/** [{ piece, slot, path, natural: [w, h], used: [w, h], mm: [w, h], dpi }] for one game, one row per draw. */
export async function measure(slug) {
  await fontsReady();
  const raw = await (await fetch(`/api/games/${slug}`)).json(), doc = migrate(raw), rows = [], label = new Map();
  const reg = (el, slot) => { if (el && typeof el === 'object' && !label.has(el)) label.set(el, slot); };
  const keyed = (cv, from, slot) => { if (cv && from) { cv.__src = from.src; reg(cv, slot); } };
  const collect = (piece, images) => {
    for (const d of images) {
      const slot = label.get(d.img); if (!slot) continue; // patterns and other drawn-in-code canvases
      rows.push({ piece, slot, path: pathOf(d.img, slug), natural: [d.img.naturalWidth || d.img.width, d.img.naturalHeight || d.img.height],
        used: [Math.round(d.sw), Math.round(d.sh)], mm: [+d.mmW.toFixed(1), +d.mmH.toFixed(1)], dpi: d.dpi });
    }
  };
  if (doc.cover) {
    const p = await prepareCover(slug, raw);
    for (const [k, v] of Object.entries(p.IMG)) if (Array.isArray(v)) v.forEach((el, i) => reg(el, `${k} ${i + 1}`)); else if (!/K$/.test(k)) reg(v, k);
    keyed(p.IMG.chK, p.IMG.ch, 'ch (keyed)'); keyed(p.IMG.tlK, p.IMG.tlogo, 'tlogo (keyed)');
    for (const [id, o] of Object.entries(p.LIMG || {})) { reg(o.img, `layer ${id}`); keyed(o.keyed, o.img, `layer ${id} (keyed)`); }
    for (const x of (await listPieces(slug)).filter(x => x.group === 'Cover' && p.DRAW[x.id])) {
      p.bind();
      const cv = document.createElement('canvas'); cv.width = Math.ceil(x.size[0]); cv.height = Math.ceil(x.size[1]);
      const r = recorder(cv.getContext('2d'));
      try { p.DRAW[x.id](r.ctx, 1, 0, false); } catch (e) { rows.push({ piece: x.label, error: e.message }); }
      collect(x.label, r.images);
    }
  }
  if (doc.manual?.pages?.length) {
    const m = await prepareManual(slug, raw);
    for (const [k, v] of Object.entries(m.images.manual)) reg(v, `manual ${k}`);
    m.bind();
    const [W, H] = dims();
    m.paged().forEach((pg, i) => {
      m.bind();
      const cv = document.createElement('canvas'); cv.width = Math.ceil(W); cv.height = Math.ceil(H);
      const r = recorder(cv.getContext('2d'));
      try { m.drawPage(r.ctx, pg, i, 1, false); } catch (e) { rows.push({ piece: `Manual page ${i + 1}`, error: e.message }); }
      collect(i === 0 ? 'Manual cover' : `Manual page ${i + 1}`, r.images);
    });
  }
  return rows;
}
