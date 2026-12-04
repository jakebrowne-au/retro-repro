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

## Five backs, four fronts, three manuals, checked 2026-12-04
Scans: Tekken, Resident Evil, Croc, Devil’s Deception, Final Fantasy VI (backs); Resident Evil, Devil’s Deception,
Final Fantasy VI (fronts); Toshinden, Croc, Final Fantasy VI (manual fronts), plus one Final Fantasy VI insert.
The backs are about 11.8 px/mm (Tekken 47 px/mm); scale from the 164 mm width.

| Element | Spec | Scans | Verdict |
|---|---|---|---|
| Spine folds | 13 / 151 mm | 12.8–12.9 / 151.0–151.1 (clean scans) | holds |
| Right column left edge | 116 mm | 115.6–115.9 | holds |
| Spine logo box top | 3.2 mm | 1.95, 2.63–2.88, 2.2–2.3, 2.5–2.6, 2.8 (mean about 2.5) | about 0.7 mm too low |
| Spine logo box height | 11.2 mm (1.04 × 10.8) | 10.6–10.8 | box is square, not 1.04 |
| Spine PAL bar top | 15.9 mm | 14.4, 15.1–15.4, 14.7–14.8, 15.0–15.1, 15.1–15.3 (mean about 15.0) | about 0.9 mm too low |
| Spine PAL bar height | 1.6 mm | 1.3–1.6 (mean about 1.5) | slightly tall |
| Gap, box bottom to PAL bar | 1.5 mm | 1.7–1.9 | slightly small |
| Front band top | 0.828 H | 0.82–0.83 H (FF VI front and manual, Croc manual, Devil’s Deception) | holds |
| Front logo box | 20 mm at (3.1, 3.2) | about 19.5–19.7 mm at (2.7–3.2, 2.8–2.9) | within 0.5 mm |

Other findings:
- Fronts come in two styles: early ones (Resident Evil, 1996) have no bottom PlayStation band; later ones
  (Devil’s Deception 1997, FF VI) have the band from about 0.83 H. The frame always draws the band.
- Spine values applied to `platforms/ps1-pal/spec.js` on 2026-12-04 (logoTop 2.6, logoAspect 0.97, palGap 1.9,
  palH 1.5). The visual tests keep the prototype values through `tests/legacy-spec.js`.
- Manual size: all the scans are 300 dpi (fronts measure 123 × 125.4 mm, backs 163.9 × 122.2 mm at 11.81 px/mm), so
  the three manual scans give about 118.7 × 118.5 mm. `spec.manual` and Harmful Park now use 119 × 119 mm, marked
  assumed until checked with a ruler (inferred 2026-12-04 at Jake’s request).
- Inside the case (still assumed, but consistent with the scans): tray floor 164 − 2 × 13 = 138 mm wide by 122 mm,
  spine depth 13 mm, booklet opening at least the front insert’s 123 × 125 mm.
