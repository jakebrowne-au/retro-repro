// npm run check -- <slug…|--all> [--no-diff]
//
// Every technical check for a game in one go, with one report: the packaging audit, the copy lint, and (when the game
// has an approved baseline from `npm run snap`) the diff against it. Writes out/<slug>/report.md and prints a short
// summary per game. Accepted audit findings (see scripts/audit.js) are listed but don't fail.
//
// Exit code 1 when any game has an audit failure, copy to fix, or a piece that changed since it was approved.
// What it can't judge (does the design work?) is still a person's call: the report only says it is technically ready.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { listSlugs, root } from './lib/headless.js';

const args = process.argv.slice(2), noDiff = args.includes('--no-diff');
const slugs = args.includes('--all') ? listSlugs() : args.filter(a => !a.startsWith('--'));
if (!slugs.length) { console.error('Usage: npm run check -- <slug…|--all> [--no-diff]'); process.exit(1); }

const node = (script, ...a) => spawnSync(process.execPath, [path.join(root, 'scripts', script), ...a], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
const json = r => { try { return JSON.parse(r.stdout); } catch { return null; } };

let bad = 0;
for (const slug of slugs) {
  const audit = json(node('audit.js', slug, '--json'));
  const lint = json(node('lint-copy.js', slug, '--json'));
  let diff = null;
  if (!noDiff && fs.existsSync(path.join(root, 'out', 'approved', slug, 'manifest.json'))) {
    node('snap.mjs', 'diff', slug, '--quiet');
    try { diff = JSON.parse(fs.readFileSync(path.join(root, 'out', 'diff', 'report.json'), 'utf8')).games[slug] || null; } catch { diff = null; }
  }

  const F = audit?.findings || [];
  const fails = F.filter(f => f.level === 'error'), warns = F.filter(f => f.level === 'warning'), acc = F.filter(f => f.level === 'accepted');
  const copy = lint?.findings || [];
  const moved = diff?.pieces ? Object.entries(diff.pieces).filter(([, p]) => p.status !== 'same') : [];
  const problems = (audit ? fails.length : 1) + (lint ? copy.length : 1) + moved.length + (diff?.error ? 1 : 0);
  if (problems) bad++;

  const L = [`# Check: ${slug}`, '', `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. ${problems ? `**${problems} to fix before printing.**` : '**Technically ready**: nothing fails. The design itself is still a person’s call.'}`, ''];
  L.push('## Audit', '');
  if (!audit) L.push('- Could not run the audit:', '', '```', (node('audit.js', slug).stderr || '').trim().slice(0, 2000), '```');
  else {
    L.push(`${fails.length} failed, ${warns.length} warnings, ${acc.length} accepted.`, '');
    for (const f of fails) L.push(`- **FAIL** ${f.piece} · ${f.check}: ${f.message}`);
    for (const f of warns) L.push(`- warn ${f.piece} · ${f.check}: ${f.message}`);
    for (const f of acc) L.push(`- accepted ${f.piece} · ${f.check}: ${f.message} (${f.why})`);
  }
  L.push('', '## Copy', '');
  if (!lint) L.push('- Could not run the copy lint.');
  else if (!copy.length) L.push('House style: nothing to fix.');
  else for (const f of copy) L.push(`- ${f.fixable ? 'fixable' : 'check'} ${f.where}: ${f.message}: “${f.text}”`);
  L.push('', '## Changes since approved', '');
  if (noDiff) L.push('Not checked (--no-diff).');
  else if (!diff) L.push(`No approved baseline. When Jake is happy with the game: \`npm run snap -- ${slug}\`.`);
  else if (diff.error) L.push(`Could not render: ${diff.error}`);
  else if (!moved.length) L.push(`All ${Object.keys(diff.pieces).length} pieces match the baseline approved on ${diff.approved.slice(0, 10)}.`);
  else {
    L.push(`${moved.length} piece${moved.length > 1 ? 's' : ''} changed since ${diff.approved.slice(0, 10)}. Diff images in \`out/diff/${slug}/\`; if the change is wanted, \`npm run snap -- ${slug}\`.`, '');
    for (const [name, p] of moved) L.push(`- ${p.status} ${name}${p.pixels ? `: ${p.pixels.toLocaleString('en-AU')} px (${(p.share * 100).toFixed(2)}%)` : ''}${p.size ? `: ${p.size}` : ''}`);
  }
  fs.mkdirSync(path.join(root, 'out', slug), { recursive: true });
  fs.writeFileSync(path.join(root, 'out', slug, 'report.md'), L.join('\n') + '\n');

  const bits = [audit ? `audit ${fails.length ? `${fails.length} FAIL` : 'ok'}${warns.length ? `, ${warns.length} warn` : ''}${acc.length ? `, ${acc.length} accepted` : ''}` : 'audit could not run',
    lint ? `copy ${copy.length ? `${copy.length} to fix` : 'ok'}` : 'copy lint could not run',
    noDiff ? null : !diff ? 'not approved yet' : moved.length ? `${moved.length} changed since approved` : 'as approved'].filter(Boolean);
  console.log(`${problems ? '✗' : '✓'} ${slug.padEnd(24)} ${bits.join(' · ')}`);
  for (const f of fails) console.log(`    FAIL ${f.piece} · ${f.check}: ${f.message}`);
  for (const [name, p] of moved) console.log(`    ${p.status} ${name}`);
}
console.log(`\n${bad ? `${bad} of ${slugs.length} need attention` : `All ${slugs.length} pass`}. Full reports in out/<slug>/report.md.`);
process.exit(bad ? 1 : 0);
