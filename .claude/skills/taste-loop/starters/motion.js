/* Taste loop · starter round · Motion (focus "motion")
   Copy to app/rounds/round-N.js, set id to N, add N to TL_ROUNDS. Every item loops one piece of motion with its exact
   timing written under it, so a keep is a keep of that timing. motion: true on the round gives every item Replay (R)
   and Slow (S, x4). CSS and Web Animations slow down on their own; JS timers divide by TL.speed(). Under reduced
   motion an item shows its end state and doesn't loop. */
(function () {
  "use strict";
  var TL = window.TL;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return [].slice.call(r.querySelectorAll(s)); }
  var OUT = "cubic-bezier(.22,1,.36,1)";
  // Run step() now and every `ms` (stretched in slow motion). Returns the cleanup.
  function every(ms, step) { var t = 0, alive = true; function go() { if (!alive) return; step(); if (!RM) t = setTimeout(go, ms / TL.speed()); } go(); return function () { alive = false; clearTimeout(t); }; }
  var CAP = "@@ .w{display:grid;gap:22px;justify-items:center}@@ .cap{font:400 11px var(--font-num);color:var(--muted);letter-spacing:.02em}";
  function wrap(inner, cap) { return '<div class="w">' + inner + '<span class="cap">' + cap + "</span></div>"; }

  TL.round({
    id: 0, // ← set to the round number
    focus: "motion",
    title: "Calibration",
    blurb: "Six everyday moments, each with one timing. Keep the ones that feel like you. R replays, S plays everything four times slower.",
    motion: true,
    items: [
      { id: 1, name: "List rises in, one by one", kind: "Entrance", from: "Starter · stagger", ground: "dark", dots: true,
        html: wrap('<ul class="l"><li>Groceries</li><li>Rent</li><li>Phone</li><li>Transit</li></ul>', "rise 8px + fade · 420ms · 60ms apart · ease-out"),
        css: CAP + "@@ .l{list-style:none;margin:0;padding:0;width:240px;display:grid;gap:8px}@@ li{padding:12px 14px;border-radius:var(--r-sm);background:var(--panel);box-shadow:inset 0 0 0 1px var(--line)}",
        init: function (r) { return every(2600, function () { $$(r, "li").forEach(function (li, i) { li.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: RM ? 0 : 420, delay: RM ? 0 : i * 60, easing: OUT, fill: "backwards" }); }); }); } },
      { id: 2, name: "Number counts up", kind: "Numbers", from: "Starter · count", ground: "dark", dots: true,
        html: wrap('<b class="n">$0</b>', "count 0 → 12,480 · 900ms · ease-out"),
        css: CAP + "@@ .n{font:300 44px/1 var(--font-num);letter-spacing:-.02em;font-variant-numeric:tabular-nums}",
        init: function (r) {
          var el = $(r, ".n"), raf = 0;
          var stop = every(2600, function () {
            if (RM) { el.textContent = "$12,480"; return; }
            var t0 = performance.now(), D = 900 / TL.speed();
            cancelAnimationFrame(raf);
            (function f(t) { var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = "$" + Math.round(12480 * e).toLocaleString("en-US"); if (k < 1) raf = requestAnimationFrame(f); })(t0);
          });
          return function () { stop(); cancelAnimationFrame(raf); };
        } },
      { id: 3, name: "Toast slides up", kind: "Toast", from: "Starter · in and out", ground: "dark", place: "end",
        html: wrap('<div class="t">Saved to your library</div>', "in 360ms ease-out · holds 1.6s · out 200ms"),
        css: CAP + "@@ .t{padding:12px 18px;border-radius:999px;background:var(--tip);box-shadow:inset 0 0 0 1px var(--line)}",
        init: function (r) { var t = $(r, ".t"); return every(3000, function () { if (RM) return; t.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none", offset: .17 }, { opacity: 1, transform: "none", offset: .9 }, { opacity: 0, transform: "translateY(6px)" }], { duration: 2160, easing: "linear", fill: "both" }); }); } },
      { id: 4, name: "Button works, then lands", kind: "Button", from: "Starter · press → working → done", ground: "dark", dots: true,
        html: wrap('<button class="b">Pay $86.40</button>', "press 120ms · working 1.2s · done holds 1.4s"),
        css: CAP + "@@ .b{height:46px;min-width:200px;border:0;border-radius:999px;background:var(--fill);color:var(--on-fill);font:500 15px var(--font);transition:background .3s,color .3s,transform .12s}" +
          "@@ .b.w{background:color-mix(in srgb,var(--acc) 18%,transparent);color:var(--ink);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--acc) 50%,transparent)}@@ .b.p{transform:scale(.97)}",
        init: function (r) {
          var b = $(r, ".b"), ts = [];
          function later(fn, ms) { ts.push(setTimeout(fn, ms / TL.speed())); }
          var stop = every(4000, function () {
            if (RM) { b.textContent = "Paid"; return; }
            b.className = "b p"; later(function () { b.className = "b w"; b.textContent = "Paying…"; }, 120);
            later(function () { b.className = "b"; b.textContent = "Paid"; }, 1320);
            later(function () { b.textContent = "Pay $86.40"; }, 2720);
          });
          return function () { stop(); ts.forEach(clearTimeout); };
        } },
      { id: 5, name: "Progress fills", kind: "Progress", from: "Starter · fill", ground: "dark", dots: true,
        html: wrap('<div class="p"><i></i></div>', "fill 1.4s · ease-in-out · fades out 300ms"),
        css: CAP + "@@ .p{width:260px;height:4px;border-radius:999px;background:var(--chip2);overflow:hidden}@@ .p i{display:block;height:100%;width:100%;background:var(--acc);border-radius:inherit;transform-origin:left}",
        init: function (r) { var i = $(r, ".p i"); return every(2400, function () { if (RM) return; i.animate([{ transform: "scaleX(0)", opacity: 1 }, { transform: "scaleX(1)", opacity: 1, offset: .82 }, { transform: "scaleX(1)", opacity: 0 }], { duration: 1700, easing: "ease-in-out", fill: "both" }); }); } },
      { id: 6, name: "Card opens in place", kind: "Expand", from: "Starter · height glides", ground: "dark", dots: true,
        html: wrap('<div class="c"><b>March statement</b><div class="x"><div><p>Opening $3,215.40</p><p>Spent $1,904.12</p><p>Closing $1,311.28</p></div></div></div>', "height 380ms · ease-out · content fades 240ms"),
        css: CAP + "@@ .c{width:260px;padding:14px 16px;border-radius:var(--r-sm);background:var(--panel);box-shadow:inset 0 0 0 1px var(--line)}" +
          "@@ .x{display:grid;grid-template-rows:0fr;transition:grid-template-rows .38s " + OUT + "}@@ .x>div{overflow:hidden;opacity:0;transition:opacity .24s}" +
          "@@ .c.o .x{grid-template-rows:1fr}@@ .c.o .x>div{opacity:1}@@ p{margin:10px 0 0;color:var(--muted);font-size:13px}",
        init: function (r) { var c = $(r, ".c"), k = 0; return every(1800, function () { if (RM) { c.classList.add("o"); return; } c.classList.toggle("o", !(k++ % 2)); }); } }
    ]
  });
})();
