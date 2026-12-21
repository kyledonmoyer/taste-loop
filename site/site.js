/* Taste loop site: theme switch, copy buttons, reveal on scroll. Shared by every page. */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "tl-site-theme";
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
  var MODES = ["dark", "light", "system"];

  function stored() { try { return localStorage.getItem(KEY) || "dark"; } catch (e) { return "dark"; } }
  function resolve(m) { return m === "system" ? (mq && mq.matches ? "light" : "dark") : m; }
  function apply(m) {
    root.setAttribute("data-theme", resolve(m));
    var sw = document.querySelector(".ts");
    if (!sw) return;
    sw.style.setProperty("--ti", MODES.indexOf(m));
    sw.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.m === m ? "true" : "false"); });
  }
  apply(stored());
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (stored() === "system") apply("system"); });

  document.addEventListener("DOMContentLoaded", function () {
    apply(stored());
    var sw = document.querySelector(".ts");
    if (sw) sw.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      try { localStorage.setItem(KEY, b.dataset.m); } catch (er) {}
      apply(b.dataset.m);
    });

    /* Copy buttons: data-copy="text", or the nearest pre / code */
    document.addEventListener("click", function (e) {
      var b = e.target.closest(".copy"); if (!b) return;
      var text = b.dataset.copy;
      if (!text) {
        var box = b.closest(".term, .cmd, .code");
        var src = box && box.querySelector("pre, code");
        text = src ? src.textContent.replace(/^\$ /gm, "") : "";
      }
      var done = function () {
        b.classList.add("done");
        var lbl = b.querySelector(".lbl"); if (lbl) lbl.textContent = "Copied";
        clearTimeout(b._t);
        b._t = setTimeout(function () { b.classList.remove("done"); if (lbl) lbl.textContent = "Copy"; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
      else done();
    });

    /* Top bar hairline once the page scrolls */
    var bar = document.querySelector(".bar");
    var onScroll = function () { if (bar) bar.classList.toggle("is-scrolled", scrollY > 8); };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();

    /* Reveal */
    var els = document.querySelectorAll(".rv");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  });
})();
