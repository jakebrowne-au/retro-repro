# Your logos

Put your own logo files here, one folder per platform (for example `assets/logos/ps1-pal/`).
This folder is gitignored apart from this README: the studio never draws or bundles trademark logos
(console, Compact Disc, ratings boards, publishers). They are always image slots filled from your files.

Reference them from a game's settings.json with a path relative to the game folder, for example
`"logo": "../../assets/logos/ps1-pal/console-logo.png"`.

To turn one of your own bitmap logos or scans into an SVG, use the studio's Assets page, **Trace to SVG**. It runs on
your machine and saves to `assets/logos/<platform>/traced/<name>.svg`, with a `.json` note of the source and settings.
Like everything here, the result is never committed. Bold, flat logos trace well; scan small marks at 600 to 1200 dpi.
