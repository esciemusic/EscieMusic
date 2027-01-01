const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

// Doubled-doors optimization: one hero door per destination, empty rooms
// hidden until a first record, blank socials held, Index deduped.
test("hero has Fates, skyline and icons only", () => {
  const index = read("index.html");
  assert.doesNotMatch(index, /hero-symbol-door/);
  // WORLD is held, so the visible skyline and scroll cue land on ART,
  // never on a held room; the globe infra stays hidden in the hero.
  assert.match(index, /class="hero-skyline-link" href="#art"/);
  assert.doesNotMatch(index, /href="#world-node=/);
  assert.match(index, /<p id="entry-location" class="hero-location">/);
  assert.match(index, /class="hero-scroll-cue" href="#art" aria-label="Scroll to ART"/);
  assert.match(index, /class="entry-world-globe" hidden aria-hidden="true"/);
  assert.match(index, /id="hero-now-node"[^>]*hidden/);
  // WORDS and PROJECTS are held: tabs and slides hidden, the carousel
  // only cycles the visible MUSIC/VISUAL pair, and tab display must
  // not override [hidden].
  for (const held of ["words", "projects"]) {
    assert.match(index, new RegExp('id="art-tab-' + held + '"[^>]*hidden aria-hidden="true"'), held + " tab held");
    assert.match(index, new RegExp('id="art-slide-' + held + '"[^>]*hidden aria-hidden="true"'), held + " slide held");
  }
  assert.match(index, /art-carousel-slide"\)\)\.filter\(function\(slide\)\{return slide\.getAttribute\("aria-hidden"\)!=="true";\}\)/);
  assert.match(index, /art-carousel-tab"\)\)\.filter\(function\(tab\)\{return tab\.getAttribute\("aria-hidden"\)!=="true";\}\)/);
  assert.match(index, /#art\/\(music\|visual\)\$/);
  assert.match(read("style.css"), /\.art-carousel-tab\[hidden\]\{display:none;\}/);
});

test("held globe medallions keep their room routes as infra", () => {
  const index = read("index.html");
  assert.match(index, /class="entry-world-globe" hidden aria-hidden="true"/);
  for (const href of ['href="#world-layer=places"', 'href="#trace"', 'href="#art"', 'href="#glass-eye"']) {
    assert.ok(index.includes(href), href);
  }
  assert.doesNotMatch(index, /entry-globe-point[^>]*href="#(archives|investigation|art\/music)"/);
  assert.equal((index.match(/entry-globe-point-label/g) || []).length, 4);
});

test("held rooms stay Index-only until a first record", () => {
  const index = read("index.html");
  const app = read("app.js");
  for (const id of ["now", "world", "trace", "archives", "investigation", "glass-eye"]) {
    assert.match(index, new RegExp('id="' + id + '" class="[^"]*door-held"'));
  }
  assert.match(app, /classList\.toggle\("door-held", !active\)/);
  assert.match(app, /classList\.toggle\("door-held", !records\.length\)/);
  assert.match(app, /classList\.toggle\("door-held", !investigations\.length\)/);
  assert.match(read("hero-polish.css"), /\.door-held\.section-collapsed\{display:none !important\}/);
});

test("empty landings keep a follow door out", () => {
  const app = read("app.js");
  assert.match(app, /function followDoorMarkup\(\)/);
  assert.match(app, /instagram\.com\/officialescie/);
  assert.doesNotMatch(app, /about-social/);
});

test("blank socials are held everywhere, kept socials remain", () => {
  const social = read("data/social.js");
  const index = read("index.html");
  assert.match(social, /id:"youtube"[^}]*status:"unconfigured"/);
  assert.match(social, /id:"tiktok"[^}]*status:"unconfigured"/);
  assert.match(social, /id:"instagram"[^}]*status:"active"/);
  assert.doesNotMatch(index, /youtube\.com\/@esciemusic|tiktok\.com\/@esciemusic/);
});

test("Index has one entry per destination plus ART, BOOK and ABOUT", () => {
  const nav = read("navigation.js");
  const targets = [...nav.matchAll(/\{label:"[^"]+",target:"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(targets).size, targets.length, "duplicate Index targets: " + targets.join(","));
  for (const label of ['{label:"ART",target:', '{label:"BOOK / CONTACT",target:', '{label:"ABOUT ESCIE",target:', ]) {
    assert.equal(nav.split(label).length - 1, 1, label);
  }
  assert.doesNotMatch(nav, /label:"(ARCHIVES|CASE FILES)"/);
  assert.doesNotMatch(nav, /#world-layer=(people|moments|objects|fragments|proof|bodies|connections)/);
});

test("city doors include Mile End and Rosemont, street alone is not a door", () => {
  const world = read("world-engine.js");
  assert.match(world, /\["little-italy","parc-extension","mile-end","rosemont"\]/);
  assert.doesNotMatch(world, /data-street-id="SAINTE_CATHERINE" data-street-district="DOWNTOWN"/);
});

test("404 and unknown hash offer a way home and booking", () => {
  assert.match(read("404.html"), /data-404-booking/);
  assert.match(read("index.html"), /id="door-notice"/);
  assert.match(read("app.js"), /door-notice/);
});

test("changed loading chain carries the doors1 marker", () => {
  const index = read("index.html");
  for (const asset of ["entry-globe.css?v=hide1", "hero-polish.css?v=doors1", "data/social.js?v=doors1",
    "navigation.js?v=hide1", "world-engine.js?v=plain1", "language.js?v=hide1",
    "entry-globe.js?v=doors1", "app.js?v=plain1"]) {
    assert.ok(index.includes(asset), asset);
  }
});
