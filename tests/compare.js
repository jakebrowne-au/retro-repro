// Compares two capture folders file by file.
//   PNG: every pixel must match exactly (and the 300 dpi pHYs chunk must be present).
//   PDF: byte-identical after removing the creation date and file ID.
//   settings.json: the new schema 3 file must hold the same settings as the old export, once migrated.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { migrate, coverSettings, manualSettings } from '../src/schema/migrate.js';
import { EX } from '../src/schema/cover-defaults.js';

const stripPdf = b => b.toString('latin1').replace(/\/CreationDate \(D:[^)]*\)/g, '').replace(/\/ID \[[^\]]*\]/g, '');
const dropIds = v => JSON.parse(JSON.stringify(v, (k, x) => (k === 'id' ? undefined : x)));

function comparePng(a, b, diffFile) {
  const A = PNG.sync.read(a), B = PNG.sync.read(b);
  if (A.width !== B.width || A.height !== B.height) return `size ${A.width}×${A.height} vs ${B.width}×${B.height}`;
  if (!b.includes(Buffer.from('pHYs'))) return 'missing the 300 dpi pHYs chunk';
  const diff = new PNG({ width: A.width, height: A.height });
  const n = pixelmatch(A.data, B.data, diff.data, A.width, A.height, { threshold: 0 });
  if (n) { fs.mkdirSync(path.dirname(diffFile), { recursive: true }); fs.writeFileSync(diffFile, PNG.sync.write(diff)); return `${n} pixels differ (diff image: ${diffFile})`; }
  return null;
}

function compareSettings(tool, a, b) {
  const oldDoc = migrate(JSON.parse(a.toString('utf8'))), newDoc = migrate(JSON.parse(b.toString('utf8')));
  if (newDoc.schema !== 3) return 'new export is not schema 3';
  const pick = d => (tool === 'cover' ? coverSettings(d, EX) : manualSettings(d));
  const x = JSON.stringify(dropIds(pick(oldDoc))), y = JSON.stringify(dropIds(pick(newDoc)));
  return x === y ? null : 'settings differ after migration';
}

/** @returns {{file:string, problem:string}[]} */
export function compareDirs(goldenDir, actualDir, diffDir) {
  const problems = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const g of walk(goldenDir)) {
    const rel = path.relative(goldenDir, g), act = path.join(actualDir, rel);
    if (!fs.existsSync(act)) { problems.push({ file: rel, problem: 'missing' }); continue; }
    const a = fs.readFileSync(g), b = fs.readFileSync(act);
    let p = null;
    if (rel.endsWith('.png')) p = comparePng(a, b, path.join(diffDir, rel));
    else if (rel.endsWith('.pdf')) p = stripPdf(a) === stripPdf(b) ? null : 'PDF content differs';
    else if (rel.endsWith('.json')) p = compareSettings(rel.split(path.sep)[0], a, b);
    if (p) problems.push({ file: rel, problem: p });
  }
  return problems;
}
