# Research and creative briefs

One file per game: a **research dossier** (history, reception, artists, every piece of art I could find online with
its size, and what to scan yourself) followed by a **one-page creative brief**. Plus a
[scan wishlist](scan-wishlist.md) of real boxes to study for a design guide.

Nothing here is rendered, and no art is stored in git: everything is a link. Facts were checked on 5 December 2026;
anything I could not confirm says “to verify”.

## Why the current boxes feel formulaic

Looking at the twelve builds side by side, the same recipe repeats:

1. **Front:** the Japanese cover art, cropped into the PAL window. The art changes; the idea doesn’t.
2. **Back:** a themed background (picnic, quest, ark, blueprint, …) carrying the same structure every time – logo,
   blurb, a row of screenshots, feature lines.
3. **Disc:** the Japanese disc art, recoloured.

The themes are different paint on the same house. Each brief below instead starts from **one idea that comes out of
the game itself** – a mechanic, a piece of history, or what the game is about – and lets that idea decide the front,
back and disc together. Only the PAL frame (spine, band, logo slots, measurements) stays shared.

## The briefs at a glance

No two boxes borrow the same kind of object, so the set never repeats itself.

| Game | Concept | The one idea | Front | Back | Disc |
|---|---|---|---|---|---|
| [Harmful Park](harmful-park.md) | “Park’s closed. Something’s wrong.” | A souvenir from inside the game | Vintage park poster | Park map | Admission ticket |
| [Little Ralph](little-ralph.md) | “The lost 1991 game” | A 1999 game dressed as the 1991 one it began as | X68000-style framed painting | Computer-box feature list | ’80s rainbow stripe |
| [Linda³ Again](linda-cube-again.md) | “Ark registration, two of every kind” | The countdown | Specimen file | Registration form | ♂/♀ specimen label |
| [Gradius Gaiden](gradius-gaiden.md) | “Four kits in one box” | Gauge Edit as kit assembly | Model-kit lid | Instruction sheet | Decal sheet |
| [Night Raid](night-raid.md) | “Above and below zero” | A negative score made visible | Split at the zero line | Plus / Minus / Near Zero | Half white, half black |
| [Genei Tougi](genei-tougi.md) | “Fight night poster” | Ink, newsprint and wood type | Letterpress fight bill | Undercard bracket | Championship medal |
| [Silhouette Mirage](silhouette-mirage.md) | “Turn it around” | A reversible cover | Blue side / pink side | Facing diagram | Two-tone split |
| [Sexy Parodius](sexy-parodius.md) | Original, in English (second pass); alt. “The Takosuke Agency” | Konami’s box with its own English logo | PS front, English logo | Saturn back, localised | PS teal disc |
| [Raiden DX](raiden-dx.md) | “Original, in English”; alternative “The cabinet in a box” | Made of cabinet parts | Backlit instruction card | Power-up chart | Coin door |
| [Zanac × Zanac](zanac-x-zanac.md) | “×: two eras crossed” | The × is literal | 1986 and 2001 crossed | Timeline | Anniversary pressing |
| [Panzer Bandit](panzer-bandit.md) | “Two planes” | Depth, in layers | Cut-paper diorama | Stage cross-section | Stacked paper rings |
| [Dragon Quest IV](dragon-warrior-iv.md) | “The Book of Chapters” | Chapters and a mini medal | Toriyama with ribbon bookmarks | Chapter index | Mini medal |
| [Shin Megami Tensei](shin-megami-tensei.md) | “One new message” | The download that starts the game | Phosphor screen, art still loading | Program README | Download progress ring |
| [Persona (set of three)](persona.md) | “Upright and reversed” | The other self | Tarot card, upright | The same card reversed: the shadow | Card back |
| [DonPachi (set of two)](donpachi.md) | “Curtain fire” | The bullet curtain, sparse then dense | The title as the boss, a pattern spreading from it | Copy set in the gaps between bullets | Bullet rosette from the hub |
| [Baroque](baroque.md) | “The misshapen pearl” | The title, taken literally | Jeweller’s specimen card | Grading sheet of flaws | The pearl, with the warped grid |
| [Gaia Seed](gaia-seed.md) | “Original, in English”; alternative “Seed packet” | The title taken at its word: a seed you must dig up | Nursery seed packet with the 1996 painting as the bloom | Sowing instructions and a weed warning for Uranos | The seed in cross-section |

## The biggest gaps in the art

Ranked by how much a scan from you would help:

1. **Panzer Bandit** – every scan online is under 650 px. Unprintable without your own.
2. **Dragon Quest IV** front (740 px), **Raiden DX** back (638 px), **Zanac × Zanac** back and disc (under 800 px).
3. **Harmful Park** – the best front is 1,349 px; no inlay, obi or manual online at all.
4. **Silhouette Mirage** – no hi-res Japanese PlayStation scans (the house used the Saturn ones).
5. **Sexy Parodius** back and disc (640 px).

Quick wins that need no scanner – files online that are bigger than what you have:

- **Little Ralph** front: LaunchBox has **2818 × 2807**; your copy is 1,432 px.
- **Silhouette Mirage**: three Saturn flyers up to **2400 × 1500** and a **2380 × 3000** poster on LaunchBox.

## How to scan at 600 dpi

You only need a flatbed scanner (an A4 one is fine: a PlayStation back insert is about 151 × 118 mm and an unfolded
front booklet about 242 × 120 mm).

1. **Clean the glass** with a microfibre cloth. Dust shows at 600 dpi.
2. **Settings:** 600 dpi, 24-bit colour (48-bit if offered), and switch **off** every automatic “enhancement” –
   auto colour, sharpening, dust removal, backlight correction. You want the raw scan; fixes come later.
3. **Descreen:** printed card is made of tiny dots (halftone) that can cause moiré patterns. Save one scan with
   descreen **off** (the archive copy) and, if your software has it, one with descreen **on** at the “magazine” setting
   (the working copy).
4. **Keep it flat:** lay the item face down, put a sheet of black card on top (black stops show-through from the
   other side), and press the lid gently. For a booklet, scan each spread open flat; don’t break the spine.
5. **Square it up:** line the item against the glass edge so it is straight. A strip of ruler in the corner of one
   scan helps check the real size later (`npm run measure` uses it).
6. **Discs:** scan the label side on black card. Don’t press the lid.
7. **Save as PNG or TIFF**, never JPEG, for the archive copy.
8. **Name the files** like psxdatacenter does, so every game matches:
   `SLPS-00498-F.png` (front), `-B` (back), `-I-1`, `-I-2` (inlay pages), `-S` (obi/spine card), `-D` (disc),
   `-M-01`, `-M-02` … (manual pages). Add `-600` if you keep other resolutions.

What to scan for each game is listed in its dossier, under “Scans to make yourself”.

## Where files live

- **Never in git.** The repo ignores `games/*/art/` and `assets/logos/` for a reason: game art and trademark logos
  are not ours to publish. The audit (`npm run audit`) checks this.
- Your scans go in `games/<slug>/art/scans/`, named as above.
- Design-guide reference scans (the wishlist) belong outside the repo, for example `~/Documents/retro-reference/`,
  one folder per box.
- Logos come from your own SVG or PNG files in `assets/logos/`; the house never draws or traces them.

## How to use a brief

Each brief is a starting point, not a decision. Read the concept and the one idea; if it excites you, it becomes that
game’s direction for the front, back and disc. If not, say what you’d rather see and I’ll write another. Manuals are
deliberately left out until you have decided what you want from them.
