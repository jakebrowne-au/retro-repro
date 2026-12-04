# PS1 PAL reference scans

Scans stay out of git; only notes and `measurements.json` are committed.

## Tekken (SCES 00005) back, checked 2026-12-04
1197 dpi scan cropped to the insert (164 × 122.4 mm). The spec's guides were drawn over it:

- Spine folds at 13 and 151 mm, and the right column's left edge at 116 mm: match.
- Spine logo box (10.8 mm at 1.1, 3.2): matches.
- Spine PAL bar: Tekken's sits about 0.7 mm higher (about y 15.2–16.4) than the spec (15.9–17.5). One scan only; check
  against other games before changing.
- Feature boxes: Tekken's are about 1 mm lower and slightly taller (about 111–117 mm) than the spec (110.2–115.1).
  Varies by game.
- Barcode panel: Tekken's runs to about 1 mm from the bottom trim; the spec keeps it 3.5 mm up for trimming safety.
- Tekken itself puts its bottom line, barcode digits and spine serial within 3.5 mm of the trim, which is why the
  audit treats 3.5 mm as a recommendation and 2 mm as the hard limit.
