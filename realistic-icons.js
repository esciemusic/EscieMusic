/* ESCIE realistic medallion icons: engraved gold/blue medallions replace the
   flat SVG glyphs as each set lazy-loads near first use. The sprite stays in
   the DOM as the fallback until its medallion image has loaded, so ids,
   semantics, aria and tap targets are unchanged. Globe medallions and the
   claw-E emblem keep their own lanes and are not touched here. */
(function () {
  "use strict";
  var SETS = {
    "icons-category-hero.js": ["people", "place", "moment", "object", "art", "fragment", "proof", "body", "archives", "connection", "see-door", "hear-door", "read-door", "meet", "go-door", "connect-door"],
    "icons-structural.js": ["glass-eye", "world", "index", "theme", "montreal-mark", "home", "now", "path", "gravity", "unknown", "music", "words", "visual", "project", "case-files", "trace", "web", "aperture", "escie", "camera", "daisy", "child-shoe", "nightlight", "key", "empty-chair", "vhs"],
    "icons-arrows.js": ["arrow-right", "arrow-left", "arrow-up", "arrow-down", "arrow-external", "arrow-back", "arrow-expand", "arrow-nested"]
  };
  var ID_TO_SET = {};
  Object.keys(SETS).forEach(function (file) {
    SETS[file].forEach(function (id) { ID_TO_SET[id] = file; });
  });
  var loading = {};
  var pending = {}; // file -> [svg]

  function apply(svg, id) {
    var map = window.ESCIE_REALISTIC_ICONS || {};
    if (!map[id] || svg.dataset.realisticIcon === "1") return;
    svg.dataset.realisticIcon = "1";
    var img = document.createElement("img");
    img.className = (svg.getAttribute("class") || "") + " escie-realistic-icon";
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.draggable = false;
    img.dataset.realisticIconId = id;
    img.onload = function () { svg.classList.add("has-realistic-icon"); };
    img.onerror = function () { img.remove(); delete svg.dataset.realisticIcon; };
    svg.parentNode.insertBefore(img, svg.nextSibling);
    img.src = map[id];
  }

  function loadSet(file, attempt) {
    if (!attempt && loading[file]) return;
    loading[file] = true;
    var s = document.createElement("script");
    s.src = attempt ? file + "?r=1" : file;
    s.async = true;
    s.onload = function () {
      (pending[file] || []).forEach(function (entry) { apply(entry[0], entry[1]); });
      pending[file] = [];
    };
    s.onerror = function () {
      s.remove();
      // One retry: queued glyphs are already unobserved, so without
      // it a transient failure kept flat glyphs for the whole visit.
      if (!attempt) setTimeout(function () { loadSet(file, 1); }, 1200);
      else loading[file] = false;
    };
    document.head.appendChild(s);
  }

  function queue(svg, id) {
    var file = ID_TO_SET[id];
    if (!file || svg.dataset.realisticIcon) return;
    if ((window.ESCIE_REALISTIC_ICONS || {})[id]) { apply(svg, id); return; }
    (pending[file] = pending[file] || []).push([svg, id]);
    loadSet(file);
  }

  function iconId(svg) {
    var use = svg.querySelector("use");
    var href = use && (use.getAttribute("href") || "");
    var hash = href.indexOf("#");
    return hash > -1 ? href.slice(hash + 1) : "";
  }

  var observer = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      queue(entry.target, iconId(entry.target));
    });
  }, { rootMargin: "300px" }) : null;

  function scan(root) {
    var svgs = (root && root.querySelectorAll) ? root.querySelectorAll("svg use") : [];
    [].forEach.call(svgs, function (use) {
      var svg = use.closest ? use.closest("svg") : use.parentNode;
      if (!svg || svg.dataset.realisticIcon || svg.dataset.realisticWatched) return;
      var id = iconId(svg);
      if (!ID_TO_SET[id]) return; // globe points, emblem and unknown marks keep their rendering
      svg.dataset.realisticWatched = "1";
      if ((window.ESCIE_REALISTIC_ICONS || {})[id]) queue(svg, id);
      else if (observer) observer.observe(svg);
      else queue(svg, id);
    });
  }

  function init() {
    scan(document);
    if ("MutationObserver" in window) {
      var scheduled = false;
      new MutationObserver(function () {
        if (scheduled) return;
        scheduled = true;
        setTimeout(function () { scheduled = false; scan(document); }, 120);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
