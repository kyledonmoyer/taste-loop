/* Taste loop · Round 1: Calibration
   Nine taste axes, two poles each (18 items). The same job done two different ways, so a few minutes of keep /
   remove shows where your taste sits before any real components get built. Keeping both poles of an axis = "either
   is fine"; removing both = "neither, tell me what you want" (a note helps most here).
   Each item carries { axis, pole } so tools/votes.mjs can read the result as a profile.
   Rules every round follows: vars only (from grounds.css), "@@" = the item's scope class, ids are permanent. */
(function () {
  "use strict";
  var TL = window.TL;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return [].slice.call(r.querySelectorAll(s)); }
  function loop(fn, ms) { var iv = setInterval(fn, ms); fn(); return function () { clearInterval(iv); }; }

  TL.round({
    id: 1,
    title: "Calibration",
    blurb: "Nine questions of taste, asked as components. Each pair does the same job two ways: keep what feels like you, remove what doesn't, and add a note when it's close. Keeping both = either works for you.",
    items: [

      /* ── Corners + weight: buttons ── */
      { id: 1, axis: "buttons", pole: "soft", name: "Soft pill buttons", kind: "Buttons", from: "Calibration · Buttons: soft",
        ground: "dark",
        html: '<div class="b"><button class="p">Continue</button><button class="s">Not now</button></div>',
        css: "@@ .b{display:flex;gap:10px}@@ button{font:500 15px/1 var(--font);height:44px;padding:0 22px;border-radius:999px;border:0;cursor:pointer;transition:transform .2s cubic-bezier(.22,1,.36,1),background .2s}" +
          "@@ .p{background:var(--fill);color:var(--on-fill)}@@ .s{background:var(--chip);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}@@ button:hover{transform:translateY(-1px)}@@ button:active{transform:scale(.97)}" },
      { id: 2, axis: "buttons", pole: "sharp", name: "Sharp mono buttons", kind: "Buttons", from: "Calibration · Buttons: sharp",
        ground: "dark",
        html: '<div class="b"><button class="p">Continue</button><button class="s">Not now</button></div>',
        css: "@@ .b{display:flex;gap:8px}@@ button{font:500 11.5px/1 var(--font-num);letter-spacing:.08em;text-transform:uppercase;height:40px;padding:0 18px;border-radius:2px;border:0;cursor:pointer;transition:background .15s,color .15s}" +
          "@@ .p{background:var(--ink);color:var(--bg)}@@ .s{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}@@ .s:hover{background:var(--ink);color:var(--bg)}" },

      /* ── Density: a card ── */
      { id: 3, axis: "density", pole: "airy", name: "Airy card", kind: "Card", from: "Calibration · Density: airy",
        ground: "dark", dots: true,
        html: '<article class="c"><p class="k">Savings</p><p class="v">$12,480</p><p class="m">Up $320 this month. Next deposit Friday.</p><button>View account</button></article>',
        css: "@@ .c{width:min(340px,100%);padding:32px;border-radius:var(--r);background:color-mix(in srgb,var(--bg) 82%,var(--ink) 6%);box-shadow:inset 0 0 0 1px var(--line)}" +
          "@@ p{margin:0}@@ .k{color:var(--muted);font-size:13px}@@ .v{font:300 44px/1.1 var(--font);margin:14px 0 10px;letter-spacing:-.01em}@@ .m{color:var(--muted);font-size:14px;line-height:1.5}" +
          "@@ button{margin-top:28px;font:500 14px var(--font);color:var(--ink);background:none;border:0;padding:0;cursor:pointer;border-bottom:1px solid var(--line);padding-bottom:3px}" },
      { id: 4, axis: "density", pole: "dense", name: "Dense card", kind: "Card", from: "Calibration · Density: dense",
        ground: "dark", dots: true,
        html: '<article class="c"><div class="h"><b>Accounts</b><span>4</span></div>' +
          ['Savings|12,480.00|+320', 'Chequing|3,215.40|−85', 'TFSA|41,902.11|+1,104', 'Credit|−612.30|−48'].map(function (r) {
            var x = r.split("|"); return '<div class="r"><span>' + x[0] + '</span><span class="n">' + x[1] + '</span><span class="n ' + (x[2][0] === "+" ? "u" : "d") + '">' + x[2] + "</span></div>"; }).join("") + "</article>",
        css: "@@ .c{width:min(360px,100%);padding:12px 14px;border-radius:var(--r-sm);background:color-mix(in srgb,var(--bg) 82%,var(--ink) 6%);box-shadow:inset 0 0 0 1px var(--line);font-size:13px}" +
          "@@ .h{display:flex;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid var(--line);margin-bottom:4px}@@ .h b{font-weight:500}@@ .h span{color:var(--muted);font-family:var(--font-num)}" +
          "@@ .r{display:grid;grid-template-columns:1fr auto 64px;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)}@@ .r:last-child{border:0}@@ .n{font-family:var(--font-num);font-size:12px;text-align:right}@@ .u{color:var(--up)}@@ .d{color:var(--down)}" },

      /* ── Numbers ── */
      { id: 5, axis: "numbers", pole: "mono", name: "Mono numbers", kind: "Stat row", from: "Calibration · Numbers: mono",
        ground: "dark",
        html: '<div class="s"><div><p>Visitors</p><b class="t">48,210</b></div><div><p>Signups</p><b class="t">1,902</b></div><div><p>Rate</p><b class="t">3.94%</b></div></div>',
        css: "@@ .s{display:flex;gap:36px}@@ p{margin:0 0 8px;color:var(--muted);font-size:12px}@@ b{font:400 26px/1 var(--font-num);letter-spacing:-.02em}",
        init: function (r) { var n = 48210; return loop(function () { n += Math.round(Math.random() * 40); $(r, ".t").textContent = n.toLocaleString("en-US"); }, 1400); } },
      { id: 6, axis: "numbers", pole: "sans", name: "Sans numbers", kind: "Stat row", from: "Calibration · Numbers: sans",
        ground: "dark",
        html: '<div class="s"><div><p>Visitors</p><b class="t">48,210</b></div><div><p>Signups</p><b class="t">1,902</b></div><div><p>Rate</p><b class="t">3.94%</b></div></div>',
        css: "@@ .s{display:flex;gap:36px}@@ p{margin:0 0 8px;color:var(--muted);font-size:12px}@@ b{font:500 30px/1 var(--font);font-variant-numeric:tabular-nums;letter-spacing:-.02em}",
        init: function (r) { var n = 48210; return loop(function () { n += Math.round(Math.random() * 40); $(r, ".t").textContent = n.toLocaleString("en-US"); }, 1400); } },

      /* ── Choosing one of a few ── */
      { id: 7, axis: "choice", pole: "glide", name: "Gliding segmented control", kind: "Segmented", from: "Calibration · Choice: glide",
        ground: "dark",
        html: '<div class="g" style="--i:0"><span class="th"></span><button class="on">Day</button><button>Week</button><button>Month</button></div>',
        css: "@@ .g{position:relative;display:grid;grid-template-columns:repeat(3,1fr);padding:3px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line);width:260px}" +
          "@@ .th{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/3);border-radius:999px;background:var(--chip2);transform:translateX(calc(var(--i)*100%));transition:transform .42s cubic-bezier(.22,1,.36,1)}" +
          "@@ button{position:relative;font:400 14px var(--font);height:34px;border:0;background:none;color:var(--muted);cursor:pointer;transition:color .2s}@@ button.on{color:var(--ink)}",
        init: function (r) { var g = $(r, ".g"); $$(r, "button").forEach(function (b, i, all) { b.addEventListener("click", function () { g.style.setProperty("--i", i); all.forEach(function (x) { x.classList.toggle("on", x === b); }); }); }); } },
      { id: 8, axis: "choice", pole: "tabs", name: "Underline tabs", kind: "Segmented", from: "Calibration · Choice: tabs",
        ground: "dark",
        html: '<div class="t"><button class="on">Day</button><button>Week</button><button>Month</button></div>',
        css: "@@ .t{display:flex;gap:26px;border-bottom:1px solid var(--line);width:260px}" +
          "@@ button{font:500 14px var(--font);padding:0 0 12px;border:0;background:none;color:var(--muted);cursor:pointer;box-shadow:inset 0 -2px 0 transparent;transition:color .15s,box-shadow .15s}@@ button.on{color:var(--ink);box-shadow:inset 0 -2px 0 var(--acc)}",
        init: function (r) { $$(r, "button").forEach(function (b, i, all) { b.addEventListener("click", function () { all.forEach(function (x) { x.classList.toggle("on", x === b); }); }); }); } },

      /* ── Status ── */
      { id: 9, axis: "status", pole: "dot", name: "Pulsing status dot", kind: "Status", from: "Calibration · Status: dot",
        ground: "dark",
        html: '<div class="l"><p><i></i>Live</p><p><i class="w"></i>Building</p><p><i class="o"></i>Offline</p></div>',
        css: "@@ .l{display:grid;gap:14px}@@ p{margin:0;display:flex;align-items:center;gap:10px;font-size:15px}" +
          "@@ i{position:relative;width:7px;height:7px;border-radius:50%;background:var(--up)}@@ i::after{content:'';position:absolute;inset:-5px;border-radius:50%;box-shadow:0 0 0 1.5px var(--up);opacity:0;animation:tl1pulse 2.4s ease-out infinite}" +
          "@@ i.w{background:var(--acc)}@@ i.w::after{box-shadow:0 0 0 1.5px var(--acc)}@@ i.o{background:var(--muted)}@@ i.o::after{display:none}" +
          "@keyframes tl1pulse{0%{transform:scale(.4);opacity:.9}40%,100%{transform:scale(1);opacity:0}}" },
      { id: 10, axis: "status", pole: "chip", name: "Tinted status chips", kind: "Status", from: "Calibration · Status: chip",
        ground: "dark",
        html: '<div class="l"><span class="u">Live</span><span class="w">Building</span><span class="o">Offline</span></div>',
        css: "@@ .l{display:flex;gap:8px}@@ span{font:500 12.5px/1 var(--font);padding:7px 11px;border-radius:999px}" +
          "@@ .u{color:var(--up);background:color-mix(in srgb,var(--up) 14%,transparent)}@@ .w{color:var(--acc);background:color-mix(in srgb,var(--acc) 16%,transparent)}@@ .o{color:var(--muted);background:var(--chip)}" },

      /* ── Motion ── */
      { id: 11, axis: "motion", pole: "spring", name: "Springy toast", kind: "Toast", from: "Calibration · Motion: spring",
        ground: "dark", place: "end",
        html: '<div class="t">Saved to your library</div>',
        css: "@@ .t{padding:12px 18px;border-radius:999px;background:var(--tip);box-shadow:inset 0 0 0 1px var(--line);font-size:14px;transform:translateY(80px);opacity:0}" +
          "@@ .t.in{animation:tl1in .7s cubic-bezier(.34,1.56,.64,1) forwards}@@ .t.out{animation:tl1out .25s ease-in forwards}" +
          "@keyframes tl1in{from{transform:translateY(80px) scale(.9);opacity:0}to{transform:none;opacity:1}}@keyframes tl1out{from{transform:none;opacity:1}to{transform:translateY(20px);opacity:0}}",
        init: function (r) { var t = $(r, ".t"), k = 0; return loop(function () { if (RM) { t.style.cssText = "transform:none;opacity:1"; return; } t.className = "t " + (k++ % 2 ? "out" : "in"); }, 1600); } },
      { id: 12, axis: "motion", pole: "calm", name: "Calm toast", kind: "Toast", from: "Calibration · Motion: calm",
        ground: "dark", place: "end",
        html: '<div class="t">Saved to your library</div>',
        css: "@@ .t{padding:12px 18px;border-radius:999px;background:var(--tip);box-shadow:inset 0 0 0 1px var(--line);font-size:14px;opacity:0;transform:translateY(6px);transition:opacity .6s ease,transform .6s cubic-bezier(.22,1,.36,1)}" +
          "@@ .t.in{opacity:1;transform:none}",
        init: function (r) { var t = $(r, ".t"), k = 0; return loop(function () { t.classList.toggle("in", RM || !(k++ % 2)); }, 1600); } },

      /* ── Colour ── */
      { id: 13, axis: "colour", pole: "restrained", name: "One accent", kind: "Tags", from: "Calibration · Colour: restrained",
        ground: "dark",
        html: '<div class="w"><span class="on">Design</span><span>Research</span><span>Motion</span><span>Writing</span><span class="on">Systems</span></div>',
        css: "@@ .w{display:flex;flex-wrap:wrap;gap:8px;max-width:330px}@@ span{font-size:14px;padding:8px 14px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line);color:var(--muted)}" +
          "@@ span.on{color:var(--ink);box-shadow:inset 0 0 0 1px var(--acc);background:color-mix(in srgb,var(--acc) 12%,transparent)}" },
      { id: 14, axis: "colour", pole: "vivid", name: "Colour per tag", kind: "Tags", from: "Calibration · Colour: vivid",
        ground: "dark",
        html: '<div class="w"><span style="--h:28">Design</span><span style="--h:200">Research</span><span style="--h:300">Motion</span><span style="--h:140">Writing</span><span style="--h:55">Systems</span></div>',
        css: "@@ .w{display:flex;flex-wrap:wrap;gap:8px;max-width:330px}@@ span{font:500 14px var(--font);padding:8px 14px;border-radius:999px;color:oklch(.82 .12 var(--h));background:oklch(.82 .12 var(--h) / .14)}" +
          "@@.lt span{color:oklch(.45 .14 var(--h));background:oklch(.6 .14 var(--h) / .14)}" },

      /* ── Headline voice ── */
      { id: 15, axis: "headline", pole: "quiet", name: "Quiet headline", kind: "Headline", from: "Calibration · Headline: quiet",
        ground: "dark",
        html: '<header><p class="k">Studio · 2026</p><h1>Small tools for careful work.</h1><p class="l">Made slowly, used daily.</p></header>',
        css: "@@ header{max-width:420px}@@ p,@@ h1{margin:0}@@ .k{font:400 11px var(--font-num);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}" +
          "@@ h1{font:300 34px/1.15 var(--font);letter-spacing:-.005em;margin:14px 0 10px}@@ .l{color:var(--muted);font-size:15px}" },
      { id: 16, axis: "headline", pole: "loud", name: "Loud headline", kind: "Headline", from: "Calibration · Headline: loud",
        ground: "dark",
        html: '<header><h1>SMALL TOOLS<br>FOR CAREFUL<br>WORK.</h1><p class="l">Made slowly, used daily.</p></header>',
        css: "@@ header{max-width:420px}@@ p,@@ h1{margin:0}@@ h1{font:800 50px/.9 var(--font);letter-spacing:-.045em}@@ .l{margin-top:16px;color:var(--acc);font-weight:600;font-size:15px}" },

      /* ── Fields ── */
      { id: 17, axis: "fields", pole: "line", name: "Underline field", kind: "Field", from: "Calibration · Fields: line",
        ground: "dark",
        html: '<label class="f"><span>Email</span><input type="email" placeholder="you@studio.com"></label>',
        css: "@@ .f{display:grid;gap:6px;width:min(300px,100%)}@@ span{font-size:12px;color:var(--muted)}" +
          "@@ input{font:400 16px var(--font);color:var(--ink);background:none;border:0;border-bottom:1px solid var(--line);padding:8px 0;outline:none;transition:border-color .2s}@@ input:focus{border-color:var(--acc)}@@ input::placeholder{color:var(--muted)}" },
      { id: 18, axis: "fields", pole: "box", name: "Boxed field", kind: "Field", from: "Calibration · Fields: box",
        ground: "dark",
        html: '<label class="f"><span>Email</span><input type="email" placeholder="you@studio.com"></label>',
        css: "@@ .f{display:grid;gap:8px;width:min(300px,100%)}@@ span{font-size:13px;font-weight:500}" +
          "@@ input{font:400 16px var(--font);color:var(--ink);background:var(--chip);border:0;border-radius:var(--r-sm);box-shadow:inset 0 0 0 1px var(--line);padding:12px 14px;outline:none;transition:box-shadow .2s}@@ input:focus{box-shadow:inset 0 0 0 1.5px var(--acc)}@@ input::placeholder{color:var(--muted)}" }
    ]
  });
})();
