# Brand setup: their colours and type before round 1

Goal: the first round they open already wears their brand. Take whatever they gave, fill every variable in
`app/grounds.css` (dark and light), and write where each value came from in `taste/profile.md → Brand`. Don't ask
follow-up questions you can answer by looking; make the call and say what you guessed.

## From each kind of input

| They gave | Do this | Mark values |
|---|---|---|
| **Tokens** (W3C `tokens.json`, CSS variables, Tailwind config, Figma variables export) | Map straight across: background, text, accent / primary, borders, success / error, radii, font families | read |
| **A URL** | Fetch the page and its stylesheets (a browser if you have one, if the site blocks plain fetches). Collect CSS custom properties first (`--color-primary`…), then the colours that cover the most screen area (backgrounds), the main text colour, the colour of links and primary buttons (accent), border colours, `border-radius` on buttons and cards, `font-family` on body, headings and numbers. Never get around a site's bot protection; if it won't load, ask for a screenshot instead | read (what you saw), derived (the rest) |
| **Hex codes** | The darkest is the dark ground's `--bg` (or `--ink` in light), the lightest is the reverse, the most saturated is `--acc`. Two saturated colours: the one used on buttons is `--acc`, the other can be `--fill` | read |
| **Font names** | Google Fonts: `@import` them as the first line of `grounds.css`. Licensed (Söhne, Graphik, SF Pro…): use the closest Google stand-in and say which in the profile. Numbers: their mono if it has a plain zero, else Azeret Mono | read / stand-in |
| **A screenshot** | Look at it: background, text, accent (buttons, links, active tabs), corner roundness, rough type (serif / sans / mono, weight) | guessed |
| **A logo** | Colours only: its main colour is a candidate accent. Never copy the logo into the repo unless it's theirs and they ask | guessed |

## Filling the gaps (derive, don't ask)

- **The other theme.** They usually give one. Build the other by flipping lightness and keeping hue: dark `--bg`
  around 6-12% lightness with a hint of the brand hue, light `--bg` around 95-97%. Accent: same hue, lighter in dark,
  darker in light.
- **Contrast.** `--ink` on `--bg` at least 7:1, `--muted` at least 4.5:1, `--acc` at least 3:1 on `--bg` (darken or
  lighten it until it passes and say so). `--on-fill` on `--fill` at least 4.5:1.
- **Lines and chips** from the ink: `--line` ink at 11-12%, `--chip` 5-6%, `--chip2` 9-12%, `--panel` 3-4%.
  `--tip` = the bg, nearly opaque.
- **Up / down.** Their success / error colours if they have them, else keep the defaults (green 400 / red 400 in dark,
  deeper in light).
- **Radius.** `--r` from their cards / panels, `--r-sm` from inputs and small buttons. Pill buttons (999px) belong
  in items, not here.
- **Never** pure `#000` / `#fff` grounds unless their brand truly uses them.

## Then

1. Write `grounds.css` (font `@import` first, then `.g-dark` / `.g-light`).
2. Set `TL_START_THEME` in `app/rounds/index.js` from the interview.
3. Write `taste/profile.md → Brand`: each value, where it came from (read / derived / guessed), font stand-ins.
4. Open the app and look at a few calibration items in both themes. Fix anything that reads muddy or fails contrast.
5. Tell them in one line what you used and what you guessed ("Took your blue and Inter from the site; the dark
   theme is derived. Swap anything by saying so."). Then send them to round 1.

If they change brand later ("make the accent more orange", a new hex), edit `grounds.css` and bump `TL_V`: every
round re-skins at once, because items only use the variables.
