import spec from './spec.js';
import { drawDieline, drawFront, drawBack, layout } from './box.js';

// A Game Boy box prints as one flat dieline (the print file); the front and back panels are listed too, so the viewer
// can compare them with other games' fronts and backs. kind 'dieline' tells the viewer to draw a safe area inside
// every panel (panels are in mm from the dieline's top-left).
const pieces = S => {
  const b = S.bleed === false ? 0 : 3;
  return [
    { id: 'dieline', label: 'Box dieline (flat)', kind: 'dieline', bleed: b, panels: layout(spec).panels },
    { id: 'front', label: 'Front', kind: 'rect', bleed: b },
    { id: 'back', label: 'Back', kind: 'rect', bleed: b },
  ];
};

export default { spec, pieces, frames: { dieline: drawDieline, front: drawFront, back: drawBack }, sheet: 'dieline', psd: false };
