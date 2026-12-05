import spec from './spec.js';
import { drawBack } from './back.js';
import { drawFront } from './front.js';
import { drawDisc } from './disc.js';
import { drawInside } from './inside-park.js';
import { pCover } from './manual.js';

// The printed pieces of a game, in viewing order, from its cover settings. The viewer reads this, so another console
// (a long box wrap, a spine card) declares its own pieces instead of the viewer knowing about PlayStation cases.
// kind tells the viewer which guides to draw: 'rect' (trim and safe area), 'inlay' (plus the spine folds at sp),
// 'disc' (outer edge, safe ring, hub). bleed is in mm, as the piece is exported.
const pieces = S => {
  const b = S.bleed ? 3 : 0;
  return [
    { id: 'front', label: 'Front', kind: 'rect', bleed: b },
    { id: 'back', label: 'Back with spines', kind: 'inlay', bleed: b },
    { id: 'disc', label: 'Disc', kind: 'disc', bleed: spec.disc.exportBleed },
    ...(S.insideMap ? [{ id: 'inside', label: 'Inside of the front', kind: 'rect', bleed: b }] : []),
  ];
};

export default { spec, pieces, frames: { back: drawBack, front: drawFront, disc: drawDisc, inside: drawInside }, manual: { coverPage: pCover } };
