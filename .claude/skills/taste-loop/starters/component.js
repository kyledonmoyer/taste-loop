/* Taste loop · starter round · One component (here: an order ticket, focus "order-ticket")
   Copy to app/rounds/round-N.js, set id to N, add N to TL_ROUNDS. Use it as the shape for any one-component focus
   ("a bunch of order tickets", "date pickers", "bet slips"): the same job done several ways, real states, real
   numbers, and options inside an item where the difference is a setting. Replace the content with the person's
   component; keep the pattern: one family, 6-10 versions, each a different answer to the same question.
   TL.pick(root, label) on an option click records which option they left on (it goes out with the vote);
   TL.picked(root) restores it next time. */
(function () {
  "use strict";
  var TL = window.TL;
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return [].slice.call(r.querySelectorAll(s)); }
  function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var PX = 184.62;
  // A segmented row that remembers the option left on. opts = ["Market", "Limit"]; fn(label) runs on change.
  function seg(root, sel, fn) {
    var bs = $$(root, sel + " button"), was = TL.picked(root);
    function set(b, user) { bs.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); if (user) TL.pick(root, b.textContent); fn && fn(b.textContent); }
    bs.forEach(function (b) { b.addEventListener("click", function () { set(b, true); }); });
    var start = bs.filter(function (b) { return b.textContent === was; })[0] || bs[0]; set(start, false);
  }
  function qty(root, onChange) {
    var n = 10, out = $(root, ".q b");
    function upd() { out.textContent = n; onChange(n); }
    $$(root, ".q button").forEach(function (b) { b.addEventListener("click", function () { n = Math.max(1, Math.min(999, n + (+b.dataset.d))); upd(); }); });
    upd();
  }
  var BASE = "@@ .t{width:min(340px,100%);padding:18px;border-radius:var(--r);background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);display:grid;gap:14px;font-size:14px}" +
    "@@ .h{display:flex;justify-content:space-between;align-items:baseline}@@ .h b{font-weight:500;font-size:15px}@@ .h span{font-family:var(--font-num);color:var(--muted);font-size:13px}" +
    "@@ .row{display:flex;justify-content:space-between;align-items:center;color:var(--muted)}@@ .row b{font:400 15px var(--font-num);color:var(--ink)}" +
    "@@ .sg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;padding:3px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line)}" +
    "@@ .sg button{height:32px;border:0;border-radius:999px;background:none;color:var(--muted);font:500 13px var(--font);cursor:pointer}@@ .sg button[aria-pressed=true]{background:var(--chip2);color:var(--ink)}" +
    "@@ .q{display:flex;align-items:center;gap:4px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line);padding:2px}@@ .q button{width:32px;height:32px;border:0;border-radius:999px;background:none;color:var(--ink);font:400 18px var(--font);cursor:pointer}" +
    "@@ .q b{min-width:3ch;text-align:center;font:400 15px var(--font-num)}" +
    "@@ .go{height:46px;border:0;border-radius:999px;font:500 15px var(--font);cursor:pointer;background:var(--fill);color:var(--on-fill)}" +
    "@@ .go.buy{background:var(--up);color:var(--on-fill)}@@ .go.sell{background:var(--down);color:var(--on-fill)}" +
    "@@ .lbl{font-size:12px;color:var(--muted)}";
  var HEAD = '<div class="h"><b>NVDA</b><span>' + money(PX) + "</span></div>";
  var QROW = '<div class="row"><span>Shares</span><span class="q"><button data-d="-1" aria-label="Fewer">−</button><b>10</b><button data-d="1" aria-label="More">+</button></span></div>';

  TL.round({
    id: 0, // ← set to the round number
    focus: "order-ticket",
    title: "First look",
    blurb: "Eight ways to do one job: buy or sell a stock. Keep the ones that feel right, note what's off, and leave each option row on the one you'd ship.",
    items: [
      { id: 1, name: "Buy / Sell tabs", kind: "Order ticket", from: "Starter · tabs on top", ground: "dark", dots: true,
        html: '<div class="t">' + HEAD + '<div class="sg s1"><button>Buy</button><button>Sell</button></div>' + QROW + '<div class="row"><span class="cl">Estimated cost</span><b class="c"></b></div><button class="go">Review order</button></div>',
        css: BASE,
        init: function (r) { var n = 10; function c() { $(r, ".c").textContent = money(n * PX); } seg(r, ".s1", function (v) { $(r, ".go").textContent = "Review " + v.toLowerCase(); $(r, ".cl").textContent = v === "Sell" ? "Estimated credit" : "Estimated cost"; }); qty(r, function (x) { n = x; c(); }); } },
      { id: 2, name: "Two buttons at the bottom", kind: "Order ticket", from: "Starter · paired buttons, same text colour", ground: "dark", dots: true,
        html: '<div class="t">' + HEAD + QROW + '<div class="row"><span>Estimated</span><b class="c"></b></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="go buy">Buy</button><button class="go sell">Sell</button></div></div>',
        css: BASE,
        init: function (r) { qty(r, function (n) { $(r, ".c").textContent = money(n * PX); }); } },
      { id: 3, name: "Market or limit", kind: "Order ticket", from: "Starter · order type as an option", ground: "dark", dots: true,
        html: '<div class="t">' + HEAD + '<div class="sg s3"><button>Market</button><button>Limit</button></div><div class="row lim" hidden><span>Limit price</span><b>$182.00</b></div>' + QROW + '<button class="go">Review buy</button></div>',
        css: BASE + "@@ .lim[hidden]{display:none}",
        init: function (r) { seg(r, ".s3", function (v) { $(r, ".lim").hidden = v !== "Limit"; }); qty(r, function () {}); } },
      { id: 4, name: "Dollars or shares", kind: "Order ticket", from: "Starter · amount entry", ground: "dark", dots: true,
        html: '<div class="t">' + HEAD + '<div class="sg s4"><button>Dollars</button><button>Shares</button></div><div class="big"><b class="a">$500.00</b><span class="b">2.708 shares</span></div><div class="chips"><button>$100</button><button>$500</button><button>$1,000</button></div><button class="go">Review buy</button></div>',
        css: BASE + "@@ .big{display:grid;gap:4px;text-align:center;padding:6px 0}@@ .big b{font:300 34px/1 var(--font-num);letter-spacing:-.02em}@@ .big span{color:var(--muted);font-size:13px}" +
          "@@ .chips{display:flex;gap:6px;justify-content:center}@@ .chips button{height:30px;padding:0 12px;border-radius:999px;border:0;background:var(--chip);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink);font:400 13px var(--font-num);cursor:pointer}",
        init: function (r) {
          var amt = 500, mode = "Dollars";
          function upd() { var sh = amt / PX; $(r, ".a").textContent = mode === "Dollars" ? money(amt) : sh.toFixed(3); $(r, ".b").textContent = mode === "Dollars" ? sh.toFixed(3) + " shares" : money(amt); }
          seg(r, ".s4", function (v) { mode = v; upd(); });
          $$(r, ".chips button").forEach(function (b) { b.addEventListener("click", function () { amt = +b.textContent.replace(/[$,]/g, ""); upd(); }); });
        } },
      { id: 5, name: "One line", kind: "Order ticket", from: "Starter · compact, for a watchlist row", ground: "dark", dots: true,
        html: '<div class="t one">' + '<b>NVDA</b><span class="px">' + money(PX) + '</span><span class="q"><button data-d="-1" aria-label="Fewer">−</button><b>10</b><button data-d="1" aria-label="More">+</button></span><button class="go">Buy</button></div>',
        css: BASE + "@@ .one{width:min(420px,100%);grid-auto-flow:column;grid-template-columns:auto 1fr auto auto;align-items:center;gap:12px;padding:10px 10px 10px 16px;border-radius:999px}@@ .one .px{font-family:var(--font-num);color:var(--muted)}@@ .one .go{height:36px;padding:0 18px}",
        init: function (r) { qty(r, function () {}); } },
      { id: 6, name: "Review before placing", kind: "Order ticket", from: "Starter · confirm step", ground: "dark", dots: true,
        html: '<div class="t">' + HEAD + '<div class="st"><div class="row"><span>Buy</span><b>10 shares</b></div><div class="row"><span>Market price</span><b>' + money(PX) + '</b></div><div class="row"><span>Estimated total</span><b>' + money(PX * 10) + '</b></div></div><button class="go">Place order</button><button class="bk">Edit</button></div>',
        css: BASE + "@@ .st{display:grid;gap:10px;padding:12px 0;border-block:1px solid var(--line)}@@ .bk{height:36px;border:0;background:none;color:var(--muted);font:500 14px var(--font);cursor:pointer}",
        init: function (r) { var g = $(r, ".go"); g.addEventListener("click", function () { g.textContent = "Placed · " + money(PX * 10); setTimeout(function () { g.textContent = "Place order"; }, 1800); }); } },
      { id: 7, name: "Working, then filled", kind: "Order ticket", from: "Starter · the button shows the order's state", ground: "dark", dots: true,
        html: '<div class="t">' + HEAD + QROW + '<button class="go st7">Buy 10 NVDA</button></div>',
        css: BASE + "@@ .st7{transition:background .3s,color .3s}@@ .st7.w{background:color-mix(in srgb,var(--acc) 18%,transparent);color:var(--ink);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--acc) 50%,transparent)}",
        init: function (r) {
          var n = 10, g = $(r, ".st7"), t = 0;
          qty(r, function (x) { n = x; if (!g.classList.contains("w")) g.textContent = "Buy " + n + " NVDA"; });
          g.addEventListener("click", function () { clearTimeout(t); g.classList.add("w"); g.textContent = "Working…"; t = setTimeout(function () { g.classList.remove("w"); g.textContent = "Filled · " + n + " at " + money(PX); t = setTimeout(function () { g.textContent = "Buy " + n + " NVDA"; }, 1800); }, 1400 / TL.speed()); });
          return function () { clearTimeout(t); };
        } },
      { id: 8, name: "Bottom sheet", kind: "Order ticket", from: "Starter · phone layout", ground: "dark", place: "end",
        html: '<div class="t sh"><i class="gr"></i>' + HEAD + QROW + '<div class="row"><span>Estimated cost</span><b class="c"></b></div><button class="go">Review buy</button></div>',
        css: BASE + "@@ .sh{width:min(390px,100%);border-radius:var(--r) var(--r) 0 0;background:var(--tip);padding-top:10px}@@ .gr{justify-self:center;width:36px;height:4px;border-radius:999px;background:var(--line)}",
        init: function (r) { qty(r, function (n) { $(r, ".c").textContent = money(n * PX); }); } }
    ]
  });
})();
