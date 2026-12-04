# Adding a console

1. `npm run new:platform -- saturn-pal` (use `<console>-<region>`, e.g. `saturn-pal-long`, `dreamcast-pal`). This makes
   `platforms/saturn-pal/` with a spec full of TODOs and placeholder frames, `reference/saturn-pal/` and
   `assets/logos/saturn-pal/`, and registers it in `src/platforms.js`.
2. Scan real inserts at 600 dpi or more into `reference/saturn-pal/` (they stay out of git). Two or three different
   games per piece, so you can see the spread.
3. Measure: `npm run measure -- reference/saturn-pal/back-*.png --width <insert width mm>` prints the insert size,
   dpi, skew, and strong vertical and horizontal edges in mm. `--region x,y,w,h` narrows to one area (a spine, the
   right column). `--save --label "back spine"` records the numbers in `measurements.json`. For single points,
   run `npm run dev` and open `/tools/measure.html`.
4. Replace every TODO in `spec.js` with a number and a comment saying where it came from (measured from which scans,
   or assumed).
5. Replace the placeholder frames in `frames.js` and `manual.js`. Start from `platforms/ps1-pal/` and read every
   measurement from the spec (`P.…`), never a literal.
6. Make a game with `"platform": "saturn-pal"` and run `npm run audit -- <slug>`. The build and audit refuse to pass
   while the spec has TODOs.

Logos for the new console (the console wordmark, licence marks) go in `assets/logos/<platform>/` from your own files.
Nothing in the repo may draw them.
