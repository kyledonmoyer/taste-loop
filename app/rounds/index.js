/* Taste loop · rounds
   TL_ROUNDS: every round file to load (rounds/round-N.js). Append a number when you add a round; never remove one
   (votes are stored by round + item id, so old rounds stay readable).
   TL_KEEPS: the curated system, [round, id] for the newest kept version of each component family. The Grid's "Kept"
   tab shows this list; while it's empty, Kept shows everything kept in this browser.
   TL_V: bump to bust the browser cache after editing a round. */
/* TL_START_THEME: which theme the app opens in ("dark", "light" or "both", side by side) until the person picks one with T. Set from setup. */
window.TL_START_THEME = "dark";
window.TL_V = 2;
window.TL_ROUNDS = [1];
window.TL_KEEPS = [];
/* TL_FOCI: display names for focused loops (a round's focus is set in its file: focus: "backgrounds"). Optional:
   a focus without a name here is shown from its slug ("order-ticket" → "Order ticket"); "ui" is "Components".
   e.g. window.TL_FOCI = { "order-ticket": "Order ticket", glow: "Glows and light" }; */
window.TL_FOCI = {};
