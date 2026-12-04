// npm run measure -- <scan.png|jpg> [more scans…] --width <mm> [--region x,y,w,h] [--min 0.5] [--json] [--save]
//
// Measures reference scans of real inserts. For each scan it:
//   - finds the insert on the scanner background and reports its size in pixels and the scan's dpi
//     (from the known insert width you give with --width, in mm);
//   - reports skew, so you can rescan if the insert sat crooked;
//   - finds strong straight vertical and horizontal edges inside the insert (folds, panel edges, box
//     edges, bands) and prints their positions in mm from the left and top trim.
// Give two or more scans of the same kind of insert and it matches the edges across them and shows
// the spread, which tells you how much to trust a number. --region limits the edge search to an area
// of the insert (in mm from its top left), e.g. --region 0,0,13,122 for the left spine.
// --save writes reference/<platform>/measurements.json when the scans live in reference/<platform>/.
// For one-off points, open tools/measure.html in `npm run dev` and click on the scan instead.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import jpeg from 'jpeg-js';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const files = args.filter((a, i) => !a.startsWith('--') && !['--width', '--region', '--min', '--platform'].includes(args[i - 1]));
const width = parseFloat(opt('--width'));
const minStrength = parseFloat(opt('--min') || '0.5');
const region = opt('--region') ? opt('--region').split(',').map(Number) : null;
const asJson = args.includes('--json');
if (!files.length || !(width > 0)) {
  console.error('Usage: npm run measure -- <scan> [scan…] --width <insert width in mm> [--region x,y,w,h] [--json] [--save]');
  process.exit(1);
}

function load(file) {
  const buf = fs.readFileSync(file);
  const img = /\.png$/i.test(file) ? PNG.sync.read(buf) : jpeg.decode(buf, { useTArray: true, maxMemoryUsageInMB: 2048 });
  const { width: w, height: h, data } = img, L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = 0.299 * data[4 * i] + 0.587 * data[4 * i + 1] + 0.114 * data[4 * i + 2];
  return { w, h, L };
}

// The insert is everything that differs from the scanner background (taken from the image border).
function findInsert({ w, h, L }) {
  const border = [];
  for (let x = 0; x < w; x += 4) border.push(L[x], L[(h - 1) * w + x]);
  for (let y = 0; y < h; y += 4) border.push(L[y * w], L[y * w + w - 1]);
  border.sort((a, b) => a - b);
  const bg = border[border.length >> 1], thr = 28;
  const isInk = (x, y) => Math.abs(L[y * w + x] - bg) > thr;
  const colFrac = new Float32Array(w), rowFrac = new Float32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isInk(x, y)) { colFrac[x] += 1 / h; rowFrac[y] += 1 / w; }
  const span = (f, n) => { let a = 0, b = n - 1; while (a < n && f[a] < 0.2) a++; while (b > a && f[b] < 0.2) b--; return [a, b + 1]; };
  // Columns/rows that are mostly ink. The insert's own pale areas can dip below, so take the outer span.
  const [x0, x1] = span(colFrac, w), [y0, y1] = span(rowFrac, h);
  // Skew from the left edge: first ink pixel per row, fitted to a line.
  const pts = [];
  for (let y = y0 + Math.round((y1 - y0) * 0.1); y < y1 - (y1 - y0) * 0.1; y += 4) {
    let x = Math.max(0, x0 - 20); while (x < x0 + (x1 - x0) * 0.2 && !isInk(x, y)) x++;
    pts.push([y, x]);
  }
  const n = pts.length, my = pts.reduce((s, p) => s + p[0], 0) / n, mx = pts.reduce((s, p) => s + p[1], 0) / n;
  const slope = pts.reduce((s, p) => s + (p[0] - my) * (p[1] - mx), 0) / (pts.reduce((s, p) => s + (p[0] - my) ** 2, 0) || 1);
  return { x0, y0, x1, y1, bg, skewDeg: (Math.atan(slope) * 180) / Math.PI };
}

// Edge strength per column (vertical edges) or row (horizontal edges): the share of pixels along that
// line with a strong step to the next column or row. A fold or panel edge scores near 1.
// Positions are pixel boundaries: a step between pixel a and a+1 sits at a+1.
function edges({ w, h, L }, box, axis, pxmm) {
  const [ax0, ay0, ax1, ay1] = box, out = [];
  // Compare pixels about 0.15 mm apart, so soft edges in high-resolution scans still count as steps.
  const st = Math.max(1, Math.round(pxmm * 0.15));
  const lenA = axis === 'v' ? ax1 - ax0 : ay1 - ay0, lenB = axis === 'v' ? ay1 - ay0 : ax1 - ax0;
  const prof = new Float32Array(lenA);
  for (let a = 1; a < lenA - 1; a++) {
    let hits = 0, n = 0;
    for (let b = 0; b < lenB; b += 2) {
      const [x, y] = axis === 'v' ? [ax0 + a, ay0 + b] : [ax0 + b, ay0 + a];
      const d = axis === 'v' ? L[y * w + Math.min(w - 1, x + st)] - L[y * w + x] : L[Math.min(h - 1, y + st) * w + x] - L[y * w + x];
      if (Math.abs(d) > 40) hits++; n++;
    }
    prof[a] = hits / n;
  }
  const win = Math.max(2, Math.round(pxmm * 0.4));
  for (let a = 2; a < lenA - 2; a++) {
    if (prof[a] < minStrength) continue;
    let peak = true; for (let j = Math.max(0, a - win); j <= Math.min(lenA - 1, a + win); j++) if (prof[j] > prof[a] || (prof[j] === prof[a] && j < a)) { peak = false; break; }
    if (peak) out.push({ mm: +((a + st / 2 + 0.5 + (axis === 'v' ? ax0 - box.ox : ay0 - box.oy)) / pxmm).toFixed(2), strength: +prof[a].toFixed(2) });
  }
  return out;
}

const results = files.map(file => {
  const img = load(file), ins = findInsert(img);
  const pxW = ins.x1 - ins.x0, pxmm = pxW / width;
  let box = [ins.x0, ins.y0, ins.x1, ins.y1];
  // Leave a small margin so the insert's own outline doesn't count as an edge.
  const m = Math.round(pxmm * 0.3);
  box = [box[0] + m, box[1] + m, box[2] - m, box[3] - m];
  if (region) {
    const [rx, ry, rw, rh] = region;
    box = [ins.x0 + Math.round(rx * pxmm), ins.y0 + Math.round(ry * pxmm), ins.x0 + Math.round((rx + rw) * pxmm), ins.y0 + Math.round((ry + rh) * pxmm)];
  }
  box.ox = ins.x0; box.oy = ins.y0;
  return {
    file: path.relative(process.cwd(), file),
    pixels: [pxW, ins.y1 - ins.y0],
    dpi: +(pxmm * 25.4).toFixed(1),
    size: [width, +((ins.y1 - ins.y0) / pxmm).toFixed(2)],
    skewDeg: +ins.skewDeg.toFixed(2),
    vertical: edges(img, box, 'v', pxmm),
    horizontal: edges(img, box, 'h', pxmm),
  };
});

// Match edges across scans (within 0.6 mm) and report mean and spread.
function combine(key) {
  const all = results.flatMap((r, i) => r[key].map(e => ({ ...e, scan: i }))).sort((a, b) => a.mm - b.mm), groups = [];
  for (const e of all) { const g = groups[groups.length - 1]; if (g && e.mm - g[g.length - 1].mm < 0.6 && !g.some(x => x.scan === e.scan)) g.push(e); else groups.push([e]); }
  return groups.map(g => {
    const v = g.map(e => e.mm), mean = v.reduce((s, x) => s + x, 0) / v.length;
    return { mm: +mean.toFixed(2), spread: +(Math.max(...v) - Math.min(...v)).toFixed(2), seenIn: g.length, of: results.length, strength: +Math.max(...g.map(e => e.strength)).toFixed(2) };
  });
}
const summary = { width, region, height: results.length ? +(results.reduce((s, r) => s + r.size[1], 0) / results.length).toFixed(2) : null, vertical: combine('vertical'), horizontal: combine('horizontal') };

if (asJson) console.log(JSON.stringify({ scans: results, summary }, null, 2));
else {
  for (const r of results) {
    console.log(`${r.file}: ${r.pixels[0]} × ${r.pixels[1]} px, ${r.dpi} dpi, insert ${r.size[0]} × ${r.size[1]} mm, skew ${r.skewDeg}°${Math.abs(r.skewDeg) > 0.3 ? '  (over 0.3°: rescan straighter for accurate numbers)' : ''}`);
  }
  const table = (title, rows, from) => {
    console.log(`\n${title} (mm from the ${from}${region ? ` of the insert; region ${region.join(',')}` : ''})`);
    if (!rows.length) return console.log('  none found (try --min 0.3)');
    console.log('      mm   spread  scans  strength');
    for (const e of rows) console.log(`  ${e.mm.toFixed(2).padStart(7)}  ${results.length > 1 ? e.spread.toFixed(2).padStart(6) : '     –'}  ${`${e.seenIn}/${e.of}`.padStart(5)}  ${e.strength.toFixed(2).padStart(8)}`);
  };
  table('Vertical edges', summary.vertical, 'left trim');
  table('Horizontal edges', summary.horizontal, 'top trim');
  console.log('\nEdges seen in every scan with a small spread are the ones to trust.');
}

if (args.includes('--save')) {
  const m = path.resolve(files[0]).match(/reference[\/\\]([^\/\\]+)[\/\\]/);
  const platform = opt('--platform') || (m && m[1]);
  if (!platform) { console.error('--save needs the scans in reference/<platform>/ or --platform <id>'); process.exit(1); }
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
  const out = path.join(root, 'reference', platform, 'measurements.json');
  const prev = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
  const label = opt('--label') || (region ? `region ${region.join(',')}` : 'whole insert');
  prev[label] = { measured: new Date().toISOString().slice(0, 10), scans: results.map(r => r.file), ...summary };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(prev, null, 2) + '\n');
  console.log(`Saved under "${label}" in ${path.relative(process.cwd(), out)}`);
}
