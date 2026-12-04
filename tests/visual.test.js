// Visual regression test: drives the refactored editors through every scenario in tests/harness.js and
// compares each export with the same export from the original prototypes (legacy/), pixel for pixel.
// The golden captures are made on this machine on first run (rendering differs slightly between
// operating systems), so they always compare like with like. `npm run test:golden` rebuilds them.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { capture } from './harness.js';
import { compareDirs } from './compare.js';
import { LEGACY_SPEC } from './legacy-spec.js';

const here = path.dirname(new URL(import.meta.url).pathname);
const golden = path.join(here, 'golden'), actual = path.join(here, 'output', 'actual'), diffs = path.join(here, 'output', 'diff');
let server, base;

before(async () => {
  if (!fs.existsSync(golden)) {
    console.log('No golden captures yet: rendering them from legacy/ first.');
    const errs = await capture('legacy', golden);
    assert.deepEqual(errs, {}, 'the original prototypes threw errors');
  }
  server = await createServer({ root: path.join(here, '..'), logLevel: 'error', server: { port: 0, host: '127.0.0.1' } });
  await server.listen();
  const addr = server.httpServer.address();
  base = `http://127.0.0.1:${addr.port}`;
});
after(async () => { await server?.close(); });

test('refactored editors reproduce every original export exactly', { timeout: 900000 }, async () => {
  fs.rmSync(path.join(here, 'output'), { recursive: true, force: true });
  const errs = await capture('new', actual, base);
  assert.deepEqual(errs, {}, 'the refactored editors threw errors');
  const problems = compareDirs(golden, actual, diffs);
  assert.deepEqual(problems, [], problems.map(p => `${p.file}: ${p.problem}`).join('\n'));
});

// The batch build (npm run build:game) runs the same code headless. Built from a fixture copy of the original
// Harmful Park settings (tests/fixtures/games/, no art), its output must match the prototype's exports exactly.
test('batch build matches the original exports', { timeout: 600000 }, () => {
  const out = path.join(here, 'output', 'build');
  execFileSync(process.execPath, [path.join(here, '..', 'scripts/build-game.js'), 'harmful-park', '--no-psd', `--out=${out}`], { stdio: 'inherit', env: { ...process.env, RR_SPEC_OVERRIDES: JSON.stringify(LEGACY_SPEC), RR_GAMES_DIR: path.join(here, 'fixtures', 'games') } });
  const dir = path.join(out, 'harmful-park');
  const pairs = [['cover/harmful-park/back.png', 'back.png'], ['cover/harmful-park/front.png', 'front.png'], ['cover/harmful-park/disc.png', 'disc.png'],
    ['cover/harmful-park/sheet.png', 'cover-sheet-A4.png'], ['manual/example/print.pdf', 'manual-print.pdf'], ['manual/example/reading.pdf', 'manual-reading.pdf']];
  const strip = b => b.toString('latin1').replace(/\/CreationDate \(D:[^)]*\)/g, '').replace(/\/ID \[[^\]]*\]/g, '');
  const problems = [];
  for (const [g, b] of pairs) {
    const A = fs.readFileSync(path.join(golden, g)), B = fs.readFileSync(path.join(dir, b));
    if (b.endsWith('.pdf')) { if (strip(A) !== strip(B)) problems.push(`${b}: PDF content differs`); continue; }
    const a = PNG.sync.read(A), c = PNG.sync.read(B);
    if (a.width !== c.width || a.height !== c.height) { problems.push(`${b}: size differs`); continue; }
    const n = pixelmatch(a.data, c.data, null, a.width, a.height, { threshold: 0 });
    if (n) problems.push(`${b}: ${n} pixels differ`);
  }
  assert.deepEqual(problems, [], problems.join('\n'));
});
