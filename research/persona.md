# Persona (PlayStation) – research dossier and creative brief for the set

*Last researched 6 December 2026. Covers the three PlayStation Persona games as one matching series, the way the Shin
Megami Tensei I, II and if… set was done (PR 54). Links point to the sources; no art is stored in git. “To verify” marks
anything I could not confirm from a primary source. Translations marked ASSUMED are mine, from the scans.*

## The three games

| | *Megami Ibunroku Persona* | *Persona 2: Tsumi* (Innocent Sin) | *Persona 2: Batsu* (Eternal Punishment) |
|---|---|---|---|
| Japanese title | 女神異聞録ペルソナ | ペルソナ2 罪 | ペルソナ2 罰 |
| Tagline on the box | BE YOUR TRUE MIND. | INNOCENT SIN. | ETERNAL PUNISHMENT. |
| Released (Japan) | 20 September 1996 | 24 June 1999 | 29 June 2000 |
| **Serial (first print)** | **SLPS 00500**, 1 disc | **SLPS 02100**, 1 disc | **SLPS 02825–6**, 2 discs (disc 2 is the *Sumaru TV Special Preview Disc*) |
| Price (back scan) | ¥6,800 before tax | ¥6,800 before tax | ¥6,800 before tax |
| Developer / publisher | Atlus / Atlus | Atlus / Atlus | Atlus / Atlus |
| Other Japanese prints | *PlayStation the Best* SLPS 91029; *PSone Books* SLPM 87192 | *PlayStation the Best* SLPS 91211; Asian print SCPS 45410 | *Deluxe Pack* SLPS 02785–6; *Atlus Best Collection* SLPM 86967; Asian print SCPS 45495–6 |
| English on PlayStation | US only: *Revelations: Persona* (SLUS 00339, Atlus USA, 1996), heavily rewritten | **None.** Fan translation by Gemini, 2008 (v1.0a); official English only on PSP (2011) | US only: *Persona 2: Eternal Punishment* (SLUS 01158 + bonus disc SLUS 01339, Atlus USA, 2000) |
| English fan patch for the JP disc | Complete translation of SLPS 00500 by Redeted (GitHub), with an optional enhancement patch | Gemini’s patch | Not needed (official US script) |
| PAL release | **None** | **None** | **None** |

Sources: catalogue `~/Documents/retro-library/ps1/index.json` (psxdatacenter + LaunchBox + Redump);
[psxdatacenter SLPS-00500](https://psxdatacenter.com/games/J/M/SLPS-00500.html) ·
[SLPS-02100](https://psxdatacenter.com/games/J/P/SLPS-02100.html) ·
[SLPS-02825](https://psxdatacenter.com/games/J/P/SLPS-02825.html) ·
[Wikipedia, Revelations: Persona](https://en.wikipedia.org/wiki/Revelations:_Persona) ·
[Wikipedia, Persona 2: Eternal Punishment](https://en.wikipedia.org/wiki/Persona_2:_Eternal_Punishment) ·
[TCRF, Eternal Punishment](https://tcrf.net/Persona_2:_Eternal_Punishment_(PlayStation)) ·
[Siliconera on Gemini’s Innocent Sin patch](https://siliconera.com/persona-2-innocent-sin-goes-back-to-school-learns-english) ·
[Redeted’s Persona translation (listing)](https://cdromance.org/psx-iso/megami-ibunroku-persona-be-your-true-mind-japan/) (to verify on the GitHub page itself).
Only SLPS 00500 is in Jake’s discovery list (`catalogue/ps1.json`); the other two are added by this brief.

The Asian SCPS prints and the budget reissues are ignored: the set is built from the first Japanese prints.

## What they share, and what they meant

Three games about teenagers in a Japanese city who can call up a *Persona*, another self, after playing a schoolyard
ritual. *Persona* (1996) is set in Mikage-chō around St. Hermelin High; the two halves of *Persona 2* are set in Sumaru
City, where rumours come true. *Innocent Sin* follows Tatsuya Suou and ends with the world undone; *Eternal Punishment*
follows Maya Amano, a magazine reporter, in the world that was made instead, and only Tatsuya remembers the other one.
Kazuma Kaneko designed the characters and Personas for all three.

**The thread that runs through all three boxes:** every front shows **a character with their shadow self** behind them,
the double with the yellow eyes.

- **Persona:** the hero, hand over his face, washed in violet frost; his yellow-eyed double grins over his shoulder.
  Orange flash with 女神異聞録 / 〜ペルソナ〜 and *BE YOUR TRUE MIND.*, PERSONA ghosted behind it.
- **Innocent Sin:** Tatsuya and his double in cold grey-blue, **behind barbed wire**. ペルソナ2 in red, a tall navy bar
  carrying 罪 crossing the title like the upright of a cross.
- **Eternal Punishment:** Maya, eyes shut, and her grinning double in **red and black**. ペルソナ2 across an orange
  **X**, with 罰 on it.

So the three covers are already a set by design: one face and its shadow, one colour each (violet, blue, red), one
kanji. That makes the localisation light: the English taglines are printed on the Japanese fronts already.

The backs: *Persona*’s is white, with a huge PERSONA set vertically, the cast in school uniform round a stained-glass
window, screens down the left. *Innocent Sin*’s is a painted scene of Tatsuya and Lisa (to verify) with a Persona
looming behind, headline 噂は、現実になる。 *Eternal Punishment*’s is black and red, Maya reclining with her Persona,
headline 真実は記憶の裏にある。 Discs carry the front’s art (frost, barbed wire, red) with the logo flash.

## Art inventory

In `~/Documents/retro-library/ps1/<serial>/` (fetched 6 December 2026; nothing in git):

| Game | Front | Back (with spines) | Disc | Missing online |
|---|---|---|---|---|
| Persona SLPS 00500 | `psxdc/hires-F-ALL.jpg` 971 px | `psxdc/hires-B-ALL.jpg` 1,930 px | `psxdc/hires-D-ALL.jpg` 1,077 px | Manual, inlay |
| Innocent Sin SLPS 02100 | `launchbox/box-front-japan.jpg` **640 px only** (psxdc has no hi-res front) | `psxdc/hires-B-ALL.jpg` 1,400 px | `psxdc/hires-D-ALL.jpg` 1,000 px | Front at print size, manual, inlay |
| Eternal Punishment SLPS 02825 | `psxdc/hires-F-ALL.jpg` 971 px | `psxdc/hires-B-ALL.jpg` 1,095 px | Disc 1 `psxdc/hires-D-ALL.jpg` 1,085 px | **Disc 2** (Sumaru TV), manual, inlay |

A PAL front needs about 1,400 px across to print cleanly, so every front wants Jake’s 600 dpi scan, and the
*Innocent Sin* front needs it most. LaunchBox also has Japanese flyers, clear logos and spines for all three.

**Picked (Jake, 6 December 2026):** Original, in English, for all three, with The Velvet Room register manuals.
“Upright and reversed” is kept for later.

## Edition per game – “Original, in English”

The pattern from Linda³ Again, Gradius Gaiden, Night Raid and SMT: the box Atlus printed, as if Atlus had put it out in
Europe the same year, with only the words changed. The three are built as one set.

**Common to all three**

- Standard PAL frame, band at the foot, standard spine in the standard spine font, with a **series number** (1, 2·罪,
  2·罰) so the three line up on a shelf. The corner PlayStation logo goes; ATLUS stays in its corner, outlined, no plate.
- English title **PERSONA** / **PERSONA 2** set once in a serif matched to the Japanese flash, reused on all three, with
  the Japanese kept small beneath it (as SMT kept 真・女神転生 and Gradius kept 外伝). The kanji 罪 and 罰 stay **large**,
  because they are the design: the cross and the X.
- Backs are kept and localised: same layout and art, English copy in the same blocks, English-patch or US captures in
  place of the Japanese screens, PAL legal lines and barcode area. Manual covers carry the **standard black PlayStation
  PAL panel along the bottom**.
- Names: the fan patch for *Persona* keeps the Japanese names; the 1996 US release renamed nearly everyone (Masao became
  Mark, and so on). **Ruled (Jake, 6 December 2026): names follow the translation each edition is based on**, so the Japanese names of
  the Redeted patch for *Persona*, Gemini’s patch for *Innocent Sin* and the US release for *Eternal Punishment*.

| | Persona | Innocent Sin | Eternal Punishment |
|---|---|---|---|
| Front | Violet frost art; **PERSONA** in the orange flash where 〜ペルソナ〜 sits, 女神異聞録ペルソナ small under it, *BE YOUR TRUE MIND.* kept | Barbed-wire art; **PERSONA 2** in red where ペルソナ2 sits, *INNOCENT SIN.* kept, 罪 kept large on its navy bar | Red art; **PERSONA 2** on the X, *ETERNAL PUNISHMENT.* kept, 罰 kept large |
| Back headline (ASSUMED) | The back has no headline; the two starred lines become “★ Full-polygon dungeons: a world that feels real” and “★ Events played out in a quarter-view” | **“Rumours become reality.”** (噂は、現実になる。) | **“The truth lies behind memory.”** (真実は記憶の裏にある。) |
| Back captures | English-patch captures (Redeted) | English-patch captures (Gemini) | US-version captures, official script |
| Disc | Frost print rebuilt at print size with the English flash | Silver barbed-wire print, English flash, 罪 bar kept | Disc 1: red print, English flash. **Disc 2:** the Sumaru TV preview disc, rebuilt as its own label (needs a scan) |

## Creative series edition – “Upright and reversed”

`games/persona-arcana`, `games/persona-2-tsumi-arcana`, `games/persona-2-batsu-arcana`

**The idea:** Persona is built on tarot (Personas are grouped by Major Arcana, and the cards are how you summon them).
In a reading, a card that comes up **reversed** means the shadow side of what it says. The three Japanese covers already
show each hero with their shadow. So each box is one tarot card: **upright on the front, reversed on the back.**

- **Front:** a tall card frame (Kaneko’s thin line, gold rules, a roman numeral at the head, the card’s name at the
  foot) holding the hero from the Japanese art, the double cropped out. Card per game, chosen by design:
  *Persona* **0 The Fool** (the beginning, the schoolyard game), *Innocent Sin* **XVI The Tower** (the world that falls),
  *Eternal Punishment* **XX Judgement** (the reckoning, and the second chance). The card sits on the game’s own colour,
  violet, blue or red. English title under the card; PAL band at the foot.
- **Back:** the same card, turned upside down, now showing **the double**, yellow eyes and grin, with the copy set the
  right way up around it, headed by that game’s line (“Be your true mind.” / “Rumours become reality.” / “The truth lies
  behind memory.”). Screens as small cards in a spread.
- **Disc:** the back of a tarot card: a symmetric pattern round the hub built from a butterfly (Philemon’s emblem
  across the series; to verify how it appears in each game), identical whichever way up, in the game’s colour.
- **Spine:** standard PAL, series number.
- **The one idea:** pick up the box and you are drawing a card; turn it over and you meet the other self.

The three numerals and colours make a shelf set without forcing a shared picture. No real tarot deck’s art is used;
the frames are drawn for the set.

**Recommendation:** build **Original, in English** for all three first. The Japanese fronts are already a designed
trilogy and need very little changed. “Upright and reversed” is the creative set to try next.

## Manual concepts (all three volumes, like Devil Analyze)

No Japanese manual is online for any of the three, so a translated original waits on Jake’s copies. Each concept is
one design run across three volumes, 119 × 119 mm, standard black PlayStation PAL panel along the foot of every cover.
Kaneko’s Persona art comes from Jake’s scans and stays local.

1. **The Velvet Room register (recommended, 24 pages each).** The manual is the register kept in the Velvet Room.
   Story, controls, contact (talking to demons) and fusion first; then the Personas grouped by Arcana, one Kaneko plate
   to a card with name, Arcana, level, and its affinities as a row of small marks. Centre spread: **the fusion**, drawn
   as a spread of tarot cards laid on velvet. **The one idea:** a 24-page book has 22 inside pages, and there are 22
   Major Arcana, so **the folio is the Arcana**: 0 The Fool on page 2 through XXI The World on page 23, each page with
   its card’s numeral and name in the corner. Vol. 1 violet, vol. 2 blue, vol. 3 red.
2. **Sumaru press (20 pages each).** Every manual is printed by someone inside the game. *Persona*: the St. Hermelin
   High school paper, a special issue on the strange events in Mikage-chō. *Innocent Sin*: a printout from the rumour
   board Sumaru’s students swap stories on (to verify its name in the game), rumours as headlines, each one a rule of
   play. *Eternal Punishment*: an issue of **Coolest**, the teen magazine Maya works for at Kismet Publishing, with the
   cast as cover stars and the battle system as a reader’s guide. **The one idea:** in Persona 2 a rumour that spreads
   comes true, so the manual is the thing that spreads it.
3. **Be your true mind (16 pages each).** The manual opens with the schoolyard ritual that starts every game and then
   reads as a questionnaire: answer and turn to the page that fits (“If you’d rather talk than fight, turn to Contact”).
   Each page is one question and its answer, plainly set, with a Kaneko Persona and its user facing each other across
   the gutter. **The one idea:** the game asks who you really are; the manual asks first.

## Missing scans and questions

All in `docs/action-items.md` under Persona. In short: 600 dpi scans of all three boxes (the *Innocent Sin* front is
640 px online), the three manuals, *Eternal Punishment* disc 2, captures from the English patches and the US
*Eternal Punishment*, Kaneko Persona art, the names question, and the credit for the patch teams.

Trademark logos, scans and Kaneko’s art stay in the gitignored library and `art/` folders; nothing copyrighted is
committed.
