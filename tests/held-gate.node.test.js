// Held-section gate: on the public host, held sections are not rendered
// into the DOM and their data/engine scripts are not requested. Local
// preview (?preview=full on localhost/file) mounts and loads everything,
// preserving the full-build preview. Infrastructure files stay in place.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const index = read("index.html");
const gate = require("../held-gate.js");

const HELD_SECTIONS = ["world", "trace", "archives", "investigation", "glass-eye"];
const HELD_SCRIPTS = [
  "data/people.js", "data/locations.js", "data/moments.js", "data/objects.js",
  "data/fragments.js", "data/bodies.js", "data/paths.js", "data/proof.js",
  "data/relationships.js", "data/investigation.js", "data/archive.js",
  "data/signals.js", "data/glass-eye-memory.js", "data/glass-eye-video.js",
  "data/glass-eye-journey.js", "data/glass-eye-participation.js",
  "data/nodes.js", "data/unified-entities.js", "data/trace-contract.js",
  "data/world-live.js", "world-engine.js", "entry-globe.js"
];

function loc(protocol, hostname, search) {
  return { protocol, hostname, search };
}

test("gate activates only for local preview, fail-closed elsewhere", () => {
  assert.equal(gate.isLocalPreview(loc("http:", "localhost", "?preview=full")), true);
  assert.equal(gate.isLocalPreview(loc("http:", "127.0.0.1", "?preview=full")), true);
  assert.equal(gate.isLocalPreview(loc("file:", "", "?preview=full")), true);
  assert.equal(gate.isLocalPreview(loc("http:", "localhost", "")), false);
  assert.equal(gate.isLocalPreview(loc("https:", "esciemusic.github.io", "?preview=full")), false);
  assert.equal(gate.isLocalPreview(loc("https:", "localhost.evil.example", "?preview=full")), false);
  assert.equal(gate.isLocalPreview(null), false);
});

test("held sections ship as inert templates, mounted or removed inline", () => {
  for (const id of HELD_SECTIONS) {
    assert.match(
      index,
      new RegExp('<template data-held-template="' + id + '"><section id="' + id + '"'),
      id + " must ship inside a held template"
    );
  }
  assert.match(index, /<template data-held-template="entry-globe"><div class="entry-world-globe"/);
  for (const held of ["words", "projects"]) {
    assert.match(index, new RegExp('<template data-held-template="art-tab-' + held + '">'));
    assert.match(index, new RegExp('<template data-held-template="art-slide-' + held + '">'));
  }
  // Gate loads before any template; mount/remove runs before the public
  // ESCIE section and before every deferred renderer.
  assert.ok(index.indexOf("held-gate.js") < index.indexOf("data-held-template"));
  const mountAt = index.indexOf("mountHeldTemplates()");
  assert.ok(mountAt > index.indexOf('data-held-template="glass-eye"'));
  assert.ok(mountAt < index.indexOf('<section id="escie"'));
  // Public sections are never templated.
  for (const id of ["entry", "now", "art", "escie", "chess"]) {
    assert.doesNotMatch(
      index,
      new RegExp('<template data-held-template="[^"]*"><section id="' + id + '"'),
      id + " stays public"
    );
  }
});

test("held data/engine scripts are gated, preserved, and never eager", () => {
  const gated = [...index.matchAll(/writeHeldScripts\(\[([^\]]+)\]\)/g)]
    .flatMap((m) => [...m[1].matchAll(/"([^"]+\.js)(?:\?[^"]*)?"/g)].map((x) => x[1]));
  for (const src of HELD_SCRIPTS) {
    assert.ok(gated.includes(src), src + " must load through the gate");
    assert.ok(!index.includes('<script src="' + src), src + " must not be an eager tag");
    assert.ok(!index.includes('rel="preload" as="script" href="' + src), src + " must not preload");
    assert.ok(fs.statSync(path.join(root, src)).size > 0, src + " infrastructure preserved");
  }
  // Public drop/bio surface stays eager.
  for (const src of ["data/music.js", "data/art.js", "data/about.js", "data/now.js",
                     "data/public-live.js", "data/release-runtime.js", "app.js"]) {
    assert.ok(index.includes('<script src="' + src), src + " stays public");
  }
});

test("loader payloads and hidden-data exposure are preview-only", () => {
  const loader = read("performance-loader.js");
  assert.match(loader, /ESCIE_HELD_GATE/);
  assert.match(loader, /if \(localPreview\) window\.ESCIE_LOAD_HIDDEN_DATA = loadHiddenData;/);
  assert.match(loader, /if \(localPreview\) window\.ESCIE_LOAD_WORLD_CITY = loadWorldCity;/);
  assert.match(loader, /return localPreview \|\| PUBLIC_PAIRS\[pair\[0\]\] === true;/);
  // Public lazy payloads (hero, ART, bio, chess) remain in the map.
  for (const pair of ['"#entry"', '"#art"', '"#escie"', '"#chess"']) {
    assert.ok(loader.includes(pair), pair + " lazy payload kept");
  }
});

test("INDEX drops doors whose section is absent from the public DOM", () => {
  const app = read("app.js");
  assert.match(app, /function indexTargetExists\(target\)/);
  assert.match(app, /indexTargetExists\(entry\.target\)/);
});

test("local preview still reveals the full build", () => {
  const preview = read("preview-mode.js");
  for (const id of ["now", "world", "trace", "archives", "investigation", "glass-eye"]) {
    assert.ok(preview.includes('"' + id + '"'), "preview reveals " + id);
  }
  assert.match(read("held-gate.js"), /template\.replaceWith\(template\.content\.cloneNode\(true\)\)/);
  assert.match(read("held-gate.js"), /template\.remove\(\)/);
});
