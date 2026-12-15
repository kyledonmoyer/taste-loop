# Focused loops

A focus is a loop about one subject: "let's do some backgrounds", "a bunch of order tickets", "just motion", "our
icons", "glows". It runs exactly like the main loop (rounds, keep / remove, notes, Send) but on its own track: its
rounds sit under their own name in the app's **Focus** menu, its **Kept** tab is its own library, and its calls go
in its own file. Several foci can run side by side; the link format doesn't change.

## Starting one

1. **Name it.** A short slug: `backgrounds`, `order-ticket`, `motion`, `icons`, `glow`. Give it a display name in
   `TL_FOCI` (`app/rounds/index.js`) when the slug won't read well: `{ "order-ticket": "Order ticket" }`. The main
   component loop is `ui` (shown as "Components"); a round with no `focus` is in it.
2. **Ask three things, in one message, only what you can't already tell:**
   - Where will it live? (behind a dashboard, the header of a marketing page, a phone order screen…)
   - What should it never be? (one line: "no busy textures", "no bouncing")
   - Anything to start from? (a screenshot, a reference, a component they already have)
3. **Write the brief** to `taste/focus/<slug>.md` (copy the shape of `taste/focus/README.md`): where it lives,
   the never-list, references, then **Decisions** and **Open questions** for this focus only. Global calls stay in
   `taste/profile.md`, and every focus round follows them too.
4. **Write its first round** as the next round number, with `focus: "<slug>"`. Copy a starter when one fits:

   | Starter (`.claude/skills/taste-loop/starters/`) | For |
   |---|---|
   | `backgrounds.js` | Surfaces, backgrounds, textures, glows: full-bleed, tintable, a card on top |
   | `component.js` | One component done many ways (order tickets, bet slips, date pickers, carts) |
   | `motion.js` | Timings and easings, each item looping one moment with its timing written under it |

   Set its `id`, add the number to `TL_ROUNDS`, bump `TL_V`. Swap the content for their domain (their product's
   copy and numbers, their component). Keep the shape. Tell them: "Open the app, pick **<Name>** in Focus."

A focus's first round is its calibration: a wide spread, 10-16 items, each a clearly different answer. From round
two on it follows the normal loop (rechecks, every note answered, variations of strong keeps, then new versions),
built only from that focus's keeps and notes.

## Kinds of focus, and what each needs

**One component** (order ticket, checkout, date picker). Same job, different answers: layout, density, how the main
action reads, states (empty, working, done, error). Put settings inside one item as an option row and call
`TL.pick(root, label)` on click, so the vote says which option they left on. Content must be real: their tickers,
their prices, their formats.

**Surfaces** (backgrounds, textures, header washes, glows). Use `full: true` so the item fills the card, and put a
small real card on top so it's judged in use, not as wallpaper. Turn knobs on (`knobs: true` on the round): every
colour comes from `var(--tint)` and every amount is multiplied by `var(--str)`, so the tint and strength they leave
on go out with the vote. Next round, open each kept item on the tint and strength they left (`tint`, `strength` on
the item). Check every item in light as well as dark (**B** shows both side by side): a glow that's lovely on dark often reads as a stain on paper.

**Motion** (entrances, button states, toasts, counters). Set `motion: true` on the round: each item gets Replay (R)
and Slow (S, four times slower). One moment per item, looping, with the exact timing written under it in small
mono, so a keep is a keep of that timing. CSS and Web Animations slow down on their own; JS timers divide by
`TL.speed()`. Under reduced motion show the end state and don't loop. Never let two pieces of text sit on top of
each other mid-change.

**Type, icons** (headlines, labels, number styles, an icon set). Real sizes, real copy, shown in the places they'll
be used (a row, a tab bar, a price). Options for the close calls (weight 400 / 500), not separate items.

**Effects** (image treatments, glitches, shaders). Canvas or WebGL is fine. Read the knobs with
`TL.knobs(root)` (`{ tint, strength }`) and redraw on the `tl-knobs` event the app sends to the item's root.

## Folding a focus's votes

`node tools/votes.mjs "<link>" --save` groups the output by focus and prints the knobs under each item
(`[tint up · strength 160% · left on "Limit"]`). Then:

- Standing calls for the focus go in `taste/focus/<slug>.md → Decisions` (dated, with the item). A call that
  clearly holds everywhere ("no grey text, ever") goes in `taste/profile.md` instead.
- Keeps go in `TL_KEEPS` as usual; the Kept tab only shows the current focus's, so libraries never mix. Write the
  tint and strength they left into the kept item (`tint: "up", strength: 160`) so the library shows it their way.
- `node tools/votes.mjs --status` lists every focus, its rounds, what's voted and when it was last sent: run it
  when they ask "where are we" or come back after a while.

## Finishing a focus

When a focus round comes back with everything kept and no notes, ask once whether it's done. If it is, write
"Done, <date>" at the top of `taste/focus/<slug>.md` and stop building rounds for it. Its library stays. Reopen it
with a new round whenever they ask.
