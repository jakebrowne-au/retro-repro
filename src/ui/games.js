// "Game folder" row in both editors. Only shown under the dev server (npm run dev), which exposes
// games/<slug>/ through /api/games. Opening a game loads its settings.json and every image it names;
// saving writes this editor's part (cover or manual) back into settings.json, leaving the other part alone.
import { migrate, IMAGE_KEYS } from '../schema/migrate.js';

const $ = id => document.getElementById(id);

function loadUrl(url) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('could not load ' + url)); im.src = url; });
}

/** Loads every image a game file names, as { cover: {...IMG slots}, manual: {...PIMG keys}, layers: {...free-layout images} }. Missing files are skipped. */
export async function loadGameImages(slug, doc, base = '/games/') {
  const im = doc.images || {}, url = p => `${base}${encodeURIComponent(slug)}/${p.split('/').map(encodeURIComponent).join('/')}`;
  const one = async p => { if (!p) return null; try { return await loadUrl(url(p)); } catch { console.warn('missing image', p); return null; } };
  const cover = {}, manual = {}, layers = {};
  for (const k of IMAGE_KEYS.cover) { const i = await one(im[k]); if (i) cover[k] = i; }
  for (const k of IMAGE_KEYS.coverLists) cover[k] = (await Promise.all((im[k] || []).map(one))).filter(Boolean);
  const m = im.manual || {};
  for (const k of IMAGE_KEYS.manual) { const i = await one(m[k]); if (i) manual[k] = i; }
  // Page pictures: { "<page id>": "art/x.png", "<page id>:s1": ..., "<page id>:0": ... } as in the editor.
  for (const [k, p] of Object.entries(m.pages || {})) { const i = await one(p); if (i) manual[k] = i; }
  // Free-layout image layers: { "<layer id>": "art/x.png" }.
  for (const [id, p] of Object.entries(im.layers || {})) { const i = await one(p); if (i) layers[id] = i; }
  return { cover, manual, layers };
}

export async function gamesPanel({ part, status, get, set }) {
  let list;
  try { const r = await fetch('/api/games'); if (!r.ok) return; list = await r.json(); } catch { return; }
  const row = $('gameRow'), sel = $('gameSel');
  if (!row || !sel) return;
  sel.textContent = '';
  for (const g of list) { const o = document.createElement('option'); o.value = g.slug; o.textContent = g.title ? `${g.title} (${g.slug})` : g.slug; sel.appendChild(o); }
  row.hidden = false;
  $('gameOpen').onclick = async () => {
    try {
      const r = await fetch(`/api/games/${encodeURIComponent(sel.value)}`);
      if (!r.ok) throw new Error((await r.json()).error || r.statusText);
      const doc = migrate(await r.json());
      if (!doc[part]) throw new Error(`it has no ${part} settings yet`);
      await set(doc, await loadGameImages(sel.value, doc));
      status.textContent = `Opened games/${sel.value}.`;
    } catch (err) { status.textContent = `Could not open that game (${err.message}).`; }
  };
  $('gameSave').onclick = async () => {
    try {
      const r = await fetch(`/api/games/${encodeURIComponent(sel.value)}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ part, ...get() }) });
      if (!r.ok) throw new Error((await r.json()).error || r.statusText);
      status.textContent = `Saved the ${part} settings to games/${sel.value}/settings.json. Images stay as listed in that file.`;
    } catch (err) { status.textContent = `Could not save (${err.message}).`; }
  };
}
