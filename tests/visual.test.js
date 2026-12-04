// Visual regression test: drives the refactored editors through every scenario in tests/harness.js and
// compares each export with the same export from the original prototypes (legacy/), pixel for pixel.
// The golden captures are made on this machine on first run (rendering differs slightly between
// operating systems), so they always compare like with like. `npm run test:golden` rebuilds them.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { capture } from './harness.js';
import { compareDirs } from './compare.js';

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
