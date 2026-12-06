# Raiden DX (PlayStation) – research dossier and creative brief

*First researched 5 December 2026; rewritten 6 December 2026 in the edition-and-manual format used for Baroque,
DonPachi and Zanac × Zanac. Links point to the sources; no art is stored in git. “To verify” marks anything I could
not confirm from a primary source. Translations marked ASSUMED are mine, from the scans.*

A first pass already exists (PR 26, the “thunder” back and manual theme). This brief is the second pass: it replaces
the earlier “cabinet in a box” proposal, which is kept below as the conceptual alternative.

## At a glance

| | |
|---|---|
| Full title | 雷電DX (*Raiden DX*); the front spells it out as ディー・エックス |
| Arcade original | Seibu Kaihatsu, 1994: a rebalanced, remixed *Raiden II* |
| Released on PlayStation (Japan) | **11 April 1997** |
| **Serial (first print)** | **SLPS 00728**, 1 disc |
| Developer / publisher | Seibu Kaihatsu / Nihon System (日本システム) |
| Price (back scan) | ¥5,800 before tax |
| Barcode (back scan) | 4949794000048 |
| Players / save | 1–2 at the same time; memory card (psxdatacenter says 1 block, the back says 1–9 blocks) |
| Language | Menus and play in English (psxdatacenter); the box and manual are Japanese |
| Music | 佐藤豪 (Gō Satō) for the arcade; the PlayStation version adds newly recorded tracks (ja Wikipedia) |
| Other Japanese prints | **SCPS 45019**, same date and publisher, no barcode on the back (what it is: to verify); **Major Wave 1500** reissue SLPM 86656, Hamster, 26 October 2000, same picture with the Hamster and Major Wave marks |
| PAL / North American release | **None.** Europe got *The Raiden Project* (SLES 00051, 1995), which holds *Raiden* and *Raiden II* but not DX |

Sources: [psxdatacenter SLPS-00728](https://psxdatacenter.com/games/J/R/SLPS-00728.html) ·
[SCPS-45019](https://psxdatacenter.com/games/J/R/SCPS-45019.html) ·
[SLPM-86656](https://psxdatacenter.com/games/J/R/SLPM-86656.html) ·
[Japanese Wikipedia, 雷電DX](https://ja.wikipedia.org/wiki/雷電DX) ·
[English Wikipedia, Raiden II](https://en.wikipedia.org/wiki/Raiden_II) ·
[LaunchBox](https://gamesdb.launchbox-app.com/games/images/24349-raiden-dx) · catalogue
`~/Documents/retro-library/ps1/index.json` (all three serials flagged eligible, 5 December 2026) · the front, back and
disc scans for the price, barcode and copy.

## The game and what it meant

You choose a course at the start: **Training**, one unbroken stage about three times the usual length that ends the
game when you reach its end; **Novice**, *Raiden II*’s first five stages made a little easier; or **Expert**, nine
stages laid out as in *Raiden II* but with new scenery and enemies, the ninth hidden. When the game ends it grades you:
the **skill rating** (腕前判定). Clear Training with no lives lost, no bombs, 99 per cent of enemies destroyed and every
radar found, and a buzzer sounds: **MISSION ADVANCED**, and the game carries you on into harder courses.

Raiden was one of the biggest shooter series of the early ’90s. DX reached fifth on *Game Machine*’s table-cabinet
chart (15 September 1994), and *Gamest* readers voted it 7th best shooter of 1994. The PlayStation version adds newly
recorded music, *Viper Phase 1*’s soundtrack as an unlock, harder ARCADE 2–4 settings, replays, a gallery, and an
easier way into stage 9 (one credit, 2,000,000 points) ([ja Wikipedia](https://ja.wikipedia.org/wiki/雷電DX)).

**What the box has to say:** Raiden DX is the arcade game that *tests* you. Three courses, a grade at the end, and one
long stage that is unlike anything else in the series.

## What the Japanese release looks like

- **Front (1997):** a painted **red and white Raiden Mk-II** banking across the cover, nose cone in chrome, a blue
  wingman behind, explosions in a blue sky, and a huge olive **ground mech** below. The title sits centre-low: a
  chrome-and-violet **DX** with a yellow bolt through it, red brush kanji 雷電 over it, and ディー・エックス in yellow
  italic on a red bar. ©1997 SEIBU KAIHATSU INC. under it; セイブ開発 and 発売元:(株)日本システム bottom right.
- **Obi:** red and white, 雷電は進化し続ける! そしていま超絶ワールドへ…… (“Raiden keeps on evolving! And now, into a
  world beyond all limits……”, ASSUMED) and the title down the strip.
- **Back:** lavender, with **RAIDEN DX** in huge pale letters behind everything and a **cockpit instrument panel** as
  the ground at the foot. Headline 雷電は進化し続ける! in a red bar; three bullets on the courses, the skill rating and
  the hidden bonuses; two screenshots and the **course select screen** (練習 TRAINING · 初級 NOVICE · 上級 EXPERT) in a
  framed panel. It is busy with real game content, so by the Gradius rule it is **kept and localised**.
- **Disc:** pale **pink duotone** of the front picture, the title logo at the foot in the same pink, セイブ開発 right.
- **Arcade instruction card (on LaunchBox, misnamed “marquee”):** two panels. Left, the Mk-II seen from behind on a
  dark runway with a controls diagram (stick, SHOT, BOMB); right, the **power-up chart** in pink and blue: Vulcan,
  Laser, Plasma Laser, Nuclear and Homing missiles, Bomb and Cluster Bomb, each with its item icon and a screenshot.
  The earlier brief called this the marquee: it is the card.

## Art inventory

In `games/raiden-dx/art/` (local, gitignored) and on LaunchBox and psxdatacenter. A PAL front needs about 1,400 px.

| Item | Have | Size | Verdict |
|---|---|---|---|
| Front | `launchbox/front.png` (2000 reissue: Hamster and Major Wave in the corner) | 1380 × 1398 | Usable; the reissue marks are rebuilt out (done in the first pass). A 1997 scan would be cleaner |
| Front, 1997 with obi | `psxdc/F-500.jpg` | 500 × 443 | Reference only |
| Back | `launchbox/back.jpg` | 638 × 544 | **Too small to localise well** |
| Disc | `launchbox/disc.png` | 1667² | Good |
| Instruction card | `launchbox/arcade-marquee.jpg` | 3136 × 2160 | Big; the controls half is also `arcade-controls.jpg` |
| Arcade flyer | `launchbox/arcade-flyer.jpg` | 1134 × 1438 | Reference |
| Clear logo | `launchbox/clear-logo.png` | 3840 × 2039 | Good |
| Screenshots | `psxdc/ss1–20` | 320 × 240 | Fine for the back and manual |
| Spine, obi, inlay, manual | — | — | **Not online** |

**Picked (Jake, 6 December 2026):** Original, in English, with the One long stage manual. The cabinet in a box is kept
for later.

## Edition – “Original, in English” (recommended)

`games/raiden-dx` (rebuilds the first pass)

The pattern from Gradius Gaiden, Night Raid, DonPachi and Zanac × Zanac: the box Nihon System printed, as if it had
come out in Europe in 1997, with only the words changed. The first pass already does the front this way; the back
and manual change.

- **Front:** the 1997 painting in the PAL window, standard band at the foot. The title stays as printed: 雷電 and the
  chrome DX are the design. The katakana bar ディー・エックス becomes **RAIDEN DX** in the same yellow italic on the
  same red bar, so the reading is on the box without touching the kanji. Nothing else is added to the painting (the
  obi’s line goes on the back, where the Japanese box already carries it). Seibu Kaihatsu stays bottom right,
  outlined, no plate; the corner PlayStation logo goes into the band.
- **Back (copy ASSUMED until checked against the scan):** the Japanese layout, kept. Lavender ground, the huge pale
  RAIDEN DX behind, the cockpit panel at the foot. Red bar: “Raiden keeps on evolving!” Bullets: “Three courses,
  each with its own stages and play: Training, Novice and Expert, yours to choose.” · “A skill rating at the end of
  every course.” · “Secrets and bonus features scattered through all three courses, to keep you flying long after the
  last level.” The two screenshots and the course select panel stay where they are. The Japanese caution box becomes
  the PAL health line; players and memory card icons, barcode area and legal lines in the PAL places, British spelling.
- **Disc:** the pink duotone, rebuilt at print size (the first pass’s `disc-art.png`), with the title logo kept and
  the PAL disc furniture.
- **Spine:** standard PAL, standard spine font, RAIDEN DX.
- **Manual:** one of the three concepts below; the cover carries the standard black PlayStation PAL panel along the
  bottom, Sony lettering white.

This replaces the “thunder” back from the first pass, which was a themed ground rather than the real back. The first
pass is kept as a variant, `games/raiden-dx-thunder`, so nothing you already have is lost.

## Conceptual edition – “The cabinet in a box”

`games/raiden-dx-cabinet`

**The idea:** Raiden DX is pure arcade, so the box is made of the cabinet’s parts.

- **Front:** the **instruction card’s left panel** as a backlit panel: the Mk-II from behind on the dark runway, the
  brush kanji and chrome DX at the top, lit from behind with a soft glow and the faint grain of printed acrylic. A thin
  chrome trim frames it above the PAL band. The yellow starburst becomes “Two players at once · Choose your course ·
  Join in any time”.
- **Back:** the **power-up chart**, redrawn in English in the card’s pink and blue: Shot (up to eight levels), Missile
  (up to four), Bomb, each with its icon and a screenshot in a small monitor frame. Below it, the three courses as a
  boxed table and the skill-rating scale. Controls diagram with the pad buttons named in words.
- **Disc:** a **coin door**: INSERT COIN, the slot, ¥100, and the credit lamp, in black and chrome.
- **Spine:** standard PAL.
- **The one idea:** no other box in the set borrows its look from arcade hardware. The card is 3,136 px wide, so this
  is the one edition that needs no scan from you.

**Recommendation:** build **Original, in English** first. The 1997 painting is the strongest picture Raiden has had on
a box, and the real back is full of game content worth keeping. The cabinet is the creative edition to try next.

## Manual concepts

No manual is online, so a translated original waits on your copy. Each concept is 119 × 119 mm, about 16–20 pages,
with the standard black PlayStation PAL panel along the foot of the cover. Content in all three: the story, controls,
the three courses, shots, missiles, bombs and items, Mission Advanced, secrets, two players, the PlayStation extras
(BGM mode, ARCADE 2–4, replay, gallery), hints, translator’s notes.

1. **One long stage (recommended).** Training is the thing only DX has: a single unbroken stage, three times the usual
   length. So the manual is **one unbroken stage too**. It is a **concertina**, folded to 119 mm, that opens into a
   single strip of ground seen from above: sea, coast, city, fortress, from the first panel to the last, drawn for the
   manual in the game’s colours with no sprites lifted. The rules ride the strip like the things you fly over: the
   controls on the runway, the weapons where the items drop, the bosses where they wait. Turned over, the other side
   reads as an ordinary booklet for the long text (story, secrets, notes). **Folio:** a **mission clock** along the
   foot of every panel, “00:00” on the first and climbing to “15:00” at the end of the strip, with a small Mk-II
   marking how far you have flown. On the last panel the clock stops beside the skill rating.
2. **Strike.** 雷電 is thunder and lightning, and the course select screen has a bolt that flashes **yellow and red**:
   the colour when you choose decides your first bombs. The manual is a storm. One **lightning bolt** runs through the
   whole book, entering each spread where it left the last, so the pages read as one strike from the cover to the
   back. The pages alternate dark storm-blue and lavender, and text sits in the calm either side of the bolt.
   **Folio:** the page number is set **inside the bolt** where it meets the outer edge, and the bolt is yellow on odd
   pages and red on even ones, a key on the contents page saying “yellow: Cluster Bomb · red: Bomb”. Closest to the
   first pass’s thunder theme, but used as a structure rather than a pattern.
3. **Mission Advanced.** The manual is the skill test. It is laid out as a **pilot’s evaluation**, each section a
   graded sortie with a short checklist at its foot (“No lives lost · No bombs used”), and the inside back cover is the
   **rating screen**, a ladder of ranks with space to write your own (rank names to verify in the game). **Folio:** the
   page number sits beside an **“Enemies destroyed”** percentage that climbs page by page, from 6% on page 2 to **99%**
   on the last, where a red **MISSION ADVANCED** stamp lands, the same 99 per cent the game asks for.

## Missing scans and questions

All in `docs/action-items.md` under Raiden DX. In short: a 600 dpi scan of the back (only 638 px online, and it is the
piece to localise), the 1997 front without the obi, spine, obi, inlay and the manual; what SCPS 45019 is; the skill
rating’s rank names and the option screens; and captures of the course select, the rating screen and Mission
Advanced.

Trademark logos, scans and box art stay in the gitignored `art/` folders; nothing copyrighted is committed.
