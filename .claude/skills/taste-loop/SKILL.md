---
name: taste-loop
description: Run a taste loop - a fast keep / remove review of live UI components in rounds, with notes, where each round is built only from the person's keeps and notes until the components match their taste and flow into their design system. Also runs focused loops on one subject (backgrounds, one component like order tickets, motion, icons, glows). Use when someone wants to start a taste loop, pastes a ?ui= link, asks for "the next round", says "let's do some <subject>", or wants to build or grow a component set by reviewing options.
---

# Taste loop

The person reviews live components one at a time (keep / remove, swipe or arrow keys, an optional note on any item
and on the whole round), taps **Send**, and pastes the link to you. You read it, fold the keeps into their system,
and build the next round **only from their keeps and notes**. Round by round you get more precise. The person makes
fast calls; you do the building and the remembering.

Notes can be long, and any item can carry **screenshots** (paste, drop or pick an image in its note). They stay in the
person's browser; Send hands them over beside the link as `taste-r<round>-<item>-<n>.jpg`, and `votes.mjs` lists
which item each belongs to. Look at every one before building the next round: a screenshot is usually the reference
they mean ("more like this"), not a bug report. If the link says an item has screenshots and none came with it, ask.

The app is `app/` (open `app/index.html`, no build). Rounds are `app/rounds/round-N.js`, listed in
`app/rounds/index.js`. Their taste is written down in `taste/profile.md`. Their votes are logged in
`taste/votes.jsonl`. If the project has no `app/` yet, copy the kit's `app/`, `tools/` and `taste/` folders in first.

## The loop

### 0. Setup (first time only)

1. **Read their notes, then interview.** Read every .md file in `taste/notes/` and anything they attach (taste
   notes, brand guide, principles). Then ask the questions in `reference/interview.md` those didn't answer, in one
   message, short. Don't wait on answers you can find yourself (read their repo, tokens, site).
2. **Bring in what exists.** If they have tokens (W3C `tokens.json`, CSS variables, Tailwind config, a Figma export),
   read them. If they name sites or brands they love, look at them (a browser if you have one) and note what they
   share: type, density, corners, colour use, motion.
3. **Put them in their own brand before round 1.** Follow `reference/brand.md`: whatever they gave (URL, hex codes,
   fonts, screenshot, logo, tokens) becomes `app/grounds.css`, a dark and a light ground with every variable listed
   at the top of that file, brand fonts included. Set `TL_START_THEME` in `app/rounds/index.js`. Nothing given?
   Keep the neutral defaults and say so in one line. The point: from the first swipe they judge components in their
   own colours and type, not ours.
4. **Write `taste/profile.md`** from the answers: what they're building, references, and any rules they already hold.
5. **Round 1 is the calibration round** (`app/rounds/round-1.js`, 18 items, 9 taste axes). Leave it as is unless
   their answers already settle an axis; then swap that pair for two of their own component types. Tell them to
   open the app, go through it (5 minutes, phone is fine), and send the link.

### 1. Read the link

Run `node tools/votes.mjs "<link>" --save`. It prints every vote and note with item names, grouped by focus, the
knobs left on each item (tint, strength, the option it was left on), the calibration profile, and logs the link.
`--status` lists every focus and where it's at. Read every note: **a keep with a note means "I like it, change X"**, and the change is not
optional. A remove with a note tells you what to avoid. The round note is the steer for the next round.
**Tune** rows (printed under the round) are axes the person dragged by hand at the end of the round: they win over
what the calibration votes imply. Write a moved row into `taste/profile.md` as a Decision ("Buttons: sharp (Tune,
R3)") and build the next round to match it.

### 2. Fold the keeps in

- **Profile.** Write anything that became a standing call into `taste/profile.md → Decisions`, in their words, with
  the date and the item it came from (e.g. "Reminders say what to do, not what's late. R2 #4, 2026-01-14"). Once a call is
  written down, never ask it again and never break it in a later round.
- **System.** Add each keep to `TL_KEEPS` in `app/rounds/index.js` as `[round, id]`. When a newer keep refines the
  same family (a second version of the watchlist), replace the older entry, so the list is always the newest
  version of each component. The Grid's **Kept** tab shows this list: it is their component library.
- **Their real system.** If the project has a tokens file or a components folder, move settled values and kept
  components there too (tokens for decisions about colour, type, radius, motion; a component file per settled
  family). Keep one copy: the app's round file can stay as the record.
- **Fix kept items in place** when the note is a small fix ("ring runs into the text"): edit that item in its round
  file, keep its id, and say it was fixed in place. Bigger changes become new items in the next round.

### 3. Build the next round

Write `app/rounds/round-<N+1>.js`, add `N+1` to `TL_ROUNDS`, bump `TL_V`. Follow `reference/authoring.md` (item
shape, scoping, traps). What goes in, in this order:

1. **Rechecks**: removes they think were mis-swipes (they'll say), as copies with `recheck: <old id>`.
2. **Every note answered**: one item per kept-with-a-note, doing exactly what the note asked.
3. **Variations of strong keeps**: 2-4 versions of the keeps they praised, as options inside one item when the
   difference is a setting (an option row: Short / Long ring), as separate items when it's a different look.
4. **New component types the system doesn't have yet**, built in the style the keeps settled (once the calibration
   axes are settled, every round should add some). Ask what's missing when you can't tell.

Never invent a new direction. If you think something they haven't seen would suit them, add at most one item and
label it `from: "New idea"`. Size: 12-20 items once they're refining, up to ~50 when they're exploring a new area.

### 4. Check, then hand it over

Open the app (a browser or Playwright) and step through the new round in dark and light (key `T`, or `B` for both side by side): no console
errors, nothing clipped by its card, no text under a chip, every control works, motion off under reduced motion.
Then open the Grid (key `G`) at desktop width (1440px) and phone width (390px): tiles fill the window, every item
fills its tile, type is readable, and nothing (a toast, a tab bar) sits under a tile's name label.
Then send one short message: what you folded in, what the round covers, the link. No list of questions at the end.

## Focused loops: "let's do some backgrounds"

When they ask for rounds on one subject ("let's do some backgrounds", "a bunch of order tickets", "just motion",
"our icons"), start a **focus**: its own track in the app (the Focus menu), its own Kept library, its own brief in
`taste/focus/<slug>.md`. Every round file has a `focus` (default `"ui"`, the main component loop). Follow
`reference/focus.md`: name it, ask at most three short questions, write the brief, then write its first round from
a starter in `starters/` (`backgrounds.js`, `component.js`, `motion.js`) with their own content. After that it's the
normal loop, built only from that focus's keeps and notes, plus every global call in `taste/profile.md`.

Items can carry **knobs** (`knobs: true`): a tint row and a Strength slider under the card. Whatever they leave on
goes out with the vote, and `votes.mjs` prints it under the item. Motion rounds (`motion: true`) get Replay and Slow.
Surfaces use `full: true`. Details are in `reference/authoring.md`.

## Team rounds: alignment and consensus

When a team reviews the same round, each person votes on their own computer. No server: links are the transport.

1. **Hand it out.** Give everyone the app with `?team` on the URL (`?team&who=Sam` pre-names a person). Send then
   asks for a name once and every link carries `&who=<name>`. Opening someone else's link never merges their votes,
   so nobody sees anyone else's calls before they've made their own.
2. **Collect in one place** they already use: a Slack thread, a GitHub issue for the round, a doc. If the person
   knows who's voting, pass `--expect "Sam,Ana,Lee"` (or a count): the tool says who's missing and shows nothing
   until everyone's in (`--now` overrides).
3. **Run it.** `node tools/team.mjs "<link>" …`, `--file <pasted thread>`, or `--issue owner/repo#N` (uses `gh`, or
   `GITHUB_TOKEN`). It prints the result and writes `taste/team/round-N-alignment.md` + `.html`.
4. **Read it, then write a short read on top.** Consensus keep = ship; consensus remove = kill; alignment gaps = the
   meeting agenda, most split first. The tool can't tell whether notes conflict: read every note on a gap and on
   "kept by everyone, notes to reconcile", and say in one line per piece what the real disagreement is (e.g. "both
   keep it; Ana wants it denser, Lee wants more room"). Point out calibration axes that differ: those are team
   taste questions, not component questions.
5. **After the meeting**, fold in only what the team agreed: consensus keeps go to `TL_KEEPS`, agreed calls go to
   `taste/profile.md → Decisions` marked "team, R<N>". Build the next round from the consensus keeps plus the notes
   on them, and bring each unresolved gap back as an item with options (one per side), not a guess.

## Rules that keep the loop working

- **Ids are permanent.** Votes are stored by round + item id. Append items, never renumber or reuse an id, never
  delete a round file. "Hide, don't delete": to retire an item, leave it and drop it from `TL_KEEPS`.
- **Vars only.** Items use the ground variables (`var(--ink)`, `var(--acc)`, `var(--up)`...), never colour literals,
  so they work in light and dark and re-skin when tokens change.
- **Real content.** Real-sounding copy and numbers from their domain, never lorem ipsum or grey placeholder blocks.
  Write numbers the way their industry writes them (see "Domain formats" in `reference/authoring.md`): a wrong
  format (a total shown as `o47.5`) reads as fake to anyone who works in that field, and costs you their trust.
- **Every vote stays recoverable.** They may ask to see all their removes again; the Grid shows every vote, and
  `node tools/votes.mjs --history` prints everything ever sent.
- **Their words win.** When a note contradicts the profile, the note is newer: update the profile.
