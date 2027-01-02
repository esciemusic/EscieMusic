/* ESCIE performance loader: heavy embedded-image scripts load near their
   section instead of on first paint. Visuals are unchanged; each script
   still builds its own image/clock/background when it arrives.
   Hidden-lane data (clothing/merch/games) and the held-district street
   graph (data/world-city.js) are preserved in the repo but no longer
   eager: hidden data loads only if its container exists (or on explicit
   ESCIE_LOAD_HIDDEN_DATA()), and the street graph loads near #world or
   on a world deep link. Held-section payloads and those loaders run in
   local preview only (held-gate.js); on the public host they are never
   requested and the loader functions are not exposed. This removes the
   per-visit cost, it does not make the files private. */
(function () {
  "use strict";
  var localPreview = !!(window.ESCIE_HELD_GATE && window.ESCIE_HELD_GATE.localPreview);
  var PUBLIC_PAIRS = { "#entry": true, "#now": true, "#art": true, "#escie": true, "#chess": true };
  var MAP = [
    ["#entry", "globe-photo.js"],
    ["#now", "now-clock.js"],
    ["#art", "section-art.js"],
    ["#world", "section-world.js"],
    ["#trace", "section-trace.js"],
    ["#archives", "section-archives.js"],
    ["#investigation", "section-casefiles.js"],
    ["#glass-eye", "section-glasseye.js"],
    ["#escie", "section-escie.js"],
    ["#chess", "chess-assets.js?v=slab22", "chess.js?v=fix10"]
  ].filter(function (pair) { return localPreview || PUBLIC_PAIRS[pair[0]] === true; });
  var HIDDEN_DATA = ["data/clothing.js", "data/merch.js", "data/games.js"];
  var loaded = {};
  var pending = {};
  function load(src, done) {
    if (!src) { if (done) done(); return; }
    if (loaded[src] === true) { if (done) done(); return; }
    if (done) (pending[src] = pending[src] || []).push(done);
    if (loaded[src]) return;
    loaded[src] = "loading";
    // One retry on a transient failure (dropped connection, deploy
    // window): a single failed lazy script used to leave its section
    // empty for the whole visit. The retry cache-busts past any
    // poisoned cache entry; callbacks fire once, after it settles.
    var attempt = 0;
    (function tryLoad() {
      var s = document.createElement("script");
      s.src = attempt ? src + (src.indexOf("?") === -1 ? "?r=1" : "&r=1") : src;
      s.defer = true;
      s.onload = function () {
        loaded[src] = true;
        (pending[src] || []).forEach(function (fn) { fn(); });
        delete pending[src];
      };
      s.onerror = function () {
        s.remove();
        if (++attempt < 2) { setTimeout(tryLoad, 1200); return; }
        loaded[src] = true;
        (pending[src] || []).forEach(function (fn) { fn(); });
        delete pending[src];
      };
      document.head.appendChild(s);
    })();
  }
  window.ESCIE_LAZY_LOAD = load;
  function loadAll(list, done) {
    var left = list.length;
    if (!left) { if (done) done(); return; }
    list.forEach(function (src) {
      load(src, function () { if (--left === 0 && done) done(); });
    });
  }
  function loadHiddenData(done) {
    if (!localPreview) { if (done) done(); return; }
    loadAll(HIDDEN_DATA, function () {
      window.dispatchEvent(new Event("escie:hidden-data-loaded"));
      if (done) done();
    });
  }
  if (localPreview) window.ESCIE_LOAD_HIDDEN_DATA = loadHiddenData;
  function loadWorldCity() {
    if (!localPreview) return;
    load("data/world-city.js", function () {
      window.dispatchEvent(new Event("escie:world-city-loaded"));
    });
  }
  if (localPreview) window.ESCIE_LOAD_WORLD_CITY = loadWorldCity;
  function idle(fn) {
    if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 800 });
    else setTimeout(fn, 1200);
  }
  // Skull-moon background: after first paint, on idle.
  idle(function () { load("site-background.js?v=skull3"); });
  // Three Fates tab art: embedded WebP payload, loaded when the hero
  // tabs are near the viewport instead of blocking first paint.
  var fatesEl = document.querySelector(".hero-fates");
  if (fatesEl) {
    if ("IntersectionObserver" in window) {
      var fatesIo = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        load("assets/fates/hero-fates.js?v=fates1");
        fatesIo.disconnect();
      }, { rootMargin: "900px 0px" });
      fatesIo.observe(fatesEl);
    } else {
      load("assets/fates/hero-fates.js?v=fates1");
    }
  }
  // Hidden surfaces: no container in the public page today, so nothing
  // loads. If a container is restored, its data arrives on demand and
  // app.js re-renders on escie:hidden-data-loaded.
  if (document.querySelector("#clothing-container,#merch-container,#merch-filters,#game-shop-container")) {
    loadHiddenData();
  }
  function loadPair(pair){ if(pair[2]) load(pair[1],function(){load(pair[2]);}); else load(pair[1]); }
  var hash = window.location.hash || "";
  var worldDeepLink = hash === "#world" || hash.indexOf("#world-") === 0 || hash.indexOf("world-") !== -1;
  if (!("IntersectionObserver" in window)) {
    MAP.forEach(loadPair);
    loadWorldCity();
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var pair=MAP.filter(function(x){return x[0]==="#"+entry.target.id;})[0];
      if(pair) loadPair(pair); else load(entry.target.getAttribute("data-lazy-script"));
      if (entry.target.id === "world") loadWorldCity();
      io.unobserve(entry.target);
    });
  }, { rootMargin: "900px 0px" });
  MAP.forEach(function (pair) {
    var el = document.querySelector(pair[0]);
    if (!el) { loadPair(pair); return; }
    if (hash === pair[0] || hash.indexOf(pair[0] + "-") === 0) { loadPair(pair); return; }
    el.setAttribute("data-lazy-script", pair[1]);
    io.observe(el);
  });
  if (worldDeepLink) loadWorldCity();
  else {
    var worldEl = document.querySelector("#world");
    if (worldEl) io.observe(worldEl);
    else loadWorldCity();
  }
})();
