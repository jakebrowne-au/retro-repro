// Drives either the original prototypes (legacy/) or the refactored editors through the same
// clicks, captures every export they would download, and writes them to a folder.
// The visual tests compare the two folders file by file.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { LEGACY_SPEC } from './legacy-spec.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const img = n => path.join(root, 'tests/fixtures/images', n);

// Exports captured in every scenario. Each entry is [button selector, expected file label].
const COVER_EXPORTS = [['#exp [data-x=sheet]', 'sheet.png'], ['#exp [data-x=back]', 'back.png'], ['#exp [data-x=front]', 'front.png'], ['#exp [data-x=disc]', 'disc.png'], ['#expJson', 'settings.json']];
const MANUAL_EXPORTS = [['#expPrint', 'print.pdf'], ['#expRead', 'reading.pdf'], ['#expJson', 'settings.json']];

const setVal = async (page, sel, value, ev = 'input') => page.$eval(sel, (el, [v, e]) => {
  if (el.type === 'checkbox') el.checked = v; else el.value = v;
  el.dispatchEvent(new Event(e, { bubbles: true }));
}, [value, ev]);

export const SCENARIOS = {
  cover: {
    example: async p => { await p.click('#reset'); },
    'harmful-park': async p => { await p.click('#loadHP'); },
    'hp-simple': async p => { await p.click('#loadHP'); await setVal(p, '#layout', 'simple'); },
    'hp-free': async p => { await p.click('#loadHP'); await p.click('#seed'); },
    'example-jewel': async p => { await p.click('#reset'); await setVal(p, '#preset', 'jewel', 'change'); },
    'example-bleed-silver': async p => { await p.click('#reset'); await setVal(p, '#bleed', true); await setVal(p, '#disc_style', 'silver'); await setVal(p, '#discTitle', true); },
    'example-images': async p => {
      await p.click('#reset');
      await p.setInputFiles('#artFile', img('art.png'));
      await p.setInputFiles('#logoFile', img('logo.png'));
      await p.setInputFiles('#markFile', img('wordmark.png'));
      await p.setInputFiles('#fpubFile', img('publisher.png'));
      await p.setInputFiles('#pubFile', img('publisher.png'));
      await p.setInputFiles('#cdFile', img('wordmark.png'));
      await p.setInputFiles('#shotFiles', [img('shot-a.png'), img('shot-b.png'), img('shot-c.png')]);
      await p.setInputFiles('#chFile', img('character.png'));
      await p.setInputFiles('#tlogoFile', img('title-logo.png'));
      await p.setInputFiles('#badgeFiles', [img('badge.png'), img('badge.png')]);
      await p.setInputFiles('#flagFiles', [img('flag.png'), img('flag.png')]);
    },
    'hp-images-colourkey': async p => {
      await p.click('#loadHP');
      await p.setInputFiles('#chFile', img('character.png'));
      await setVal(p, '#chKey', 'colour');
      await p.setInputFiles('#shotFiles', [img('shot-a.png'), img('shot-b.png'), img('shot-c.png')]);
      await p.setInputFiles('#discArtFile', img('art.png'));
      await setVal(p, '#disc_style', 'art');
      await setVal(p, '#discInk', 'auto');
    },
  },
  manual: {
    example: async p => { await p.click('#reset'); },
    'example-plain-strip': async p => { await p.click('#reset'); await setVal(p, '#trim', false); },
    'example-images': async p => {
      await p.click('#reset');
      await p.setInputFiles('#coverFile', img('art.png'));
      await p.setInputFiles('#logoFile', img('logo.png'));
      await p.setInputFiles('#markFile', img('wordmark.png'));
      for (let i = 0; i < 3; i++) await p.click('#next'); // page 4, Story
      await p.setInputFiles('#pImgs', [img('shot-a.png'), img('shot-b.png')]);
      await setVal(p, '#pCaption', 'The park at night | Robots on parade');
      for (let i = 0; i < 3; i++) await p.click('#next'); // page 7, Weapons
      await p.setInputFiles('#pItemImgs', [img('shot-c.png')]);
    },
  },
};

const STUB = () => {
  window.__dl = [];
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const save = async ({ filename, data }) => {
    const u8 = typeof data === 'string' ? new TextEncoder().encode(data) : data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    window.__dl.push({ filename, b64: b64(u8) });
  };
  window.__rrCapture = save; // refactored editors
  window.claude = { use: name => Promise.resolve(name === 'downloads' ? { save } : null) }; // original prototypes
};

async function routeLegacy(page, tool) {
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: fs.readFileSync(path.join(root, `fonts/${tool}.css`), 'utf8').replace(/url\(\.\/open\//g, 'url(https://fonts.local/open/') }));
  await page.route('https://fonts.local/**', r => r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(root, 'fonts', new URL(r.request().url()).pathname)) }));
  await page.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(root, 'node_modules/jspdf/dist/jspdf.umd.min.js')) }));
}

async function settle(page) {
  await page.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => {}))); await document.fonts.ready; });
  await page.waitForTimeout(600); // image decode and the 120 ms background-removal debounce
}

/**
 * @param {'legacy'|'new'} which
 * @param {string} baseUrl for 'new': the dev server origin
 * @param {string} outDir
 */
export async function capture(which, outDir, baseUrl) {
  const browser = await chromium.launch();
  const results = {};
  try {
    for (const tool of ['cover', 'manual']) {
      for (const [name, steps] of Object.entries(SCENARIOS[tool])) {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(String(e)));
        await page.addInitScript(STUB);
        await page.addInitScript(o => { window.__rrSpecOverrides = o; }, LEGACY_SPEC);
        if (which === 'legacy') { await routeLegacy(page, tool); await page.goto('file://' + path.join(root, `legacy/ps1-${tool}-${tool === 'cover' ? 'builder' : 'maker'}.html`)); }
        else await page.goto(`${baseUrl}/src/ui/${tool}/index.html`);
        await settle(page);
        await steps(page);
        await settle(page);
        for (const [sel, label] of tool === 'cover' ? COVER_EXPORTS : MANUAL_EXPORTS) {
          const before = await page.evaluate(() => window.__dl.length);
          await page.click(sel);
          await page.waitForFunction(n => window.__dl.length > n, before, { timeout: 120000 });
          const { b64 } = await page.evaluate(() => window.__dl[window.__dl.length - 1]);
          const file = path.join(outDir, tool, name, label);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, Buffer.from(b64, 'base64'));
        }
        if (errors.length) results[`${tool}/${name}`] = errors;
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  return results;
}
