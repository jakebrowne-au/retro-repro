# Zanac × Zanac art

Your own image files go here (they are gitignored). `npm run prep:zanac-x-zanac` rebuilds the cut files from the
Japanese scans. settings.json looks for (Original, in English, in `original/`; the first pass, `games/zanac-x-zanac-system`, uses the
files at the top level):

- `original/`: `front.png`, `back-panel.png`, `disc-art.png`, `logo.png` (the title without its katakana), `compile.png`,
  `zanac86.png` and `zanac86-blue.png` (the 1986 logo keyed from the back), `manual-1986.png` (the manual's 1986 cover)
  and `inlay.png`, all made by `scripts/prep/zanac-x-zanac/original.mjs`


- `front.png`: the Japanese front (`launchbox/front.jpg`, 1200 px) cropped to the window above the PAL band, with the
  Japanese console logo rebuilt from the space around it and the clear logo laid back in its place
- `disc-art.png`: the Japanese disc (`launchbox/disc.png`), its console logo, region box, small print and names rebuilt
  from the blue around them; the title stays
- `compile.png`: the publisher’s name lifted off the disc, for the spine, back and disc
- `stars.png`: a starfield with a teal glow, made by the prep; the box back
- `launchbox/`: from the LaunchBox Games Database: `front.jpg`, `back.jpg`, `disc.png`, `clear-logo.png` (the box back
  and the manual’s back page), `fanart.jpg`, `spine.jpg` and fan covers kept for reference
- `psxdc/`: screenshots ss1–16 and the 500 px front (`F-500.jpg`) of SLPS-03354 from psxdatacenter

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`. The squared lettering uses
Orbitron (`fonts/open/`).
