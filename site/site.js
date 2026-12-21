/* Taste loop site: copy buttons, reveal on scroll. Shared by every page. */
(function () {
  "use strict";
  var root = document.documentElement;
  /* Dark only. Hosts that set their own theme on <html> get put back. */
  var keep = function () { if (root.getAttribute("data-theme") !== "dark") root.setAttribute("data-theme", "dark"); };
  keep(); new MutationObserver(keep).observe(root, { attributes: true, attributeFilter: ["data-theme", "class"] });
  try { localStorage.removeItem("tl-site-theme"); } catch (e) {}

  document.addEventListener("DOMContentLoaded", function () {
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
    var onScroll = function () {
      if (!bar) return;
      var k = Math.min(1, Math.max(0, scrollY / 140)); k = k * k * (3 - 2 * k); /* eased with the scroll, never a pop */
      bar.style.setProperty("--bs", k.toFixed(3));
      bar.classList.toggle("is-scrolled", scrollY > 8);
    };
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
