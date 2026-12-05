// Gallery: renders every game in games/ (front, back with spines, disc and each manual page) with the same code as
// the build, so what you see here is what prints. Art comes from games/<slug>/art/ and assets/logos/ as usual.
import { prepareCover } from '../../headless/cover.js';
import { prepareManual } from '../../headless/manual.js';
import { fontsReady } from '../../headless/common.js';
import { createCoverExporters } from '../../render/export/sheet.js';
import { dims } from '../../render/manual/state.js';

const main = document.getElementById('main'), nav = document.getElementById('nav'), zoom = document.getElementById('zoom');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const url = cv => new Promise(r => cv.toBlob(b => r(URL.createObjectURL(b)), 'image/png'));
const fig = (src, cap, cls = '') => `<figure class="${cls}"><img src="${src}" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`;

document.getElementById('size').addEventListener('input', e => document.documentElement.style.setProperty('--h', e.target.value + 'px'));
main.addEventListener('click', e => { if (e.target.tagName === 'IMG') { zoom.querySelector('img').src = e.target.src; zoom.showModal(); } });
zoom.addEventListener('click', () => zoom.close());

async function coverPieces(slug, doc) {
  const { DRAW, bind } = await prepareCover(slug, doc);
  const { piece } = createCoverExporters(DRAW), out = {};
  for (const id of ['front', 'back', 'disc']) { bind(); out[id] = await url(piece(id, id === 'disc' ? 1 : 0)); }
  // cover.discVariants: [{ name, cover: {…}, images: {…} }] are alternative discs to compare, drawn over the same game.
  out.variants = [];
  for (const v of doc.cover.discVariants || []) {
    const d2 = structuredClone(doc); Object.assign(d2.cover, v.cover || {}); Object.assign(d2.images, v.images || {}); delete d2.cover.discVariants;
    const p2 = await prepareCover(slug, d2), x2 = createCoverExporters(p2.DRAW); p2.bind();
    out.variants.push({ name: v.name || 'Variant', src: await url(x2.piece('disc', 1)) });
  }
  return out;
}

async function manualPages(slug, doc) {
  const { bind, drawPage, paged } = await prepareManual(slug, doc);
  bind();
  const [W, H] = dims(), K = 6, out = [];
  const pages = paged();
  for (const [i, pg] of pages.entries()) {
    bind();
    const cv = document.createElement('canvas'); cv.width = Math.round(W * K); cv.height = Math.round(H * K);
    drawPage(cv.getContext('2d'), pg, i, K, false);
    out.push({ src: await url(cv), cap: `${i + 1}. ${pg.title || pg.type}` });
  }
  return out;
}

await fontsReady();
const games = await (await fetch('/api/games')).json();
main.innerHTML = '';
nav.innerHTML = games.map(g => `<a href="#${esc(g.slug)}">${esc(g.title || g.slug)}</a>`).join('');
// One game at a time: the renderers share bound state.
for (const g of games) {
  const sec = document.createElement('section'); sec.id = g.slug;
  sec.innerHTML = `<h2>${esc(g.title || g.slug)}</h2><p class="meta">games/${esc(g.slug)} · ${esc(g.platform || '')}</p><p class="status">Rendering…</p>`;
  main.append(sec);
  let html = '';
  try {
    const doc = await (await fetch(`/api/games/${g.slug}`)).json();
    if (doc.cover) {
      const c = await coverPieces(g.slug, doc);
      html += `<h3>Cover</h3><div class="row">${fig(c.front, 'Front')}${fig(c.back, 'Back with spines')}${fig(c.disc, 'Disc', 'disc')}</div>`;
      if (c.variants.length) html += `<h3>Disc variations</h3><div class="row">${c.variants.map(v => fig(v.src, v.name, 'disc')).join('')}</div>`;
    }
    if (doc.manual) {
      const p = await manualPages(g.slug, doc);
      html += `<h3>Manual</h3><div class="row pages">${p.map(x => fig(x.src, x.cap)).join('')}</div>`;
    }
  } catch (e) { html += `<p class="err">Could not render: ${esc(e.message)}</p>`; console.error(e); }
  sec.querySelector('.status').outerHTML = html || '<p class="status">Nothing to show yet.</p>';
}
