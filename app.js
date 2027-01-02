/*
 * ESCIE APPLICATION
 * Runtime composition layer.
 *
 * The application reads canonical data and system contracts, then renders
 * the public interface. UI state is derived; it does not become canon.
 */

(function () {
  "use strict";

  const ESCIE_RUNTIME = {
    version: "1.0.0",
    initialized: false,
    ready: false,
    universeContract: null,
    traceTrail: []
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeExternalURL(value) {
    const raw = String(value == null ? "" : value).trim();
    if (!raw) return "";
    try {
      const parsed = new URL(raw, window.location.href);
      return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
    } catch (error) {
      return "";
    }
  }

  function glassEyeYouTubeURL(value) {
    const raw = String(value == null ? "" : value).trim();
    if (!raw) return "";
    try {
      const parsed = new URL(raw, window.location.href);
      const host = parsed.hostname.toLowerCase().replace(/^www\\./, "");
      let id = "";
      if (host === "youtu.be") id = parsed.pathname.replace(/^\//, "").split("/")[0];
      else if (host === "youtube.com" || host === "youtube-nocookie.com") {
        if (parsed.pathname === "/watch") id = parsed.searchParams.get("v") || "";
        else if (parsed.pathname.startsWith("/embed/")) id = parsed.pathname.split("/")[2] || "";
        else if (parsed.pathname.startsWith("/shorts/")) id = parsed.pathname.split("/")[2] || "";
      }
      if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return "";
      return "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&modestbranding=1&enablejsapi=1&origin=" + encodeURIComponent(window.location.origin);
    } catch (error) { return ""; }
  }

  function getGlobal(name, fallback) {
    return window[name] !== undefined ? window[name] : fallback;
  }

  function validateUniverseContract() {
    const contract = getGlobal("ESCIE_UNIVERSE_CONTRACT", null);
    ESCIE_RUNTIME.universeContract = contract;
    if (contract && typeof contract.validate === "function") {
      const result = contract.validate();
      if (!result.ok) console.error("ESCIE UNIVERSE CONTRACT FAILURE", result.errors);
      return result;
    }
    return { ok: false, errors: ["universe contract unavailable"] };
  }

  function getSite() {
    return getGlobal("ESCIE_SITE", {});
  }

  function getNavigation() {
    return getGlobal("ESCIE_NAVIGATION", []);
  }

  function getProjects() {
    return getGlobal("ESCIE_PROJECTS", []);
  }

  function getMusic() {
    return getGlobal("ESCIE_MUSIC", []);
  }

  function getSignals() {
    return getGlobal("ESCIE_SIGNALS", []);
  }

  function getArchive() {
    return getGlobal("ESCIE_ARCHIVE", []);
  }

  function getInvestigation() {
    return getGlobal("ESCIE_INVESTIGATION", []);
  }

  function getPeople() {
    return getGlobal("ESCIE_PEOPLE", []);
  }

  function getLocations() {
    return getGlobal("ESCIE_LOCATIONS", []);
  }

  function getSymbols() {
    return normalizeCollection(getGlobal("ESCIE_SYMBOLS", []));
  }

  function symbolsForSection(sectionId) {
    return getSymbols().filter(symbol =>
      symbol &&
      symbol.role !== "portal" &&
      (!symbol.role || symbol.role === "motif") &&
      Array.isArray(symbol.placements) &&
      symbol.placements.includes(sectionId)
    );
  }

  function symbolFor(sectionId) {
    return symbolsForSection(sectionId)[0] || null;
  }

  function symbolGlyph(name) {
    const glyphs = {
      "CAMERA":"camera","DAISY":"daisy","CHILD'S SHOE":"child-shoe",
      "NIGHTLIGHT":"nightlight","KEY":"key","EMPTY CHAIR":"empty-chair","VHS":"vhs"
    };
    return glyphs[name] || "";
  }

  function customSymbolMarkup(glyph, label) {
    const safeGlyph = String(glyph || "").replace(/[^a-z0-9-]/gi, "");
    if (!safeGlyph) return "";
    return '<svg class="escie-symbol-glyph symbol-' + escapeHTML(safeGlyph) + '" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#' + escapeHTML(safeGlyph) + '"></use></svg>';
  }

  function motifMarkup(sectionId) {
    const symbols = symbolsForSection(sectionId);
    if (!symbols.length) return "";
    return '<div class="section-motif" aria-label="Recurring motifs: ' + escapeHTML(symbols.map(symbol => symbol.name).join(", ")) + '">' +
      symbols.map(symbol =>
        '<button class="section-motif-item" type="button" data-symbol-id="' + escapeHTML(symbol.id) + '" title="' + escapeHTML(symbol.motif || symbol.name) + '">' +
          '<span class="section-motif-glyph">' + customSymbolMarkup(symbol.glyph || symbolGlyph(symbol.name), symbol.name) + '</span>' +
          '<span class="section-motif-name">' + escapeHTML(symbol.name) + '</span>' +
        '</button>'
      ).join("") +
      '</div>';
  }

  function getRecordSymbols(record) {
    if (!record) return [];
    const symbols = getSymbols();
    const explicit = Array.isArray(record.symbols)
      ? record.symbols
        .map(id => symbols.find(symbol => symbol && symbol.id === id))
        .filter(Boolean)
      : [];
    const type = String(record.type || record.identity?.type || "").toLowerCase();
    /* Record identity uses the same canonical type marks as World.
     * Source-derived portal glyphs remain reserved for portals/entry points.
     * This prevents the same record type from changing visual language by surface. */
    const inferred = {
      music: "symbol-music",
      audio: "symbol-music",
      song: "symbol-music",
      writing: "symbol-words",
      words: "symbol-words",
      poetry: "symbol-words",
      lyric: "symbol-words",
      visual: "symbol-visual",
      image: "symbol-visual",
      photo: "symbol-visual",
      photography: "symbol-visual",
      film: "symbol-visual",
      drawing: "symbol-visual",
      painting: "symbol-visual",
      person: "symbol-people",
      people: "symbol-people",
      place: "symbol-place",
      location: "symbol-place",
      neighborhood: "symbol-place",
      room: "symbol-place",
      street: "symbol-place",
      building: "symbol-place",
      fragment: "symbol-fragment",
      trace: "symbol-trace",
      moment: "symbol-moment",
      time: "symbol-moment",
      object: "symbol-object",
      archive: "symbol-archives",
      archives: "symbol-archives",
      investigation: "symbol-case-files",
      case: "symbol-case-files",
      proof: "symbol-proof",
      body: "symbol-body",
      bodies: "symbol-body",
      project: "symbol-project"
    }[type];
    if (!inferred) return explicit;
    const symbol = symbols.find(item => item && item.id === inferred);
    if (!symbol) return explicit;
    return explicit.concat(explicit.some(item => item && item.id === symbol.id) ? [] : [symbol]);
  }

  function symbolTrail(symbolId) {
    const symbol = getSymbols().find(item => item && item.id === symbolId);
    if (!symbol) return [];
    return getAllPublicRecords().filter(record =>
      getRecordSymbols(record).some(item => item && item.id === symbolId)
    );
  }

  function symbolPortalRoute(symbolId) {
    const symbol = getSymbols().find(item => item && item.id === symbolId);
    if (!symbol || symbol.status !== "portal") return null;
    const destination = String(symbol.destination || "").toLowerCase();
    return ({
      visual: "#art/visual",
      audio: "#art/music",
      writing: "#art/words",
      people: "#world",
      places: "#world",
      traces: "#trace",
      world: "#world",
      now: "#now",
      path: "#trace",
      gravity: "#trace",
      unknown: "#investigation"
    })[destination] || null;
  }

  function symbolContextDestination(symbolId, sourceRecordId) {
    const fallback = symbolPortalRoute(symbolId);
    if (!fallback) return null;

    const sourceId = String(sourceRecordId || "").trim();
    if (!sourceId) return { route: fallback, record: null, contextual: false };

    const publicRecords = getAllPublicRecords().filter(record => record && isPublic(record));
    const byId = new Map(publicRecords.map(record => [String(recordId(record)), record]));
    const source = byId.get(sourceId);
    if (!source) return { route: fallback, record: null, contextual: false };

    const related = typeof getPublicRelationshipRecords === "function"
      ? getPublicRelationshipRecords({ record: sourceId })
          .map(item => {
            const otherId = String(item.from) === sourceId ? item.to : item.from;
            return byId.get(String(otherId));
          })
          .filter(Boolean)
      : [];

    const symbolRecords = publicRecords.filter(record =>
      String(recordId(record)) !== sourceId &&
      getRecordSymbols(record).some(item => item && item.id === symbolId)
    );

    const candidates = [];
    const seen = new Set();
    related.concat(symbolRecords).forEach(record => {
      const id = String(recordId(record));
      if (!id || seen.has(id)) return;
      seen.add(id);
      const symbols = getRecordSymbols(record).map(item => item.id);
      let score = 0;
      if (symbols.includes(symbolId)) score += 100;
      if (related.includes(record)) score += 30;
      if (record.published === true || record.status === "published") score += 10;
      candidates.push({ record, score });
    });

    candidates.sort((a, b) => b.score - a.score || recordTitle(a.record).localeCompare(recordTitle(b.record)));
    const target = candidates[0] ? candidates[0].record : null;
    if (!target) return { route: fallback, record: null, contextual: false };

    const destination = String(getSymbols().find(item => item && item.id === symbolId)?.destination || "").toLowerCase();
    if (destination === "people" || destination === "places") {
      return { route: "#world-node=" + encodeURIComponent(String(recordId(target))), record: target, contextual: true };
    }
    if (destination === "traces") {
      return { route: "#trace", record: target, contextual: true };
    }

    return { route: fallback, record: target, contextual: true };
  }

  function getRuntimeState() {
    return getGlobal("ESCIE_STATE", {});
  }

  function getLanguageEngine() {
    return getGlobal("ESCIE_LANGUAGE_ENGINE", null);
  }

  function normalizeLanguage(value) {
    const code = String(value || "").toLowerCase().split("-")[0];
    return ["en", "fr", "es"].includes(code) ? code : "en";
  }

  function detectLanguage() {
    const state = getRuntimeState();
    let saved = state && state.language;
    try { saved = new URLSearchParams(window.location.search).get("lang") || localStorage.getItem("escie-language") || saved; } catch (error) {}
    if (saved) {
      const normalizedSaved = normalizeLanguage(saved);
      if (["en", "fr", "es"].includes(normalizedSaved)) {
        return normalizedSaved;
      }
    }

    return normalizeLanguage(
      navigator.language || navigator.userLanguage || "en"
    );
  }

  function setLanguage(language) {
    const state = getRuntimeState();
    const normalized = normalizeLanguage(language);

    if (state) {
      state.language = normalized;
    }

    try { localStorage.setItem("escie-language", normalized); } catch (error) {}
    try { const url = new URL(window.location.href); url.searchParams.set("lang", normalized); history.replaceState(null, "", url.pathname + url.search + url.hash); } catch (error) {}

    document.documentElement.lang = normalized;
    document.querySelectorAll("[data-language]").forEach(button => {
      const active = button.getAttribute("data-language") === normalized;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    ESCIE_RUNTIME.language = normalized;

    const events = getEvents();
    if (events && typeof events.emit === "function") {
      events.emit("language:changed", { language: normalized });
    }

    return normalized;
  }

  function initializeLanguage() {
    const detected = detectLanguage();
    const engine = getLanguageEngine();

    if (engine && typeof engine.setLanguage === "function") {
      const normalized = engine.setLanguage(detected);
      ESCIE_RUNTIME.language = normalized;
      if (typeof engine.mode === "function") {
        ESCIE_RUNTIME.languageEngine = engine;
      }
      return normalized;
    }

    setLanguage(detected);
    return detected;
  }

  function getEvents() {
    return getGlobal("ESCIE_EVENTS", null);
  }

  function getShell() {
    return getGlobal("ESCIE_UI_SHELL", null);
  }

  function getRouter() {
    return getGlobal("ESCIE_UI_ROUTER", null);
  }

  function getSearchIndex() {
    return getGlobal("ESCIE_SEARCH_INDEX", null);
  }

  function getPublishBuild() {
    return getGlobal("ESCIE_PUBLISH_BUILD", null);
  }

  function getPublishValidate() {
    return getGlobal("ESCIE_PUBLISH_VALIDATE", null);
  }

  function getSignalEngine() {
    return getGlobal("ESCIE_SIGNAL_ENGINE", null);
  }

  // Private cognition/control systems are intentionally absent from the public runtime.
  // Central owns observation, evidence, proposals, decisions, audit history, and ingestion.
  function initializeCognitionBridge() {
    ESCIE_RUNTIME.brain = null;
    ESCIE_RUNTIME.control = null;
    ESCIE_RUNTIME.evidence = null;
    ESCIE_RUNTIME.correlation = null;
    ESCIE_RUNTIME.audit = null;
    ESCIE_RUNTIME.proposals = null;
    ESCIE_RUNTIME.decisions = null;
    ESCIE_RUNTIME.observe = function () { return null; };
    ESCIE_RUNTIME.propose = function () { return null; };
    ESCIE_RUNTIME.pendingControl = function () { return []; };
    ESCIE_RUNTIME.controlItems = [];
  }

  function normalizeCollection(value) {
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.records)) return value.records;
    if (value && typeof value === "object") return Object.values(value);
    return [];
  }

  function getSiteValue(key, fallback) {
    const site = getSite();
    return site[key] !== undefined ? site[key] : fallback;
  }

  function isPublished(record) {
    return !!(
      record &&
      (record.published === true || record.status === "published")
    );
  }

  function isReleaseVisible(record) {
    if (!record) return false;
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    if (registry && typeof registry.releaseVisible === "function") {
      return registry.releaseVisible(record);
    }
    if (record.release_status) return record.release_status === "released";
    if (record.type === "project" && record.release_mode === "progressive") {
      const tracks = normalizeCollection(getMusic());
      return tracks.some(track =>
        track && track.project === record.id && track.release_status === "released"
      );
    }
    return true;
  }

  function isPublic(record) {
    if (!record || !isReleaseVisible(record)) return false;
    if (record.visibility && record.visibility !== "PUBLIC" &&
        record.visibility !== "public") return false;
    if (record.visibility === "PRIVATE" || record.visibility === "private") return false;
    if (record.visibility === "WITHHELD" || record.visibility === "withheld") return false;
    if (record.visibility === "LIMITED" || record.visibility === "limited") return false;
    const site = getSite();
    return isPublished(record) || (site.publicPreview === true && record.status === "active");
  }

  function recordId(record) {
    return record && (record.id || record.recordId || null);
  }

  function recordTitle(record) {
    return record && (record.title || record.name || "UNTITLED");
  }

  function getNarrationEngine() {
    return getGlobal("ESCIE_NARRATION_ENGINE", null);
  }

  function presentRecord(record) {
    const narration = getNarrationEngine();
    if (!narration || typeof narration.present !== "function") {
      return null;
    }

    return narration.present(record);
  }

  function narrationAttributes(record) {
    const presentation = presentRecord(record);
    if (!presentation) return "";

    return ' data-narration="' + escapeHTML(presentation.narration || "unknown") +
      '" data-certainty="' + escapeHTML(presentation.certainty || "unknown") + '"';
  }

  function renderEmpty(container, message, state = "quiet") {
    if (!container) return;
    container.innerHTML =
      '<div class="empty-state" data-empty-state="' + escapeHTML(state) + '"><span>' +
      escapeHTML(message) +
      "</span></div>";
  }

  // Empty WATCH/LISTEN landings keep one door out: follow the signal.
  function followDoorMarkup() {
    return '<p class="follow-door"><span>The first transmission lands here. Follow @officialescie until it does.</span> ' +
      '<a href="https://www.instagram.com/officialescie" target="_blank" rel="noopener noreferrer">INSTAGRAM</a> ' +
      '<a href="mailto:escie.mgmt@gmail.com?subject=ESCIE%20notify%20me" data-notify-door>NOTIFY ME</a></p>';
  }

  function getInformationNodes() {
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    const metadata = registry && typeof registry.publicNodes === "function"
      ? registry.publicNodes()
      : normalizeCollection(getGlobal("ESCIE_NODES", []))
          .filter(node => node && node.public !== false);
    const metadataBySection = new Map(
      metadata
        .filter(node => node && node.section)
        .map(node => [String(node.section), node])
    );
    const navigation = normalizeCollection(getNavigation())
      .filter(node => node && node.public !== false && node.target)
      .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

    // NAVIGATION is the single source of truth for public route, label, symbol,
    // and order. NODE metadata supplies only descriptive/registry fields.
    return navigation.map(route => {
      const section = String(route.id || "").trim();
      const node = metadataBySection.get(section) || {};
      return Object.assign({}, node, {
        id: node.id || "node-" + section,
        label: route.label,
        target: route.target,
        symbol: route.symbol,
        order: route.order,
        public: route.public !== false
      });
    });
  }

  function indexTargetExists(target) {
    const value = String(target || "");
    if (!value.startsWith("#")) return true;
    const id = value.slice(1).split("/")[0];
    if (!id || id === "entry" || id === "top") return true;
    return !!byId(id);
  }

  function renderNavigation() {
    const nav = byId("main-navigation");
    if (!nav) return;

    const nodes = getInformationNodes();
    const index = normalizeCollection(getGlobal("ESCIE_INDEX", []));
    const rawRoute = (window.location.hash || "").replace(/^#/, "");
    const router = getRouter();
    const currentRoute = router && typeof router.resolve === "function"
      ? (router.resolve(rawRoute) || rawRoute)
      : rawRoute;

    const primaryMarkup = nodes.map(node => {
      const target = node.target || "#";
      const route = target.replace(/^#/, "");
      const targetId = route;
      const exists = targetId === "entry" || !!byId(targetId);
      if (!exists) return "";
      return '<a class="nav-link node-link" href="' + escapeHTML(target) + '"' +
        (route === currentRoute ? ' aria-current="page"' : '') +
        ' data-node-target="' + escapeHTML(targetId) + '"' +
        ' data-nav-number="' + String(Number(node.order) || 0).padStart(2, "0") + '"' +
        ' data-symbol="' + escapeHTML(node.symbol || "") + '"' +
        ' data-symbol-meaning="' + escapeHTML(node.symbolMeaning || "") + '"' +
        ' data-symbol-purpose="' + escapeHTML(node.symbolPurpose || "") + '"' +
        ' title="' + escapeHTML(node.symbolPurpose || node.label || node.id || "") + '">' +
        '<span class="node-link-label">' + escapeHTML((window.ESCIE_LANGUAGE_ENGINE && typeof window.ESCIE_LANGUAGE_ENGINE.interfaceLabel === "function") ? window.ESCIE_LANGUAGE_ENGINE.interfaceLabel(node.label || node.id || "", (window.ESCIE_STATE && window.ESCIE_STATE.language) || "en") : (node.label || node.id || "")) + '</span>' +
        '<span class="node-link-symbol">' + customSymbolMarkup(node.symbol || "", node.label || node.id || "") + '</span>' +
        '</a>';
    }).join("");

    const nowActive = getNowConfig().filter(entry => entry && entry.active !== false).map(entry => nowEntryRecord(entry)).filter(Boolean).length > 0;
    const indexGroups = nowActive
      ? [{ id: "now", label: "NOW", description: "WHAT IS HERE RIGHT NOW.", entries: [{ label: "NOW", target: "#now", description: "WHAT IS HERE RIGHT NOW.", symbol: "now" }] }].concat(index)
      : index;
    const sectionMarkup = indexGroups.map(section => {
      if (!section || !section.label) return "";
      const entries = normalizeCollection(section.entries).filter(entry => entry && entry.target && entry.label && indexTargetExists(entry.target));
      if (!entries.length) return "";
      const sectionName=String(section.label||"INDEX");
      const entryCount=entries.length;
      return '<section class="index-map-section" data-index-section="' + escapeHTML(section.id || section.label) + '">' +
        '<button type="button" class="index-map-section-toggle" aria-expanded="false" aria-label="Open ' + escapeHTML(sectionName) + ' — ' + String(entryCount) + ' entries">' +
          '<span class="index-map-heading">' + escapeHTML(sectionName) + '</span><span class="index-map-count" aria-hidden="true">' + String(entryCount).padStart(2,"0") + '</span><span class="index-map-plus" aria-hidden="true">+</span>' +
        '</button>' +
        (section.description ? '<p class="index-map-description" hidden>' + escapeHTML(section.description) + '</p>' : '') +
        '<div class="index-map-links" hidden>' +
        entries.map(entry =>
          '<a class="index-map-link" href="' + escapeHTML(entry.target) + '">' +
          (entry.symbol ? '<span class="index-map-link-symbol">' + customSymbolMarkup(entry.symbol, entry.label) + '</span>' : '') +
          '<span class="index-map-link-copy"><span class="index-map-link-label">' + escapeHTML(entry.label) + '</span>' +
          (entry.description ? '<span class="index-map-link-description">' + escapeHTML(entry.description) + '</span>' : '') +
          '</span><span class="index-map-arrow" aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-nested"></use></svg></span>' +
          '</a>'
        ).join("") +
        '</div></section>';
    }).join("");

    nav.innerHTML =
      '<div class="index-map" aria-label="ESCIE Index">' +
        '<div class="index-map-primary">' +
          '<span class="index-map-kicker">INDEX</span>' +
          '<span class="index-map-title">A FIELD GUIDE TO THE WORLD</span>' +
          primaryMarkup +
        '</div>' +
        '<div class="index-map-detail">' + sectionMarkup + '</div>' +
      '</div>';
    nav.querySelectorAll(".index-map-section-toggle").forEach(toggle => {
      toggle.addEventListener("click", function () {
        const section = toggle.closest(".index-map-section");
        if (!section) return;
        const links = section.querySelector(".index-map-links");
        const description = section.querySelector(".index-map-description");
        const open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", open ? "false" : "true");
        toggle.querySelector(".index-map-plus").textContent = open ? "+" : "−";
        if (links) links.hidden = open;
        if (description) description.hidden = open;
      });
    });
  }

  function refreshNavigationState() {
    const nav = byId("main-navigation");
    if (!nav) return;
    const rawRoute = (window.location.hash || "").replace(/^#/, "");
    const router = getRouter();
    const currentRoute = router && typeof router.resolve === "function"
      ? (router.resolve(rawRoute) || rawRoute)
      : rawRoute;
    nav.querySelectorAll(".nav-link").forEach(link => {
      const route = String(link.getAttribute("href") || "").replace(/^#/, "");
      const active = route === currentRoute;
      link.classList.toggle("is-current", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function syncRouteState() {
    const router = getRouter();
    const raw = (window.location.hash || "#entry").replace(/^#/, "") || "entry";
    const resolved = router && typeof router.resolve === "function" ? router.resolve(raw) : raw;
    document.body.dataset.route = resolved || raw || "entry";
    document.documentElement.dataset.route = document.body.dataset.route;
    refreshNavigationState();
    return document.body.dataset.route;
  }

  function reduceMotion() {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function initializeSectionVisuals() {
    const visuals = Array.from(document.querySelectorAll(".section-visual"));
    if (!visuals.length) return;
    const visualUI = getGlobal("ESCIE_VISUALS_UI", null);
    if (visualUI && typeof visualUI.init === "function") visualUI.init();
    if (reduceMotion() || !("IntersectionObserver" in window)) {
      visuals.forEach(el => el.classList.add("visual-visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visual-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    visuals.forEach(el => observer.observe(el));
  }

  function getNowConfig() {
    const config = getGlobal("ESCIE_NOW", {});
    return config && Array.isArray(config.entries) ? config.entries : [];
  }

  function getNowRecord(recordIdValue) {
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    if (!registry || !recordIdValue) return null;
    if (typeof registry.publicRecord === "function") {
      return registry.publicRecord(recordIdValue);
    }
    const records = typeof registry.allPublicRecords === "function"
      ? registry.allPublicRecords()
      : [];
    return records.find(record => record && recordId(record) === recordIdValue) || null;
  }

  function nowEntryRecord(entry) {
    if (!entry || !entry.record_id) return null;
    return getNowRecord(entry.record_id);
  }

  function syncHeroNowNode() {
    const trigger = byId("hero-now-node");
    if (!trigger) return;
    const entries = getNowConfig()
      .filter(entry => entry && entry.active !== false)
      .map(entry => nowEntryRecord(entry))
      .filter(Boolean);
    const active = entries.length > 0;
    // NOW stays hidden until its first entry exists; data/infra preserved.
    trigger.hidden = !active;
    trigger.setAttribute("aria-hidden", String(!active));
    const nowSection = byId("now");
    if (nowSection) nowSection.classList.toggle("door-held", !active);
    const title = active ? recordTitle(entries[0]) : "";
    trigger.setAttribute("aria-label", "Open NOW" + (title ? " — " + title : ""));
  }

  function renderNow() {
    const container = byId("now-container");
    if (!container) return;

    const entries = getNowConfig()
      .filter(entry => entry && entry.active !== false)
      .map((entry, index) => Object.assign({ _index: index }, entry, {
        record: nowEntryRecord(entry)
      }))
      .filter(entry => entry.record)
      .sort((a, b) => {
        const priority = Number(b.priority || 0) - Number(a.priority || 0);
        return priority || a._index - b._index;
      });

    if (!entries.length) {
      container.innerHTML =
        '<div class="empty-state" data-empty-state="now-quiet"><span>STILL IN THE LAB.</span>' +
        followDoorMarkup() + '</div>';
      return;
    }

    container.innerHTML =
      '<div class="now-foreground" aria-label="What is here right now">' +
        entries.map(entry => {
          const record = entry.record;
          const media = Array.isArray(record.media) ? record.media : [];
          const mediaMarkup =
            window.ESCIE_MEDIA &&
            typeof window.ESCIE_MEDIA.renderAll === "function" &&
            media.length
              ? window.ESCIE_MEDIA.renderAll(media)
              : "";
          const eyebrow = entry.eyebrow || String(record.type || "WORK").replace(/_/g, " / ");
          const title = entry.title || recordTitle(record);
          const description = entry.description || record.description || "";
          const cta = entry.cta || "ENTER THE WORK";
          const id = recordId(record);

          return '<article class="now-record" data-now-record-id="' + escapeHTML(id) + '">' +
            '<div class="now-record-copy">' +
              '<p class="eyebrow">' + escapeHTML(eyebrow) + '</p>' +
              '<h3>' + escapeHTML(title) + '</h3>' +
              (description ? '<p>' + escapeHTML(description) + '</p>' : '') +
              '<button class="record-action record-card" type="button" data-record-id="' + escapeHTML(id) + '">' + escapeHTML(cta) + '</button>' +
            '</div>' +
            mediaMarkup +
          '</article>';
        }).join("") +
      '</div>';
  }

  function getWorkRecords(){
    const registry=getGlobal("ESCIE_RECORD_REGISTRY",null);
    const all=getAllPublicRecords();
    return all.filter(record=>{
      const manifest=registry&&registry.manifestFor?registry.manifestFor(recordId(record)):null;
      return manifest?manifest.work:["project","music","body"].includes(record.type);
    });
  }

  function getFilteredWorkRecords(){
    const registry=getGlobal("ESCIE_RECORD_REGISTRY",null);
    const work=getWorkRecords();
    return registry&&registry.filter?registry.filter(work,ESCIE_RUNTIME.workFilters||{}):work;
  }

  function renderWorkFilters(){
    const container=byId("work-filters"); if(!container)return;
    const work=getWorkRecords(), filtered=getFilteredWorkRecords(), f=ESCIE_RUNTIME.workFilters||{};
    if(!work.length){
      container.innerHTML="";
      return;
    }
    const vals=k=>Array.from(new Set(work.map(r=>r&&r[k]).filter(Boolean))).sort();
    const options=(a,v,l)=>`<option value="">${escapeHTML(l)}</option>`+a.map(x=>`<option value="${escapeHTML(x)}"${v===x?" selected":""}>${escapeHTML(x)}</option>`).join("");
    const loc=Array.from(new Set(work.flatMap(r=>Array.isArray(r.locations)?r.locations:[]))).sort();
    const sym=Array.from(new Set(work.flatMap(r=>Array.isArray(r.symbols)?r.symbols:[]))).sort();
    const projects=Array.from(new Set(work.flatMap(r=>{const p=r&&r.project; if(p)return [p]; return r&&r.type==="project"&&r.id?[r.id]:[];}))).sort();
    const filterField=(label,key,values,allLabel)=>values.length>1?`<label>${label}<select data-work-filter="${key}">${options(values,f[key],allLabel)}</select></label>`:"";
    const filterMarkup=[
      filterField("TYPE","type",vals("type"),"ALL TYPES"),
      filterField("STATUS","status",vals("status"),"ALL STATUS"),
      filterField("PROJECT","project",projects,"ALL PROJECTS"),
      filterField("LOCATION","location",loc,"ALL LOCATIONS"),
      filterField("MOTIF","symbol",sym,"ALL MOTIFS")
    ].filter(Boolean).join("");
    if(!filterMarkup){
      container.innerHTML="";
      return;
    }
    container.innerHTML=`<div class="record-filters-heading"><span>LOOK THROUGH THE WORK</span><button type="button" class="record-filter-clear">CLEAR</button></div><div class="record-filter-grid">${filterMarkup}</div><p class="record-filter-count">${filtered.length} OF ${work.length} PUBLIC WORK RECORD${work.length===1?"":"S"}</p>`;
  }


  function renderArtForm(containerId, types, emptyMessage, state){
    const container=byId(containerId); if(!container)return;
    const filtered=getFilteredWorkRecords();
    const records=filtered.filter(record=>types.includes(String(record.type||"").toLowerCase())).filter(isPublic);
    if(!records.length){
      renderEmpty(container, filtered.length ? emptyMessage : "NO PUBLIC WORK MATCHES THIS TRACE.", filtered.length ? state : "filter-quiet");
      return;
    }
    container.innerHTML=records.map(record=>{
      const media=Array.isArray(record.media)?record.media:[];
      const mediaMarkup=window.ESCIE_MEDIA&&typeof window.ESCIE_MEDIA.renderAll==="function"&&media.length ? window.ESCIE_MEDIA.renderAll(media) : "";
      const date=record.date||record.date_start||"DATE WITHHELD";
      return '<article class="art-record-card" data-record-id="'+escapeHTML(recordId(record))+'">'+
        '<div class="art-record-copy"><p class="eyebrow">'+escapeHTML(String(record.type||"ART").replace(/_/g," / "))+'</p>'+
        '<h4>'+escapeHTML(recordTitle(record))+'</h4>'+
        '<p>'+escapeHTML(record.description||record.summary||"The work exists. The record remains.")+'</p>'+
        '<div class="art-record-meta"><span>'+escapeHTML(date)+'</span></div>'+
        '<button class="record-action record-card" type="button" data-record-id="'+escapeHTML(recordId(record))+'">OPEN RECORD</button></div>'+mediaMarkup+'</article>';
    }).join("");
  }

  function renderMusic() {
    const container = byId("music-container");
    if (!container) return;

    const filteredWork = getFilteredWorkRecords();
    const music = filteredWork.filter(record => record.type === "music");
    const visible = music.filter(isPublic);

    if (!visible.length) {
      if (filteredWork.length) {
        container.innerHTML =
          '<div class="empty-state" data-empty-state="music-quiet"><span>STILL IN THE LAB.</span>' +
          followDoorMarkup() + '</div>';
      } else {
        renderEmpty(container, "STILL IN THE LAB.", "filter-quiet");
        container.innerHTML += followDoorMarkup();
      }
      return;
    }

    container.innerHTML = motifMarkup("art") + visible.map(track => {
      const context = recordContext(track);
      const parent = context.parents[0];
      const parentRecord = parent ? getAllPublicRecords().find(item => recordId(item) === parent.record && isPublic(item)) : null;
      const media = Array.isArray(track.media) ? track.media : [];
      const audio = media.find(item => String(item && (item.type || item.kind) || "").toLowerCase() === "audio" && safeExternalURL(item.url));
      const stage = "WORK";
      const projectLabel = parentRecord ? recordTitle(parentRecord) : (track.project || "ESCIE");
      const number = track.number ? String(track.number).padStart(3, "0") : "—";
      /* Approved drop only (drop-projection.js): LISTEN = Audiomack
         embed, WATCH = YouTube embed, both revealed by the skulls.
         Unapproved or malformed platform IDs render nothing. */
      const drop = window.ESCIE_DROP_PROJECTION
        ? window.ESCIE_DROP_PROJECTION.normalizeDrop(track) : null;
      const listen = drop && drop.audiomack_id
        ? '<button class="record-action record-card" type="button" data-drop-listen="' + escapeHTML(drop.audiomack_id) + '">LISTEN</button>'
        : audio
          ? '<button class="record-action record-card" type="button" data-record-id="' + escapeHTML(recordId(track)) + '">LISTEN</button>'
          : '<span class="record-action is-muted">STILL IN THE LAB</span>';
      const watch = drop && drop.youtube_id
        ? '<button class="record-action record-card" type="button" data-drop-watch="' + escapeHTML(drop.youtube_id) + '">WATCH</button>'
        : "";
      const spotify = drop && drop.spotify_url
        ? '<a class="record-action record-card" href="' + escapeHTML(drop.spotify_url) + '" target="_blank" rel="noopener noreferrer">SPOTIFY</a>'
        : "";
      const cover = drop && drop.cover
        ? '<img class="music-card-cover" src="' + escapeHTML(drop.cover) + '" alt="' + escapeHTML(recordTitle(track)) + ' cover" loading="lazy">'
        : "";
      return '<article class="music-card" data-record-id="' + escapeHTML(recordId(track)) + '"' + narrationAttributes(track) + '>' +
        '<div class="music-card-top"><span class="eyebrow">' + escapeHTML(number) + ' / ' + escapeHTML(projectLabel) + '</span><span class="merch-status">' + escapeHTML(stage) + '</span></div>' +
        cover + '<div class="music-card-body"><h3>' + escapeHTML(recordTitle(track)) + '</h3>' +
        '<p>' + escapeHTML(track.description || track.summary || "ESCIE music record.") + '</p>' +
        '<div class="music-card-meta"><span>' + escapeHTML((drop && drop.date) || track.release_date || "DATE WITHHELD") + '</span><span>' + escapeHTML((track.tags || []).slice(0, 3).join(" · ") || "MUSIC") + '</span></div>' +
        listen + watch + spotify + '</div></article>';
    }).join("");
  }

  function renderArtGroup(containerId, groups, emptyMessage){
    const container=byId(containerId); if(!container)return;
    const filtered=getFilteredWorkRecords();
    const populated=groups.map(group=>({
      group,
      records:filtered.filter(record=>group.types.includes(String(record.type||"").toLowerCase())).filter(isPublic)
    })).filter(entry=>entry.records.length);
    if(!populated.length){
      renderEmpty(container,emptyMessage||"THE WORK EXISTS. IT HAS NOT BEEN TRANSMITTED HERE YET.","art-group-quiet");
      container.innerHTML += followDoorMarkup();
      return;
    }
    container.innerHTML=populated.map(entry=>{
      const group=entry.group, records=entry.records;
      const holder=document.createElement("div");
      holder.className="art-form-group";
      holder.dataset.artFormGroup=group.key;
      holder.innerHTML='<div class="art-form-label">'+escapeHTML(group.label)+'</div><div class="art-form-records"></div>';
      const recordsContainer=holder.querySelector(".art-form-records");
      recordsContainer.innerHTML=records.map(record=>{
        const media=Array.isArray(record.media)?record.media:[];
        const mediaMarkup=window.ESCIE_MEDIA&&typeof window.ESCIE_MEDIA.renderAll==="function"&&media.length ? window.ESCIE_MEDIA.renderAll(media) : "";
        const date=record.date||record.date_start||"DATE WITHHELD";
        return '<article class="art-record-card" data-record-id="'+escapeHTML(recordId(record))+'">'+
          '<div class="art-record-copy"><p class="eyebrow">'+escapeHTML(String(record.type||group.label||"ART").replace(/_/g," / "))+'</p>'+
          '<h4>'+escapeHTML(recordTitle(record))+'</h4>'+
          '<p>'+escapeHTML(record.description||record.summary||"The work exists. The record remains.")+'</p>'+
          '<div class="art-record-meta"><span>'+escapeHTML(date)+'</span></div>'+
          '<button class="record-action record-card" type="button" data-record-id="'+escapeHTML(recordId(record))+'">OPEN RECORD</button></div>'+mediaMarkup+'</article>';
      }).join("");
      return holder.outerHTML;
    }).join("");
  }

  function renderArtForms(){
    renderArtGroup("words-container",[
      {key:"poetry",label:"POETRY",types:["poetry"]},
      {key:"writing",label:"WRITING",types:["writing"]}
    ],"THE WORDS EXIST. THEY HAVE NOT BEEN TRANSMITTED HERE YET.");
    renderArtGroup("visual-container",[
      {key:"drawings",label:"DRAWINGS",types:["drawing","drawings"]},
      {key:"painting",label:"PAINTING",types:["painting"]},
      {key:"film-visual",label:"FILM / VISUAL",types:["visual","film","photography"]}
    ],"THE VISUAL WORK EXISTS. IT HAS NOT BEEN TRANSMITTED HERE YET.");
  }

  function renderProjects() {
    const container = byId("projects-container");
    if (!container) return;

    const filteredWork = getFilteredWorkRecords();
    const projects = filteredWork.filter(record => record.type === "project");
    const visible = projects.filter(isPublic);

    if (!visible.length) {
      renderEmpty(container, "STILL IN THE LAB.", "work-quiet");
      container.innerHTML += followDoorMarkup();
      return;
    }

    container.innerHTML = visible.map(project => {
      const structure = Array.isArray(project.structure) ? project.structure : [];
      const artwork = project.artwork || project.cover_art || project.cover || project.visual || null;
      const artworkURL = typeof artwork === "string" ? artwork : (artwork && (artwork.url || artwork.src || artwork.href));
      const projectVisuals = Array.isArray(project.visuals) ? project.visuals : (artworkURL ? [artworkURL] : []);
      const recordsById = new Map(getAllPublicRecords().filter(item => item && isPublic(item)).map(item => [recordId(item), item]));
      const releasedStructure = structure.filter(part => {
        const track = recordsById.get(part.trackId);
        return track && isReleaseVisible(track);
      });

      if (!releasedStructure.length) return "";

      return '<article class="project-card" data-record-type="body" data-record-id="' +
        escapeHTML(recordId(project)) + '"' + narrationAttributes(project) + '>' +
        '<p class="eyebrow">PRESENT WORK</p>' +
        '<h3>' + escapeHTML(recordTitle(project)) + "</h3>" +
        '<div class="project-structure">' +
          releasedStructure.map(part =>
            '<button class="project-part record-card" type="button" data-record-id="' + escapeHTML(part.trackId || "") + '">' +
              '<span>' + escapeHTML(part.number) + '</span>' +
              '<strong>' + escapeHTML(part.title) + '</strong>' +
              '<em>' + escapeHTML(part.role) + '</em>' +
            '</button>'
          ).join("") +
        '</div>' +
      "</article>";
    }).join("");
  }

  function getPublicRelationshipRecords(filters){
    const registry=getGlobal("ESCIE_RECORD_REGISTRY",null),records=getAllPublicRecords();
    const byIdMap=new Map(records.filter(Boolean).map(record=>[recordId(record),record]));
    // Fail closed if the canonical registry projection is unavailable.
    // The public renderer must never fall back to raw relationship data.
    const base=registry&&typeof registry.publicRelationships==="function"
      ? registry.publicRelationships(filters||{})
      : [];
    const relationshipContract=getGlobal("ESCIE_RELATIONSHIP",null);
    const live=relationshipContract&&typeof relationshipContract.validate==="function"&&typeof relationshipContract.canDisclose==="function"
      ? normalizeCollection(getGlobal("ESCIE_LIVE_RELATIONSHIPS",[])).map(r=>({
          id:r.id,from:r.from_record_id||r.from,to:r.to_record_id||r.to,type:r.type||"connection",
          category:r.category||null,status:r.status||"active",confidence:r.confidence||"unknown",
          canonical_status:r.canonical_status||"unknown",public_disclosure:true,visibility:"public"
        })).filter(r=>{
          if(!relationshipContract.validate(r).valid||!relationshipContract.canDisclose(r)) return false;
          if(filters&&filters.type&&String(r.type||"").toLowerCase()!==String(filters.type).toLowerCase()) return false;
          if(filters&&filters.record&&r.from!==filters.record&&r.to!==filters.record) return false;
          if(filters&&filters.category&&typeof relationshipContract.getCategory==="function"&&relationshipContract.getCategory(r.type)!==filters.category) return false;
          return true;
        })
      : [];
    return base.concat(live).filter(r=>{
      if(!r||!byIdMap.has(r.from)||!byIdMap.has(r.to)) return false;
      return true;
    });
  }

  function renderWorld(){
    const container=byId("world-container"); if(!container)return;
    // THE WORLD is owned by world-engine.js. This explicit runtime boundary prevents the legacy renderer from overwriting the canonical lens experience, regardless of defer/readyState timing.
    if (window.ESCIE_WORLD_ENGINE_ACTIVE || container.querySelector(".world-engine")) return;
    const locations=normalizeCollection(getLocations()).filter(isPublic).filter(place=>recordId(place)==="montreal");
    const records=getAllPublicRecords().filter(isPublic);
    const counts={};
    ["person","place","moment","fragment","proof","investigation"].forEach(type=>counts[type]=records.filter(r=>String(r.type||"").toLowerCase()===type).length);
    const nowRecord=getGlobal("ESCIE_SITE",{});
    const city=getGlobal("ESCIE_WORLD_CITY",{});
    // Held districts stay in data/world-city.js but off the public strip:
    // only districts with a public door are named here.
    const OPEN_DISTRICTS=["PARC-EXTENSION","MILE END","ROSEMONT"];
    const districts=city&&city.districts&&typeof city.districts==="object" ? OPEN_DISTRICTS.filter(name=>Object.prototype.hasOwnProperty.call(city.districts,name)) : [];
    const districtCount=districts.length;
    const districtLabel=districtCount===1?"DISTRICT":"DISTRICTS";
    const cityConnections=Array.isArray(city.cityConnections) ? city.cityConnections : [];
    const districtLinks=districts.map(district=>cityConnections.filter(connection=>Array.isArray(connection)&&connection.slice(0,2).includes(district)).length);
    container.innerHTML='<div class="world-index">'+motifMarkup("world")+
      '<p class="eyebrow">MONTRÉAL / HERE</p>'+
      '<div class="world-now-strip"><strong>'+escapeHTML(nowRecord.location||"MONTRÉAL, QUÉBEC")+'</strong><em>THE WORLD IS HERE.</em><span class="world-city-scale">'+escapeHTML(String(districtCount))+" "+districtLabel+'</span></div>'+
      '<div class="world-city-field" aria-label="Authored Montréal district index">'+
        '<div class="world-city-field-head"><span>MONTRÉAL / DISTRICTS</span><span>LINKS</span></div>'+
        '<div class="world-city-field-grid">'+districts.map((district,index)=>'<div class="world-city-district"><span>'+String(index+1).padStart(2,"0")+'</span><strong>'+escapeHTML(district)+'</strong><em>'+String(districtLinks[index]).padStart(2,"0")+'</em></div>').join("")+'</div>'+
      '</div>'+
      '<div class="world-place-list">'+locations.map((place,index)=>
        '<article class="world-place world-place-current" role="button" tabindex="0" aria-label="Open '+escapeHTML(recordTitle(place))+'" data-record-id="'+escapeHTML(recordId(place))+'">'+
          '<span class="world-place-index">'+String(index+1).padStart(2,"0")+'</span>'+
          '<div class="world-place-copy"><h3>'+escapeHTML(recordTitle(place))+'</h3><p>'+escapeHTML(place.description||"THE CITY ANCHOR.")+'</p></div>'+
          ''+
        '</article>').join("")+'</div>'+
      '<div class="world-record-pulse"><span class="eyebrow">THE CITY RECORD</span>'+
        '<div class="world-record-stats">'+
          '<span><strong>'+counts.person+'</strong> PEOPLE</span><span><strong>'+counts.moment+'</strong> MOMENTS</span><span><strong>'+counts.fragment+'</strong> FRAGMENTS</span><span><strong>'+counts.proof+'</strong> PROOF</span>'+
        '</div>'+
      '</div>'+
      '</div>';
  }

  function renderTrace(){
    const container=byId("trace-container"); if(!container)return;
    const state=ESCIE_RUNTIME.traceFilters||{};
    const all=getPublicRelationshipRecords();
    const records=getAllPublicRecords();
    const byIdMap=new Map(records.filter(Boolean).map(record=>[recordId(record),record]));
    const relationships=getPublicRelationshipRecords(state);
    const connectedIds=new Set();
    all.forEach(r=>{connectedIds.add(r.from);connectedIds.add(r.to);});
    const connectedNodes=Array.from(connectedIds).map(id=>byIdMap.get(id)).filter(Boolean);
    const search=String(state.search||"").trim().toLowerCase();
    const matchesSearch=r=>!search||recordTitle(r).toLowerCase().includes(search)||(r.description||"").toLowerCase().includes(search);
    const visibleRecords=records.filter(matchesSearch);
    const nodeOptions=connectedNodes.sort((a,b)=>recordTitle(a).localeCompare(recordTitle(b))).map(r=>'<option value="'+escapeHTML(recordId(r))+'"'+(state.record===recordId(r)?" selected":"")+'>'+escapeHTML(recordTitle(r))+'</option>').join("");
    const typeOptions=Array.from(new Set(all.map(r=>String(r.type||"CONNECTION")).filter(Boolean))).sort().map(t=>'<option value="'+escapeHTML(t)+'"'+(state.type===t?" selected":"")+'>'+escapeHTML(t.replace(/_/g," "))+'</option>').join("");

    const selected=state.record?byIdMap.get(String(state.record)):null;
    const selectedLinks=selected?all.filter(link=>link.from===recordId(selected)||link.to===recordId(selected)):[];
    const selectedNeighbourIds=new Set();
    selectedLinks.forEach(link=>selectedNeighbourIds.add(link.from===recordId(selected)?link.to:link.from));
    const selectedNeighbours=Array.from(selectedNeighbourIds).map(id=>byIdMap.get(id)).filter(Boolean);
    const selectedConnectionTypes=Array.from(new Set(selectedLinks.map(link=>String(link.type||"CONNECTED").replace(/_/g," "))));

    const recordResults=visibleRecords.filter(r=>!state.record||recordId(r)===state.record).slice(0,10).map(r=>{
      const links=all.filter(link=>link.from===recordId(r)||link.to===recordId(r));
      return '<button type="button" class="trace-record-result" data-record-id="'+escapeHTML(recordId(r))+'"><strong>'+escapeHTML(recordTitle(r))+'</strong><span>'+escapeHTML(r.type||"record")+' · '+(links.length?"Connected.":"Not connected yet.")+'</span></button>';
    }).join("");

    const trailIds=Array.isArray(ESCIE_RUNTIME.traceTrail)?ESCIE_RUNTIME.traceTrail:[];
    const trailRecords=trailIds.map(id=>byIdMap.get(id)).filter(Boolean);
    const trailEdges=trailRecords.slice(1).map((node,index)=>{
      const fromId=recordId(trailRecords[index]);
      const toId=recordId(node);
      return all.find(link=>(link.from===fromId&&link.to===toId)||(link.from===toId&&link.to===fromId))||null;
    });
    const canStepBack=trailRecords.length>1;
    const trailMarkup=trailRecords.length
      ? '<div class="trace-thread-trail">'+
        '<div class="trace-thread-trail-head"><span class="eyebrow">YOUR THREAD</span><span>'+trailRecords.length+' LINKS</span></div>'+
        '<div class="trace-thread-trail-controls">'+(canStepBack?'<button type="button" class="trace-trail-back" data-trace-trail-back>BACK ONE STEP</button>':"")+'<button type="button" class="trace-trail-clear" data-trace-trail-clear>CLEAR THREAD</button></div><div class="trace-thread-trail-list">'+trailRecords.map((node,index)=>{
          const edge=index>0?trailEdges[index-1]:null;
          const relation=edge?String(edge.type||"CONNECTED").replace(/_/g," "):"START";
          return '<span class="trace-trail-step">'+(index>0?'<i aria-hidden="true">'+escapeHTML(relation)+'</i>':"")+'<button type="button" class="trace-trail-node" data-record-id="'+escapeHTML(recordId(node))+'" aria-label="Return to '+escapeHTML(recordTitle(node))+'"><span>'+String(index+1).padStart(2,"0")+'</span><strong>'+escapeHTML(recordTitle(node))+'</strong></button></span>';
        }).join("")+'</div></div>'
      : "";
    const networkMap=selected
      ? '<div class="trace-thread-map"><div class="trace-thread-map-head"><div><span class="eyebrow">THREAD MAP</span><h4>'+escapeHTML(recordTitle(selected))+'</h4></div><span>'+(selectedLinks.length?"Connected.":"Not connected yet.")+'</span></div>'+
        '<div class="trace-hub-summary"><span>CONNECTED BY</span><strong>'+escapeHTML(selectedConnectionTypes.join(" · ")||"PUBLIC RELATIONSHIPS")+'</strong></div>'+
        '<div class="trace-thread-map-grid">'+
        '<button type="button" class="trace-thread-node trace-thread-node-current" data-record-id="'+escapeHTML(recordId(selected))+'"><strong>'+escapeHTML(recordTitle(selected))+'</strong><small>STARTING NODE</small></button>'+
        selectedNeighbours.map(node=>'<button type="button" class="trace-thread-node" data-record-id="'+escapeHTML(recordId(node))+'"><strong>'+escapeHTML(recordTitle(node))+'</strong><small>'+escapeHTML(node.type||"record")+' · FOLLOW THREAD</small></button>').join("")+
        '</div></div>'
      : '<div class="trace-thread-map trace-thread-map-idle"><div class="trace-thread-map-head"><div><span class="eyebrow">THREAD MAP</span><h4>START ANYWHERE.</h4></div><span>PUBLIC WEB</span></div><p>Select a connected node to see its immediate neighbours. The map only draws relationships that the public record actually establishes.</p></div>';

    const list=relationships.map((relationship,index)=>{
      const from=byIdMap.get(relationship.from),to=byIdMap.get(relationship.to);
      if(!from||!to)return "";
      const rawStatus=String(relationship.status||"unknown").toLowerCase();
      const canonicalStatus=String(relationship.canonical_status||"unknown").toLowerCase();
      const confidenceValue=String(relationship.confidence||"unknown").toLowerCase();
      const displayState=rawStatus==="disputed"||canonicalStatus==="non_canonical"
        ?"CONFLICTING RECORDS"
        :rawStatus==="proposed"||canonicalStatus==="proposed"
          ?"THREAD UNRESOLVED"
          :canonicalStatus==="unknown"||confidenceValue==="unknown"||confidenceValue==="unverified"
            ?"UNKNOWN CONNECTION"
            :rawStatus.toUpperCase();
      const reason=relationship.context||relationship.note||"THE RECORD CONNECTS THESE TWO POINTS. THE REASON REMAINS OPEN.";
      const relationType=String(relationship.type||"CONNECTED").replace(/_/g," ");
      const nextIds=new Set(all.filter(link=>link.from===recordId(to)||link.to===recordId(to)).flatMap(link=>[link.from,link.to])).filter(id=>id!==recordId(from)&&id!==recordId(to));
      const nextNodes=Array.from(nextIds).map(id=>byIdMap.get(id)).filter(Boolean).slice(0,4);
      const nextStep=nextNodes.length ? '<div class="trace-next-step"><p class="eyebrow">WHERE THIS THREAD CAN GO</p><div class="trace-next-nodes">'+nextNodes.map(node=>'<button type="button" class="trace-next-node" data-record-id="'+escapeHTML(recordId(node))+'"><strong>'+escapeHTML(recordTitle(node))+'</strong><span>FOLLOW '+escapeHTML(String(node.type||"RECORD").toUpperCase())+'</span></button>').join("")+'</div></div>' : '<p class="trace-next-quiet">NO NEXT PUBLIC CONNECTION IS ESTABLISHED YET.</p>';
      const statusClass=displayState.toLowerCase().replace(/[^a-z0-9]+/g,"-");
      return '<article class="trace-connection trace-status-'+statusClass+'" data-relationship-id="'+escapeHTML(relationship.id||("connection-"+index))+'">'+
        '<button type="button" class="trace-connection-main" data-trace-connection-toggle aria-expanded="false">'+
          '<span class="trace-node"><strong>'+escapeHTML(recordTitle(from))+'</strong><em>'+escapeHTML(from.type||"record")+'</em></span>'+
          '<span class="trace-connection-line" aria-hidden="true"><i></i><b>'+escapeHTML(relationType)+'</b><i></i></span>'+
          '<span class="trace-node"><strong>'+escapeHTML(recordTitle(to))+'</strong><em>'+escapeHTML(to.type||"record")+'</em></span>'+
        '</button>'+
        '<div class="trace-connection-detail" hidden>'+
          '<p class="eyebrow">WHY THIS CONNECTION EXISTS</p><p>'+escapeHTML(reason)+'</p>'+
          '<div class="trace-connection-meta"><span>'+escapeHTML(displayState)+'</span><span>'+escapeHTML(confidenceValue.toUpperCase())+'</span></div>'+
          '<div class="trace-connection-actions"><button type="button" class="trace-node-button" data-record-id="'+escapeHTML(recordId(from))+'">OPEN '+escapeHTML(recordTitle(from).toUpperCase())+'</button><button type="button" class="trace-node-button" data-record-id="'+escapeHTML(recordId(to))+'">OPEN '+escapeHTML(recordTitle(to).toUpperCase())+'</button></div>'+
        nextStep+
        '</div>'+
      '</article>';
    }).join("");

    const clear=state.search||state.record||state.type
      ? '<button type="button" class="trace-filter-clear" data-trace-filter-clear>CLEAR THREAD</button>' : "";

    if (!all.length) {
      container.innerHTML =
        '<div class="trace-experience escie-trace trace-identity-field" data-trace-identity="montreal-signal">'+motifMarkup("trace")+
        '<div class="trace-experience-head"><p class="eyebrow">TRACE</p><h3>FOLLOW THE THREAD.</h3><p>Nothing is connected here yet. Still in the lab.</p></div>'+
        '<div class="trace-empty-state"><p>A finding can enter through Glass Eye and become a thread only after it earns a place in the record.</p><button type="button" class="trace-participate-link" data-trace-participate>BRING A FINDING THROUGH GLASS EYE</button></div>'+
        '</div>';
      return;
    }
    container.innerHTML=
      '<div class="trace-experience escie-trace trace-identity-field" data-trace-identity="montreal-signal">'+motifMarkup("trace")+
      '<div class="trace-signal-grid" aria-hidden="true"></div><div class="trace-montreal-trace" aria-hidden="true">MONTRÉAL / SIGNAL FIELD / HERE</div>'+
      '<div class="trace-experience-head"><p class="eyebrow">TRACE</p><h3>FOLLOW THE THREAD.</h3><p>THE SPACE BETWEEN THINGS. START WITH ONE RECORD. FOLLOW WHERE IT LEADS.</p></div>'+
      '<div class="trace-discovery-tools">'+
        '<label>FIND A THREAD<input type="search" data-trace-search value="'+escapeHTML(state.search||"")+'" placeholder="People, places, moments, fragments…"></label>'+
        '<div class="trace-discovery-selects"><label>START HERE<select data-trace-filter="record"><option value="">ANY CONNECTED NODE</option>'+nodeOptions+'</select></label><label>CONNECTION<select data-trace-filter="type"><option value="">ALL CONNECTIONS</option>'+typeOptions+'</select></label></div>'+
        '<div class="trace-discovery-actions">'+clear+'</div>'+
      '</div>'+
      '<div class="trace-record-results">'+recordResults+'</div>'+
      trailMarkup+
      networkMap+
      (list?'<div class="trace-connection-field"><div class="trace-field-label"><span>PUBLIC CONNECTIONS</span></div>'+list+'</div>':'<div class="trace-empty-state"><p>Nothing is connected here yet. Still in the lab.</p><button type="button" class="trace-participate-link" data-trace-participate>BRING A FINDING THROUGH GLASS EYE</button></div>')+
      '<p class="trace-governing-principle">EVERYTHING CAN CONNECT. NOTHING CONNECTS WITHOUT A REASON.</p>'+
      '</div>';
  }

  function renderGameItemInspector(item){
    const api=window.ESCIE_GAME_REGISTRY;
    if(!api||typeof api.inspectGameItem!=="function")return "";
    const inspected=api.inspectGameItem(item,{owned:[],discovered:[],unlocked:[]});
    if(!inspected.ok)return "";
    const action=inspected.acquisition==="REAL_MONEY"?"CONTINUE TO STORE":
      inspected.acquisition==="EARNED"?"EARN IN THE SIGNAL":
      inspected.acquisition==="FREE"||inspected.acquisition==="CLAIMABLE"?"FOUND / CLAIM IN GAME":
      inspected.acquisition==="OWNED"?"OWNED":"LOCKED";
    return '<div class="game-item-inspection"><span>ACQUISITION</span><strong>'+escapeHTML(action)+'</strong></div>';
  }

  function renderGameShop(){
  const root=document.getElementById("game-shop-container");
  if(!root)return;
  const api=window.ESCIE_GAME_REGISTRY;
  const items=api&&typeof api.items==="function"?api.items():[];
  const esc=v=>typeof escapeHTML==="function"?escapeHTML(String(v??"")):String(v??"");
  if(!items.length){
    root.innerHTML='<div class="game-shop-empty">STILL IN THE LAB.</div>';
    return;
  }
  root.innerHTML=items.map(item=>{
    const type=String(item.price_type||"FREE").toUpperCase();
    const price=type==="REAL_MONEY"&&item.price!==null?("CAD "+esc(item.price)):type==="EARNED"?(esc(item.price||0)+" "+esc(item.currency||"SIGNAL")):"FREE";
    const purchaseURL=safeExternalURL(item.external_purchase_url);
    const action=type==="REAL_MONEY"&&purchaseURL
      ? '<a class="game-item-action" href="'+esc(purchaseURL)+'" target="_blank" rel="noopener noreferrer">CONTINUE TO STORE</a>'
      : type==="EARNED" ? '<span class="game-item-action is-muted">EARN IN THE SIGNAL</span>'
      : '<span class="game-item-action is-muted">FOUND / CLAIMED IN GAME</span>';
    return '<article class="game-item-card"><div class="game-item-type">'+esc(type)+'</div><h3>'+esc(item.title)+'</h3><p>'+esc(item.description)+'</p><div class="game-item-price">'+price+'</div>'+renderGameItemInspector(item)+action+'</article>';
  }).join("");
}
function renderClothing(){
    const container=byId("clothing-container");
    if(!container)return;
    const clothing=normalizeCollection(getGlobal("ESCIE_CLOTHING",[])).filter(item=>item&&String(item.public_visibility||"").toLowerCase()!=="hidden"&&String(item.release_status||"").toLowerCase()==="released");
    if(!clothing.length){
      container.innerHTML="";
      container.hidden=true;
      return;
    }
    container.hidden=false;
    const cards=clothing.map(item=>{
      const category=String(item.category||"CORE");
      const stage=String(item.production_stage||"DESIGN");
      const front=item.front&&item.front.text?item.front.text:"";
      const back=item.back&&item.back.text?item.back.text:"";
      const details=[item.color,item.gsm_target,item.fit].filter(Boolean).join(" · ");
      return '<article class="clothing-card" data-clothing-id="'+escapeHTML(item.id)+'">'+
        '<div class="clothing-card-head"><span class="eyebrow">'+escapeHTML(category)+'</span><span class="pill">'+escapeHTML(stage)+'</span></div>'+
        '<h3>'+escapeHTML(item.title||"UNTITLED")+'</h3>'+
        '<p>'+escapeHTML(item.notes||"Clothing from the ESCIE world.")+'</p>'+
        '<div class="clothing-specs"><span>'+escapeHTML(details)+'</span><span>'+escapeHTML((item.sizes||[]).join(" / "))+'</span></div>'+
        '<div class="clothing-markup"><span>'+escapeHTML(front)+'</span><span>'+escapeHTML(back)+'</span></div>'+
      '</article>';
    }).join("");
    container.innerHTML='<div class="clothing-intro"><p class="eyebrow">DROP 001 / THE FIRST GARMENTS</p><h3>THE GARMENT STANDS ON ITS OWN.</h3><p>Clothing stands on its own. It does not require explanation. Digital connections remain secondary.</p></div><div class="clothing-grid">'+cards+'</div>';
  }

  function renderMerch(){
    const container=byId("merch-container");
    if(!container)return;
    const config=getGlobal("ESCIE_MERCH",{});
    const merchLocked=String(config.public_visibility||"").toLowerCase()==="hidden"||String(config.release_status||"").toLowerCase()!=="released";
    if(merchLocked){
      container.innerHTML="";
      container.hidden=true;
      return;
    }
    container.hidden=false;
    const clothing=normalizeCollection(getGlobal("ESCIE_CLOTHING",[])).filter(item=>item&&item.type==="CLOTHING"&&String(item.public_visibility||"").toLowerCase()!=="hidden"&&String(item.release_status||"").toLowerCase()==="released");
    const filterState=String(container.dataset.filter||"ALL").toUpperCase();
    const visible=clothing.filter(item=>filterState==="ALL"||String(item.category||"CORE").toUpperCase()===filterState);
    const storeUrl=safeExternalURL(config.storefront_url);
    const storeLabel=String(config.storefront_label||"OPEN THE STORE");
    const universeLinks=Array.isArray(config.universe_links)?config.universe_links:[];
    const intro='<div class="merch-world-intro">'+
      '<div class="merch-world-copy"><p class="eyebrow">WEARABLE WORK / '+escapeHTML(String(config.shop_concept||"THE WORLD YOU CAN OWN"))+'</p>'+
      '<h3>TAKE A TRACE WITH YOU.</h3>'+
      '<p>The work can leave the screen and enter ordinary life. Montréal, the signal, the archive and the eye become things you can carry.</p></div>'+
      '<div class="merch-universe-links"><span class="eyebrow">CONNECTED RECORDS</span>'+
      universeLinks.map(label=>{const id=String(label).toLowerCase().replace(/[^a-z0-9]+/g,"-");return '<a href="#'+escapeHTML(id)+'" class="merch-universe-link">'+escapeHTML(label)+' <svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></a>';}).join("")+
      '</div></div>';
    if(!visible.length){
      container.innerHTML=intro+'<div class="merch-empty"><p class="eyebrow">WARDROBE / '+escapeHTML(filterState)+'</p><h3>STILL IN THE LAB.</h3><p>Nothing is public here yet.</p></div>';
      return;
    }
    const cards=visible.map(item=>{
      const packet=item.production_packet||{};
      const stage=String(item.production_stage||"DESIGN");
      const priority=String(item.priority||"STANDARD");
      const sizes=Array.isArray(item.sizes)?item.sizes.join(" / "):"";
      const details=[item.color,item.garment,item.fabric,item.gsm_target].filter(Boolean).join(" · ");
      const front=item.front&&item.front.text?item.front.text:"";
      const back=item.back&&item.back.text?item.back.text:"";
      const image=item.image?String(item.image):"";
      const ready=String(item.status||"").toUpperCase()==="RELEASED"&&!!storeUrl;
      const action=ready?'<a class="merch-card-action" href="'+escapeHTML(storeUrl)+'" target="_blank" rel="noopener noreferrer">BUY / '+escapeHTML(storeLabel)+'</a>':'<span class="merch-card-action is-quiet">SAMPLE / HUMAN APPROVAL</span>';
      return '<article class="merch-card" data-merch-category="'+escapeHTML(item.category||"CORE")+'">'+
        '<div class="merch-card-top"><span class="eyebrow">'+escapeHTML(item.category||"CORE")+'</span><span class="merch-status">'+escapeHTML(stage)+'</span></div>'+
        '<div class="merch-card-art">'+(image?'<img src="'+escapeHTML(image)+'" alt="'+escapeHTML(item.title||"ESCIE garment")+'" loading="lazy">':'')+
        '<span>'+escapeHTML(front||"ESCIE")+'</span><i></i><strong>'+escapeHTML(back||item.title||"")+'</strong></div>'+
        '<div class="merch-card-body"><h3>'+escapeHTML(item.title||"UNTITLED")+'</h3>'+
        '<p>'+escapeHTML(item.notes||"Physical ESCIE object.")+'</p>'+
        '<dl class="merch-specs"><div><dt>GARMENT</dt><dd>'+escapeHTML(details||"SPECIFICATION PENDING")+'</dd></div>'+
        '<div><dt>FIT / SIZE</dt><dd>'+escapeHTML((item.fit||"FIT PENDING")+" · "+sizes)+'</dd></div>'+
        '<div><dt>PRODUCTION</dt><dd>'+escapeHTML(priority+" · "+(packet.quantity_decision||"HUMAN GATE"))+'</dd></div></dl>'+action+
        '</div></article>';
    }).join("");
    const storeAction=storeUrl?'<a class="merch-store-link" href="'+escapeHTML(storeUrl)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(storeLabel)+' <svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></a>':'';
    container.innerHTML=intro+
      '<div class="merch-statusbar"><div><span class="eyebrow">DROP 001 / HEART ON MY SLEEVE</span><strong>'+visible.length+' PHYSICAL RECORD'+(visible.length===1?"":"S")+'</strong></div>'+
      '<p>Presentation lives here. Checkout, inventory, shipping and taxes remain outside the universe interface.</p>'+storeAction+'</div>'+
      '<div class="merch-grid-list">'+cards+'</div>';
  }

  function bindMerchFilters(){
    const host=byId("merch-filters");
    const clothing=normalizeCollection(getGlobal("ESCIE_CLOTHING",[])).filter(item=>item&&item.type==="CLOTHING"&&String(item.public_visibility||"").toLowerCase()!=="hidden"&&String(item.release_status||"").toLowerCase()==="released");
    if(host&&clothing.length){
      const categories=Array.from(new Set(clothing.map(item=>String(item.category||"CORE").toUpperCase()))).sort();
      const current=String(byId("merch-container")?.dataset.filter||"ALL").toUpperCase();
      host.innerHTML=["ALL"].concat(categories).map(value=>'<button type="button" class="merch-filter '+(current===value?"is-active":"")+'" data-merch-filter="'+escapeHTML(value)+'">'+escapeHTML(value)+'</button>').join("");
    }
    const controls=document.querySelectorAll("[data-merch-filter]");
    controls.forEach(button=>{
      if(button.dataset.bound==="1")return;
      button.dataset.bound="1";
      button.addEventListener("click",()=>{
        const value=String(button.getAttribute("data-merch-filter")||"ALL").toUpperCase();
        const container=byId("merch-container");
        if(container)container.dataset.filter=value;
        controls.forEach(item=>item.classList.toggle("is-active",item===button));
        renderMerch();
      });
    });
  }

  function renderArchive() {
    const container = byId("archive-container");
    if (!container) return;

    const records = getAllPublicRecords().filter(record => {
      const manifest = recordManifest(record);
      const archiveState = String(record.archive_state || record.archive?.state || "").toLowerCase();
      const manifestArchive = !!(manifest && manifest.sections && manifest.sections.archive === true);
      const archiveType = String(record.type || record.identity?.type || "").toLowerCase() === "archive";
      const archivedState = archiveState === "archived";
      return manifestArchive || archiveType || archivedState;
    }).filter(isPublic);

    const archivesSection = byId("archives");
    if (archivesSection) archivesSection.classList.toggle("door-held", !records.length);
    if (!records.length) {
      renderEmpty(container, "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.");
      return;
    }

    const ordered = records.slice().sort((a, b) => {
      const aTime = Date.parse(a.updated_at || a.created_at || a.date || "") || 0;
      const bTime = Date.parse(b.updated_at || b.created_at || b.date || "") || 0;
      if (aTime !== bTime) return bTime - aTime;
      return recordTitle(a).localeCompare(recordTitle(b));
    });

    container.innerHTML =
      '<div class="archive-index">' +
        motifMarkup("archives") +
        '<div class="archive-index-head"><p class="eyebrow">PRESERVED TRACE / ' + escapeHTML(String(ordered.length)) + ' RECORD' + (ordered.length === 1 ? '' : 'S') + '</p><span class="archive-index-note">OPEN THE RECORD TO FOLLOW ITS TRACE.</span></div>' +
        '<div class="archive-list"><div class="archive-record"><div class="archive-record-carousel" data-record-carousel="archive"><div class="record-carousel-viewport" tabindex="0" aria-live="polite"><div class="record-carousel-track">' +
          ordered.map((record,index) => {
            const type = String(record.type || record.identity?.type || "record").toUpperCase();
            const dateSource = record.date || record.created_at || record.updated_at || "";
            const dateValue = dateSource ? new Date(dateSource) : null;
            const year = record.year ? String(record.year) : (dateValue && !Number.isNaN(dateValue.getTime()) ? String(dateValue.getFullYear()) : "");
            const location = record.location ? String(record.location) : "";
            const meta = [type, year, location].filter(Boolean).join(" · ");
            return '<article class="archive-record record-carousel-slide" role="button" tabindex="0" aria-hidden="' + (index === 0 ? 'false' : 'true') + '" aria-label="Open ' + escapeHTML(recordTitle(record)) + '" data-record-id="' + escapeHTML(recordId(record)) + '">' +
              '<div class="archive-record-index" aria-hidden="true">' + String(index + 1).padStart(2,"0") + '</div>' +
              '<div class="archive-record-body"><p class="eyebrow">' + escapeHTML(meta || "RECORD") + '</p>' +
              '<h3 id="record-inspector-title">' + escapeHTML(recordTitle(record)) + '</h3>' +
              (record.description ? '<p>' + escapeHTML(record.description) + '</p>' : '') +
              '</div>' +
            '</article>';
          }).join("") +
        '</div></div><div class="record-carousel-controls"><span tabindex="0" role="button" class="record-carousel-arrow" data-record-prev aria-label="Previous archive record"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-left"></use></svg></span><span class="record-carousel-position" aria-hidden="true">01 / ' + String(ordered.length).padStart(2,"0") + '</span><span tabindex="0" role="button" class="record-carousel-arrow" data-record-next aria-label="Next archive record"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-right"></use></svg></span></div></div>' +
      '</div>';
  }

  function renderInvestigation() {
    const container = byId("investigation-container");
    if (!container) return;

    const investigations = getAllPublicRecords().filter(record => {
      const manifest = recordManifest(record);
      return manifest ? !!(manifest.sections && manifest.sections.investigation) : String(record.type || "").toLowerCase() === "investigation";
    }).filter(isPublic);

    const caseSection = byId("investigation");
    if (caseSection) caseSection.classList.toggle("door-held", !investigations.length);
    if (!investigations.length) {
      container.innerHTML = '<div class="investigation-status">' +
        motifMarkup("investigation") +
        '<p class="eyebrow">THE CASE FILES / OPEN</p>' +
        '<h3>QUESTIONS BEFORE ANSWERS.</h3>' +
        '<p>This is the place for questions that matter. A case can gather evidence, contradictions, sources, context and unresolved material without forcing a conclusion.</p>' +
        '<div class="case-file-tools">' +
          '<div><span class="eyebrow">FOLLOW</span><strong>QUESTIONS</strong><p>What does the record still not explain?</p></div>' +
          '<div><span class="eyebrow">CHECK</span><strong>EVIDENCE</strong><p>What can be documented, sourced or reviewed?</p></div>' +
          '<div><span class="eyebrow">LEAVE</span><strong>UNRESOLVED</strong><p>What remains open without being turned into fact?</p></div>' +
        '</div>' +
        '<button type="button" class="case-participate-link" data-trace-participate>BRING A FINDING THROUGH GLASS EYE</button>' +
      '</div>';
      return;
    }

    const ordered = investigations.slice().sort((a,b) => {
      const aTime = Date.parse(a.updated_at || a.created_at || a.date || "") || 0;
      const bTime = Date.parse(b.updated_at || b.created_at || b.date || "") || 0;
      if (aTime !== bTime) return bTime - aTime;
      return recordTitle(a).localeCompare(recordTitle(b));
    });

    const countLabel = ordered.length === 1 ? "OPEN CASE FILE" : "OPEN CASE FILES";
    container.innerHTML =
      '<div class="investigation-index">' +
        motifMarkup("investigation") +
        '<div class="investigation-index-head"><p class="eyebrow">' + String(ordered.length) + ' ' + countLabel + '</p><span class="investigation-index-note">QUESTIONS STAY OPEN UNTIL THE RECORD CAN SUPPORT AN ANSWER.</span></div>' +
        '<div class="investigation-case"><div class="case-file-list"><div class="record-carousel case-file-carousel" data-record-carousel="case-files"><div class="record-carousel-viewport" tabindex="0" aria-live="polite"><div class="record-carousel-track">' +
          ordered.map((item,index) => {
            const evidence = Array.isArray(item.evidence) ? item.evidence.length : (Array.isArray(item.sources) ? item.sources.length : 0);
            const contradictions = Array.isArray(item.contradictions) ? item.contradictions.length : 0;
            const status = String(item.status || "OPEN").toUpperCase();
            const meta = [status, evidence ? evidence + " EVIDENCE" : "", contradictions ? contradictions + " CONTRADICTIONS" : ""].filter(Boolean).join(" · ");
            return '<article class="investigation-case record-carousel-slide" role="button" tabindex="0" aria-hidden="' + (index === 0 ? 'false' : 'true') + '" aria-label="Open ' + escapeHTML(recordTitle(item)) + '" data-record-id="' + escapeHTML(recordId(item)) + '"' + narrationAttributes(item) + '>' +
              '<div class="investigation-case-index" aria-hidden="true">' + String(index + 1).padStart(2,"0") + '</div>' +
              '<div class="investigation-case-body">' +
                '<p class="eyebrow">' + escapeHTML(meta) + '</p>' +
                '<h3>' + escapeHTML(recordTitle(item)) + '</h3>' +
                (item.description ? '<p>' + escapeHTML(item.description) + '</p>' : '') +
              '</div>' +
            '</article>';
          }).join("") +
        '</div></div><div class="record-carousel-controls"><span tabindex="0" role="button" class="record-carousel-arrow" data-record-prev aria-label="Previous case file"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-left"></use></svg></span><span class="record-carousel-position" aria-hidden="true">01 / ' + String(ordered.length).padStart(2,"0") + '</span><span tabindex="0" role="button" class="record-carousel-arrow" data-record-next aria-label="Next case file"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-right"></use></svg></span></div></div>' +
      '</div>';
  }

  function socialIconMarkup(platform) {
    const icons = {
      instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"></rect><circle cx="12" cy="12" r="4.1"></circle><circle cx="17.4" cy="6.7" r="1.05" class="social-icon-fill"></circle></svg>',
      youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.3 7.1a2.7 2.7 0 0 0-1.9-1.9C17.7 4.7 12 4.7 12 4.7s-5.7 0-7.4.5a2.7 2.7 0 0 0-1.9 1.9C2.2 8.8 2.2 12 2.2 12s0 3.2.5 4.9a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.4.5 7.4.5s5.7 0 7.4-.5a2.7 2.7 0 0 0 1.9-1.9c.5-1.7.5-4.9.5-4.9s0-3.2-.5-4.9Z"></path><path class="social-icon-cut" d="m10 9 5.2 3-5.2 3Z"></path></svg>',
      spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"></circle><path class="social-icon-cut" d="M7 9.5c3.3-1 7.2-.7 10.1.7M7.6 12.4c2.8-.7 6.1-.5 8.7.7M8.5 15.1c2.2-.5 4.7-.3 6.7.5"></path></svg>',
      tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 4.1v10.2a4.7 4.7 0 1 1-3.4-4.5v3.1a1.8 1.8 0 1 0 1.8 1.7V4.1h3.2c.3 1.6 1.3 2.8 2.8 3.4v3a7 7 0 0 1-4.4-2.2v5.9a4.9 4.9 0 1 1-4.9-4.9c.6 0 1.2.1 1.7.3V4.1h3.2Z"></path></svg>',
      facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.7 20v-7h2.4l.4-2.8h-2.8V8.4c0-.8.3-1.4 1.5-1.4h1.5V4.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2H8.3V13h2.5v7Z"></path></svg>',
      x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.2h3.5l3.2 4.3 3.7-4.3h3.1l-5.4 6.1 6 7.5h-3.5l-3.8-4.9-4.2 4.9H4.5l5.9-6.7Z"></path></svg>',
      audiomack: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4 21.2 20.4h-3.7L12 10.1l-5.5 10.3H2.8Z"></path><path class="social-icon-cut" d="M8.7 16.4h6.6"></path></svg>',
      soundcloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 10.4h1.8v4.4H2.5zM5.3 8.6h1.8v7.8H5.3zM8.1 6.9h1.8v9.5H8.1z"></path><path d="M11.2 16.4V8.4c.9-.6 2-.9 3.1-.9 3 0 5.4 2.2 5.8 5.1.3.1.6.2.9.4 1 .6 1.4 1.9.8 2.9-.4.7-1.2 1-2 1.1H11.2Z"></path></svg>'
    };
    return icons[String(platform || "").toLowerCase()] || '<span aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></span>';
  }

  function renderSocialLinks(containerId, className, includeLabel, iconsOnly) {
    const container = byId(containerId);
    if (!container) return;
    const socialNormalizer = getGlobal("normalizeEscieSocial", null);
    const social = typeof socialNormalizer === "function"
      ? socialNormalizer(getGlobal("ESCIE_SOCIAL", []))
      : normalizeCollection(getGlobal("ESCIE_SOCIAL", [])).filter(item => item && item.url && /^https?:\/\//i.test(String(item.url)));
    container.innerHTML = social.length
      ? (includeLabel ? '<span class="footer-social-label">EXTERNAL SIGNAL</span>' : '') + social.map(item =>
          '<a class="' + className + '" href="' + escapeHTML(item.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + escapeHTML(item.label || item.platform || "SIGNAL") + '" title="' + escapeHTML(item.label || item.platform || "SIGNAL") + '">' +
          '<span class="social-icon" aria-hidden="true">' + socialIconMarkup(item.platform) + '</span>' + (iconsOnly ? '' : '<span class="social-link-label">' + escapeHTML(item.label || item.platform || "SIGNAL") + '</span>') +
        '</a>'
        ).join("")
      : "";
  }

  // Booking / NOTIFY mailto doors: tapping one opens the visitor's mail
  // app, which can look like nothing happened here. Show a visible
  // in-page confirmation; the mailto itself is never blocked.
  function bindMailtoFeedback() {
    if (document.documentElement.dataset.mailtoFeedbackReady === "1") return;
    document.documentElement.dataset.mailtoFeedbackReady = "1";
    document.addEventListener("click", function (event) {
      const link = event.target && event.target.closest
        ? event.target.closest('a[href^="mailto:"]') : null;
      if (!link) return;
      let notice = byId("mailto-feedback");
      if (!notice) {
        notice = document.createElement("p");
        notice.id = "mailto-feedback";
        notice.className = "mailto-feedback";
        notice.setAttribute("role", "status");
        notice.setAttribute("aria-live", "polite");
        document.body.appendChild(notice);
      }
      notice.textContent = "OPENING YOUR MAIL APP — escie.mgmt@gmail.com";
      notice.hidden = false;
      notice.classList.add("is-visible");
      window.clearTimeout(notice.__mailtoTimer);
      notice.__mailtoTimer = window.setTimeout(function () {
        notice.classList.remove("is-visible");
        notice.hidden = true;
      }, 5000);
    });
  }

  function renderFooterSocial() {
    bindMailtoFeedback();
    const container = byId("footer-social");
    if (!container) return;
    renderSocialLinks("footer-social", "footer-social-link", true);
    let copyButton = document.querySelector("[data-copy-booking]");
    if (!copyButton) {
      const booking = document.querySelector(".footer-booking");
      if (booking) {
        copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.className = "footer-booking-copy";
        copyButton.setAttribute("data-copy-booking", "");
        copyButton.setAttribute("aria-label", "Copy booking email");
        copyButton.textContent = "COPY";
        booking.appendChild(document.createTextNode(" "));
        booking.appendChild(copyButton);
      }
    }
    if (copyButton && !copyButton.dataset.copyReady) {
      copyButton.dataset.copyReady = "1";
      copyButton.setAttribute("aria-live", "polite");
      copyButton.addEventListener("click", function () {
        // The visible label itself carries the result, not only aria.
        const done = function (ok) {
          copyButton.textContent = ok ? "COPIED" : "COPY FAILED";
          copyButton.classList.toggle("is-copied", !!ok);
          copyButton.dataset.copyState = ok ? "copied" : "failed";
          window.clearTimeout(copyButton.__copyResetTimer);
          copyButton.__copyResetTimer = window.setTimeout(function () {
            copyButton.textContent = "COPY";
            copyButton.classList.remove("is-copied");
            delete copyButton.dataset.copyState;
          }, 3000);
        };
        const fallbackCopy = function () {
          try {
            const field = document.createElement("textarea");
            field.value = "escie.mgmt@gmail.com";
            field.setAttribute("readonly", "");
            field.style.position = "fixed";
            field.style.opacity = "0";
            document.body.appendChild(field);
            field.select();
            const ok = document.execCommand("copy");
            field.remove();
            done(!!ok);
          } catch (error) { done(false); }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText("escie.mgmt@gmail.com").then(function () { done(true); }, fallbackCopy);
        } else { fallbackCopy(); }
      });
    }
  }

  function renderAbout() {
    const container = byId("about-container");
    if (!container) return;

    const site = getSite();
    const about = getGlobal("ESCIE_ABOUT", {});
    const identity = Array.isArray(about.role) && about.role.length
      ? about.role.join(" · ").toUpperCase()
      : "THE FATHER · THE MAN · THE MONSTER";

    // Socials and booking live once, in the footer right below About.
    container.innerHTML =
      '<p class="about-identity" aria-label="ESCIE identity facets">' + escapeHTML(identity) + "</p>" +
      '<div class="about-principles">' +
        '<p><span>PRINCIPLE</span>' + escapeHTML(
          about.principle || site.philosophy || "The art does not create the universe. The universe creates the art."
        ) + "</p>" +
      '</div>' +
      '<div class="press-door" data-press-door>' +
        '<p><span>PRESS / BOOKING</span> ESCIE — Montréal rapper, FR/EN. A good person. I\'m just not nice.</p>' +
        '<p><a href="mailto:escie.mgmt@gmail.com?subject=ESCIE%20press%20%2F%20booking">escie.mgmt@gmail.com</a> · ' +
        '<a href="https://www.instagram.com/officialescie" target="_blank" rel="noopener noreferrer">@officialescie</a></p>' +
      '</div>';
  }

  function renderGlassEye() {
    const container=byId("glass-eye-container"); if(!container)return;
    const memory=getGlobal("ESCIE_GLASS_EYE_MEMORY",null),journey=getGlobal("ESCIE_GLASS_EYE_JOURNEY",null);
    const state=memory&&typeof memory.state==="function"?memory.state():{};
    const path=journey&&typeof journey.journey==="function"?(journey.journey().path||[]):(Array.isArray(state.path)?state.path:[]);
    const journeyState=journey&&typeof journey.journey==="function"?journey.journey():{};
    const lastSignal=journeyState.last_signal||null;
    const recent=path.slice(-6).reverse();
    const observed=Array.isArray(state.observed)?state.observed.length>0:false;
    const listened=Array.isArray(state.listened)?state.listened.length>0:false;
    const heard=Array.isArray(state.heard)?state.heard.length>0:false;
    const followed=Array.isArray(state.connections)?state.connections.length>0:false;
    const missed=Array.isArray(state.missed)?state.missed.length>0:false;
    const returned=path.some(event=>event&&String(event.type||"").toUpperCase()==="RETURNED");
    const stage=returned?"return":missed?"miss":followed?"follow":(heard||listened)?"hear":"see";
    const stageIndex={see:0,hear:1,follow:2,miss:3,return:4}[stage];
    const esc=v=>escapeHTML(v==null?"":v);
    const t={
      side:"THIS IS YOUR SIDE OF THE SCREEN.",
      core:"Look closer. Tell ESCIE what you noticed.",
      body:"What you notice, hear and follow belongs to your journey here.",
      see:"SEE WHAT I SAW",
      follow:"FOLLOW MY THREAD",
      return:"RETURN TO THE WORLD",
      info:"ⓘ INFO",
      clear:"CLEAR MY MEMORY",
      local:"LOCAL MEMORY / NON-CANONICAL",
      memory:"YOUR MEMORY",
      private:"LOCAL · PRIVATE · NON-CANONICAL",
      last:"LAST PLACE",
      recent:"RECENT PATH",
      footer:["YOUR PATH","YOUR MEMORY","NO CANON","NO CENTRAL HISTORY"],
      infoMsg:"The Glass Eye is the audience eye: a place to look through the screen, follow what catches you, and leave with your own path."
    };    const videoConfig=getGlobal("ESCIE_GLASS_EYE_VIDEO",{});
    const videoURL=glassEyeYouTubeURL(videoConfig&&videoConfig.url);
    const videoMarkup=videoURL
      ? '<div class="glass-video-window" data-glass-video-window>'+
          '<div class="glass-video-label"><span>GLASS EYE / PRIMARY WINDOW</span><span>YOUTUBE</span></div>'+
          '<div class="glass-video-frame"><iframe src="'+esc(videoURL)+'" title="Glass Eye primary YouTube window" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; trace-share" allowfullscreen></iframe></div>'+
        '</div>'
      : "";
    container.innerHTML=
      '<div class="glass-frame glass-eye-interface">'+
        '<div class="glass-readout"><span>THE GLASS EYE</span><span>VIEWER LAYER / LOCAL MEMORY</span></div>'+

        '<div class="glass-center glass-center-minimal">'+
          '<span class="glass-aperture" aria-hidden="true"><svg class="escie-symbol-glyph" viewBox="0 0 32 32" focusable="false"><use href="./assets/escie-symbols.svg#aperture"></use></svg></span>'+
          '<strong>'+esc(t.side)+'</strong>'+
          '<span class="glass-core-line">'+esc(t.core)+'</span>'+
        '</div>'+
        videoMarkup+
        '<div class="glass-eye-sequence" aria-label="Glass Eye sequence" data-glass-stage="'+esc(stage)+'">'+
          ["SEE","HEAR","FOLLOW","MISS","RETURN"].map((label,index)=>'<span class="'+(index===stageIndex?"is-active":"")+'">'+String(index+1).padStart(2,"0")+' / '+label+'</span>').join("")+
        '</div>'+
        '<p class="glass-eye-body">'+esc(t.body)+'</p>'+
        '<p class="glass-lens-intro">Start with a place. See what it is connected to.</p><a class="glass-lens-door" href="#world-node=parc-extension"><strong>Start in Parc-Extension</strong><span aria-hidden="true"><svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-right"></use></svg></span></a>'+
        '<div class="glass-eye-actions" role="group" aria-label="Glass Eye actions">'+
          '<button type="button" data-glass-eye-action="observe" aria-pressed="false">'+esc(t.see)+'</button>'+
          (videoURL?'<button type="button" data-glass-eye-action="hear" aria-pressed="false">'+esc("PLAY THE SIGNAL")+'</button>':"")+
          '<button type="button" data-glass-eye-action="follow" aria-pressed="false">'+esc(t.follow)+'</button>'+
          '<button type="button" data-glass-eye-action="return" aria-pressed="false">'+esc(t.return)+'</button>'+
          '<button type="button" class="glass-info-action" data-glass-eye-action="info" aria-pressed="false" aria-label="Glass Eye information">'+esc(t.info)+'</button>'+
        '</div>'+
        '<p class="glass-eye-response" aria-live="polite">'+esc(returned?"YOU ARE BACK. YOUR PATH IS STILL HERE.":path.length?"YOUR PATH IS STILL HERE.":"YOU ARE HERE. NOTHING HAS BEEN DECIDED FOR YOU.")+'</p>'+
        '<div class="glass-memory-inline glass-memory-personal">'+
          '<div><span>'+esc(t.memory)+'</span><strong>'+esc(t.private)+'</strong></div>'+
          '<div class="glass-path-line"><span>'+esc(t.last)+'</span><em>'+esc(lastSignal||"NONE RECORDED")+'</em></div>'+
          '<div class="glass-path-line"><span>'+esc(t.recent)+'</span><em>'+esc(path.length?(path[path.length-1].type+" / "+(path[path.length-1].target_id||"—")):"NO THREAD YET")+'</em></div>'+
          (recent.length?'<div class="glass-path-events" aria-label="Recent personal trace">'+recent.map(e=>{const type=String(e&&e.type||"").toUpperCase();const label={OBSERVED:"YOU LOOKED",LISTENED:"YOU LISTENED",HEARD:"YOU LISTENED",CONNECTED:"YOU FOLLOWED",RETURNED:"YOU RETURNED"}[type]||"YOU MOVED";return '<span>'+esc(label)+'</span>';}).join("")+'</div>':'')+
          '<button type="button" class="glass-memory-clear-inline" data-glass-eye-action="clear-memory">'+esc(t.clear)+'</button>'+
        '</div>'+
        '<div class="glass-footer">'+t.footer.map(esc).map(item=>'<span>'+item+'</span>').join("")+'</div>'+
      '<p class="glass-boundary-note">VIEWER STATE IS LOCAL. PUBLIC RECORD IS APPROVED SEPARATELY.</p>'+
      '</div>';
    const participationCopy={
      open:"PARTICIPATION / THE RECORD IS OPEN",title:"LEAVE SOMETHING BEHIND.",intro:"Post a comment, fan theory, finding, mention or media. Submissions are reviewed before anything enters the public record.",notice:"YOU NOTICE",send:"YOU SEND",review:"WE REVIEW",observe:"OBSERVE",contribute:"CONTRIBUTE",record:"RECORD",noticeText:"Something catches your eye, ear or memory.",sendText:"Leave a theory, finding, mention, comment or media.",reviewText:"Approved material can enter the public record and create new connections.",submission:"SUBMISSION TYPE",name:"NAME / ALIAS",location:"LOCATION / CONTEXT",contribution:"YOUR CONTRIBUTION",upload:"UPLOAD PHOTO / VIDEO / AUDIO",placeholderName:"ANONYMOUS",placeholderOptional:"OPTIONAL",placeholderBody:"What did you see, hear, find or think?",submit:"SUBMIT TO THE GLASS EYE",approved:"APPROVED PUBLIC CONTRIBUTIONS",loading:"LOADING…",received:"RECEIVED. HELD FOR REVIEW — NOT CANON.",failed:"SUBMISSION FAILED.",none:"NO APPROVED CONTRIBUTIONS YET.",openMedia:"OPEN APPROVED MEDIA"
    };
    const p=participationCopy||{};
    container.insertAdjacentHTML("beforeend",
      '<section class="glass-participation" id="glass-participation" aria-labelledby="glass-participation-title">'+
        '<figure class="glass-participation-image" data-glass-image="glass-participation" data-lazy-image-file="card-glass-participation.js"><img alt="A real eye dissolved into purple smoke over Montréal at night" width="1280" height="853" loading="lazy" decoding="async"></figure>'+
        '<div class="glass-participation-head"><p class="eyebrow">'+esc(p.open)+'</p><h3 id="glass-participation-title">'+esc(p.title)+'</h3><p>'+esc(p.intro)+'</p></div><div class="glass-participation-path"><div><span class="eyebrow">01 / '+esc(p.notice)+'</span><strong>'+esc(p.observe)+'</strong><p>'+esc(p.noticeText)+'</p></div><div><span class="eyebrow">02 / '+esc(p.send)+'</span><strong>'+esc(p.contribute)+'</strong><p>'+esc(p.sendText)+'</p></div><div><span class="eyebrow">03 / '+esc(p.review)+'</span><strong>'+esc(p.record)+'</strong><p>'+esc(p.reviewText)+'</p></div></div>'+
        '<form class="glass-participation-form" data-glass-participation-form>'+
          '<div class="glass-participation-types" role="group" aria-label="'+esc(p.submission)+'">'+
            ["COMMENT","THEORY","FINDING","MENTION"].map((kind,i)=>'<button type="button" class="'+(i===0?"is-active":"")+'" aria-pressed="'+(i===0?"true":"false")+'" data-glass-kind="'+kind+'">'+kind+'</button>').join("")+
          '</div>'+
          '<input type="hidden" name="kind" value="COMMENT">'+
          '<label>'+esc(p.name)+'<input name="displayName" maxlength="80" placeholder="'+esc(p.placeholderName)+'"></label>'+
          '<label>'+esc(p.location)+'<input name="location" maxlength="160" placeholder="'+esc(p.placeholderOptional)+'"></label>'+
          '<label>'+esc(p.contribution)+'<textarea name="body" maxlength="5000" rows="5" placeholder="'+esc(p.placeholderBody)+'"></textarea></label>'+
          '<label>'+esc(p.upload)+'<input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,audio/mpeg,audio/wav,audio/ogg"></label>'+
          '<button type="submit" class="glass-submit">'+esc(p.submit)+'</button>'+
          '<p class="glass-participation-status" data-glass-participation-status aria-live="polite"></p>'+
        '</form>'+
        '<div class="glass-approved" data-glass-approved><p class="eyebrow">'+esc(p.approved)+'</p><div data-glass-approved-list><span class="inspector-note">'+esc(p.loading)+'</span></div></div>'+
      '</section>');
    (function hydrateGlassParticipationImage(){
      const fig=container.querySelector("[data-glass-image]");
      const img=fig&&fig.querySelector("img");
      if(!fig||!img)return;
      const apply=function(){
        const src=window.ESCIE_GLASS_IMAGES&&window.ESCIE_GLASS_IMAGES["glass-participation"];
        if(src&&img.getAttribute("src")!==src){img.src=src;fig.classList.add("is-loaded");}
      };
      if(window.ESCIE_GLASS_IMAGES&&window.ESCIE_GLASS_IMAGES["glass-participation"]){apply();return;}
      const script=document.createElement("script");
      script.src="card-glass-participation.js";script.async=true;
      script.onload=apply;
      script.onerror=function(){fig.classList.add("is-missing");};
      document.head.appendChild(script);
    })();
    const participation=window.ESCIE_GLASS_EYE_PARTICIPATION;
    const form=container.querySelector("[data-glass-participation-form]");
    const status=container.querySelector("[data-glass-participation-status]");
    const submitButton=form&&form.querySelector(".glass-submit");
    container.querySelectorAll("[data-glass-kind]").forEach(button=>button.addEventListener("click",()=>{
      container.querySelectorAll("[data-glass-kind]").forEach(b=>{
        const active=b===button;
        b.classList.toggle("is-active",active);
        b.setAttribute("aria-pressed",active?"true":"false");
      });
      form.querySelector('[name="kind"]').value=button.getAttribute("data-glass-kind")||"COMMENT";
    }));
    if(form&&participation&&typeof participation.submit==="function")form.addEventListener("submit",async event=>{
      event.preventDefault();
      const data=new FormData(form);
      if(status)status.textContent="SENDING…";
      if(form)form.setAttribute("aria-busy","true");
      if(submitButton){submitButton.disabled=true;submitButton.setAttribute("aria-disabled","true");}
      try{
        await participation.submit({kind:data.get("kind"),displayName:data.get("displayName"),location:data.get("location"),body:data.get("body"),file:data.get("file")});
        form.reset();
        form.querySelector('[name="kind"]').value="COMMENT";
        container.querySelectorAll("[data-glass-kind]").forEach((b,i)=>{
          const active=i===0;
          b.classList.toggle("is-active",active);
          b.setAttribute("aria-pressed",active?"true":"false");
        });
        if(status)status.textContent=p.received;
        loadApproved();
      }catch(error){if(status)status.textContent=error&&error.message?error.message:p.failed;}
      finally{
        if(form)form.setAttribute("aria-busy","false");
        if(submitButton){submitButton.disabled=false;submitButton.setAttribute("aria-disabled","false");}
      }
    });
    async function loadApproved(){
      if(!participation||typeof participation.approved!=="function")return;
      const list=container.querySelector("[data-glass-approved-list]");
      if(!list)return;
      const rows=await participation.approved(12);
      list.innerHTML=rows.length?rows.map(row=>{
        const media=String(row.media_url||"");
        const path=String(row.media_path||"").toLowerCase();
        const safeMedia=/^https:\/\//i.test(media)?escapeHTML(media):"";
        let mediaMarkup="";
        if(safeMedia&&/\.(png|jpe?g|gif|webp|avif)(?:$|\?)/i.test(path))mediaMarkup='<img class="glass-approved-media" src="'+safeMedia+'" alt="Approved Glass Eye contribution" loading="lazy" decoding="async">';
        else if(safeMedia&&/\.(mp4|webm|mov|m4v)(?:$|\?)/i.test(path))mediaMarkup='<video class="glass-approved-media" controls preload="metadata" src="'+safeMedia+'"></video>';
        else if(safeMedia&&/\.(mp3|wav|m4a|ogg|aac)(?:$|\?)/i.test(path))mediaMarkup='<audio class="glass-approved-media" controls preload="metadata" src="'+safeMedia+'"></audio>';
        else if(safeMedia)mediaMarkup='<a class="glass-approved-media-link" href="'+safeMedia+'" target="_blank" rel="noopener noreferrer">'+esc(p.openMedia)+' <svg class="escie-arrow" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#arrow-external"></use></svg></a>';
        return '<article class="glass-approved-item"><div><strong>'+esc(row.display_name||p.placeholderName)+'</strong><span>'+esc(row.kind||"COMMENT")+(row.location_label?" / "+esc(row.location_label):"")+'</span></div>'+(row.body?'<p>'+esc(row.body)+'</p>':"")+mediaMarkup+'</article>';
      }).join("") :'<span class="inspector-note">'+esc(p.none)+'</span>';
    }
    loadApproved();

    const response=container.querySelector(".glass-eye-response");
    let hearRequested=false;
    const previousBridge=ESCIE_RUNTIME.glassEyeAudioBridge;
    if(previousBridge&&previousBridge.handler)window.removeEventListener("message",previousBridge.handler);
    if(videoURL){
      const iframe=container.querySelector(".glass-video-frame iframe");
      const handler=function(event){
        if(event.origin!=="https://www.youtube-nocookie.com"||!event.data||typeof event.data!=="string")return;
        let payload=null;
        try{payload=JSON.parse(event.data);}catch(error){return;}
        if(!payload||payload.event!=="onStateChange")return;
        if(Number(payload.info)===1&&hearRequested&&memory&&typeof memory.record==="function"){
          hearRequested=false;
          memory.record({type:"LISTENED",target_id:"glass-eye",timestamp:new Date().toISOString(),data:{source:"approved-youtube-playback-start"}});
          if(response)response.textContent="PLAYBACK STARTED. LISTEN.";
          renderGlassEye();
        }
      };
      window.addEventListener("message",handler);
      ESCIE_RUNTIME.glassEyeAudioBridge={handler};
      const signalListening=function(){
        try{
          if(iframe&&iframe.contentWindow){
            iframe.contentWindow.postMessage(JSON.stringify({event:"listening",id:"glass-eye"}),"https://www.youtube-nocookie.com");
            iframe.contentWindow.postMessage(JSON.stringify({event:"command",func:"addEventListener",args:["onStateChange"]}),"https://www.youtube-nocookie.com");
          }
        }catch(error){}
      };
      if(iframe){
        iframe.addEventListener("load",signalListening,{once:true});
        window.setTimeout(signalListening,0);
      }
    }
    container.querySelectorAll("[data-glass-eye-action]").forEach(button=>button.addEventListener("click",()=>{
      const action=button.getAttribute("data-glass-eye-action");
      if(action==="clear-memory"){if(memory&&typeof memory.clear==="function")memory.clear();renderGlassEye();return;}
      container.querySelectorAll("[data-glass-eye-action]").forEach(item=>{
        if(item.getAttribute("data-glass-eye-action")!=="clear-memory")item.setAttribute("aria-pressed","false");
      });
      if(action!=="hear") button.setAttribute("aria-pressed","true");
      if(action==="hear"){
        const wasPressed=button.getAttribute("aria-pressed")==="true";
        const iframe=container.querySelector(".glass-video-frame iframe");
        if(!iframe||!videoURL){
          hearRequested=false;
          if(response)response.textContent="NO APPROVED AUDIO IS AVAILABLE YET.";
          return;
        }
        button.setAttribute("aria-pressed",wasPressed?"false":"true");
        try{
          if(wasPressed){
            iframe.contentWindow.postMessage(JSON.stringify({event:"command",func:"pauseVideo",args:[]}),"https://www.youtube-nocookie.com");
            if(response)response.textContent="PLAYBACK PAUSED.";
          }else{
            hearRequested=true;
            iframe.contentWindow.postMessage(JSON.stringify({event:"command",func:"playVideo",args:[]}),"https://www.youtube-nocookie.com");
            if(response)response.textContent="STARTING PLAYBACK. LISTEN.";
          }
        }catch(error){
          hearRequested=false;
          button.setAttribute("aria-pressed","false");
          if(response)response.textContent="PLAYBACK COULD NOT START.";
        }
        return;
      }
      const messages={
        observe:"YOU LOOKED. THAT IS NOW PART OF YOUR PATH.",
        follow:"YOU CHOSE A THREAD. FOLLOW IT OR LEAVE IT.",
        return:"YOU LEFT. THE EYE REMEMBERS YOUR SIDE OF THE SCREEN.",
        info:t.infoMsg
      };
      if(response)response.textContent=messages[action]||t.local;
      const eventType={observe:"OBSERVED",follow:"CONNECTED",return:"RETURNED"}[action]||null;
      if(eventType&&memory&&typeof memory.record==="function")memory.record({type:eventType,target_id:"glass-eye",timestamp:new Date().toISOString()});
      const destinations={observe:"#world-layer=places",follow:"#trace",return:"#world"};
      const destination=destinations[action];
      if(destination){
        try{history.pushState(null,"",destination);}catch(error){window.location.hash=destination.slice(1);}
        window.dispatchEvent(new Event("hashchange"));
        const targetId=destination==="#trace"?"trace":"world";
        window.requestAnimationFrame(()=>{
          const target=byId(targetId);
          if(!target)return;
          const header=document.querySelector(".site-header");
          const offset=(header?header.getBoundingClientRect().height:0)+12;
          const top=target.getBoundingClientRect().top+window.pageYOffset-offset;
          window.scrollTo({top:Math.max(0,top),behavior:reduceMotion()?"auto":"smooth"});
        });
      }
    }));
  }
  function getAllRecords() {
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    const base = registry && typeof registry.records === "function"
      ? normalizeCollection(registry.records())
      : [
          { id: "escie", type: "identity", title: "ESCIE", description: "ESCIE — Montréal rapper and artist.", status: "active", published: true, visibility: "public" },
          ...normalizeCollection(getMusic()),
          ...normalizeCollection(getProjects()),
          ...normalizeCollection(getArchive()),
          ...normalizeCollection(getInvestigation()),
          ...normalizeCollection(getPeople()),
          ...normalizeCollection(getLocations())
        ];
    const live = normalizeCollection(getGlobal("ESCIE_LIVE_RECORDS", []));
    const map = new Map(base.filter(record => record && recordId(record)).map(record => [recordId(record), record]));
    live.filter(record => record && recordId(record)).forEach(record => map.set(recordId(record), record));
    return Array.from(map.values());
  }

  function getAllPublicRecords() {
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    const canonical = registry && typeof registry.allPublicRecords === "function"
      ? registry.allPublicRecords().filter(isPublic)
      : getAllRecords().filter(isPublic);
    const live = normalizeCollection(getGlobal("ESCIE_LIVE_RECORDS", []))
      .filter(isPublic)
      .filter(record => record && recordId(record));
    const map = new Map();
    canonical.forEach(record => map.set(recordId(record), record));
    live.forEach(record => map.set(recordId(record), record));
    return Array.from(map.values());
  }

  function registryAudit() {
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    return registry && typeof registry.relationshipAudit === "function"
      ? {
          relationships: registry.relationshipAudit(),
          symbols: typeof registry.symbolAudit === "function" ? registry.symbolAudit() : null,
          contract: typeof registry.contractAudit === "function" ? registry.contractAudit() : null,
          references: typeof registry.referenceAudit === "function" ? registry.referenceAudit() : null,
          release: typeof registry.releaseAudit === "function" ? registry.releaseAudit() : null,
          sections: typeof registry.sectionAudit === "function" ? registry.sectionAudit() : null
        }
      : null;
  }

  function recordManifest(record) {
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    if (!registry || typeof registry.manifestFor !== "function" || !record) return null;
    return registry.manifestFor(recordId(record));
  }

  function recordAppearsIn(record) {
    const manifest = recordManifest(record);
    return manifest && Array.isArray(manifest.appearsIn) ? manifest.appearsIn : [];
  }

  function sectionLabel(section) {
    return ({
      now:"NOW",
      art:"ART",
      world:"THE WORLD",
      web:"TRACE",
      archives:"THE ARCHIVES",
      investigation:"THE CASE FILES",
      "glass-eye":"GLASS EYE",
      escie:"ESCIE"
    })[section] || String(section || "").toUpperCase();
  }

  function recordContext(record) {
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    if (!registry || typeof registry.contextFor !== "function" || !record) {
      return {parents:[],children:[],connections:[]};
    }
    return registry.contextFor(recordId(record)) || {parents:[],children:[],connections:[]};
  }

  function declaredRecordLinks(ids){
    const records=getAllPublicRecords();
    return (Array.isArray(ids)?ids:[]).map(id=>{
      const target=records.find(item=>recordId(item)===id);
      return target
        ? '<button class="record-related-link record-inline-link" type="button" data-record-id="'+escapeHTML(id)+'">'+escapeHTML(recordTitle(target))+'</button>'
        : '<span class="inspector-note">'+escapeHTML(id)+'</span>';
    }).join("");
  }

  function declaredReferenceLink(id){
    if(!id) return "";
    const target=getAllPublicRecords().find(item=>recordId(item)===id);
    return target
      ? '<button class="record-related-link record-inline-link" type="button" data-record-id="'+escapeHTML(id)+'">'+escapeHTML(recordTitle(target))+'</button>'
      : '<span class="inspector-note">'+escapeHTML(id)+'</span>';
  }

  function showRecordInspector(record) {
    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    if (registry && typeof registry.publicRecord === "function") {
      record = registry.publicRecord(recordId(record));
    }
    if (!record || !isPublic(record)) return;
    const modal = byId("record-inspector");
    if (!modal || !record) return;
    const body = modal.querySelector(".record-inspector-body");
    if (!body) return;

    const status = record.status || "unknown";
    const description = record.description || "No public description has been established.";
    const symbols = getRecordSymbols(record);
    const locations = Array.isArray(record.locations) ? record.locations : [];
    const people = Array.isArray(record.people) ? record.people : [];
    const tags = Array.isArray(record.tags) ? record.tags : [];
    const media = Array.isArray(record.media) ? record.media : [];
    const evidence = Array.isArray(record.evidence) ? record.evidence : [];
    const derivedContext = recordContext(record);
    const publicNodes = registry && typeof registry.nodesForRecord === "function"
      ? registry.nodesForRecord(recordId(record))
      : [];

    const relationships = getPublicRelationshipRecords();
    const relatedIds = relationships
      .filter(r => r && (r.from === recordId(record) || r.to === recordId(record)))
      .map(r => r.from === recordId(record) ? r.to : r.from)
      .filter((id, index, list) => id && list.indexOf(id) === index);
    const related = relatedIds
      .map(id => getAllPublicRecords().find(item => recordId(item) === id))
      .filter(Boolean);
    body.innerHTML =
      '<p class="eyebrow">' + escapeHTML(record.type || "RECORD") + '</p>' +
      '<h3>' + escapeHTML(recordTitle(record)) + '</h3>' +
      '<p>' + escapeHTML(description) + '</p>' +
      (publicNodes.length ? '<p class="record-node-trace">APPEARS IN / ' + publicNodes.map(node => escapeHTML(node.label || node.id || "")).join(' · ') + '</p>' : '') +
      '<dl class="record-facts"><div><dt>STATUS</dt><dd>' + escapeHTML(status) + '</dd></div>' +
      '<div><dt>ID</dt><dd>' + escapeHTML(recordId(record)) + '</dd></div></dl>' +
      (recordAppearsIn(record).length ? '<div class="record-context record-appearance"><p class="eyebrow">APPEARS IN</p><p>' +
        recordAppearsIn(record).map(section => '<button class="record-related-link record-section-link" type="button" data-section-target="' + escapeHTML(section) + '">' + escapeHTML(sectionLabel(section)) + '</button>').join("") +
        '</p></div>' : '') +
      ((record.project || record.parent || record.source || record.origin || record.transformation || record.archive_state || record.certainty || record.knowledge) ?
        '<div class="record-context"><p class="eyebrow">PROVENANCE / STATE</p>' +
        (record.project ? '<p><strong>PROJECT</strong> ' + declaredReferenceLink(record.project) + '</p>' : '') +
        (record.parent ? '<p><strong>PARENT</strong> ' + declaredReferenceLink(record.parent) + '</p>' : '') +
        (record.source ? '<p><strong>SOURCE</strong> ' + declaredReferenceLink(record.source) + '</p>' : '') +
        (record.origin ? '<p><strong>ORIGIN</strong> ' + escapeHTML(record.origin) + '</p>' : '') +
        (record.transformation ? '<p><strong>TRANSFORMATION</strong> ' + escapeHTML(record.transformation) + '</p>' : '') +
        (record.archive_state ? '<p><strong>ARCHIVE STATE</strong> ' + escapeHTML(record.archive_state) + '</p>' : '') +
        (record.certainty ? '<p><strong>CERTAINTY</strong> ' + escapeHTML(record.certainty) + '</p>' : '') +
        (record.knowledge ? '<p><strong>KNOWLEDGE</strong> ' + escapeHTML(record.knowledge) + '</p>' : '') +
        '</div>' : '') +
      (window.ESCIE_MEDIA && media.length ? window.ESCIE_MEDIA.renderAll(media) : "") +
      (symbols.length ? '<div class="record-symbols"><p class="eyebrow">RECURRING MOTIFS</p>' +
        symbols.map(symbol => '<button class="record-symbol-link' + (symbol.status === "portal" ? ' record-symbol-portal' : '') + '" type="button" data-symbol-id="' + escapeHTML(symbol.id) + '"' + (symbol.status === "portal" ? ' data-symbol-portal="true"' : '') + ' data-symbol-record="' + escapeHTML(recordId(record)) + '">' +
          escapeHTML(symbol.name) + '<span>' + escapeHTML(symbol.motif || "") + '</span></button>').join("") + '</div>' : '') +
      ((locations.length || people.length || tags.length || media.length || evidence.length) ?
        '<div class="record-context"><p class="eyebrow">DECLARED CONTEXT</p>' +
        (locations.length ? '<p><strong>LOCATIONS</strong> ' + declaredRecordLinks(locations) + '</p>' : '') +
        (people.length ? '<p><strong>PEOPLE</strong> ' + declaredRecordLinks(people) + '</p>' : '') +
        (tags.length ? '<p><strong>TAGS</strong> ' + escapeHTML(tags.join(" / ")) + '</p>' : '') +
        '<p><strong>MEDIA</strong> ' + escapeHTML(String(media.length)) + ' / <strong>EVIDENCE</strong> ' + escapeHTML(String(evidence.length)) + '</p>' +
        '</div>' : '') +
      (derivedContext.parents.length ? '<div class="record-context"><p class="eyebrow">CONTAINED BY</p>' +
        derivedContext.parents.map(item => '<button class="record-related-link" type="button" data-record-id="' + escapeHTML(item.record) + '">' +
          escapeHTML(recordTitle(getAllPublicRecords().find(r => recordId(r) === item.record && isPublic(r)) || {title:item.record})) + '</button>').join("") + '</div>' : '') +
      (derivedContext.children.length ? '<div class="record-context"><p class="eyebrow">CONTAINS</p>' +
        derivedContext.children.map(item => '<button class="record-related-link" type="button" data-record-id="' + escapeHTML(item.record) + '">' +
          escapeHTML(recordTitle(getAllPublicRecords().find(r => recordId(r) === item.record && isPublic(r)) || {title:item.record})) + '</button>').join("") + '</div>' : '') +
      (derivedContext.connections.length ? '<div class="record-context"><p class="eyebrow">RELATIONSHIPS</p>' +
        derivedContext.connections.map(item => '<p><strong>' + escapeHTML(item.direction === "out" ? "TO" : "FROM") + '</strong> ' +
          '<button class="record-related-link" type="button" data-record-id="' + escapeHTML(item.record) + '">' +
          escapeHTML(recordTitle(getAllPublicRecords().find(r => recordId(r) === item.record && isPublic(r)) || {title:item.record})) + '</button>' +
          ' <span class="inspector-note">[' + escapeHTML(item.type) + ']</span></p>').join("") + '</div>' : '') +
      (related.length ? '<div class="record-related"><p class="eyebrow">CONNECTED RECORDS</p>' +
        related.map(item => '<button class="record-related-link" type="button" data-record-id="' + escapeHTML(recordId(item)) + '">' +
          escapeHTML(recordTitle(item)) + '</button>').join('') + '</div>' : '');
    modal.hidden = false;
    document.body.classList.add("inspector-open");
    const close = modal.querySelector("[data-inspector-close]");
    if (close) close.focus();
  }

  let inspectorLastFocus = null;

  function closeRecordInspector() {
    const modal = byId("record-inspector");
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("inspector-open");
    if (inspectorLastFocus && typeof inspectorLastFocus.focus === "function") {
      inspectorLastFocus.focus();
    }
    inspectorLastFocus = null;
  }

  function showSymbolInspector(symbolId) {
    const modal = byId("record-inspector");
    if (!modal) return;
    inspectorLastFocus = document.activeElement;
    const symbol = getSymbols().find(item => item && item.id === symbolId);
    if (!symbol) return;
    const body = modal.querySelector(".record-inspector-body");
    if (!body) return;
    const records = symbolTrail(symbolId);
    body.innerHTML =
      '<p class="eyebrow">RECURRING MOTIF</p>' +
      '<h3 id="record-inspector-title">' + escapeHTML(symbol.name) + '</h3>' +
      '<p>' + escapeHTML(symbol.motif || "Meaning intentionally left open.") + '</p>' +
      '<dl class="record-facts"><div><dt>STATUS</dt><dd>' + escapeHTML(symbol.status || "recurring") + '</dd></div>' +
      '<div><dt>SECTIONS</dt><dd>' + escapeHTML((symbol.placements || []).join(" / ") || "UNPLACED") + '</dd></div>' +
      '<div><dt>RECORD LINKS</dt><dd>' + escapeHTML(String(records.length)) + '</dd></div></dl>' +
      (records.length ? '<div class="record-related"><p class="eyebrow">PUBLIC RECORDS CARRYING THIS MOTIF</p>' +
        records.map(item => '<button class="record-related-link" type="button" data-record-id="' + escapeHTML(recordId(item)) + '">' +
          escapeHTML(recordTitle(item)) + '</button>').join("") + '</div>' :
        '<p class="inspector-note">No public record has been explicitly assigned this motif yet. The motif can exist visually without becoming canonically attached to a record.</p>');
    modal.hidden = false;
    document.body.classList.add("inspector-open");
    const close = modal.querySelector("[data-inspector-close]");
    if (close) close.focus();
  }

  function setupRecordInspector() {
    if (byId("record-inspector")) return;

    const modal = document.createElement("div");
    modal.id = "record-inspector";
    modal.className = "record-inspector";
    modal.hidden = true;
    modal.innerHTML =
      '<div class="record-inspector-backdrop" data-inspector-close></div>' +
      '<section class="record-inspector-panel" role="dialog" aria-modal="true" aria-labelledby="record-inspector-title">' +
        '<button class="record-inspector-close" type="button" data-inspector-close aria-label="Close record">CLOSE</button>' +
        '<div class="record-inspector-body"><h3 id="record-inspector-title">RECORD</h3></div>' +
      '</section>';
    document.body.appendChild(modal);

    document.addEventListener("change", event => {
      const control=event.target.closest("[data-work-filter]");
      if(!control)return;
      ESCIE_RUNTIME.workFilters=ESCIE_RUNTIME.workFilters||{};
      ESCIE_RUNTIME.workFilters[control.getAttribute("data-work-filter")]=control.value||"";
      renderWorkFilters(); renderMusic(); renderArtForms(); renderProjects();
    });

    document.addEventListener("change", event => {
      const control=event.target.closest("[data-trace-filter],[data-trace-record-type]");
      if(!control)return;
      ESCIE_RUNTIME.traceFilters=ESCIE_RUNTIME.traceFilters||{};
      const key=control.getAttribute("data-trace-filter")||"recordType";
      ESCIE_RUNTIME.traceFilters[key]=control.value||"";
      renderTrace();
    });

    let webSearchTimer=null;
    document.addEventListener("input", event => {
      const search=event.target.closest("[data-trace-search]");
      if(!search)return;
      ESCIE_RUNTIME.traceFilters=ESCIE_RUNTIME.traceFilters||{};
      ESCIE_RUNTIME.traceFilters.search=search.value||"";
      clearTimeout(webSearchTimer);
      webSearchTimer=setTimeout(()=>{
        renderTrace();
        const next=byId("trace-container")&&byId("trace-container").querySelector("[data-trace-search]");
        if(next){next.focus();next.setSelectionRange(next.value.length,next.value.length);}
      },120);
    });

    document.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const archiveTrigger = event.target.closest(".archive-record[data-record-id]");
      if (!archiveTrigger) return;
      event.preventDefault();
      archiveTrigger.click();
    });

    document.addEventListener("click", event => {
      const heroWorldLink = event.target.closest(".hero-location-link,.hero-skyline-link");
      if (heroWorldLink) {
        const target = heroWorldLink.getAttribute("href") || "";
        if (target.indexOf("#world-node=") === 0) {
          event.preventDefault();
          try { history.pushState(null, "", target); } catch (error) { window.location.hash = target.slice(1); }
          window.dispatchEvent(new Event("hashchange"));
          return;
        }
      }
      const traceConnection=event.target.closest("[data-trace-connection-toggle]");
      if(traceConnection){
        const detail=traceConnection.parentElement&&traceConnection.parentElement.querySelector(".trace-connection-detail");
        if(detail){const open=detail.hidden===false;detail.hidden=open;traceConnection.setAttribute("aria-expanded",open?"false":"true");}
        return;
      }
      const webParticipate=event.target.closest("[data-trace-participate]");
      if(webParticipate){
        const glass=byId("glass-eye"),button=glass&&glass.querySelector(".section-drop-trigger");
        if(button&&!glass.classList.contains("section-open"))button.click();
        return;
      }
      const webClear=event.target.closest("[data-trace-filter-clear]");
      if(webClear){ ESCIE_RUNTIME.traceFilters={}; renderTrace(); return; }
      const traceTrailBack=event.target.closest("[data-trace-trail-back]");
      if(traceTrailBack){
        const trail=Array.isArray(ESCIE_RUNTIME.traceTrail)?ESCIE_RUNTIME.traceTrail:[];
        if(trail.length>1){
          trail.pop();
          ESCIE_RUNTIME.traceFilters=ESCIE_RUNTIME.traceFilters||{};
          ESCIE_RUNTIME.traceFilters.record=trail[trail.length-1]||"";
          renderTrace();
        }
        return;
      }
      const traceTrailClear=event.target.closest("[data-trace-trail-clear]");
      if(traceTrailClear){
        ESCIE_RUNTIME.traceTrail=[];
        ESCIE_RUNTIME.traceFilters=ESCIE_RUNTIME.traceFilters||{};
        ESCIE_RUNTIME.traceFilters.record="";
        renderTrace();
        return;
      }


      const webControl=event.target.closest("[data-trace-filter],[data-trace-record-type]");
      if(webControl)return;

      const clearFilters=event.target.closest(".record-filter-clear");
      if(clearFilters){
        ESCIE_RUNTIME.workFilters={};
        renderWorkFilters(); renderMusic(); renderArtForms(); renderProjects();
        return;
      }


      const close = event.target.closest("[data-inspector-close]");
      if (close) {
        closeRecordInspector();
        return;
      }

      const sectionTrigger = event.target.closest("[data-section-target]");
      if (sectionTrigger) {
        const section = sectionTrigger.getAttribute("data-section-target");
        const target = ({
          art:"art",
          world:"world",
          web:"web",
          archives:"archives",
          investigation:"investigation",
          "glass-eye":"glass-eye",
          escie:"escie"
        })[section];
        if (target) {
          modal.hidden = true;
          document.body.classList.remove("inspector-open");
          const element = byId(target);
          history.pushState(null, "", "#"+target);window.dispatchEvent(new Event("hashchange"));
        }
        return;
      }

      const symbolTrigger = event.target.closest("[data-symbol-id]");
      if (symbolTrigger) {
        const symbolId = symbolTrigger.getAttribute("data-symbol-id");
        if (symbolTrigger.hasAttribute("data-symbol-portal")) {
          const recordIdValue = symbolTrigger.getAttribute("data-symbol-record") || "";
          const destination = symbolContextDestination(symbolId, recordIdValue);
          if (destination && destination.route) {
            const route = destination.route;
            const category = route.indexOf("#art/") === 0 ? route.slice(5) : "";
            const target = route.indexOf("#art/") === 0 ? "art" : route.slice(1);
            const hash = category ? route : "#" + target;

            if (route === "#trace" && destination.record) {
              ESCIE_RUNTIME.traceFilters = ESCIE_RUNTIME.traceFilters || {};
              ESCIE_RUNTIME.traceFilters.record = recordId(destination.record);
            }

            history.pushState(null, "", hash);
            window.dispatchEvent(new Event("hashchange"));

            if (destination.contextual && destination.record && (category || target === "world")) {
              window.setTimeout(() => {
                const current = getAllPublicRecords().find(item => recordId(item) === recordId(destination.record));
                if (current && target !== "world") showRecordInspector(current);
              }, 0);
            }
            return;
          }
        }
        showSymbolInspector(symbolTrigger.getAttribute("data-symbol-id"));
        return;
      }

      const dropListen = event.target.closest("[data-drop-listen]");
      const dropWatch = event.target.closest("[data-drop-watch]");
      if (dropListen || dropWatch) {
        const projection = window.ESCIE_DROP_PROJECTION;
        const drops = projection ? projection.currentDrops() : [];
        if (dropListen) {
          const drop = drops.find(item => item.audiomack_id === dropListen.getAttribute("data-drop-listen"));
          if (drop && window.ESCIE_UI_PLAYER) window.ESCIE_UI_PLAYER.load(drop);
        } else {
          const drop = drops.find(item => item.youtube_id === dropWatch.getAttribute("data-drop-watch"));
          if (drop && window.ESCIE_VIDEO_PLAYER) window.ESCIE_VIDEO_PLAYER.load(drop);
        }
        return;
      }
      if (event.target.closest(".nested-drop-trigger")) return;
      if (event.target.closest(".nested-drop-panel") && event.target.closest("a,button,input,select,textarea")) return;
      const trigger = event.target.closest("[data-record-id]");
      if (!trigger) return;
      const record = getAllPublicRecords().find(item => recordId(item) === trigger.getAttribute("data-record-id"));
      if (!record) return;

      const webContainer = byId("trace-container");
      if (webContainer && webContainer.contains(trigger)) {
        const id = recordId(record);
        ESCIE_RUNTIME.traceTrail = Array.isArray(ESCIE_RUNTIME.traceTrail) ? ESCIE_RUNTIME.traceTrail : [];
        if (ESCIE_RUNTIME.traceTrail[ESCIE_RUNTIME.traceTrail.length - 1] !== id) {
          ESCIE_RUNTIME.traceTrail.push(id);
        }
        const existingIndex=ESCIE_RUNTIME.traceTrail.indexOf(id);
        if(existingIndex>=0) ESCIE_RUNTIME.traceTrail=ESCIE_RUNTIME.traceTrail.slice(0,existingIndex+1);
        else ESCIE_RUNTIME.traceTrail=ESCIE_RUNTIME.traceTrail.slice(-8);
        ESCIE_RUNTIME.traceFilters = ESCIE_RUNTIME.traceFilters || {};
        ESCIE_RUNTIME.traceFilters.record = id;
        renderTrace();
        return;
      }

      const player = window.ESCIE_UI_PLAYER;
      if (record.type === "music" && player && typeof player.load === "function") {
        const mediaAPI = getGlobal("ESCIE_MEDIA", null);
        const media = mediaAPI && typeof mediaAPI.normalizeAll === "function"
          ? mediaAPI.normalizeAll(Array.isArray(record.media) ? record.media : [])
          : (Array.isArray(record.media) ? record.media : []);
        const audio = media.find(item => {
          const type = item && String(item.type || item.kind || "").toLowerCase();
          return type === "audio" && item.url;
        });
        if (audio) {
          if (typeof player.setQueue === "function") {
            const queue = getAllPublicRecords()
              .filter(item => item && item.type === "music" && isPublic(item))
              .sort((a, b) => String(a.number || "").localeCompare(String(b.number || ""), undefined, { numeric: true }))
              .map(item => {
                const itemMedia = mediaAPI && typeof mediaAPI.normalizeAll === "function"
                  ? mediaAPI.normalizeAll(Array.isArray(item.media) ? item.media : [])
                  : (Array.isArray(item.media) ? item.media : []);
                const itemAudio = itemMedia.find(entry => {
                  const type = entry && String(entry.type || entry.kind || "").toLowerCase();
                  return type === "audio" && safeExternalURL(entry.url);
                });
                return itemAudio ? {
                  id: recordId(item),
                  title: recordTitle(item),
                  url: safeExternalURL(itemAudio.url),
                  sourceId: recordId(item)
                } : null;
              })
              .filter(Boolean);
            player.setQueue(queue, { autoAdvance: true });
          }
          player.load({
            id: recordId(record),
            title: recordTitle(record),
            url: safeExternalURL(audio.url),
            sourceId: recordId(record)
          });
          if (typeof player.play === "function") player.play();
          return;
        }
      }

      showRecordInspector(record);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !modal.hidden) {
        event.preventDefault();
        closeRecordInspector();
        return;
      }
      if (event.key === "Tab" && !modal.hidden) {
        const focusable = Array.from(modal.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])"))
          .filter(el => el.offsetParent !== null || el === document.activeElement);
        if (!focusable.length) { event.preventDefault(); return; }
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
        return;
      }

      if (event.key !== "Enter" && event.key !== " ") return;

      const trigger = event.target.closest("[data-record-id]");
      if (!trigger) return;

      // Native controls already receive keyboard activation. Handle only
      // record surfaces that are not themselves interactive controls.
      if (event.target.closest("button,a,input,select,textarea")) return;

      event.preventDefault();
      trigger.click();
    });
  }

  function renderEntry() {
    const year = byId("entry-year");
    if (year) {
      year.textContent = getSiteValue("publicYear", new Date().getFullYear());
    }

    const location = byId("entry-location");
    if (location) {
      location.textContent = getSiteValue("location", "Montréal, Canada");
    }

    const tagline = byId("entry-tagline");
    if (tagline) {
      tagline.textContent = getSiteValue(
        "tagline",
        "A GOOD PERSON. I'M JUST NOT NICE."
      );
    }

    const philosophy = byId("entry-philosophy");
    if (philosophy) {
      philosophy.textContent = getSiteValue(
        "philosophy",
        "The art does not create the universe. The universe creates the art."
      );
    }
  }

  function buildSearchIndex() {
    const index = getSearchIndex();
    if (!index || typeof index.build !== "function") return [];

    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    const records = (registry && typeof registry.records === "function"
      ? registry.records()
      : [
          { id: "escie", type: "identity", title: "ESCIE", description: "ESCIE — Montréal rapper and artist.", status: "active", published: true, visibility: "public" },
          ...normalizeCollection(getMusic()),
          ...normalizeCollection(getProjects()),
          ...normalizeCollection(getArchive()),
          ...normalizeCollection(getInvestigation()),
          ...normalizeCollection(getPeople()),
          ...normalizeCollection(getLocations())
        ])
      .filter(record => {
        if (!record || !(record.id || record.recordId) || !isPublic(record)) return false;
        const manifest = registry && typeof registry.manifestFor === "function"
          ? registry.manifestFor(recordId(record))
          : null;
        return !manifest || manifest.search !== false;
      });

    const built = index.build(records);
    ESCIE_RUNTIME.searchIndex = Array.isArray(built) ? built : [];
    return ESCIE_RUNTIME.searchIndex;
  }

  function validatePublicBuild() {
    const build = getPublishBuild();
    const validate = getPublishValidate();

    if (!build || !validate ||
        typeof build.createBuildPlan !== "function" ||
        typeof validate.validateBuild !== "function") {
      return null;
    }

    const registry = getGlobal("ESCIE_RECORD_REGISTRY", null);
    const records = registry && typeof registry.allPublicRecords === "function"
      ? registry.allPublicRecords()
      : [
          ...normalizeCollection(getMusic()),
          ...normalizeCollection(getProjects()),
          ...normalizeCollection(getArchive()),
          ...normalizeCollection(getInvestigation()),
          ...normalizeCollection(getPeople()),
          ...normalizeCollection(getLocations())
        ];

    const publicRecords = records.filter(isPublic);

    const plan = build.createBuildPlan({
      environment: "runtime",
      records: publicRecords,
      routes: getNavigation(),
      assets: []
    });

    return validate.validateBuild(plan);
  }

  function initializeSystemContracts() {
    initializeSectionVisuals();
    const state = getRuntimeState();
    if (state) {
      state.status = "readying";
      state.initializedAt = state.initializedAt || new Date().toISOString();
    }

    const shell = getShell();
    if (shell && typeof shell.mount === "function") {
      shell.mount("#top");
    }

    initializeLanguage();
    const savedTheme = document.documentElement.dataset.theme;
    if (savedTheme === "light" || savedTheme === "dark") {
      if (state) state.theme = savedTheme;
    }
    initializeCognitionBridge();

    const player = window.ESCIE_UI_PLAYER;
    if (player && typeof player.attach === "function") {
      let audio = document.getElementById("escie-global-audio");
      if (!audio) {
        audio = document.createElement("audio");
        audio.id = "escie-global-audio";
        audio.preload = "none";
        audio.setAttribute("aria-hidden", "true");
        audio.style.display = "none";
        document.body.appendChild(audio);
      }
      player.attach(audio);
    }

    const router = getRouter();
    const navigation = normalizeCollection(getNavigation());

    if (router && typeof router.register === "function") {
      navigation.forEach(item => {
        const target = item && (item.target || item.href);
        if (!target || typeof target !== "string") return;

        const route = target.charAt(0) === "#"
          ? target.slice(1)
          : target;

        router.register(route, () => {
          if (state) state.route = route;
          if (shell && typeof shell.setState === "function") {
            shell.setState(state || { route });
          }
        });
      });
    }

    buildSearchIndex();
    validatePublicBuild();

    const responsive = window.ESCIE_UI_RESPONSIVE;
    if (responsive && typeof responsive.apply === "function") {
      responsive.apply(document.documentElement);
      const resizeApply = window.ESCIE_PERFORMANCE?.throttle ? window.ESCIE_PERFORMANCE.throttle(() => responsive.apply(document.documentElement), 100) : () => responsive.apply(document.documentElement);
      window.addEventListener("resize", resizeApply, { passive: true });
    }

    const events = getEvents();
    if (events && typeof events.on === "function") {
      events.on("language:changed", () => {
        renderEntry();
        renderNavigation();
        renderNow();
        syncHeroNowNode();
        renderMusic();
        renderArtForms();
        renderProjects();
        renderClothing();
        renderMerch();
        renderTrace();
        renderArchive();
        renderInvestigation();
        renderAbout();
    renderSocialLinks("entry-social", "entry-social-link", false, true);
    renderFooterSocial();
      });

      events.on("signal:emitted", signal => {
        if (state) {
          state.activeSignalId = signal && signal.sourceId || null;
          state.transmissionLevel = signal && signal.level || 0;
        }
        renderNow();
        syncHeroNowNode();
        applyUIState();
      });

      events.on("signal:cleared", () => {
        if (state) {
          state.activeSignalId = null;
          state.transmissionLevel = 0;
        }
        renderNow();
        syncHeroNowNode();
        applyUIState();
      });
    }
  }

  function resolveUIState() {
    const states = window.ESCIE_UI_STATES || {};
    const normal = states.NORMAL || "NORMAL";
    const transmission = states.ACTIVE_TRANSMISSION || "ACTIVE_TRANSMISSION";
    const archival = states.ARCHIVAL_RESURFACING || "ARCHIVAL_RESURFACING";
    const investigation = states.INVESTIGATION_ACTIVE || "INVESTIGATION_ACTIVE";
    const silence = states.SILENCE || "SILENCE";

    const runtimeState = getRuntimeState() || {};
    const signalLevel = Number(runtimeState.transmissionLevel || 0);

    if (signalLevel > 0) return transmission;

    const registry=getGlobal("ESCIE_RECORD_REGISTRY",null);
    const publicInvestigations=getAllPublicRecords().filter(record=>{
      const manifest=registry&&registry.manifestFor?registry.manifestFor(recordId(record)):null;
      return manifest&&manifest.investigation;
    });
    if (publicInvestigations.length) return investigation;

    const publicArchive=getAllPublicRecords().filter(record=>{
      const manifest=registry&&registry.manifestFor?registry.manifestFor(recordId(record)):null;
      return manifest&&manifest.archive;
    });
    if (publicArchive.length) return archival;

    if (getSiteValue("status", "development") === "silence") return silence;

    return normal;
  }

  function applyUIState() {
    const state = getRuntimeState() || {};
    state.uiState = resolveUIState();

    const shell = getShell();
    if (shell && typeof shell.setState === "function") {
      shell.setState(state);
    }

    return state.uiState;
  }

  function bindNavigationRuntime() {
    const router = getRouter();
    if (!router) return;

    // Register the public section routes before resolving the current hash.
    // The shared router is intentionally content-agnostic, so the public shell
    // owns the list of navigable section IDs.
    if (typeof router.register === "function") {
      const hasRoute = route => router.routes && typeof router.routes.has === "function"
        ? router.routes.has(route)
        : false;

      if (!hasRoute("entry")) router.register("entry", null);
      normalizeCollection(getGlobal("ESCIE_NAVIGATION", [])).forEach(node => {
        const route = String(node && node.target || "").replace(/^#/, "");
        if (route && !hasRoute(route)) router.register(route, null);
      });
      document.querySelectorAll("main > section[id]").forEach(section => {
        if (section.id && !hasRoute(section.id)) router.register(section.id, null);
      });
    }

    const navigate = () => {
      const hashRoute = window.location.hash.replace(/^#/, "") || "entry";
      // Node links are deep links into THE WORLD, not standalone page sections.
      // Keep the world accordion open while world-engine.js resolves the selected node.
      const isDeepWorldRoute=/^(world-node=|world-layer=)/.test(hashRoute);
      const route = isDeepWorldRoute ? "world" : hashRoute;
      const resolved = typeof router.resolve === "function" ? router.resolve(route) : null;
      const knownRoute = resolved || isDeepWorldRoute || /^(art|escie)\//.test(hashRoute) ||
        ["entry", "top", "main-content"].includes(hashRoute) || !!byId(hashRoute);
      const doorNotice = byId("door-notice");
      if (doorNotice) doorNotice.hidden = !!knownRoute;
      const activeRoute = knownRoute ? (resolved || route || "entry") : "entry";
      document.body.dataset.route = activeRoute;
      document.documentElement.dataset.route = activeRoute;
      renderEntry();
      document.documentElement.classList.remove("route-shift");
      if (!reduceMotion()) {
        void document.documentElement.offsetWidth;
        document.documentElement.classList.add("route-shift");
      }
      renderNavigation();
      refreshNavigationState();
      const accordion = window.ESCIE_SECTION_ACCORDION;
      if (accordion && typeof accordion.open === "function" && activeRoute !== "entry") {
        accordion.open(activeRoute, false);
        // Fresh deep links (#escie/about, #art/music, #art/visual) land at
        // the top of the page because no element carries that id; bring the
        // opened section into view so the door is visibly open.
        const isDeepSectionRoute = /^(art|escie)\//.test(hashRoute);
        if (isDeepWorldRoute || isDeepSectionRoute) {
          window.requestAnimationFrame(function () {
            const target = byId(activeRoute);
            if (!target) return;
            const header = document.querySelector(".site-header");
            const offset = (header ? header.getBoundingClientRect().height : 0) + 12;
            const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion() ? "auto" : "smooth" });
          });
        }
      }
      if (resolved && typeof router.navigate === "function") {
        router.navigate(resolved);
      }
    };

    window.addEventListener("hashchange", navigate);
    navigate();
  }

  let entryTimeStateTimer = null;

  function updateTimeState() {
    const now = new Date();
    const hour = now.getHours();
    let state = "night";

    if (hour >= 5 && hour < 8) state = "dawn";
    else if (hour >= 8 && hour < 18) state = "day";
    else if (hour >= 18 && hour < 21) state = "dusk";

    document.body.dataset.time = state;
    return state;
  }

  function scheduleTimeStateRefresh() {
    if (entryTimeStateTimer !== null) {
      window.clearTimeout(entryTimeStateTimer);
      entryTimeStateTimer = null;
    }

    const now = new Date();
    const nextBoundaryHours = [5, 8, 18, 21]
      .map(hour => {
        const next = new Date(now);
        next.setHours(hour, 0, 0, 0);
        if (next <= now) next.setDate(next.getDate() + 1);
        return next;
      })
      .sort((a, b) => a - b)[0];

    const delay = Math.max(1000, nextBoundaryHours.getTime() - now.getTime() + 50);
    entryTimeStateTimer = window.setTimeout(() => {
      updateTimeState();
      scheduleTimeStateRefresh();
    }, delay);
  }

  function setupMobileMenu() {
    const button = byId("mobile-menu-button");
    const nav = byId("main-navigation");
    if (!button || !nav) return null;

    const state = {
      button,
      nav,
      open: false,
      lastFocused: null,
      previousOverflow: ""
    };

    const sync = function (open) {
      state.open = !!open;
      document.body.classList.toggle("menu-open", state.open);
      nav.classList.toggle("is-open", state.open);
      nav.dataset.open = String(state.open);
      nav.setAttribute("aria-hidden", String(!state.open));
      button.setAttribute("aria-expanded", String(state.open));
      button.setAttribute("aria-label", state.open ? "Close index" : "Open index");
      nav.style.visibility = state.open ? "visible" : "hidden";
      nav.style.opacity = state.open ? "1" : "0";
      nav.style.pointerEvents = state.open ? "auto" : "none";
      nav.style.transform = state.open ? "translateY(0)" : "translateY(-8px)";

      if (state.open) {
        if (!state.previousOverflow) state.previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = state.previousOverflow;
        state.previousOverflow = "";
      }
    };

    const closeMenu = function (restoreFocus = false) {
      const wasOpen = state.open;
      const returnTarget = state.lastFocused;
      sync(false);
      state.lastFocused = null;
      if (restoreFocus && wasOpen) {
        const target = returnTarget && typeof returnTarget.focus === "function"
          ? returnTarget
          : button;
        target.focus();
      }
    };

    const openMenu = function () {
      if (state.open) return;
      state.lastFocused = document.activeElement;
      sync(true);

      const firstLink = nav.querySelector("a");
      if (firstLink) {
        const focusFirst = function () {
          if (state.open) firstLink.focus();
        };
        if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(focusFirst);
        else window.setTimeout(focusFirst, 0);
      }
    };

    const toggleMenu = function () {
      if (state.open) closeMenu(true);
      else openMenu();
      return state.open;
    };

    const handleFocusTrap = function (event) {
      if (!state.open || event.key !== "Tab") return;

      const focusable = Array.from(nav.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(element => {
        const style = window.getComputedStyle(element);
        return !element.hidden && style.display !== "none" && style.visibility !== "hidden";
      });

      if (!focusable.length) {
        event.preventDefault();
        button.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    button.addEventListener("click", toggleMenu);
    nav.addEventListener("click", function (event) {
      const link = event.target.closest("a");
      if (link) closeMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (!state.open) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      handleFocusTrap(event);
    });

    document.addEventListener("pointerdown", function (event) {
      if (!state.open) return;
      const target = event.target;
      if (target instanceof Node && (nav.contains(target) || button.contains(target))) return;
      closeMenu(false);
    });

    window.addEventListener("hashchange", function () {
      if (state.open) closeMenu(false);
    });

    sync(false);

    ESCIE_RUNTIME.navigationMenu = {
      open: openMenu,
      close: closeMenu,
      toggle: toggleMenu,
      isOpen: function () { return state.open; }
    };

    return ESCIE_RUNTIME.navigationMenu;
  }

  function render() {
    renderEntry();
    renderNavigation();
    renderWorkFilters();
    renderNow();
        syncHeroNowNode();
    renderMusic();
    renderArtForms();
    renderProjects();
    renderClothing();
    renderMerch();
    bindMerchFilters();
    renderWorld();
    renderTrace();
    renderArchive();
    renderInvestigation();
    renderAbout();
    renderSocialLinks("entry-social", "entry-social-link", false, true);
    renderFooterSocial();
    renderGlassEye();
    const narration = getNarrationEngine();
    if (narration && typeof narration.present === "function") {
      ESCIE_RUNTIME.narration = narration;
    }

    updateTimeState();
    applyUIState();
  }

  function bindEntryLogo() {
    const logo = document.querySelector(".site-logo");
    if (!logo || logo.dataset.topReturnReady === "1") return;
    logo.dataset.topReturnReady = "1";
    logo.addEventListener("click", function(event) {
      event.preventDefault();
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch (error) {
        return;
      }
      const state = getRuntimeState();
      if (state) state.route = "entry";
      window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
      document.body.dataset.route = "entry";
      document.documentElement.dataset.route = "entry";
      render();
      refreshNavigationState();
    });
  }

  function setupHeaderOrientation() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    let lastScrollY = window.scrollY || 0;
    let ticking = false;

    const apply = () => {
      const currentY = window.scrollY || 0;
      const menuOpen = document.body.classList.contains("menu-open");
      const scrollingDown = currentY > lastScrollY;
      const beyondEntry = currentY > 96;

      if (!menuOpen && beyondEntry && scrollingDown) {
        header.classList.add("site-header--quiet");
      } else if (!scrollingDown || currentY <= 96 || menuOpen) {
        header.classList.remove("site-header--quiet");
      }

      lastScrollY = currentY;
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(apply);
      } else {
        apply();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("escie:index-state", (event) => {
      if (event && event.detail && event.detail.open) {
        header.classList.remove("site-header--quiet");
      }
    });
  }

  function initialize() {
    if (ESCIE_RUNTIME.initialized) return ESCIE_RUNTIME;

    validateUniverseContract();
    ESCIE_RUNTIME.initialized = true;
    // Hidden-lane data lazy-loads only when its container exists; render
    // those surfaces once it arrives (globals are guarded until then).
    window.addEventListener("escie:hidden-data-loaded", function () {
      renderClothing();
      renderMerch();
      bindMerchFilters();
    });
    initializeSystemContracts();
    render();
    setupHeaderOrientation();
    setupMobileMenu();
    bindEntryLogo();
    setupRecordInspector();
    const live=getGlobal("ESCIE_PUBLIC_LIVE",null);
    if(live&&live.ready&&typeof live.ready.then==="function"){live.ready.then(function(){render();refreshNavigationState();}).catch(function(error){console.warn("ESCIE LIVE PUBLIC SOURCE UNAVAILABLE",error);});}
    bindNavigationRuntime();

    const state = getRuntimeState();
    if (state) {
      state.status = "ready";
    }

    const shell = getShell();
    if (shell && typeof shell.setState === "function") {
      shell.setState(state || { status: "ready" });
    }

    ESCIE_RUNTIME.setLanguage = setLanguage;

    ESCIE_RUNTIME.ready = true;

    if (window.ESCIE_TEST_RUNNER && typeof window.ESCIE_TEST_RUNNER.run === "function") {
      window.ESCIE_TEST_RUNNER.run();
    }

    window.dispatchEvent(new CustomEvent("escie:ready", {
      detail: ESCIE_RUNTIME
    }));

    return ESCIE_RUNTIME;
  }

  ESCIE_RUNTIME.byId = byId;
  ESCIE_RUNTIME.escapeHTML = escapeHTML;
  ESCIE_RUNTIME.getSite = getSite;
  ESCIE_RUNTIME.getNavigation = getNavigation;
  ESCIE_RUNTIME.getProjects = getProjects;
  ESCIE_RUNTIME.getMusic = getMusic;
  ESCIE_RUNTIME.getSignals = getSignals;
  ESCIE_RUNTIME.getArchive = getArchive;
  ESCIE_RUNTIME.getInvestigation = getInvestigation;
  ESCIE_RUNTIME.getPeople = getPeople;
  ESCIE_RUNTIME.search = function (query) {
    const search = window.ESCIE_SEARCH;
    const index = ESCIE_RUNTIME.searchIndex || [];
    return search && typeof search === "function"
      ? search(query, index)
      : [];
  };
  ESCIE_RUNTIME.present = function (item) {
    const narration = window.ESCIE_NARRATION_ENGINE;
    return narration && typeof narration.present === "function"
      ? narration.present(item)
      : null;
  };
  ESCIE_RUNTIME.player = window.ESCIE_UI_PLAYER || null;
  ESCIE_RUNTIME.transmission = window.ESCIE_TRANSMISSION || null;
  ESCIE_RUNTIME.health = function () {
    const health = window.ESCIE_HEALTH;
    if (!health || typeof health.check !== "function") {
      return { ok: false, checkedAt: new Date().toISOString(), checks: [], failed: ["ESCIE_HEALTH"] };
    }

    const report = health.check([
      "ESCIE_RECORD",
      "ESCIE_RELATIONSHIP",
            "ESCIE_STATE",
      "ESCIE_EVENTS",
      "ESCIE_PUBLISH_BUILD",
      "ESCIE_PUBLISH_VALIDATE",
      "ESCIE_SEARCH_INDEX",
      "ESCIE_VISUALS",
      "ESCIE_VISUALS_UI",
      "ESCIE_PERFORMANCE"
    ]);

    const universe = validateUniverseContract();
    report.universe = universe;
    report.layerBalance = (window.ESCIE_LAYER_BALANCE && window.ESCIE_LAYER_BALANCE.validate) ? window.ESCIE_LAYER_BALANCE.validate() : {ok:false,errors:["layer balance unavailable"]};
    if (!universe.ok || !report.layerBalance.ok) {
      report.ok = false;
      report.failed = report.failed.concat(["ESCIE_UNIVERSE_CONTRACT"]);
    }

    const visualAudit = ESCIE_RUNTIME.visualAudit();
    report.visuals = visualAudit;
    if (!visualAudit.ok) {
      report.ok = false;
      report.failed = report.failed.concat(["ESCIE_VISUALS_AUDIT"]);
    }

    return report;
  };
  ESCIE_RUNTIME.render = render;
  ESCIE_RUNTIME.initialize = initialize;
  ESCIE_RUNTIME.getAllRecords = getAllRecords;
  ESCIE_RUNTIME.getAllPublicRecords = getAllPublicRecords;
  ESCIE_RUNTIME.registryAudit = registryAudit;
  ESCIE_RUNTIME.visualAudit = function () {
    const audit = getGlobal("auditEscieVisuals", null);
    const items = getGlobal("ESCIE_VISUALS", []);
    return typeof audit === "function"
      ? audit(items)
      : { ok: false, reason: "visual audit unavailable" };
  };
  ESCIE_RUNTIME.filterRecords = function(filters){ const registry=getGlobal("ESCIE_RECORD_REGISTRY",null); return registry&&registry.filter ? registry.filter(getAllPublicRecords(),filters||{}) : getAllPublicRecords(); };
  ESCIE_RUNTIME.manifestFor = function(id){ const registry=getGlobal("ESCIE_RECORD_REGISTRY",null); return registry&&registry.manifestFor ? registry.manifestFor(id) : null; };
  ESCIE_RUNTIME.referenceAudit = function(){ const registry=getGlobal("ESCIE_RECORD_REGISTRY",null); return registry&&registry.referenceAudit ? registry.referenceAudit() : null; };
  ESCIE_RUNTIME.isReleaseVisible = isReleaseVisible;
  ESCIE_RUNTIME.publicRelationships = function(filters){ const registry=getGlobal("ESCIE_RECORD_REGISTRY",null); return registry&&registry.publicRelationships ? registry.publicRelationships(filters||{}) : getPublicRelationshipRecords(filters||{}); };
  ESCIE_RUNTIME.relationshipsFor = function(id,filters){ const registry=getGlobal("ESCIE_RECORD_REGISTRY",null); return registry&&registry.relationshipsFor ? registry.relationshipsFor(id,filters||{}) : getPublicRelationshipRecords(Object.assign({},filters||{},{record:id})); };
  ESCIE_RUNTIME.relationshipCounts = function(filters){ const registry=getGlobal("ESCIE_RECORD_REGISTRY",null); return registry&&registry.relationshipCounts ? registry.relationshipCounts(filters||{}) : null; };

  window.ESCIE_RUNTIME = ESCIE_RUNTIME;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
/* Ghost skulls: fade while scrolling, sink further when idle;
   any activity wakes them. CSS keeps touch/hover/focus legible. */
(function(){var idleTimer=null,scrollTimer=null;
function wake(){document.body.classList.remove("skulls-idle");clearTimeout(idleTimer);idleTimer=setTimeout(function(){document.body.classList.add("skulls-idle");},4000);}
window.addEventListener("scroll",function(){document.body.classList.add("skulls-scrolling");clearTimeout(scrollTimer);scrollTimer=setTimeout(function(){document.body.classList.remove("skulls-scrolling");},700);wake();},{passive:true});
["pointerdown","keydown","touchstart"].forEach(function(ev){window.addEventListener(ev,wake,{passive:true});});
wake();})();
