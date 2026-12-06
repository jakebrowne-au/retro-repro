// Builds an edition's art from its edit recipe, games/<slug>/recipe.json (format: docs/recipe.md).
//   npm run recipe -- <slug>                 build every output into games/<art>/art/
//   npm run recipe -- <slug> --only front    only outputs whose name contains "front"
//   npm run recipe -- <slug> --proof         also write out/recipe/<slug>/<output>-proof.png: the source with every
//                                            op's box drawn and labelled with its change id, to check boxes and to
//                                            show Jake on the desk what each change touches. Outputs that feed the
//                                            box (settings.json images.art / panel / discArt) also show the PAL frame
//                                            (logo box, PAL bar, feature row, disc furniture) and what the trim cuts off
//   npm run recipe -- <slug> --render        then render the box (npm run build:game, no PSDs)
//   npm run recipe -- <slug> --sheet         --proof --render, then one small contact sheet of everything:
//                                            out/recipe/<slug>/sheet.jpg (renders above, proofs below)
// An op whose `id` matches a change in games/<slug>/design.json marked "rejected" is skipped, so the change list on
// the desk drives the build.
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { execFileSync } from 'child_process';
import { HELPERS } from '../prep/lib/run.mjs';
import { frameFor, pieceOf } from './frame.mjs';
import { EX } from '../../src/schema/cover-defaults.js';

const args = process.argv.slice(2), slug = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--only');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null, wantSheet = args.includes('--sheet');
const wantProof = wantSheet || args.includes('--proof'), wantRender = wantSheet || args.includes('--render');
if (!slug) { console.error('usage: npm run recipe -- <slug> [--only <name>] [--proof]'); process.exit(1); }
const dir = path.join('games', slug), recipe = JSON.parse(fs.readFileSync(path.join(dir, 'recipe.json'), 'utf8'));
const A = path.join('games', recipe.art || slug, 'art') + '/';
const design = fs.existsSync(path.join(dir, 'design.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'design.json'), 'utf8')) : {};
const settings = fs.existsSync(path.join(dir, 'settings.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'settings.json'), 'utf8')) : null;
const rejected = new Set((design.changes || []).filter(c => c.status === 'rejected').map(c => c.id));

const mime = f => /\.png$/i.test(f) ? 'image/png' : /\.svg$/i.test(f) ? 'image/svg+xml' : 'image/jpeg';
const outputs = Object.entries(recipe.outputs).filter(([n]) => !only || n.includes(only) || recipe.outputs[n].always);
const built = new Set(Object.keys(recipe.outputs));
for (const [, spec] of outputs) for (const op of spec.ops || []) if (rejected.has(op.id)) op.skip = true;
// every file the outputs read: sources and image ops, except outputs built in this run (or earlier: read from disk)
const files = new Set(); for (const [, spec] of outputs) { files.add(spec.source); for (const op of spec.ops || []) { if (op.src) files.add(op.src); if (op.shape) files.add(op.shape.src); } }
const toLoad = [...files].filter(f => !(built.has(f) && outputs.some(([n]) => n === f)));
for (const f of toLoad) if (!fs.existsSync(A + f)) { console.error(`missing ${A + f}`); process.exit(1); }
const fonts = Object.entries(recipe.fonts || {}).flatMap(([family, list]) => [].concat(list).map(v => ({ family, weight: String(v.weight ?? 400), style: v.style || 'normal', data: 'data:font/woff2;base64,' + fs.readFileSync(v.file).toString('base64') })));

// the PAL frame for each output that feeds the box, in mm (scripts/recipe/frame.mjs)
const frames = {};
if (settings) {
  const P = (await import(`../../platforms/${settings.platform || 'ps1-pal'}/spec.js`)).default, im = settings.images || {};
  const S = { ...EX, ...settings.cover, pubLogo: !!im.pub, discPubLogo: !!(im.discPub || im.pub), discFpubLogo: !!(im.discFpub || im.fpub) && settings.cover?.discFpub !== false };
  for (const [name, spec] of outputs) { const piece = pieceOf(name, settings, spec.frame); if (piece && !spec.key) frames[name] = { piece, ...frameFor(piece, S, P) }; }
}
const b = await chromium.launch(), p = await b.newPage();
p.on('console', m => (m.type() === 'error' || m.text().startsWith('shape ')) && console.log('page:', m.text()));
await p.addScriptTag({ content: HELPERS });
await p.addScriptTag({ path: 'scripts/recipe/page.js' });
const data = Object.fromEntries(toLoad.map(f => [f, `data:${mime(f)};base64,` + fs.readFileSync(A + f).toString('base64')]));
const result = await p.evaluate(async ([data, outputs, fonts, wantProof, frames]) => {
  const ready = Promise.all(fonts.map(async f => { const ff = new FontFace(f.family, `url(${f.data})`, { weight: f.weight, style: f.style }); await ff.load(); document.fonts.add(ff); }));
  const imgs = {}; for (const [k, v] of Object.entries(data)) imgs[k] = await H.load(v);
  const out = {}, proofs = {}, info = {};
  for (const [name, spec] of outputs) {
    const r = await RECIPE.build(spec, imgs, ready);
    imgs[name] = r.canvas; out[name] = r.canvas.toDataURL('image/png'); info[name] = [r.canvas.width, r.canvas.height];
    if (wantProof && !spec.key) proofs[name] = RECIPE.proof(spec, imgs, r.crop, frames[name] && { ...frames[name], r }).toDataURL('image/jpeg', .85);
  }
  return { out, proofs, info };
}, [data, outputs, fonts, wantProof, frames]);
for (const [name, url] of Object.entries(result.out)) { fs.mkdirSync(path.dirname(A + name), { recursive: true }); fs.writeFileSync(A + name, Buffer.from(url.split(',')[1], 'base64')); console.log(`${A + name}  ${result.info[name].join(' x ')}`); }
for (const [name, url] of Object.entries(result.proofs)) { const f = path.join('out/recipe', slug, name.replace(/\//g, '-').replace(/\.png$/, '-proof.jpg')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f); }
if (rejected.size) console.log(`skipped (rejected on the desk): ${[...rejected].join(', ')}`);
await b.close();

if (wantRender) execFileSync(process.execPath, ['scripts/build-game.js', slug, '--no-psd'], { stdio: 'inherit' });
if (wantSheet) {
  // one image per round: the renders on top, the proofs underneath, each row 700 px tall, about 2000 px wide in all
  const renders = ['front', 'back', 'disc'].map(n => path.join('out', slug, n + '.png')).filter(f => fs.existsSync(f));
  const proofs = Object.keys(result.proofs).filter(n => frames[n]).map(n => path.join('out/recipe', slug, n.replace(/\//g, '-').replace(/\.png$/, '-proof.jpg')));
  const uri = f => `data:${mime(f)};base64,` + fs.readFileSync(f).toString('base64');
  const b2 = await chromium.launch(), p2 = await b2.newPage();
  const jpg = await p2.evaluate(async ([rows, title]) => {
    const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
    const ROW = 700, GAP = 20, LAB = 40, MAXW = 2000, sets = [];
    for (const r of rows) { const imgs = await Promise.all(r.map(load)); const w = imgs.reduce((a, i) => a + i.width * ROW / i.height + GAP, GAP), k = Math.min(1, MAXW / w); sets.push({ imgs, k, w: w * k }); }
    const c = document.createElement('canvas'); c.width = Math.ceil(Math.max(...sets.map(s => s.w))); c.height = LAB + sets.reduce((a, s) => a + ROW * s.k + GAP, GAP);
    const x = c.getContext('2d'); x.fillStyle = '#1b1b1d'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#eee'; x.font = '600 26px sans-serif'; x.fillText(title, GAP, 30);
    let y = LAB + GAP; for (const s of sets) { let px = GAP * s.k; for (const i of s.imgs) { const h = ROW * s.k, w = i.width * h / i.height; x.drawImage(i, px, y, w, h); px += w + GAP * s.k; } y += ROW * s.k + GAP; }
    return c.toDataURL('image/jpeg', .82);
  }, [[renders.map(uri), proofs.map(uri)].filter(r => r.length), `${slug} · ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`]);
  await b2.close();
  const f = path.join('out/recipe', slug, 'sheet.jpg'); fs.writeFileSync(f, Buffer.from(jpg.split(',')[1], 'base64')); console.log(`sheet: ${f}`);
}
