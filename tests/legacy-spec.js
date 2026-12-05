// Spec values the original prototypes used, where the spec has since been corrected from real scans.
// The visual tests apply these so the refactored editors can still be compared pixel for pixel with legacy/.
// Each correction is recorded in reference/<platform>/README.md.
const ps1 = {
  spine: { logoAspect: 1.04, logoTop: 3.2, palGap: 1.5, palH: 1.6 },
  logoMark: true,
  palMatch: false,
  manualMarkCentre: false,
  front: { keyline: 0, palBar: { text: { size: 0.72, stretch: 1, font: null }, stroke: 0.3 } },
};
export const LEGACY_SPEC = { 'ps1-pal': ps1, 'ps1-jewel': ps1 };
