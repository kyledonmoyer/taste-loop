/* Taste loop · starter round · Backgrounds (focus "backgrounds")
   Copy to app/rounds/round-N.js, set id to N, add N to TL_ROUNDS, and use it as the first round of a backgrounds
   focus. Twelve families of surface, all plain CSS, all tintable: every colour comes from --tint (the tint chip the
   person leaves on) and --str (the Strength slider, 1 = 100%), so the vote carries the colour and strength they liked.
   Each one has a small card on top, so it's judged in use, not as wallpaper. Swap families for ones from their brief.
   Keep every percentage x2 under 100% (Strength goes to 200%): color-mix drops the whole rule above 100%. */
(function () {
  "use strict";
  var TL = window.TL;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // A tint at a share of strength: mx(18) = the tint at 18% x Strength over transparent.
  function mx(p) { return "color-mix(in srgb, var(--tint) calc(" + p + "% * var(--str)), transparent)"; }
  var CARD = '<div class="bgs-card"><p>Balance</p><b>$12,480.00</b><span>Up $320 this month</span></div>';
  function item(id, name, kind, layers, extra) {
    var it = { id: id, name: name, kind: kind, from: "Starter · " + kind, ground: "dark", full: true,
      html: '<div class="bgs">' + CARD + "</div>",
      css: "@@ .bgs{background:" + layers + "}" + (extra || "") };
    return it;
  }
  TL.round({
    id: 0, // ← set to the round number
    focus: "backgrounds",
    title: "Calibration",
    blurb: "Twelve kinds of surface, each in your accent with a card on top. Keep what you'd put behind your own UI. The tint chips and Strength slider under the card change it, and whatever you leave on goes out with your vote.",
    knobs: { tint: true, strength: true },
    css: ".bgs{position:relative;width:100%;height:100%;display:grid;place-items:center;background-color:var(--bg)}" +
      ".bgs-card{position:relative;z-index:1;width:min(280px,80%);padding:20px 22px;border-radius:var(--r);background:color-mix(in srgb,var(--bg) 70%,transparent);" +
      "-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px var(--line);display:grid;gap:6px}" +
      ".bgs-card p{margin:0;font-size:12px;color:var(--muted)}.bgs-card b{font:400 28px/1.1 var(--font-num);letter-spacing:-.02em;color:var(--ink)}.bgs-card span{font-size:13px;color:var(--up)}",
    items: [
      item(1, "Wash from above", "Light", "radial-gradient(120% 70% at 50% -10%, " + mx(34) + ", transparent 62%), var(--bg)"),
      item(2, "Glow from a corner", "Light", "radial-gradient(90% 80% at 0% 100%, " + mx(36) + ", transparent 60%), var(--bg)"),
      item(3, "Opposite corners", "Light", "radial-gradient(70% 60% at 12% 18%, " + mx(28) + ", transparent 60%), radial-gradient(70% 60% at 92% 88%, color-mix(in srgb, var(--ink) calc(8% * var(--str)), transparent), transparent 60%), var(--bg)"),
      item(4, "Linear wash", "Wash", "linear-gradient(160deg, " + mx(30) + ", transparent 70%), var(--bg)"),
      item(5, "Soft mesh", "Mesh", "radial-gradient(60% 50% at 20% 30%, " + mx(26) + ", transparent 70%), radial-gradient(50% 60% at 80% 20%, " + mx(14) + ", transparent 70%), radial-gradient(70% 50% at 60% 90%, " + mx(20) + ", transparent 70%), var(--bg)"),
      item(6, "Dot grid", "Grid", "radial-gradient(circle, " + mx(46) + " 1px, transparent 1.5px) 0 0 / 18px 18px, var(--bg)",
        "@@ .bgs::before{content:'';position:absolute;inset:0;background:radial-gradient(80% 70% at 50% 50%, transparent 30%, var(--bg) 100%)}"),
      item(7, "Fine lines", "Lines", "repeating-linear-gradient(0deg, " + mx(22) + " 0 1px, transparent 1px 14px), var(--bg)",
        "@@ .bgs::before{content:'';position:absolute;inset:0;background:linear-gradient(180deg, transparent, var(--bg) 85%)}"),
      item(8, "Graph paper", "Grid", "linear-gradient(" + mx(20) + " 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, " + mx(20) + " 1px, transparent 1px) 0 0 / 24px 24px, var(--bg)",
        "@@ .bgs::before{content:'';position:absolute;inset:0;background:radial-gradient(70% 60% at 50% 50%, transparent 20%, var(--bg) 95%)}"),
      item(9, "Fluted", "Relief", "repeating-linear-gradient(90deg, " + mx(16) + " 0, transparent 9px, color-mix(in srgb, var(--bg) 70%, #000 30%) 16px, " + mx(16) + " 16px), var(--bg)",
        "@@ .bgs::before{content:'';position:absolute;inset:0;background:radial-gradient(90% 80% at 50% 40%, transparent 30%, var(--bg) 100%)}"),
      item(10, "Vignette only", "Quiet", "radial-gradient(100% 80% at 50% 40%, transparent 40%, color-mix(in srgb, var(--tint) calc(10% * var(--str)), color-mix(in srgb, var(--bg) 60%, #000 40%)) 100%), var(--bg)"),
      item(11, "Soft sweep", "Wash", "conic-gradient(from 210deg at 70% 30%, transparent, " + mx(22) + " 18%, transparent 40%), var(--bg)",
        "@@ .bgs::before{content:'';position:absolute;inset:0;background:radial-gradient(90% 80% at 70% 30%, transparent 20%, var(--bg) 90%)}"),
      (function () {
        var it = item(12, "Slow pulse", "Light · moves", "var(--bg)",
          "@@ .bgs::before{content:'';position:absolute;inset:0;background:radial-gradient(110% 70% at 50% -10%, " + mx(36) + ", transparent 62%);animation:tl-bgs-12 6s ease-in-out infinite alternate}" +
          "@keyframes tl-bgs-12{from{opacity:.55}to{opacity:1}}");
        it.motion = true; it.from = "Starter · Light, slowly pulsing (R replays, S slows)";
        return it;
      })()
    ]
  });
})();
