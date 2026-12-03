# Setup interview

First read every file in `taste/notes/` (their own .md files: taste notes, a brand guide, design principles, a profile
from another taste loop) and anything they paste or attach. Then ask only what those didn't answer, in one short
message. Say they can skip any, and that they can drop more .md files into `taste/notes/` at any time. Fill gaps
yourself from their repo, tokens and links rather than asking twice.

1. **What are you building?** (product, who uses it, phone or desktop first)
2. **Got a brand?** Paste anything: a URL, hex codes, font names, a screenshot or a logo. Or a tokens file, a
   component library, a Figma export. "Nothing yet" is fine: they start on the neutral grounds, and the calibration
   round finds their taste.
3. **Three sites, apps or brands whose feel you love**, and one you don't. (Feel, not features.)
4. **Any rules you already hold?** Things like "no pure white", "numbers in mono", "never two button colours".
5. **What should the first rounds cover?** A screen you need soon (a checkout, a dashboard, settings), or
   "start broad".
6. **Dark, light or both?** Which one your product mostly lives in. The app opens in it; every item still works in
   both.

## Turning answers into setup

| Answer | Goes into |
|---|---|
| Product + users | `taste/profile.md → Building`; picks the content for items (a trading app gets tickers, a shop gets products) |
| Brand (URL, hex, fonts, screenshot, logo) | `app/grounds.css` via `reference/brand.md`; `taste/profile.md → Brand` |
| Existing tokens | `app/grounds.css` (dark + light ground); `taste/profile.md → System` says where the real tokens live |
| Dark / light / both | `TL_START_THEME` in `app/rounds/index.js` ("both" = dark) |
| Loved / disliked references | `taste/profile.md → References`, with what they share (type, density, corners, colour, motion) |
| Rules | `taste/profile.md → Decisions`, dated, marked "from setup" |
| First area | The content of the first round after calibration |

Their own notes (`taste/notes/*.md`, or files they attach) win over your guesses: copy each rule into `Decisions`
with the file it came from ("from notes/brand.md"), put references and brand facts in their sections, and skip the
calibration axes the notes already settle (swap those pairs in round 1 for two of their own component types).
