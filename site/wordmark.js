/* Taste loop wordmark: the name, run live through a few of Photo Lab's effects in turn.
   Pixel drip, Chroma slices, Echo trail, Burn in, Pixel drag, with a short glitch between each.
   Usage: <h1 class="wm" data-wm><span class="sr">Taste loop</span></h1> + <span data-wm-fx></span> for the effect name.
   Colours come from the page (--ink, --acc, --gold), so it follows dark and light. Tap to move to the next effect.
   Reduced motion: one still Burn in frame. Draws only while on screen. */
(function () {
  "use strict";
  var TEXT = "Taste loop";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LOOK = 5600, GLITCH = 340;

  function canvas(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  function hash(n) { var h = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return h - Math.floor(h); }

  function Wordmark(host) {
    this.host = host;
    var box = host.closest("[data-wm-box]") || document;
    this.label = box.querySelector("[data-wm-fx]");
    this.only = host.hasAttribute("data-wm-only") ? +host.getAttribute("data-wm-only") : -1;
    if (this.only >= 0) this.i = this.only;
    this.cv = canvas(10, 10);
    this.cv.setAttribute("aria-hidden", "true");
    this.ctx = this.cv.getContext("2d");
    host.appendChild(this.cv);
    this.i = 0; this.t0 = performance.now(); this.on = false; this.raf = 0;
    var self = this;
    host.addEventListener("click", function () { self.next(); });
    new ResizeObserver(function () { self.build(); }).observe(host);
    new MutationObserver(function () { self.build(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    new IntersectionObserver(function (es) { self.on = es[0].isIntersecting; self.loop(); }).observe(host);
    document.addEventListener("visibilitychange", function () { self.loop(); });
  }

  Wordmark.prototype.build = function () {
    var cs = getComputedStyle(this.host), root = getComputedStyle(document.documentElement);
    var dpr = Math.min(2, devicePixelRatio || 1), fs = parseFloat(cs.fontSize);
    var mc = canvas(1, 1).getContext("2d");
    mc.font = "400 " + fs + "px \"DM Sans\", system-ui, sans-serif";
    try { mc.letterSpacing = (-0.045 * fs) + "px"; } catch (e) {}
    var tw = mc.measureText(TEXT).width;
    var left = this.host.getBoundingClientRect().left, room = document.documentElement.clientWidth - left - 6;
    this.pad = Math.round(fs * 0.08);
    var w = Math.max(this.host.clientWidth, Math.min(Math.ceil(tw + this.pad + fs * 1.1), room)), h = Math.round(fs * 1.62);
    this.dpr = dpr; this.fs = fs * dpr;
    this.W = Math.round(w * dpr); this.H = Math.round(h * dpr);
    this.cv.width = this.W; this.cv.height = this.H;
    this.cv.style.width = w + "px"; this.cv.style.height = h + "px";
    this.dark = document.documentElement.getAttribute("data-theme") !== "light";
    this.ink = root.getPropertyValue("--ink").trim() || "#d8cec3";
    this.acc = root.getPropertyValue("--acc").trim() || "#c7a27a";
    this.gold = root.getPropertyValue("--gold").trim() || "#c3a670";
    var font = "400 " + this.fs + "px \"DM Sans\", system-ui, sans-serif";
    var self = this;
    var paint = function (col) {
      var c = canvas(self.W, self.H), x = c.getContext("2d");
      x.font = font;
      try { x.letterSpacing = (-0.045 * self.fs) + "px"; } catch (e) {}
      x.fillStyle = col; x.textBaseline = "alphabetic";
      x.fillText(TEXT, Math.round(self.pad * dpr), Math.round(self.fs * 0.95));
      return c;
    };
    this.T = paint(this.ink); this.TA = paint(this.acc); this.TG = paint(this.gold);
    /* blurred copies for the glow: shrink and grow back (no ctx.filter, which iOS ignores) */
    var blur = function (src, k) {
      var s = canvas(Math.ceil(self.W / k), Math.ceil(self.H / k));
      s.getContext("2d").drawImage(src, 0, 0, s.width, s.height);
      return s;
    };
    this.B1 = blur(this.TA, 6); this.B2 = blur(this.TA, 16);
    /* vertical + horizontal fade strips for the drips */
    var strip = function (vertical) {
      var c = vertical ? canvas(1, 128) : canvas(128, 1), x = c.getContext("2d");
      var g = vertical ? x.createLinearGradient(0, 0, 0, 128) : x.createLinearGradient(0, 0, 128, 0);
      g.addColorStop(0, self.ink); g.addColorStop(.18, self.acc); g.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
      return c;
    };
    this.SV = strip(true); this.SH = strip(false);
    /* where each column / row of letters ends: the drips start there */
    var a = this.T.getContext("2d").getImageData(0, 0, this.W, this.H).data, W = this.W, H = this.H;
    var step = Math.max(2, Math.round(dpr * 1.5));
    this.step = step; this.cols = []; this.rows = [];
    var last = null;
    for (var x0 = 0; x0 < W; x0 += step) {
      var run = 0;
      for (var y = 0; y <= H; y++) {
        var on = y < H && a[(y * W + x0) * 4 + 3] > 120;
        if (on) run++; else { if (run > 2) last = [x0, y, run, hash(x0 / step)]; run = 0; }
      }
      if (last) { this.cols.push(last); last = null; }
    }
    for (var y0 = 0; y0 < H; y0 += step) {
      var run2 = 0;
      for (var x1 = 0; x1 <= W; x1++) {
        var on2 = x1 < W && a[(y0 * W + x1) * 4 + 3] > 120;
        if (on2) run2++; else { if (run2 > 2) this.rows.push([x1, y0, run2, hash(y0 / step + 91)]); run2 = 0; }
      }
    }
    this.draw(performance.now());
  };

  Wordmark.prototype.add = function () { return this.dark ? "lighter" : "multiply"; };

  var FX = [
    { name: "Pixel drip", draw: function (x, t) {
      var s = this.step, k = t / 2600, max = this.fs * 0.5;
      for (var i = 0; i < this.cols.length; i++) {
        var c = this.cols[i], f = hash(Math.floor(c[0] / (s * 2)) + 7);
        if (f > .55) continue;
        var env = .5 + .5 * Math.sin(6.2832 * (k * .5 + f * 1.4));
        env = env * env * env;
        var len = Math.min(this.H - c[1], max * env * (.5 + f));
        if (len > 1) { x.globalAlpha = .55 + .45 * env; x.drawImage(this.SV, c[0], c[1] - 1, s, len); }
      }
      x.globalAlpha = 1; x.drawImage(this.T, 0, 0);
    } },
    { name: "Chroma slices", draw: function (x, t) {
      var n = 9, bh = this.H / n, amp = this.fs * .05, k = t / 1000;
      var burst = Math.max(0, Math.sin(k * 1.3)) ** 8;
      for (var i = 0; i < n; i++) {
        var y = Math.round(i * bh), h = Math.round((i + 1) * bh) - y;
        var dx = Math.round((Math.sin(k * (.6 + hash(i) * .9) + i * 1.7) * .35 + (hash(i + Math.floor(k * 3)) - .5) * 2 * burst) * amp * 2.2);
        var sp = Math.round(amp * (.35 + burst * .8));
        x.globalCompositeOperation = this.add();
        x.globalAlpha = .9;
        x.drawImage(this.TA, 0, y, this.W, h, dx - sp, y, this.W, h);
        x.drawImage(this.TG, 0, y, this.W, h, dx + sp, y, this.W, h);
        x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
        x.drawImage(this.T, 0, y, this.W, h, dx, y, this.W, h);
      }
    } },
    { name: "Echo trail", draw: function (x, t) {
      var n = 9, k = t / 1000, ang = .35 + Math.sin(k * .45) * .5, d = this.fs * (.028 + .018 * Math.sin(k * .9));
      for (var i = n; i > 0; i--) {
        x.globalAlpha = Math.pow(1 - i / (n + 1), 2) * .7;
        x.drawImage(this.TA, Math.cos(ang) * d * i, Math.sin(ang) * d * i);
      }
      x.globalAlpha = 1; x.drawImage(this.T, 0, 0);
    } },
    { name: "Burn in", draw: function (x, t) {
      var b = .55 + .45 * Math.sin(t / 1400);
      x.globalCompositeOperation = this.dark ? "lighter" : "source-over";
      x.globalAlpha = (this.dark ? .55 : .22) * b; x.drawImage(this.B2, 0, 0, this.W, this.H);
      x.globalAlpha = (this.dark ? .7 : .3) * b; x.drawImage(this.B1, 0, 0, this.W, this.H);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      x.drawImage(this.T, 0, 0);
      if (this.dark) { x.globalCompositeOperation = "lighter"; x.globalAlpha = .25 * b; x.drawImage(this.TA, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; }
    } },
    { name: "Pixel drag", draw: function (x, t) {
      var s = this.step, k = t / 3000, room = this.W;
      for (var i = 0; i < this.rows.length; i++) {
        var r = this.rows[i];
        if (r[3] > .3) continue;
        var env = .5 + .5 * Math.sin(6.2832 * (k * .5 + r[3] * 2.6));
        var len = Math.min(room - r[0], this.fs * 1.6 * env * env * env);
        if (len > 1) x.drawImage(this.SH, r[0] - 1, r[1], len, s);
      }
      x.drawImage(this.T, 0, 0);
    } }
,
    { name: "Melt", draw: function (x, t) {
      var s = this.step, k = t / 1000, amp = this.fs * .22;
      for (var c = 0; c < this.W; c += s) {
        var d = Math.max(0, Math.sin(c / this.W * 9 + k * .8) * .6 + Math.sin(c / this.W * 23 - k * 1.3) * .4);
        d = d * d * amp;
        if (d > .5) {
          x.globalAlpha = .9; x.drawImage(this.TA, c, 0, s, this.H, c, d * .35, s, this.H);
          x.globalAlpha = 1;
        }
        x.drawImage(this.T, c, 0, s, this.H, c, d, s, this.H);
      }
    } },
    { name: "Prism", draw: function (x, t) {
      var k = t / 1000, sp = this.fs * (.035 + .025 * Math.sin(k * .7)), a = k * .4;
      x.globalCompositeOperation = this.add(); x.globalAlpha = .85;
      x.drawImage(this.TA, Math.cos(a) * sp, Math.sin(a) * sp);
      x.drawImage(this.TG, Math.cos(a + 2.1) * sp, Math.sin(a + 2.1) * sp);
      x.globalAlpha = .55; x.drawImage(this.TA, Math.cos(a + 4.2) * sp * 1.6, Math.sin(a + 4.2) * sp * 1.6);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      x.drawImage(this.T, 0, 0);
    } }
  ];
  var SHOW = [0, 1, 2, 3, 4];

  /* the cut between looks: slabs jump sideways for a beat */
  function glitch(x, t, self) {
    var n = 7, f = Math.floor(t / 45);
    x.drawImage(self.T, 0, 0);
    for (var i = 0; i < n; i++) {
      var y = Math.floor(hash(f * 7 + i) * self.H), h = Math.ceil((.04 + hash(f * 3 + i) * .14) * self.H);
      var dx = Math.round((hash(f * 11 + i) - .5) * self.fs * .5);
      x.clearRect(0, y, self.W, h);
      x.globalCompositeOperation = self.add(); x.globalAlpha = .85;
      x.drawImage(self.TA, 0, y, self.W, h, dx - self.fs * .03, y, self.W, h);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      x.drawImage(self.T, 0, y, self.W, h, dx, y, self.W, h);
    }
  }

  Wordmark.prototype.draw = function (now) {
    var x = this.ctx; if (!this.T) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    x.clearRect(0, 0, this.W, this.H);
    if (still) { var si = this.only >= 0 ? this.only : 3; FX[si].draw.call(this, x, 0); this.say(FX[si].name); return; }
    var el = now - this.t0;
    if (this.only >= 0) { FX[this.only].draw.call(this, x, now); return; }
    if (el > LOOK) { this.i = SHOW[(SHOW.indexOf(this.i) + 1) % SHOW.length]; this.t0 = now; el = 0; }
    if (el < GLITCH && this.cut) glitch(x, now, this); else FX[this.i].draw.call(this, x, now);
    this.say(FX[this.i].name);
  };

  Wordmark.prototype.say = function (name) {
    if (!this.label || this.label.dataset.n === name) return;
    var l = this.label; l.dataset.n = name;
    l.classList.add("swap");
    clearTimeout(this.lt);
    this.lt = setTimeout(function () { l.textContent = name; l.classList.remove("swap"); }, 180);
  };

  Wordmark.prototype.next = function () {
    if (still || this.only >= 0) return;
    this.i = SHOW[(SHOW.indexOf(this.i) + 1) % SHOW.length]; this.t0 = performance.now(); this.cut = true;
  };

  Wordmark.prototype.loop = function () {
    var self = this;
    cancelAnimationFrame(this.raf);
    if (still || !this.on || document.hidden) return;
    this.cut = true;
    var tick = function (now) { self.draw(now); self.raf = requestAnimationFrame(tick); };
    this.raf = requestAnimationFrame(tick);
  };

  function boot() {
    var hosts = document.querySelectorAll("[data-wm]"); if (!hosts.length) return;
    var go = function () { hosts.forEach(function (host) { host.classList.add("wm-live"); host._wm = new Wordmark(host); }); };
    if (document.fonts && document.fonts.load) document.fonts.load("400 100px \"DM Sans\"").then(go, go); else go();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
