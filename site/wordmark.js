/* Taste loop wordmark: the name, run live through a set of Photo Lab and Strobe looks in turn
   (Prism bloom, Echo trail, Sort drip, Liquid screen, Line screen, Chroma slices, Sort streaks, Burn in, Foil glint),
   with a short glitch between each.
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
    this.i = SHOW[0]; this.t0 = performance.now(); this.on = false; this.raf = 0;
    var self = this;
    host.addEventListener("click", function () { self.next(); });
    new ResizeObserver(function () { self.build(); }).observe(host);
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
    var w, h = Math.round(fs * 1.62), vw = document.documentElement.clientWidth;
    if (getComputedStyle(this.host).textAlign === "center") {
      /* centred: equal room both sides for trails, never past the window */
      var side = Math.max(4, Math.min(fs * .55, (vw - tw) / 2 - 6));
      this.pad = Math.round(side); w = Math.ceil(tw + 2 * side);
    } else {
      var left = this.host.getBoundingClientRect().left, room = vw - left - 6;
      this.pad = Math.round(fs * 0.08);
      w = Math.max(this.host.clientWidth, Math.min(Math.ceil(tw + this.pad + fs * 1.1), room));
    }
    this.dpr = dpr; this.fs = fs * dpr;
    this.W = Math.round(w * dpr); this.H = Math.round(h * dpr);
    this.cv.width = this.W; this.cv.height = this.H;
    this.cv.style.width = w + "px"; this.cv.style.height = h + "px";
    this.dark = true; /* the site is dark only */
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
    /* Liquid Screen: the letters as a screen of tobacco / gold / cream sub-pixel cells.
       Drip and drag run on this surface, so they read as light leaking off a display. */
    var cs = Math.max(3, Math.round(this.fs * 0.042)), gap = Math.max(1, Math.round(cs * .16));
    var sw = (cs - gap) / 3, trio = [this.acc, this.gold, this.ink];
    this.cs = cs;
    var LS = canvas(W, H), lx = LS.getContext("2d");
    this.lcols = []; this.lrows = [];
    var cover = function (cx, cy) {
      var n = 0, on = 0;
      for (var yy = cy + 1; yy < cy + cs; yy += Math.max(1, cs / 3)) for (var xx = cx + 1; xx < cx + cs; xx += Math.max(1, cs / 3)) {
        var X = Math.min(W - 1, xx | 0), Y = Math.min(H - 1, yy | 0); n++; on += a[(Y * W + X) * 4 + 3] / 255;
      }
      return on / n;
    };
    var lastRow = {};
    for (var cy = 0; cy < H; cy += cs) {
      var rowEnd = -1;
      for (var cx = 0; cx < W; cx += cs) {
        var v = cover(cx, cy); if (v < .22) continue;
        for (var k3 = 0; k3 < 3; k3++) {
          lx.globalAlpha = Math.min(1, .35 + v * .8) * (k3 === 2 ? .9 : 1);
          lx.fillStyle = trio[k3]; lx.fillRect(cx + k3 * sw, cy, Math.max(1, sw - gap * .5), cs - gap);
        }
        lastRow[cx] = cy + cs; rowEnd = cx + cs;
      }
      if (rowEnd > 0) this.lrows.push([rowEnd, cy, hash(cy / cs + 37)]);
    }
    lx.globalAlpha = 1;
    for (var kx in lastRow) this.lcols.push([+kx, lastRow[kx], hash(+kx / cs + 5)]);
    this.LS = LS;
    /* drip / drag strips made of the same cells, fading out */
    var cellStrip = function (vertical, len) {
      var c = vertical ? canvas(cs, len) : canvas(len, cs), x = c.getContext("2d");
      for (var p = 0; p < len; p += cs) {
        var f = Math.pow(1 - p / len, 1.6);
        for (var k4 = 0; k4 < 3; k4++) {
          x.globalAlpha = f * (k4 === 2 ? .85 : 1); x.fillStyle = trio[k4];
          if (vertical) x.fillRect(k4 * sw, p, Math.max(1, sw - gap * .5), cs - gap);
          else x.fillRect(p + k4 * sw, 0, Math.max(1, sw - gap * .5), cs - gap);
        }
      }
      return c;
    };
    this.LV = cellStrip(true, cs * 24); this.LH = cellStrip(false, cs * 40);
    /* glow source: the screen's shape in warm light (gold toward cream in dark, a pale gold in light), blurred by
       halving step by step so the halo stays round, never blocky */
    var GL = canvas(W, H), gx = GL.getContext("2d");
    gx.drawImage(LS, 0, 0); gx.globalCompositeOperation = "source-in";
    gx.fillStyle = this.dark ? this.gold : "rgba(214,184,120,1)"; gx.fillRect(0, 0, W, H);
    var soft = function (src, k) {
      var c = src, s = 1;
      while (s < k) {
        var n = canvas(Math.max(1, Math.ceil(c.width / 2)), Math.max(1, Math.ceil(c.height / 2))), nx = n.getContext("2d");
        nx.imageSmoothingQuality = "high"; nx.drawImage(c, 0, 0, n.width, n.height); c = n; s *= 2;
      }
      /* fade to nothing before the canvas edge, so the halo never shows a straight cut */
      var fx = c.getContext("2d"), m = Math.max(2, Math.round(c.width * .06)), mv = Math.max(2, Math.round(c.height * .16));
      fx.globalCompositeOperation = "destination-in";
      var gh = fx.createLinearGradient(0, 0, c.width, 0);
      gh.addColorStop(0, "rgba(0,0,0,0)"); gh.addColorStop(m / c.width, "#000"); gh.addColorStop(1 - m / c.width, "#000"); gh.addColorStop(1, "rgba(0,0,0,0)");
      fx.fillStyle = gh; fx.fillRect(0, 0, c.width, c.height);
      var gv = fx.createLinearGradient(0, 0, 0, c.height);
      gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(mv / c.height, "#000"); gv.addColorStop(1 - mv / c.height, "#000"); gv.addColorStop(1, "rgba(0,0,0,0)");
      fx.fillStyle = gv; fx.fillRect(0, 0, c.width, c.height);
      return c;
    };
    this.LB = soft(GL, 4); this.LB2 = soft(GL, 16); this.LB3 = soft(GL, 32);
    this.soft = soft;
    this.extra(a);
    this.draw(performance.now());
  };

  /* a run of screen cells that fades along its length */
  Wordmark.prototype.run = function (x, px, py, len, vertical, a) {
    var cs = this.cs, src = vertical ? this.LV : this.LH;
    for (var p = 0; p < len; p += cs) {
      x.globalAlpha = a * Math.pow(1 - p / len, 1.4);
      if (vertical) x.drawImage(src, 0, 0, cs, cs, px, py + p, cs, cs);
      else x.drawImage(src, 0, 0, cs, cs, px + p, py, cs, cs);
    }
    x.globalAlpha = 1;
  };

  /* the screen's own light: three soft copies of the cells, added on (dark) or laid under (light) */
  Wordmark.prototype.shine = function (x, amt) {
    x.globalCompositeOperation = this.dark ? "lighter" : "source-over";
    x.imageSmoothingQuality = "high";
    var k = this.dark ? .62 : .9;
    x.globalAlpha = Math.min(1, .7 * amt * k); x.drawImage(this.LB3, 0, 0, this.W, this.H);
    x.globalAlpha = Math.min(1, .55 * amt * k); x.drawImage(this.LB2, 0, 0, this.W, this.H);
    x.globalAlpha = Math.min(1, .3 * amt * k); x.drawImage(this.LB, 0, 0, this.W, this.H);
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  };

  Wordmark.prototype.add = function () { return this.dark ? "lighter" : "multiply"; };

  /* Layers for the Strobe-born looks (Kyle's hearted House cards: Prism, Pixel sort, Line screen, Foil glint,
     each under the Void bloom). Built once per size. */
  Wordmark.prototype.extra = function (a) {
    var W = this.W, H = this.H, dpr = this.dpr, fs = this.fs, self = this;
    var font = "400 " + fs + "px \"DM Sans\", system-ui, sans-serif";
    var X0 = Math.round(this.pad * dpr), Y0 = Math.round(fs * 0.95);
    var outline = function (col, lw) {
      var c = canvas(W, H), x = c.getContext("2d");
      x.font = font; try { x.letterSpacing = (-0.045 * fs) + "px"; } catch (e) {}
      x.strokeStyle = col; x.lineWidth = lw; x.lineJoin = "round"; x.strokeText(TEXT, X0, Y0);
      return c;
    };
    var lw = Math.max(1, fs * 0.006);
    this.OA = outline(this.acc, lw); this.OG = outline(this.gold, lw); this.OI = outline(this.ink, lw);
    /* the letters filled with a sorted ramp: brightest first (cream to tobacco), down or across */
    var ramp = function (vertical) {
      var c = canvas(W, H), x = c.getContext("2d");
      x.drawImage(self.T, 0, 0); x.globalCompositeOperation = "source-in";
      var g = vertical ? x.createLinearGradient(0, fs * 0.2, 0, fs * 0.98) : x.createLinearGradient(X0, 0, W - X0, 0);
      g.addColorStop(0, "#f1e8dc"); g.addColorStop(.45, self.ink); g.addColorStop(.8, self.gold); g.addColorStop(1, self.acc);
      x.fillStyle = g; x.fillRect(0, 0, W, H); return c;
    };
    this.RV = ramp(true); this.RH = ramp(false);
    /* every run end, one device pixel apart: where the sorted pixels spill out */
    var s1 = Math.max(1, Math.round(dpr)); this.s1 = s1;
    this.vEnds = []; this.hEnds = [];
    for (var x0 = 0; x0 < W; x0 += s1) {
      if (hash((x0 / s1) >> 2) < .25) continue;
      var run = 0;
      for (var y = 0; y <= H; y++) {
        var on = y < H && a[(y * W + x0) * 4 + 3] > 110;
        if (on) run++; else { if (run > 2) this.vEnds.push([x0, y, hash(x0 / s1 + 3) * hash((x0 / s1) >> 3), hash(x0 * .37 + y)]); run = 0; }
      }
    }
    for (var y1 = 0; y1 < H; y1 += s1) {
      if (hash((y1 / s1) >> 2 + 51) < .3) continue;
      var run2 = 0;
      for (var x1 = 0; x1 <= W; x1++) {
        var on2 = x1 < W && a[(y1 * W + x1) * 4 + 3] > 110;
        if (on2) run2++; else { if (run2 > 2) this.hEnds.push([x1, y1, hash(y1 / s1 + 17) * hash((y1 / s1) >> 3), hash(y1 * .53 + x1)]); run2 = 0; }
      }
    }
    /* thin sort strips: the run's last colours, fading out */
    var strip = function (vertical) {
      var c = vertical ? canvas(1, 256) : canvas(256, 1), x = c.getContext("2d");
      var g = vertical ? x.createLinearGradient(0, 0, 0, 256) : x.createLinearGradient(0, 0, 256, 0);
      g.addColorStop(0, self.acc); g.addColorStop(.3, self.gold); g.addColorStop(.7, "rgba(199,162,122,.35)"); g.addColorStop(1, "rgba(199,162,122,0)");
      x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); return c;
    };
    this.QV = strip(true); this.QH = strip(false);
    /* Line screen: horizontal lines whose weight follows how much letter sits under them */
    var gap = Math.max(4, Math.round(fs * 0.062)), st = Math.max(2, Math.round(gap / 2));
    var lines = function (col) {
      var c = canvas(W, H), x = c.getContext("2d"); x.fillStyle = col; x.beginPath();
      for (var y0 = gap / 2; y0 < H; y0 += gap) {
        var top = [], bot = [], ya = Math.max(0, Math.round(y0 - gap / 2)), yb = Math.min(H - 1, Math.round(y0 + gap / 2));
        for (var xx = 0; xx <= W; xx += st) {
          var X = Math.min(W - 1, xx), n = 0, s = 0;
          for (var yy = ya; yy <= yb; yy++) { s += a[(yy * W + X) * 4 + 3]; n++; }
          var hh = (s / n / 255) * .92 * gap / 2;
          top.push(xx, y0 - hh); bot.push(xx, y0 + hh);
        }
        x.moveTo(top[0], top[1]); for (var i = 2; i < top.length; i += 2) x.lineTo(top[i], top[i + 1]);
        for (i = bot.length - 2; i >= 0; i -= 2) x.lineTo(bot[i], bot[i + 1]); x.closePath();
      }
      x.fill(); return c;
    };
    this.LI = lines(this.ink); this.LA = lines(this.acc); this.LG = lines(this.gold);
    /* Foil: the letters in gold leaf */
    var foil = canvas(W, H), fx = foil.getContext("2d");
    fx.drawImage(this.T, 0, 0); fx.globalCompositeOperation = "source-in";
    var fg = fx.createLinearGradient(0, fs * .2, 0, fs);
    fg.addColorStop(0, "#e9d6a6"); fg.addColorStop(.35, this.gold); fg.addColorStop(.62, "#8a6c45"); fg.addColorStop(.8, this.gold); fg.addColorStop(1, "#6f573a");
    fx.fillStyle = fg; fx.fillRect(0, 0, W, H); this.FO = foil;
    /* frame buffer + Void bloom chain */
    this.F = canvas(W, H); this.FX = this.F.getContext("2d");
    this.HV = [];
    var cw = W, ch = H;
    for (var k = 0; k < 5; k++) { cw = Math.max(1, Math.ceil(cw / 2)); ch = Math.max(1, Math.ceil(ch / 2)); this.HV.push(canvas(cw, ch)); }
  };

  /* Void bloom (the Strobe House finish): the frame shrunk and screened back on, soft and wide */
  Wordmark.prototype.bloom = function (x, src, amt) {
    var prev = src;
    for (var k = 0; k < this.HV.length; k++) {
      var c = this.HV[k], cx = c.getContext("2d");
      cx.clearRect(0, 0, c.width, c.height); cx.imageSmoothingQuality = "high"; cx.drawImage(prev, 0, 0, c.width, c.height); prev = c;
    }
    /* fade each halo to nothing before the canvas edge, so it never shows a straight cut */
    for (k = 1; k < this.HV.length; k++) {
      var e = this.HV[k], ex = e.getContext("2d"), ew = e.width, eh = e.height;
      var m = Math.max(1, ew * .07), mv = Math.max(1, eh * .2);
      ex.globalCompositeOperation = "destination-in";
      var gh = ex.createLinearGradient(0, 0, ew, 0);
      gh.addColorStop(0, "rgba(0,0,0,0)"); gh.addColorStop(m / ew, "#000"); gh.addColorStop(1 - m / ew, "#000"); gh.addColorStop(1, "rgba(0,0,0,0)");
      ex.fillStyle = gh; ex.fillRect(0, 0, ew, eh);
      var gv = ex.createLinearGradient(0, 0, 0, eh);
      gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(mv / eh, "#000"); gv.addColorStop(1 - mv / eh, "#000"); gv.addColorStop(1, "rgba(0,0,0,0)");
      ex.fillStyle = gv; ex.fillRect(0, 0, ew, eh);
      ex.globalCompositeOperation = "source-over";
    }
    x.globalCompositeOperation = "lighter"; x.imageSmoothingQuality = "high";
    x.globalAlpha = .38 * amt; x.drawImage(this.HV[1], 0, 0, this.W, this.H);
    x.globalAlpha = .5 * amt; x.drawImage(this.HV[3], 0, 0, this.W, this.H);
    x.globalAlpha = .55 * amt; x.drawImage(this.HV[4], 0, 0, this.W, this.H);
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  };

  /* a field of sorted spills: thin strips from each run end, lengths breathing out of step */
  Wordmark.prototype.spill = function (x, t, ends, vertical, max, speed) {
    var s1 = this.s1, src = vertical ? this.QV : this.QH, k = t / 1000 * speed;
    for (var i = 0; i < ends.length; i++) {
      var e = ends[i], room = vertical ? this.H - e[1] : this.W - e[0];
      var env = .5 + .5 * Math.sin(k * (.5 + e[3] * .7) + e[3] * 6.2832);
      var len = Math.min(room, (max * (.12 + e[2] * 1.4)) * (.35 + .65 * env));
      if (len < 2) continue;
      x.globalAlpha = .55 + .45 * env;
      if (vertical) x.drawImage(src, e[0], e[1] - s1, s1, len); else x.drawImage(src, e[0] - s1, e[1], len, s1);
    }
    x.globalAlpha = 1;
  };

  var FX = [
    { name: "Pixel drip", draw: function (x, t) {
      var cs = this.cs, k = t / 2600, max = this.fs * 0.55;
      for (var i = 0; i < this.lcols.length; i++) {
        var c = this.lcols[i], f = c[2];
        if (f > .5) continue;
        var env = .5 + .5 * Math.sin(6.2832 * (k * .5 + f * 1.4));
        env = env * env * env;
        var len = Math.floor(Math.min(this.H - c[1], max * env * (.5 + f)) / cs) * cs;
        if (len >= cs) this.run(x, c[0], c[1], len, true, .5 + .5 * env);
      }
      x.globalAlpha = 1; this.shine(x, .9); x.drawImage(this.LS, 0, 0);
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
      var cs = this.cs, k = t / 3000, room = this.W;
      for (var i = 0; i < this.lrows.length; i++) {
        var r = this.lrows[i];
        if (r[2] > .45) continue;
        var env = .5 + .5 * Math.sin(6.2832 * (k * .5 + r[2] * 2.6));
        var len = Math.floor(Math.min(room - r[0], this.fs * 1.6 * env * env * env) / cs) * cs;
        if (len >= cs) this.run(x, r[0], r[1], len, false, 1);
      }
      this.shine(x, .9); x.drawImage(this.LS, 0, 0);
    } },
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
    } },
    { name: "Liquid screen", draw: function (x, t) {
      var cs = this.cs, k = t / 4000;
      /* the whole screen breathes brighter and back, light runs slowly down a few columns */
      var br = .5 + .5 * Math.sin(t / 2600 * 6.2832 / 2);
      this.shine(x, .9 + .9 * br);
      for (var i = 0; i < this.lcols.length; i++) {
        var c = this.lcols[i], f = c[2];
        if (f > .7) continue;
        var ph = (k * (.6 + f * .8) + f * 3) % 1;
        var len = Math.floor(Math.min(this.H - c[1], this.fs * .6 * Math.sin(ph * 3.1416)) / cs) * cs;
        if (len >= cs) this.run(x, c[0], c[1], len, true, .35 + .4 * Math.sin(ph * 3.1416));
      }
      x.drawImage(this.LS, 0, 0);
      if (this.dark) { x.globalCompositeOperation = "lighter"; x.globalAlpha = .18 * br; x.drawImage(this.LS, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; }
    } },
    /* 08: Prism + Void bloom. Three tinted copies split along one angle, outline echoes behind */
    { name: "Prism bloom", bloom: .6, draw: function (x, t) {
      var k = t / 1000, d = this.fs * (.03 + .02 * (.5 + .5 * Math.sin(k * .55))), a = -1.15 + Math.sin(k * .2) * .25;
      var cx = Math.cos(a), cy = Math.sin(a);
      for (var i = 5; i >= 2; i--) { x.globalAlpha = .5 * (1 - i / 6); x.drawImage(i % 2 ? this.OG : this.OA, cx * d * i * 1.6, cy * d * i * 1.6); }
      x.globalAlpha = 1; x.globalCompositeOperation = "lighter";
      x.globalAlpha = .8; x.drawImage(this.TA, -cx * d, -cy * d);
      x.globalAlpha = .7; x.drawImage(this.TG, cx * d, cy * d);
      x.globalAlpha = .55; x.drawImage(this.T, 0, 0);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    } },
    /* 09: Pixel sort down. The letters sorted bright to dark, long thin spills falling out of them */
    { name: "Sort drip", bloom: .7, draw: function (x, t) {
      this.spill(x, t, this.vEnds, true, this.fs * .7, .5);
      x.drawImage(this.RV, 0, 0);
    } },
    /* 10: Pixel sort across under soft blinds */
    { name: "Sort streaks", bloom: .8, draw: function (x, t) {
      this.spill(x, t, this.hEnds, false, this.fs * 1.5, .45);
      x.drawImage(this.RH, 0, 0);
      /* blinds: soft diagonal shade drifting across */
      x.save(); x.globalCompositeOperation = "destination-out";
      var per = this.fs * .34, sh = (t / 9000 % 1) * per, span = Math.hypot(this.W, this.H);
      x.translate(this.W / 2, this.H / 2); x.rotate(-.5);
      for (var y = -span / 2 - per; y < span / 2 + per; y += per) {
        var g = x.createLinearGradient(0, y + sh, 0, y + sh + per * .5);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.5, "rgba(0,0,0,.42)"); g.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = g; x.fillRect(-span / 2, y + sh, span, per * .5);
      }
      x.restore();
    } },
    /* 11: Line screen with a prism split, glowing */
    { name: "Line screen", bloom: .55, draw: function (x, t) {
      var k = t / 1000, d = this.fs * (.022 + .016 * (.5 + .5 * Math.sin(k * .6))), a = 5.15;
      x.globalCompositeOperation = "lighter"; x.globalAlpha = .8;
      x.drawImage(this.LA, Math.cos(a) * d, Math.sin(a) * d);
      x.drawImage(this.LG, -Math.cos(a) * d, -Math.sin(a) * d);
      x.globalAlpha = .9; x.drawImage(this.LI, 0, 0);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    } },
    /* 12: Foil glint. Gold leaf with a light passing over it */
    { name: "Foil glint", bloom: .6, draw: function (x, t) {
      x.drawImage(this.FO, 0, 0);
      var p = (t / 4200) % 1, cx = -this.W * .3 + p * this.W * 1.6, wd = this.fs * .9;
      x.save(); x.globalCompositeOperation = "source-atop";
      var g = x.createLinearGradient(cx - wd, 0, cx + wd, this.H * .4);
      g.addColorStop(0, "rgba(255,246,226,0)"); g.addColorStop(.5, "rgba(255,246,226,.85)"); g.addColorStop(1, "rgba(255,246,226,0)");
      x.fillStyle = g; x.fillRect(0, 0, this.W, this.H); x.restore();
    } }
  ];
  var SHOW = [8, 2, 9, 7, 11, 1, 10, 3, 12];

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

  Wordmark.prototype.paint = function (x, i, t) {
    var f = FX[i];
    if (!f.bloom) { f.draw.call(this, x, t); return; }
    var b = this.FX; b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = "source-over";
    b.clearRect(0, 0, this.W, this.H);
    f.draw.call(this, b, t);
    this.bloom(x, this.F, f.bloom);
    x.drawImage(this.F, 0, 0);
  };

  Wordmark.prototype.draw = function (now) {
    var x = this.ctx; if (!this.T) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    x.clearRect(0, 0, this.W, this.H);
    if (still) { var si = this.only >= 0 ? this.only : 8; this.paint(x, si, 0); this.say(FX[si].name); return; }
    var el = now - this.t0;
    if (this.only >= 0) { this.paint(x, this.only, now); return; }
    if (el > LOOK) { this.i = SHOW[(SHOW.indexOf(this.i) + 1) % SHOW.length]; this.t0 = now; el = 0; }
    if (el < GLITCH && this.cut) glitch(x, now, this); else this.paint(x, this.i, now);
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
