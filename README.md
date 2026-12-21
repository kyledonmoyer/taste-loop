# Taste loop

**Build a component library by saying yes or no.** Claude makes a round of live components, you keep or remove each
one (with a note when it's close), and every round after that is built only from what you kept and what you said.
A few rounds in, it's making things you'd have made.

This started as the UI review behind [kyledonmoyer.com](https://kyledonmoyer.com): 24 rounds and 450+ components in
five days, ending near a 100% keep rate. [`examples/example-profile.md`](examples/example-profile.md) shows what a
profile looks like after a few rounds (a made-up app, not anyone's real taste).

**Website and docs:** [kyledonmoyer.github.io/taste-loop](https://kyledonmoyer.github.io/taste-loop/) (source in `site/`).

**See it first:** [the Taste loop page](https://kyledonmoyer.com/experiments/taste-loop/) replays a real 24-round run,
and `demo/taste-loop-demo.html` (open it in a browser) lets you try round 1 before you install anything.

## Start (two minutes)

1. Download this repo (Code → Download ZIP, or `git clone`) and open the folder with Claude Code.
   **Already have notes on your taste?** Drop any .md files (taste notes, a brand guide, design principles) into
   `taste/notes/`. Claude reads them first and only asks what they don't answer.
2. Say **"Start a taste loop."** Claude asks a few short questions: what you're building, your brand, three things
   whose feel you love, rules you already hold, where to start, and dark or light.
   **Bring your brand:** paste a URL, hex codes, font names, a screenshot or a tokens file. Claude turns it into the
   app's colours, fonts and corners (in dark and light) before round 1, so you judge every component in your own
   brand from the first swipe. No brand yet? You start on neutral colours and the first round finds your taste.
3. Open **`app/index.html`** in a browser. Round 1 is **Calibration**: nine taste questions asked as real components
   (soft or sharp buttons, airy or dense, mono or sans numbers, quiet or loud headlines…). About five minutes.
4. Tap **Send** and paste the link back to Claude. It builds round 2 from your answers.
5. Repeat. Each round has fewer surprises and more keeps.

Plain HTML, CSS and JavaScript. No build, no dependencies. Node 18+ for the one small script.

## Using the app

| | |
|---|---|
| Keep / Remove | The big buttons, swipe right / left, or → / ← |
| Focus | **F**: switch between focused loops (shown once there's more than one) |
| Tint / Strength | The chips and slider under the card, on items that have them |
| Replay / Slow | **R** / **S** on motion items |
| Note | **N** or the pencil. A keep with a note means "like it, change this" |
| Undo | **Z**, or Undo in the toast after every vote |
| Grid | **G**: the whole round at a glance, tap any one to (re)vote. **Kept** shows your library so far |
| Dark / Light / Both | **T** flips dark and light, **B** shows both side by side. Every item works in both |
| Send | Share sheet on phones, copies a link on desktop. Your votes also stay in this browser |

To use it on a phone, put the folder anywhere you can open it: a local server, a private host, a preview deploy.

## Focused loops: one subject at a time

The loop doesn't have to be about everything. Say **"let's do some backgrounds"**, **"a bunch of order tickets"**,
**"just motion"**, **"our icons"**, and Claude starts a focus: a short brief (where it lives, what it should never
be), then a first round of 10-16 clearly different takes on just that. Each focus gets its own track in the app's
**Focus** menu and its own **Kept** library, so your backgrounds never mix with your buttons. Run as many as you like.

- **Tint and strength.** Surface and effect rounds put tint chips and a Strength slider under the card. Leave a
  background on the green at 140% and that's what your vote says.
- **Replay and slow motion.** Motion rounds get **R** (replay) and **S** (four times slower), with each item's
  timing written under it.
- **Options remember.** When an item has a setting (Market / Limit), the one you leave it on goes out with your vote.
- `node tools/votes.mjs --status` shows every focus, its rounds and what's still to vote.

Starters for backgrounds, one component and motion are in `.claude/skills/taste-loop/starters/`.

## Team rounds: alignment and consensus

Run the same round with a team, each person on their own computer.

1. Share the app with **`?team`** on the end (e.g. `…/app/index.html?team`). Send asks each person's name once, and
   their link carries it (`&who=Sam`).
2. Everyone pastes their link in one place: a Slack thread, a GitHub issue for the round, a doc. The links don't show
   anyone's votes, and opening someone else's link never merges it in, so it stays blind.
3. When everyone's in, paste the links into Claude (or point it at the issue) and say **"alignment and consensus"**.
   Claude runs `node tools/team.mjs` and writes one page: what everyone kept (ship), what everyone removed (kill), the
   split pieces as the meeting agenda, most split first, and conflicting notes side by side.

## What's inside

| Path | What it is |
|---|---|
| `app/index.html` | The review app |
| `app/grounds.css` | Your brand: the colours, fonts and corners every item uses, in dark and light |
| `app/rounds/` | One file per round, plus `index.js` (which rounds load, and `TL_KEEPS`, your curated library) |
| `tools/votes.mjs` | `node tools/votes.mjs "<link>" --save` reads a Send link: every vote, note and the calibration result |
| `tools/team.mjs` | Team rounds: everyone's links (or `--issue owner/repo#12`) → `taste/team/round-N-alignment.html` |
| `taste/notes/` | Drop your own .md files here (taste notes, brand guide, principles). Read before round 1 |
| `taste/profile.md` | Your taste, written down: references and the standing calls you've made |
| `taste/focus/` | One brief per focused loop (backgrounds, order tickets, motion…), with its own calls |
| `taste/votes.jsonl` | Every link you've sent (made by `--save`) |
| `.claude/skills/taste-loop/` | The skill: how Claude runs the loop, the interview, how to write a round, focused loops + starter rounds |
| `examples/example-profile.md` | A made-up profile after a few rounds, to show the shape |
| `demo/` | The demo page, as a file |

## Change your brand any time

Say "make the accent more orange", paste new hex codes or a new font. Claude edits `app/grounds.css` and every round
re-skins at once, since components only use those variables.

## Why it works

- **Decisions are cheap.** Yes / no on something real takes a second. A spec takes a week.
- **Notes carry the precision.** "Keep, but the ring runs into the text" is a better brief than any adjective.
- **Nothing gets asked twice.** Every standing call goes into `taste/profile.md`, and Claude never breaks one.
- **It never wanders.** New rounds come only from keeps and notes, so new component types arrive already in your style.

## License

[MIT](LICENSE). Use it, change it, share it.
