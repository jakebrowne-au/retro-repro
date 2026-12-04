# Linda³ Again art

Your own image files go here (they are gitignored). `npm run prep:linda-cube-again` rebuilds the cut files from the
scans. settings.json looks for:

- `front.png`: the Japanese front (`scans/jp-F.jpg`) with its PlayStation logo lifted off the red, cropped to the
  123 × 103.5 mm window above the PAL band
- `disc-art.png`: the Japanese disc (`scans/jp-D.png`) with its printed marks lifted off, the “A G A I N” arc kept and the
  silver Linda³ logo moved to the right of the hub (`linda-silver.png` is that logo on its own)
- `character.png`: Ken, Linda and the ark’s animals from the art book spread (`scans/art-ark.jpg`), keyed off the page
- `portrait-ken.png`, `portrait-linda.png`: head crops of `character.png`
- `title-logo.png`: the clean logo (`scans/clear-logo.png`) outlined in white; `title-logo-white.png`, the same in white
- `handprint.png`: the front’s handprints as white on transparent; `back-bg.png`: the back’s red ground with them faint
- `hardia-sketch.png`, `inlay-collage.png`: crops of the two inlay pages (`psxdc/SCPS-10039-I-1.jpg`, `I-2.jpg`)
- `shots/*.png`: English-patch screenshots (1408 × 1080); `psxdc/ss1-14.jpg`: Japanese screenshots from psxdatacenter
- `scans/art-soul-rebel.jpg`: the art book spread used on the manual’s back page
- `launchbox/`: everything from the LaunchBox Games Database page, as downloaded

Any file that is missing is simply left out. Logos come from `assets/logos/ps1-pal/`.
