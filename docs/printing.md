# Printing on the Canon imagePROGRAF PRO-1000

The PRO-1000 is an A2 desktop pigment printer, so A4 and A3+ sheets are easy and colour is stable.

## Files
- Use the 300 dpi PNGs or the A4 cover sheet PDF from `npm run build:game -- <slug>` (in `out/<slug>/`).
- Everything is sRGB. Print with colour management on (let the printer or Professional Print & Layout manage colour
  with the paper’s profile). Don’t convert to CMYK.
- Print at 100% / actual size. Never “fit to page”. Check the scale against the trim marks with a ruler on the first
  print of every paper.

## Pieces
- Back inlay (164 × 122 mm with spines) and front booklet (123 × 125 mm): a matte or lustre photo paper around
  200–250 gsm cuts and folds well. Score the spine folds before folding.
- Manual: the print PDF is imposed for duplex. The PRO-1000 has no automatic duplex, so print one side, turn the
  stack and print the other. Do a plain-paper test first to learn which way your stack needs turning.
- Disc: the PRO-1000 has no disc tray, so discs go through the Epson below.

## Manuals as Officeworks booklets
Officeworks prints and saddle-stitches booklets in A5 or A4 from a PDF (300 dpi, CMYK, a multiple of 4 pages from 8
to 56) and keeps a 5 mm white border, so the A5 printable area is 138 × 200 mm. The build writes
`manual-booklet-A5.pdf` for this:
- One A5 page per manual page, in reading order, so the shop's own imposition and stapling put them in order.
- Each 119 mm page sits against the fold, centred top to bottom, with 3 mm bleed and crop marks on its three outer
  edges, all inside the printable area. Order an A5 booklet, then trim the top, foot and outer edge at the marks
  (a rotary trimmer, a stack at a time). What is left is a booklet the size of the manual.
- Pages are converted to CMYK with macOS's Generic CMYK profile, and the crop marks are black only.
- Ask for a proof or check the first copy at the fold. If the shop leaves its 5 mm border at the fold too, there is a
  white strip at the spine; `npm run build:game -- <slug> --booklet-gutter=5` makes a file that keeps the pages off
  the fold by 5 mm instead, which prints whole but leaves that strip white by design and makes the trimmed booklet 5 mm wider.
- The A4 `manual-print.pdf` still works for ordinary double-sided A4 printing there (flip on the short edge, 100%):
  fold the sheets and staple them yourself.

## Discs on the Epson Expression Premium XP-6100
The XP-6100 prints directly on printable CDs and DVDs from its disc tray, using Epson Print CD (or the
Epson Photo+ app).
- Use the disc PNG from the build: 120 mm (the 118 mm label plus 1 mm bleed), centred on the disc, sRGB, 300 dpi.
- In Epson Print CD, place it to fill the disc and set the print area to outer 118 mm and inner 23 mm, matching the
  label (the software allows 18–120 mm). The printer masks outside those circles.
- Use hub-printable inkjet discs; a glossy water-resistant surface (e.g. WaterShield) gives the best colour. Choose a
  premium disc-surface setting and let discs dry for 24 hours before handling or casing them.
- Its inks are dye-based, so colours run brighter than the PRO-1000’s pigments. Keep a test disc of each blank brand
  and adjust the colour slider in Epson Print CD rather than editing the design.
- Disc print quality tips and settings are being researched separately; record what works in the paper log.

## Game Boy and Game Boy Color boxes (gb-pal, gbc-pal, gba-pal)
`npm run build:game -- <slug>` writes `dieline-A3.pdf` (the whole box flat, 330 × 203 mm, A3 landscape, 100%, crop marks)
and `dieline.png` (300 dpi). The size is still assumed (129 × 129 × 24 mm, from box-protector listings), so before the
first real print:
1. Print the PDF on plain A3 at 100% (never “fit to page”) and cut and fold it. Slide it round a real PAL Game Boy
   box, or the box protector you use, and check the face, depth and tuck. If anything is out by more than 1 mm, tell
   Claude the measured size; it changes once in `platforms/gb-pal/spec.js`.
2. Print the final on 250–300 gsm matte or lustre card that scores and folds cleanly. Score every dashed fold with a
   bone folder against a ruler before folding; cut the solid line; glue the narrow flap inside the back panel.
3. Colour: sRGB, printer-managed, as above. Dark fronts (black grounds) band easily on matte: print at the highest
   quality setting and keep a test strip.
4. Source resolution decides sharpness: the Great Rocket 2 front is a 1280 px scan (about 267 dpi at print size);
   a 600 dpi scan lifts it.

## Paper log
Keep notes here on each paper you try, so prints can be repeated.

| Date | Paper | Profile / media type | Piece | Notes |
|---|---|---|---|---|
| | | | | |
