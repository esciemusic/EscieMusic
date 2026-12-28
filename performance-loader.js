/* ESCIE performance loader: heavy embedded-image scripts load near their
   section instead of on first paint. Visuals are unchanged; each script
   still builds its own image/clock/background when it arrives. */
(function () {
  "use strict";
  var MAP = [
    ["#entry", "globe-photo.js"],
    ["#now", "now-clock.js"],
    ["#art", "section-art.js"],
    ["#world", "section-world.js"],
    ["#trace", "section-trace.js"],
    ["#archives", "section-archives.js"],
    ["#investigation", "section-casefiles.js"],
    ["#glass-eye", "section-glasseye.js"],
    ["#escie", "section-escie.js"]
  ];
  var loaded = {};
  function load(src) {
    if (loaded[src]) return;
    loaded[src] = true;
    var s = document.createElement("script");
    s.src = src;
    s.defer = true;
    document.head.appendChild(s);
  }
  window.ESCIE_LAZY_LOAD = load;
  function idle(fn) {
    if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 2500 });
    else setTimeout(fn, 1200);
  }
  // Skull-moon background: after first paint, on idle.
  idle(function () { load("site-background.js"); });
  var hash = window.location.hash || "";
  if (!("IntersectionObserver" in window)) {
    MAP.forEach(function (pair) { load(pair[1]); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      load(entry.target.getAttribute("data-lazy-script"));
      io.unobserve(entry.target);
    });
  }, { rootMargin: "900px 0px" });
  MAP.forEach(function (pair) {
    var el = document.querySelector(pair[0]);
    if (!el) { load(pair[1]); return; }
    if (hash === pair[0] || hash.indexOf(pair[0] + "-") === 0) { load(pair[1]); return; }
    el.setAttribute("data-lazy-script", pair[1]);
    io.observe(el);
  });
})();
