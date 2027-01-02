/* ESCIE full preview mode — LOCAL ONLY, fail-closed.
 *
 * Activates only when BOTH are true:
 *   1. the page is served from localhost / 127.0.0.1 / [::1], or opened
 *      as a file: URL, AND
 *   2. the query string carries ?preview=full
 *
 * On any other hostname the preview parameter is stripped from the URL
 * and nothing else happens: no banner, no unhidden sections, no fake
 * fixtures, no runtime drops. The public site stays exactly as shipped,
 * with unapproved sections hidden.
 *
 * Everything injected here is PREVIEW FAKE test content, created in
 * memory on the local machine only. It is not a release, not canon,
 * and must never be presented as real ESCIE work. No private place
 * lines, no bandana meaning, and no sealed material appear here.
 */
(function (root) {
  "use strict";

  var LOCAL_HOSTS = { "localhost": true, "127.0.0.1": true, "::1": true, "[::1]": true };

  function isLocalPreview(loc) {
    if (!loc) return false;
    var protocol = String(loc.protocol || "");
    var hostname = String(loc.hostname || "").toLowerCase();
    var search = String(loc.search || "");
    var local = protocol === "file:" || LOCAL_HOSTS[hostname] === true;
    if (!local) return false;
    try {
      return new URLSearchParams(search).get("preview") === "full";
    } catch (error) {
      return /(?:^|[?&])preview=full(?:&|$)/.test(search);
    }
  }

  function hasPreviewParam(loc) {
    if (!loc) return false;
    try {
      return new URLSearchParams(String(loc.search || "")).has("preview");
    } catch (error) {
      return /(?:^|[?&])preview=/.test(String(loc.search || ""));
    }
  }

  /* Public hostname + preview param: strip the param, change nothing. */
  function shouldStripPreview(loc) {
    return hasPreviewParam(loc) && !isLocalPreview(loc);
  }

  var api = {
    isLocalPreview: isLocalPreview,
    hasPreviewParam: hasPreviewParam,
    shouldStripPreview: shouldStripPreview,
    active: false
  };
  if (root) root.ESCIE_PREVIEW_MODE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!root || !root.document || !root.location) return;

  var loc = root.location;
  if (!isLocalPreview(loc)) {
    if (shouldStripPreview(loc) && root.history && typeof root.history.replaceState === "function") {
      try {
        var url = new URL(loc.href);
        url.searchParams.delete("preview");
        root.history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (error) { /* fail closed: param ignored either way */ }
    }
    return;
  }

  /* ---- Everything below runs on localhost / file: only. ---- */
  api.active = true;
  var document = root.document;
  document.documentElement.dataset.preview = "full";

  var FAKE_DROP = {
    title: "PREVIEW FAKE — Test Song (not a release)",
    date: "2026-01-01",
    approval: true,
    audiomack_id: "preview-fake/preview-fake-test-song",
    youtube_id: "aqz-KE-bpKQ"
  };

  /* Skull players read currentDrops() when they load; this script is
     wired before player-node.js / video-node.js so the fake drop is
     in memory locally, and nowhere else. */
  if (root.ESCIE_RELEASE_RUNTIME && Array.isArray(root.ESCIE_RELEASE_RUNTIME.drops)) {
    root.ESCIE_RELEASE_RUNTIME.drops = [FAKE_DROP];
  }

  /* INDEX: reveal every door locally. Public navigation data is not
     edited in the repo; these mutations live only in this page load. */
  if (Array.isArray(root.ESCIE_NAVIGATION)) {
    root.ESCIE_NAVIGATION.forEach(function (item) {
      if (item && (item.id === "world" || item.id === "trace")) item.public = true;
    });
  }
  if (Array.isArray(root.ESCIE_INDEX)) {
    var index = root.ESCIE_INDEX;
    var art = index.filter(function (g) { return g && g.id === "art"; })[0];
    if (art && Array.isArray(art.entries)) {
      art.entries.push(
        { label: "WORDS", target: "#art/words", description: "PREVIEW — fragments, thoughts, poems.", symbol: "art" },
        { label: "PROJECTS", target: "#art/projects", description: "PREVIEW — every project, still in the lab where unfinished.", symbol: "project" }
      );
    }
    index.push(
      { id: "now", label: "NOW", description: "PREVIEW — what is here right now.", entries: [
        { label: "NOW", target: "#now", description: "PREVIEW FAKE signal.", symbol: "now" }] },
      { id: "trace", label: "TRACE", description: "PREVIEW — how things connect. Hint only.", entries: [
        { label: "TRACE", target: "#trace", description: "Always left. Always midnight blue and gold.", symbol: "web" }] },
      { id: "glass-eye", label: "GLASS EYE", description: "PREVIEW — look closer, bring a finding.", entries: [
        { label: "GLASS EYE", target: "#glass-eye", description: "PREVIEW FAKE finding. Nothing is sent.", symbol: "aperture" }] },
      { id: "archives", label: "THE ARCHIVES", description: "PREVIEW — records and case files, merged.", entries: [
        { label: "THE ARCHIVES", target: "#archives", description: "PREVIEW FAKE record.", symbol: "archives" },
        { label: "THE CASE FILES", target: "#investigation", description: "PREVIEW FAKE case file.", symbol: "case-files" }] },
      { id: "chess", label: "ESCIE CHESS", description: "You made it to the end. Make your move.", entries: [
        { label: "ESCIE CHESS", target: "#chess", description: "Play a game.", symbol: "escie" }] }
    );
  }

  function unhide(el) {
    if (!el) return;
    el.hidden = false;
    el.removeAttribute("hidden");
    el.removeAttribute("aria-hidden");
    if (el.classList) el.classList.remove("door-held");
  }

  function revealSections() {
    ["now", "world", "trace", "archives", "investigation", "glass-eye"].forEach(function (id) {
      unhide(document.getElementById(id));
    });
    unhide(document.getElementById("world-container"));
    unhide(document.getElementById("hero-now-node"));
    unhide(document.querySelector(".entry-world-globe"));
    ["art-tab-words", "art-tab-projects"].forEach(function (id) {
      unhide(document.getElementById(id));
    });
    ["art-slide-words", "art-slide-projects"].forEach(function (id) {
      var slide = document.getElementById(id);
      if (slide) slide.removeAttribute("aria-hidden");
    });
    var artLede = document.querySelector("#art .section-lede");
    if (artLede && !artLede.dataset.preview) {
      artLede.dataset.preview = "1";
      artLede.textContent = "PREVIEW FAKE content below — publicly still in the lab.";
    }
    document.querySelectorAll(".world-slide-line").forEach(function (line) {
      line.textContent = "PREVIEW FAKE — the real line stays held until unlock.";
    });
  }

  function fakeImage(label) {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='960' height='540'>" +
      "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0' stop-color='#0a1230'/><stop offset='1' stop-color='#1b0f2e'/></linearGradient></defs>" +
      "<rect width='960' height='540' fill='url(#g)'/>" +
      "<circle cx='480' cy='220' r='90' fill='none' stroke='#e0aa3e' stroke-width='4'/>" +
      "<text x='480' y='390' fill='#e0aa3e' font-family='monospace' font-size='34' text-anchor='middle'>" +
      escText(label) + "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* Titles/labels are text, never markup. bodyHTML below is trusted
     only because every caller passes a static literal from this file;
     never pass visitor or stored input through fixture(). */
  function escText(value) {
    var sanitize = root.ESCIE_SECURITY_SANITIZE;
    if (sanitize && typeof sanitize.escapeHTML === "function") {
      return sanitize.escapeHTML(value);
    }
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function fixture(id, title, bodyHTML) {
    var el = document.createElement("article");
    el.className = "preview-fixture";
    el.dataset.previewFixture = id;
    el.innerHTML = '<p class="preview-fixture-kicker">PREVIEW FAKE — NOT PUBLIC, NOT A RELEASE</p>' +
      "<h3>" + escText(title) + "</h3>" + bodyHTML;
    return el;
  }

  function inject(containerId, id, title, bodyHTML, replaceEmpty) {
    var container = document.getElementById(containerId);
    if (!container || container.querySelector('[data-preview-fixture="' + id + '"]')) return;
    if (replaceEmpty) {
      container.querySelectorAll(".empty-state, .follow-door").forEach(function (n) { n.remove(); });
    }
    container.insertBefore(fixture(id, title, bodyHTML), container.firstChild);
  }

  /* A short generated test tone so local playback can be verified
     without any real or external song file. */
  function toneURL() {
    var rate = 22050, seconds = 2, samples = rate * seconds;
    var buffer = new ArrayBuffer(44 + samples * 2);
    var view = new DataView(buffer);
    function writeString(offset, text) {
      for (var i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
    }
    writeString(0, "RIFF"); view.setUint32(4, 36 + samples * 2, true);
    writeString(8, "WAVEfmt "); view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    writeString(36, "data"); view.setUint32(40, samples * 2, true);
    for (var i = 0; i < samples; i++) {
      var fade = Math.min(1, (samples - i) / (rate / 4));
      view.setInt16(44 + i * 2, Math.sin(2 * Math.PI * 220 * i / rate) * 0.3 * fade * 32767, true);
    }
    return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
  }

  function applyFixtures() {
    revealSections();

    /* Full preview means open: expand the ART and ESCIE accordion
       panels once, directly, so both rooms are visible at the same
       time. After that the doors work normally while testing. */
    if (!document.documentElement.dataset.previewOpened) {
      var opened = false;
      ["art", "escie"].forEach(function (id) {
        var section = document.getElementById(id);
        var panel = section && section.querySelector(".section-drop-panel");
        var trigger = section && section.querySelector(".section-drop-trigger");
        if (!section || !panel || !trigger) return;
        section.classList.add("section-open");
        section.classList.remove("section-collapsed");
        panel.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        var state = trigger.querySelector(".section-drop-state");
        if (state) state.textContent = "−";
        opened = true;
      });
      if (opened) document.documentElement.dataset.previewOpened = "1";
    }

    if (!document.querySelector(".preview-banner")) {
      var banner = document.createElement("div");
      banner.className = "preview-banner";
      banner.setAttribute("role", "status");
      var bannerTitle = document.createElement("strong");
      bannerTitle.textContent = "PREVIEW — LOCAL ONLY";
      var bannerNote = document.createElement("span");
      bannerNote.textContent = "Fake content for testing. The public site hides all of this.";
      var bannerExit = document.createElement("a");
      bannerExit.href = loc.pathname;
      bannerExit.textContent = "Exit preview";
      banner.appendChild(bannerTitle);
      banner.appendChild(bannerNote);
      banner.appendChild(bannerExit);
      document.body.insertBefore(banner, document.body.firstChild);
      document.body.classList.add("preview-full");
    }

    inject("now-container", "now", "PREVIEW FAKE — Now signal",
      "<p>A fake present-tense signal, so NOW can be tested end to end.</p>" +
      '<p><a href="#art/music">Open the fake song in MUSIC</a></p>', true);

    inject("music-container", "music", FAKE_DROP.title,
      '<img class="preview-fixture-img" alt="PREVIEW FAKE cover art" src="' + fakeImage("PREVIEW FAKE COVER") + '">' +
      "<p>Fake song card. LISTEN and WATCH press through to the skull players; " +
      "the tone below verifies local playback with no real song file.</p>" +
      '<p><button type="button" class="record-action record-card" data-drop-listen="' +
      FAKE_DROP.audiomack_id + '">LISTEN</button> ' +
      '<button type="button" class="record-action record-card" data-drop-watch="' +
      FAKE_DROP.youtube_id + '">WATCH</button></p>' +
      '<audio class="preview-tone" controls preload="metadata" aria-label="PREVIEW FAKE test tone"></audio>',
      true);
    var tone = document.querySelector(".preview-tone");
    if (tone && !tone.src) tone.src = toneURL();

    inject("words-container", "words", "PREVIEW FAKE — Words fragment",
      "<p>2026-01-01</p><p>The streetlight hums over a locked door —<br>" +
      "a fake fragment, written only to test this room.</p>", true);

    inject("visual-container", "visual", "PREVIEW FAKE — Visual",
      '<img class="preview-fixture-img" alt="PREVIEW FAKE image" src="' + fakeImage("PREVIEW FAKE IMAGE") + '">' +
      "<p>Fake image above. Fake film below (CC0 sample, preview only).</p>" +
      '<video class="preview-fixture-video" controls preload="metadata" playsinline ' +
      'poster="' + fakeImage("PREVIEW FAKE FILM") + '" ' +
      'src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"></video>',
      true);

    inject("projects-container", "projects", "PREVIEW FAKE — Projects",
      "<p><strong>PREVIEW FAKE Project One</strong> — a fake body of work, still in the lab.</p>" +
      "<p><strong>COD</strong> — secure communication, still in the lab.</p>" +
      "<p><strong>PREVIEW FAKE Project Two</strong> — unfinished on purpose, labelled honestly.</p>",
      true);

    inject("trace-container", "trace", "PREVIEW FAKE — Trace object",
      "<p>Always left. Always midnight blue and gold.</p>" +
      "<p>Hint only. A fake swipe path: object → skull → chess squares → cover → street. " +
      "Nothing here explains anything.</p>", false);

    inject("archive-container", "archives", "PREVIEW FAKE — Archive record",
      "<p>2026-01-01 · Case-file look, merged into ARCHIVES.</p>" +
      "<p>A fake dated record, so the archive room can be tested before real records land.</p>", false);

    inject("investigation-container", "investigation", "PREVIEW FAKE — Case file",
      "<p>Open question: does this room work on a phone?</p>" +
      "<p>A fake thread, held here until real approved evidence exists.</p>", false);

    inject("glass-eye-container", "glass-eye", "PREVIEW FAKE — Glass Eye finding",
      '<img class="preview-fixture-img" alt="PREVIEW FAKE close-up detail" src="' +
      fakeImage("PREVIEW FAKE DETAIL") + '">' +
      "<p>Example finding: the gold ring in this fake close-up. " +
      "In preview, the form below sends nothing.</p>", false);
  }

  /* Glass Eye submissions must never leave a preview page. */
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (form && form.closest && form.closest("#glass-eye")) {
      event.preventDefault();
      var note = document.createElement("p");
      note.className = "preview-fixture-kicker";
      note.textContent = "PREVIEW — nothing was sent.";
      form.appendChild(note);
    }
  }, true);

  revealSections();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyFixtures);
  } else {
    applyFixtures();
  }
  root.addEventListener("escie:ready", applyFixtures);

  /* App re-renders (live data, language) can wipe fixtures or re-hide
     sections; re-apply idempotently when that happens. */
  if (typeof MutationObserver !== "undefined") {
    var scheduled = false;
    var observer = new MutationObserver(function () {
      if (scheduled) return;
      var missing = !document.querySelector('[data-preview-fixture="music"]') ||
        !document.querySelector(".preview-banner");
      var rehidden = ["world", "trace", "glass-eye"].some(function (id) {
        var el = document.getElementById(id);
        return el && (el.hidden || el.getAttribute("aria-hidden") === "true");
      });
      if (!missing && !rehidden) return;
      scheduled = true;
      setTimeout(function () { scheduled = false; applyFixtures(); }, 50);
    });
    var startObserving = function () {
      if (document.body) observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "aria-hidden"] });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startObserving);
    else startObserving();
  }
})(typeof window !== "undefined" ? window : null);
