// Game Boy Color reuses the Game Boy box renderers; only the spec (look defaults) differs.
import spec from './spec.js';
import gb from '../gb-pal/index.js';
import { layout } from '../gb-pal/box.js';

const pieces = S => gb.pieces(S).map(p => (p.kind === 'dieline' ? { ...p, panels: layout(spec).panels } : p));
export default { ...gb, spec, pieces };
