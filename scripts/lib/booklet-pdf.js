// The A5 booklet PDF for a print shop's own saddle stitching, such as Officeworks booklets (A5 or A4, 5 mm white
// border, A5 printable area 138 × 200 mm, 300 dpi, CMYK, a multiple of 4 pages from 8 to 56).
//
// One A5 page per manual page, in reading order. Each manual page sits against the spine edge of its A5 page (the
// left edge of right-hand pages, the right edge of left-hand ones), centred top to bottom, with 3 mm bleed on its
// three outer edges and crop marks there, all inside the printable area. After stitching, the three outer edges are
// trimmed at the marks, leaving a booklet the size of the manual. `gutter` (mm) moves the pages off the fold, for a
// shop that will not print right up to it; the strip it leaves at the spine stays white.
//
// The pages arrive as RGB PNGs from the renderer. On macOS they are converted to CMYK JPEGs with sips and the
// system's Generic CMYK profile; elsewhere they go in as RGB JPEGs and a note says so. The crop marks are vector
// lines in black only (0 0 0 100), so they cannot misregister.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const A5 = [148, 210], SAFE = 5, pt = mm => +(mm * 72 / 25.4).toFixed(3);
const CMYK_PROFILE = '/System/Library/ColorSync/Profiles/Generic CMYK Profile.icc';

/** Reads a JPEG's size, components and whether it carries Adobe's APP14 marker (inverted CMYK). */
function jpegInfo(buf) {
  let i = 2, adobe = false;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m === 0xee && buf.toString('ascii', i + 4, i + 9) === 'Adobe') adobe = true;
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), comps: buf[i + 9], adobe };
    i += 2 + len;
  }
  throw new Error('not a JPEG');
}

/** Converts PNG pages to JPEGs (CMYK where sips can), returning { jpegs, cmyk }. */
function toJpegs(pngs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-booklet-'));
  const cmyk = process.platform === 'darwin' && fs.existsSync(CMYK_PROFILE);
  try {
    const jpegs = pngs.map((png, i) => {
      const src = path.join(dir, `p${i}.png`), rgb = path.join(dir, `p${i}-rgb.jpg`), dst = path.join(dir, `p${i}.jpg`);
      fs.writeFileSync(src, png);
      if (process.platform !== 'darwin') throw new Error('the booklet PDF needs macOS (sips) to convert pages');
      // sips will not convert a PNG straight to CMYK, so it goes through a near-lossless RGB JPEG first
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', cmyk ? '100' : '95', src, '--out', cmyk ? rgb : dst], { stdio: 'ignore' });
      if (cmyk) execFileSync('sips', ['-m', CMYK_PROFILE, '-s', 'formatOptions', '95', rgb, '--out', dst], { stdio: 'ignore' });
      return fs.readFileSync(dst);
    });
    return { jpegs, cmyk };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/**
 * pages: [{ right, png: Buffer }], W × H the trimmed page (mm), E the bleed (mm).
 * Returns { data: Buffer, notes: [] } or { error }.
 */
export function bookletPdf({ W, H, E, pages, title = 'Manual', gutter = 0 }) {
  const N = pages.length, notes = [];
  if (N % 4) return { error: `the booklet has ${N} pages; booklets need a multiple of 4` };
  if (N < 8 || N > 56) notes.push(`the booklet has ${N} pages; Officeworks stitches 8 to 56`);
  const mark = 5, off = .5, reach = E + off + mark;
  if (gutter + W + reach > A5[0] - SAFE || H + 2 * reach > A5[1] - 2 * SAFE)
    return { error: `a ${W} × ${H} mm page with bleed and crop marks does not fit the A5 printable area (${A5[0] - 2 * SAFE} × ${A5[1] - 2 * SAFE} mm)` };
  const { jpegs, cmyk } = toJpegs(pages.map(p => p.png));
  if (!cmyk) notes.push('the booklet PDF is RGB: CMYK conversion needs macOS');

  const objs = []; // objs[n-1] = body of object n
  const add = body => { objs.push(body); return objs.length; };
  const catalog = add(null), pagesObj = add(null), kids = [];
  const y0 = (A5[1] - H) / 2; // trimmed page's top, from the top edge of the A5 page
  pages.forEach((p, i) => {
    const jpg = jpegs[i], info = jpegInfo(jpg), cs = info.comps === 4 ? '/DeviceCMYK' : info.comps === 1 ? '/DeviceGray' : '/DeviceRGB';
    const decode = info.comps === 4 && info.adobe ? ' /Decode [1 0 1 0 1 0 1 0]' : '';
    const img = add({ dict: `/Type /XObject /Subtype /Image /Width ${info.w} /Height ${info.h} /ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode${decode}`, stream: jpg });
    // trimmed page edges in mm from the A5 page's left and top
    const x0 = p.right ? gutter : A5[0] - gutter - W, x1 = x0 + W, outer = p.right ? x1 : x0, dir = p.right ? 1 : -1;
    const ix = p.right ? x0 : x0 - E, iw = W + E, iy = y0 - E, ih = H + 2 * E;
    const Y = mm => pt(A5[1] - mm); // PDF measures up from the foot
    let s = `q ${pt(iw)} 0 0 ${pt(ih)} ${pt(ix)} ${Y(iy + ih)} cm /Im Do Q\n`;
    s += `q 0 0 0 1 K 0.25 w 0 J\n`;
    for (const y of [y0, y0 + H]) s += `${pt(outer + dir * (E + off))} ${Y(y)} m ${pt(outer + dir * reach)} ${Y(y)} l S\n`; // top and bottom trim
    for (const x of [x0, x1]) { // the outer trim, and the spine end of the top and bottom trims
      if (gutter === 0 && x === (p.right ? x0 : x1)) continue; // nothing to cut on the fold
      s += `${pt(x)} ${Y(y0 - E - off)} m ${pt(x)} ${Y(y0 - reach)} l S\n${pt(x)} ${Y(y0 + H + E + off)} m ${pt(x)} ${Y(y0 + H + reach)} l S\n`;
    }
    s += 'Q\n';
    const content = add({ dict: '', stream: Buffer.from(s, 'latin1') });
    const tx = p.right ? gutter : A5[0] - gutter - W;
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${pt(A5[0])} ${pt(A5[1])}] /TrimBox [0 0 ${pt(A5[0])} ${pt(A5[1])}] /ArtBox [${pt(tx)} ${Y(y0 + H)} ${pt(tx + W)} ${Y(y0)}] /Resources << /XObject << /Im ${img} 0 R >> >> /Contents ${content} 0 R >>`));
  });
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objs[pagesObj - 1] = `<< /Type /Pages /Count ${N} /Kids [${kids.map(k => `${k} 0 R`).join(' ')}] >>`;
  const info = add(`<< /Title (${title.replace(/[()\\]/g, '\\$&').replace(/[^\x20-\x7e]/g, '')} - A5 booklet - fan-made reproduction) /Producer (Retro Repro) >>`);

  const parts = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')], offsets = [];
  let len = parts[0].length;
  const push = b => { parts.push(b); len += b.length; };
  objs.forEach((o, n) => {
    offsets.push(len);
    if (typeof o === 'string') push(Buffer.from(`${n + 1} 0 obj\n${o}\nendobj\n`, 'latin1'));
    else { push(Buffer.from(`${n + 1} 0 obj\n<< ${o.dict} /Length ${o.stream.length} >>\nstream\n`, 'latin1')); push(o.stream); push(Buffer.from('\nendstream\nendobj\n', 'latin1')); }
  });
  const xref = len;
  push(Buffer.from(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`, 'latin1'));
  return { data: Buffer.concat(parts), notes, cmyk };
}
