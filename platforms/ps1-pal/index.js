import spec from './spec.js';
import { drawBack } from './back.js';
import { drawFront } from './front.js';
import { drawDisc } from './disc.js';
import { drawInside } from './inside-park.js';
import { pCover } from './manual.js';

export default { spec, frames: { back: drawBack, front: drawFront, disc: drawDisc, inside: drawInside }, manual: { coverPage: pCover } };
