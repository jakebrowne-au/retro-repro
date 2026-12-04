// Generates the generic test images used by the visual tests: gradients, flat shapes and a
// "character" blob on a flat background (to exercise background removal). No logos or real art.
import { PNG } from 'pngjs';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(dir, 'images');
fs.mkdirSync(out, { recursive: true });

function make(name, w, h, fn) {
  const png = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, g, b, a = 255] = fn(x, y, w, h);
    const i = (y * w + x) * 4;
    png.data[i] = r; png.data[i + 1] = g; png.data[i + 2] = b; png.data[i + 3] = a;
  }
  fs.writeFileSync(path.join(out, name), PNG.sync.write(png));
}
const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
make('art.png', 640, 520, (x, y, w, h) => [clamp(40 + 180 * x / w), clamp(90 + 100 * Math.sin(y / 37)), clamp(200 - 150 * y / h)]);
make('shot-a.png', 320, 240, (x, y) => ((x >> 4) + (y >> 4)) % 2 ? [30, 60, 160] : [240, 200, 40]);
make('shot-b.png', 320, 240, (x, y) => [clamp(x * 0.8), clamp(y), 120]);
make('shot-c.png', 320, 240, (x, y) => (Math.hypot(x - 160, y - 120) < 80 ? [220, 40, 60] : [20, 20, 30]));
make('character.png', 300, 400, (x, y) => {
  const body = Math.hypot((x - 150) / 90, (y - 250) / 130) < 1, head = Math.hypot(x - 150, y - 100) < 60;
  return body || head ? [clamp(200 - y / 3), 80, clamp(60 + x / 2)] : [250, 250, 250];
});
make('logo.png', 200, 200, (x, y) => (Math.abs(x - 100) + Math.abs(y - 100) < 80 ? [230, 230, 230, 255] : [0, 0, 0, 0]));
make('wordmark.png', 600, 120, (x, y) => (y > 30 && y < 90 && (x % 70) < 50 ? [255, 255, 255, 255] : [0, 0, 0, 0]));
make('badge.png', 200, 120, (x, y) => (x > 10 && x < 190 && y > 10 && y < 110 ? [250, 250, 250] : [180, 20, 20]));
make('flag.png', 90, 60, (x, y) => (y < 30 ? [200, 30, 40] : [250, 250, 250]));
make('publisher.png', 240, 80, (x, y) => (Math.abs(y - 40) < 25 ? [255, 210, 0, 255] : [0, 0, 0, 0]));
make('title-logo.png', 500, 160, (x, y) => (Math.abs(y - 80) < 40 && x > 40 && x < 460 ? [255, 120, 0] : [0, 120, 255]));
console.log('wrote test images to', out);
