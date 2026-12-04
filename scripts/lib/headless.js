// Starts the Vite dev server and a headless Chromium, so scripts can run the real renderers.
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';

export const root = path.resolve(import.meta.dirname, '../..');

export function readSettings(slug) {
  const file = path.join(root, 'games', slug, 'settings.json');
  if (!fs.existsSync(file)) throw new Error(`No games/${slug}/settings.json. Known games: ${listSlugs().join(', ') || 'none'}`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function listSlugs() {
  const dir = path.join(root, 'games');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter(s => fs.existsSync(path.join(dir, s, 'settings.json'))) : [];
}

export async function startHeadless() {
  const server = await createServer({ root, logLevel: 'error', server: { port: 0, host: '127.0.0.1' } });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const browser = await chromium.launch();
  return {
    base,
    /** Opens src/headless/<tool>.html and runs fn(page) there. */
    async withPage(tool, fn) {
      const ctx = await browser.newContext({ deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      try {
        await page.goto(`${base}/src/headless/${tool}.html`);
        await page.waitForFunction(() => window.rrReady === true, null, { timeout: 60000 });
        return await fn(page, errors);
      } finally { await ctx.close(); }
    },
    async close() { await browser.close(); await server.close(); },
  };
}
