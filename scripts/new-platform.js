// npm run new:platform -- <platform-region> [--name "Sega Saturn PAL case"]
//
// Scaffolds a new console: platforms/<id>/ with a spec full of TODO measurements and placeholder
// frame renderers (trim, bleed, safe area, folds and a fan-made reproduction mark), plus
// reference/<id>/ for your scans and assets/logos/<id>/ for your logo files, and registers it in
// src/platforms.js. Nothing here is a real measurement: `npm run build:game` and `npm run audit`
// refuse to pass until every TODO in the spec is replaced (see docs/new-console.md).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const id = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--name');
const nameArg = args.includes('--name') ? args[args.indexOf('--name') + 1] : null;

if (!id || !/^[a-z0-9]+(-[a-z0-9]+)+$/.test(id)) {
  console.error('Usage: npm run new:platform -- <platform-region>   e.g. saturn-pal, saturn-pal-long, dreamcast-pal');
  process.exit(1);
}
const dir = path.join(root, 'platforms', id);
if (fs.existsSync(dir)) { console.error(`platforms/${id}/ already exists.`); process.exit(1); }
const name = nameArg || id.split('-').map(w => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ') + ' case';
const camel = id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

const files = {
  'spec.js': `// ${name}: every measured value the frame renderers use, in millimetres.
// Scaffolded by \`npm run new:platform\`. Every value marked TODO is a placeholder, not a measurement.
// Measure them from reference scans (npm run measure -- reference/${id}/<scan> --width <mm>), then
// replace each TODO with the number and a note saying where it came from (measured / assumed).
// The build and the audit refuse to run while a TODO is left.
export default {
  id: '${id}',
  name: '${name}',
  status: 'draft',

  // Front insert (fw x fh), back insert (bw x bh) including both spines, spine width sp.
  case: { fw: 120 /* TODO */, fh: 120 /* TODO */, bw: 150 /* TODO */, bh: 118 /* TODO */, sp: 6 /* TODO */, strip: 0 /* TODO */ },
  inside: { trayFloor: [0, 0] /* TODO */, spineDepth: 0 /* TODO */, bookletOpening: [0, 0] /* TODO */ },

  back: {
    rightColumn: { max: 35 /* TODO */, maxShare: 0.26 /* TODO */, pad: 2.5 /* TODO */ },
    notice: { minH: 20 /* TODO */ },
    barcode: { h: 20 /* TODO */, bottom: 3.5 /* TODO */ },
  },
  spine: {},  // TODO: logo box, title and serial positions
  front: {
    band: 0.83 /* TODO */,
    logo: { x: 0.025 /* TODO */, y: 0.025 /* TODO */, w: 0.16 /* TODO */, h: 0.16 /* TODO */ },
  },
  disc: { d: 118 /* TODO */, exportBleed: 1, hub: 23 /* TODO */, ringTextR: 55 /* TODO */ },

  // Checked by \`npm run audit\`.
  safe: {
    trim: 3.5,       // recommended distance from trim
    trimHard: 2,     // never closer than this
    spineFold: 1,    // spine text from either fold
    minReversed: 1.8,
    discEdge: 2.5,
  },

  manual: { pw: 120 /* TODO */, ph: 120 /* TODO */, bleed: 3 },
  print: { sheet: 'A4' },
};
`,
  'frames.js': `// Placeholder frame renderers for ${name}. They draw guides only: trim, bleed, safe area and
// fold lines, a TODO label, and the fan-made reproduction mark that every output must carry.
// Replace each with the real frame once the spec is measured (start from platforms/ps1-pal/).
import { S, P, B, dim, num } from '../../src/render/cover/state.js';

function guides(c, W, H, b, label, folds = []) {
  const safe = P.safe.trim;
  c.fillStyle = '#f4f1ea'; c.fillRect(-b, -b, W + 2 * b, H + 2 * b);
  if (b) { c.strokeStyle = '#e3141b'; c.lineWidth = 0.2; c.setLineDash([1, 1]); c.strokeRect(-b, -b, W + 2 * b, H + 2 * b); }
  c.setLineDash([]); c.strokeStyle = '#000'; c.lineWidth = 0.25; c.strokeRect(0, 0, W, H);
  c.strokeStyle = '#2a7de1'; c.setLineDash([0.8, 0.8]); c.strokeRect(safe, safe, W - 2 * safe, H - 2 * safe);
  c.strokeStyle = '#888'; for (const x of folds) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  c.setLineDash([]); c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = \`700 5px \${B}\`; c.fillText(label, W / 2, H / 2 - 4);
  c.font = \`400 2.6px \${B}\`; c.fillText('TODO: measure this platform (docs/new-console.md)', W / 2, H / 2 + 2);
  c.font = \`400 2px \${B}\`; c.textBaseline = 'alphabetic'; c.fillText(S.repro || 'Fan-made reproduction · not for resale', W / 2, H - safe - 1);
}

export function drawFront(c, k, b) { const [W, H] = dim('front'); c.save(); c.scale(k, k); c.translate(b, b); guides(c, W, H, b, '${name} – front'); c.restore(); }
export function drawBack(c, k, b) { const [W, H] = dim('back'), sp = num(S.sp, P.case.sp); c.save(); c.scale(k, k); c.translate(b, b); guides(c, W, H, b, '${name} – back', [sp, W - sp]); c.restore(); }
export function drawDisc(c, k, b) {
  const d = P.disc.d, R = d / 2, r = P.disc.hub / 2; c.save(); c.scale(k, k); c.translate(b, b);
  c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(R, R, R + b, 0, 2 * Math.PI); c.arc(R, R, r, 0, 2 * Math.PI, true); c.fill('evenodd');
  c.strokeStyle = '#2a7de1'; c.lineWidth = 0.25; c.setLineDash([0.8, 0.8]); c.beginPath(); c.arc(R, R, R - P.safe.discEdge, 0, 2 * Math.PI); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = \`700 4px \${B}\`; c.fillText('${name} – disc', R, R - 18);
  c.font = \`400 2px \${B}\`; c.fillText(S.repro || 'Fan-made reproduction · not for resale', R, R + 18); c.restore();
}
`,
  'manual.js': `// Placeholder manual cover for ${name}: title and the fan-made reproduction mark.
import { B } from '../../src/render/manual/state.js';

export function pCover(c, pg, W, H) {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '700 8px Barlow,sans-serif'; c.fillText(B.title || '', W / 2, H / 2);
  c.font = '400 2.6px Barlow,sans-serif'; c.fillText('TODO: manual cover frame for ${name}', W / 2, H / 2 + 8);
  c.font = '400 2px Barlow,sans-serif'; c.fillText('Fan-made reproduction · not for resale', W / 2, H - 5);
}
`,
  'index.js': `import spec from './spec.js';
import { drawBack, drawFront, drawDisc } from './frames.js';
import { pCover } from './manual.js';

export default { spec, frames: { back: drawBack, front: drawFront, disc: drawDisc }, manual: { coverPage: pCover } };
`,
};

fs.mkdirSync(dir, { recursive: true });
for (const [f, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), body);

const ref = path.join(root, 'reference', id);
fs.mkdirSync(ref, { recursive: true });
fs.writeFileSync(path.join(ref, 'README.md'), `# Reference scans: ${name}

Put flat scans of real ${name} inserts here (front, back with spines, disc, manual). Scans stay out of
git. Scan at 600 dpi or more with a ruler in shot, then measure them:

    npm run measure -- reference/${id}/back-1.png --width <back insert width in mm>

Use two or three scans of different games so you can see the spread. \`--save\` writes
\`measurements.json\` here, which is fine to commit (it holds only numbers).
`);
fs.mkdirSync(path.join(root, 'assets', 'logos', id), { recursive: true });

const reg = path.join(root, 'src', 'platforms.js');
let src = fs.readFileSync(reg, 'utf8');
const lastImport = [...src.matchAll(/^import .*;$/gm)].pop();
src = src.slice(0, lastImport.index + lastImport[0].length) + `\nimport ${camel} from '../platforms/${id}/index.js';` + src.slice(lastImport.index + lastImport[0].length);
src = src.replace('  // new:platform inserts here', `  '${id}': ${camel},\n  // new:platform inserts here`);
fs.writeFileSync(reg, src);

console.log(`Created platforms/${id}/ (spec.js, frames.js, manual.js, index.js), reference/${id}/ and assets/logos/${id}/.
Registered '${id}' in src/platforms.js.

Next:
  1. Scan real inserts into reference/${id}/ and run npm run measure on them.
  2. Replace every TODO in platforms/${id}/spec.js with a measured or assumed value.
  3. Replace the placeholder frames in frames.js and manual.js.
  4. Make a game with "platform": "${id}" in games/<slug>/settings.json and run npm run audit -- <slug>.`);
