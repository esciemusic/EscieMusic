const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

// Routing audit 2026-12-29: broken doors must stay fixed.
test("held globe shell is inert: stripped labels inside the held template", () => {
  const css = read("entry-globe.css");
  const reset = read("visual-language-reset.css");
  const index = read("index.html");
  assert.match(css, /\.entry-globe-enter\{[^}]*pointer-events:auto/);
  assert.doesNotMatch(css, /\.entry-globe-enter\{[^}]*pointer-events:none/);
  assert.doesNotMatch(reset, /\.entry-globe-enter\{pointer-events:none\}/);
  // WORLD is held: the globe lives in a held template, hidden from the
  // public page, with its centre/label text and aria labels stripped so
  // the shell carries no door copy until it is unlocked.
  assert.match(index, /<template data-held-template="entry-globe"><div class="entry-world-globe" hidden aria-hidden="true"/);
  assert.match(index, /<a class="entry-globe-enter" href="#world" aria-label=""><\/a>/);
  assert.match(index, /<a class="entry-globe-label" href="#world" aria-label=""><\/a>/);
  assert.doesNotMatch(index, /<a class="entry-globe-label"[^>]*>THE WORLD<\/a>/);
  assert.match(css, /\.entry-globe-label\{[^}]*pointer-events:auto/);
  // Medallion points sit above the centre circle so they stay tappable.
  assert.match(css, /\.entry-globe-point\{[^}]*z-index:6/);
});

test("skyline door lands on ART while WORLD is held", () => {
  const index = read("index.html");
  // The full skyline band stays the hero door, but WORLD is held, so it
  // lands on the visible ART room; the Montréal record infra remains.
  assert.match(index, /class="hero-skyline-link" href="#escie"/);
  assert.doesNotMatch(index, /href="#world-node=/);
  assert.match(read("world-engine.js"), /"world-montreal":/);
});

test("world-layer deep links are parsed, unknown layers fall back", () => {
  const world = read("world-engine.js");
  assert.match(world, /world-layer=\).*knownLayers/s);
  for (const layer of ["people", "places", "moments", "objects", "fragments", "bodies", "proof", "connections", "archives"]) {
    assert.ok(world.includes('"' + layer + '"'), layer + " must be a known layer");
  }
  assert.match(world, /state\.layer=wanted/);
});

test("empty world layers get no door; deeper field hides when empty", () => {
  const world = read("world-engine.js");
  assert.match(world, /visiblePrimary=primary\.filter\(function\(t\)\{return layerHasRecords\(t\[0\]\);\}\)/);
  assert.match(world, /visibleDeeper=deeper\.filter\(function\(t\)\{return layerHasRecords\(t\[0\]\);\}\)/);
  assert.match(world, /visibleDeeper\.length\?'<button type="button" class="world-index-toggle"/);
  assert.doesNotMatch(world, /primary\.map\(function\(t\)\{return door\(t,false\)/);
  assert.doesNotMatch(world, /deeper\.map\(function\(t\)\{return door\(t,true\)/);
  // WORLD is held: the Index carries no door into it at all, while the
  // layer infra above stays ready in the engine.
  assert.doesNotMatch(read("navigation.js"), /#world-layer=/);
  assert.match(read("navigation.js"), /id:"world"[^}]*primary:false,public:false/);
});

test("closing the open section returns to the contents list, never zero-visible", () => {
  const index = read("index.html");
  // Tabs-closed accordion: every section stays visible as a row; only the
  // open panel shows, closing returns to the contents list.
  assert.match(index, /other\.hidden=false;/);
  assert.match(index, /if\(p\)p\.hidden=!active;/);
});

test("Glass Eye buttons navigate and the form has an anchor", () => {
  const app = read("app.js");
  assert.match(app, /destinations=\{observe:"#world-layer=places",follow:"#trace",return:"#world"\}/);
  assert.match(app, /id="glass-participation"/);
});

test("neighbourhoods are not archive records or case files", () => {
  global.window = {};
  for (const name of ["ESCIE_PROJECTS","ESCIE_MUSIC","ESCIE_POETRY","ESCIE_DRAWINGS","ESCIE_PAINTINGS","ESCIE_WRITING","ESCIE_VISUAL_ART","ESCIE_OTHER_ART","ESCIE_PEOPLE","ESCIE_LOCATIONS","ESCIE_MOMENTS","ESCIE_OBJECTS","ESCIE_FRAGMENTS","ESCIE_BODIES","ESCIE_PATHS","ESCIE_INVESTIGATION","ESCIE_PROOF","ESCIE_ARCHIVE","ESCIE_SIGNALS","ESCIE_CLOTHING","ESCIE_GAMES","ESCIE_RELATIONSHIPS"]) {
    window[name] = [];
  }
  window.ESCIE_ABOUT = null;
  window.ESCIE_RELEASE_RUNTIME = {};
  window.normalizeEscieRecord = (r, type) => Object.assign({ type }, r);
  window.ESCIE_RELATIONSHIP = { validate: () => ({ valid: true }), canDisclose: () => true, toPublicView: (r) => r, getCategory: () => "context" };
  const base = { visibility: "public", published: true, public_disclosure: true, status: "active" };
  window.ESCIE_LOCATIONS.push({ id: "test-place", type: "place", title: "TEST PLACE", archive_state: "active", ...base });
  window.ESCIE_ARCHIVE.push({ id: "test-archive", type: "archive", title: "TEST ARCHIVE", ...base });
  window.ESCIE_INVESTIGATION.push({ id: "test-case", type: "investigation", title: "TEST CASE", ...base });
  window.ESCIE_RELATIONSHIPS.push({ id: "test-rel", from: "test-place", type: "part_of", to: "test-archive", status: "active", visibility: "public", public_disclosure: true });
  delete require.cache[require.resolve("../data/registry.js")];
  require("../data/registry.js");
  const registry = window.ESCIE_RECORD_REGISTRY;
  const place = registry.manifestFor("test-place");
  assert.equal(place.sections.archive, false, "live place must not enter Archives");
  assert.equal(place.sections.investigation, false, "connected place must not become a case file");
  assert.equal(registry.manifestFor("test-archive").sections.archive, true);
  assert.equal(registry.manifestFor("test-case").sections.investigation, true);
});

test("changed chain is cache-busted", () => {
  const index = read("index.html");
  for (const asset of ["entry-globe.css?v=world1", "hero-polish.css?v=fix10", "data/social.js?v=doors1", "navigation.js?v=fix10", "world-engine.js?v=world1", "language.js?v=fix10", "entry-globe.js?v=doors1", "app.js?v=fix10"]) {
    assert.ok(index.includes(asset), asset + " must be cache-busted");
  }
});
