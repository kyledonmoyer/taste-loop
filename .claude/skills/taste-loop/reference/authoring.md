# Writing a round

One file per round: `app/rounds/round-N.js`. Copy the shape of `round-1.js`.

```js
(function () {
  "use strict";
  var TL = window.TL;
  TL.round({
    id: 4,                       // = N, never reused (unique across every focus)
    focus: "ui",                 // which track: "ui" (the main component loop), or a focus like "backgrounds"
    title: "Inputs",             // short, shown in the top bar
    knobs: true,                 // optional: every item gets tint + strength (see "Knobs" below)
    motion: true,                // optional: every item gets Replay (R) and Slow (S)
    blurb: "One or two plain sentences: what this round is and what it was built from.",
    items: [
      { id: 1,                   // permanent; append only
        name: "Price slider",     // what a person would call it
        kind: "Slider",           // the component family (keeps of one family replace each other in TL_KEEPS)
        from: "R3 #12 note: thumb too big",   // why it's here: a keep, a note, a recheck, or "New idea"
        ground: "dark",          // "dark" or "light" (or a custom ground from grounds.css)
        dots: true,              // optional: sit on a faint dot-grid stage
        place: "end",            // optional: anchor to the bottom (toasts, tab bars)
        full: true,              // optional: fill the card edge to edge, no padding (backgrounds, surfaces)
        knobs: { tint: ["acc", "up"], strength: [40, 200] },  // optional: this item's own knobs (or false)
        tint: "up", strength: 140,  // optional: where the knobs start (what a kept item was left on)
        recheck: 7,              // optional: this is round N-1's item 7 shown again
        html: '<div class="s">…</div>',
        css: "@@ .s{…}",          // "@@" becomes the item's own scope class
        init: function (root) {  // optional: wire it up; return a cleanup function if you start timers
          var t = setInterval(…, 1000); return function () { clearInterval(t); };
        } }
    ]
  });
})();
```

## Ground variables (use only these for colour and type)

`--bg --ink --muted --acc --line --chip --chip2 --fill --on-fill --up --down --panel --tip --font --font-num --r --r-sm`.
Tints come from mixing: `color-mix(in srgb, var(--acc) 14%, transparent)`. A literal colour still works (the app
flips it for the other theme) but it won't follow their tokens, so avoid it.

## Knobs: tint and strength

With `knobs` on (the round or the item), the app shows tint chips (the ground's `acc`, `ink`, `up`, `down`, `muted`,
or a list you give, plus their own colour) and a Strength slider (40-200% unless you say). The item reads:

- `var(--tint)`: the colour they picked. Mix it, never hard-code: `color-mix(in srgb, var(--tint) calc(24% * var(--str)), transparent)`.
- `var(--str)`: strength as a number, 1 = 100%. Multiply amounts by it (opacity, mix %, blur, glow size).
  Keep every mix % x 2 under 100%: `color-mix` drops the whole rule above 100%.
- Canvas / WebGL items: `TL.knobs(root)` gives `{ tint, strength }`, and the app fires `tl-knobs` on root when they
  change: redraw then.

What they leave on goes out with the vote (`k` in the link) and prints under the item in `votes.mjs`.

## Recording an option

When an item has an option row, call `TL.pick(root, "Limit")` in the click handler (never on load), and restore
with `TL.picked(root)` at the start of `init`. The vote then says which option they left on, so "keep" means "keep
it like this".

## Motion items

`motion: true` gives Replay (R) and Slow (S, x4). CSS animations, transitions and Web Animations inside the item
slow down on their own. JS timers must divide their delay by `TL.speed()` (0.25 in slow motion). Put the timing
under the item in small mono ("rise 8px + fade · 420ms · ease-out"). Under reduced motion, show the end state.

## Options inside one item

When two versions differ by a setting (ring length, mono vs sans, Line vs Bars), make it one item with a small
option row in the corner, default on your best guess. The person keeps the item and says which option in the note.
That keeps rounds short and makes the difference easy to see.

## Traps (each one cost a round before)

- **Domain formats.** Write numbers and labels exactly the way the person's industry does, or the item reads as
  fake. Look it up when unsure (a real app or site in that field). Common ones:
  - Betting: totals `O 47.5` / `U 47.5` (capital letter, a space; never `o47.5`), American odds always signed
    (`+150`, `−110`), spreads signed (`−4.5`, `+3.5`), team abbreviations as the league writes them.
  - Money: currency symbol + grouping (`$12,480.00`), signed changes (`+$320`, `−2.4%`).
  - Use a real minus sign (`−`, U+2212) for negatives in display text, not a hyphen.
- **Real size.** Design items at the size they'd ship (body 14-16px, small labels 11-12px at least). The app shows
  them at real size on desktop, in the card and in the Grid; don't shrink type to fit a busy component, make the
  component simpler.

- **Keys.** Arrow keys and Backspace vote in the app. Any control that uses keys (sliders, calendars, steppers,
  text editors) must stop them: wrap it in an element with `data-keys` and stop propagation on `keydown` from inside
  it. Inputs and textareas are already safe.
- **Swipes.** Dragging a card votes. Mark draggable parts (sliders, carousels, drag handles) with `data-nodrag`.
- **Clicks in init.** Never call `.click()` on the item's own parts to animate a demo (it can trigger app handlers);
  call your own function.
- **Global class names.** Every item's CSS is in one stylesheet. Scope everything under `@@`. Don't name parts
  `.card`, `.top`, `.ico`, `.seg`, `.grid`, `.tile`, `.note`, `.send`, `.vote`, `.on` on a direct `@@ >` child, or
  anything the app uses (search `app/index.html` first).
- **Keyframes.** `@@` can't go in a keyframe name. Name them `tl<round>-<item>-<name>`.
- **Numbers that move.** Hold width with tabular figures or a mono with a plain zero, so a changing number never
  makes its box wobble. Wrap punctuation and digits you style in one span, or a flex `gap` splits the number.
- **Overlays.** A popover over content needs an opaque fill: `background: var(--tip)`.
- **Clipboard.** `navigator.clipboard.writeText(...)` needs a `.catch`, or it throws where blocked.
- **Reduced motion.** Check `matchMedia("(prefers-reduced-motion: reduce)")` before starting loops; the app also
  shortens CSS animations for you.
- **Phones.** Fields at 16px or more (iOS zooms below that); touch targets 44px; no segmented control with more than
  3 options at phone width (use a dropdown).

## Shared helpers

When several rounds need the same helper (a rolling number, a segmented control), put it in one round file and
export it (`window.TL_H = { roll: roll, … }`), then read it from later rounds. Don't copy it into every file.
