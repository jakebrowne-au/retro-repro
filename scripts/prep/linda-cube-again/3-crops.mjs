// Crops for the manual.
// hardia-sketch.png: the sepia Hardia sketch from the first inlay page (psxdc/SCPS-10039-I-1.jpg), inside its black frame.
// inlay-collage.png: the second inlay page (psxdc/SCPS-10039-I-2.jpg) below its printed logo band: Linda over the collage.
import { run } from './run.mjs';
await run({ I1: 'psxdc/SCPS-10039-I-1.jpg', I2: 'psxdc/SCPS-10039-I-2.jpg' }, async ({ I1, I2 }, H) => {
  const R = {}, crop = (im, x, y, w, h) => { const o = H.canvas(w, h); o.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); return o.toDataURL('image/png'); };
  R['hardia-sketch.png'] = crop(I1, 328, 394, 764, 606);
  R['inlay-collage.png'] = crop(I2, 0, 380, I2.width, I2.height - 380);
  return R;
});
