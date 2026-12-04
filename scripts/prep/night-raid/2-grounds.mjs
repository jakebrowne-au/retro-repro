// The ground for the manual and the back.
// nebula.png: the red nebula of the Japanese inlay's story page (psxdc/I-ALL.jpg) with its white lettering, the
//   publisher logo and the small print rebuilt from the nebula around them.
import { run } from './run.mjs';
await run({ I: 'psxdc/I-ALL.jpg' }, async ({ I }, H) => {
  const R = {};
  {
    const W = I.width, Ht = I.height, c = H.canvas(W, Ht), x = c.getContext('2d'); x.drawImage(I, 0, 0);
    const id = x.getImageData(0, 0, W, Ht), d = id.data, m = new Uint8Array(W * Ht);
    // lettering is near white, and lighter than the nebula around it (a blurred copy stands for the nebula)
    const bl = H.canvas(W, Ht), bctx = bl.getContext('2d'); bctx.filter = 'blur(10px)'; bctx.drawImage(I, 0, 0); const bd = bctx.getImageData(0, 0, W, Ht).data;
    const lo = (a, i) => Math.min(a[i], a[i + 1], a[i + 2]);
    for (let i = 0; i < W * Ht; i++) if (lo(d, i * 4) > 132 && lo(d, i * 4) - lo(bd, i * 4) > 12) m[i] = 1;
    H.fill(d, W, Ht, H.dil(m, W, Ht, 4), { grain: 6, soft: 3 }); x.putImageData(id, 0, 0);
    // a soft blur over the whole takes out the scan's speckle and what is left of the letters' edges
    // (and 16 px come off each edge, where the scan's border was and the blur thins out)
    const e = 16, o = H.canvas(W - 2 * e, Ht - 2 * e), ox = o.getContext('2d'); ox.filter = 'blur(4px)'; ox.drawImage(c, -e, -e);
    R['nebula.png'] = o.toDataURL('image/png');
  }
  return R;
});
