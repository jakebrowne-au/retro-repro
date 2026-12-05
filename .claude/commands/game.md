---
description: Pick up work on one game without re-reading the project's history
argument-hint: <slug>
---
You are resuming work on the game `$ARGUMENTS` in Retro Repro.

1. Run `npm run status -- $ARGUMENTS` (with `export PATH=~/.local/node/bin:$PATH` first on Jake's Mac). It prints the
   game's status card (`games/$ARGUMENTS/STATUS.md`) and the facts worked out from the files.
2. Read only what the card points to: the `Brief:` section of the research file it names, and the parts of
   `DECISIONS.md` that apply to the piece you are about to work on. Read `docs/architecture.md` only for the theme
   or option you are about to change.
3. Say in two or three sentences where the game stands and what the card's `Next:` line asks for. Then do that, or
   wait for Jake if the card says the next step is his.

Before you end the thread, update `games/$ARGUMENTS/STATUS.md`: the `Status`, `PRs` and `Next` lines, any new ruling
under "Decisions for this game", and what is still waiting on Jake. Keep it short; history goes in the PR, not the card.
