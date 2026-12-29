const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const symbolsSource = fs.readFileSync(path.join(root, "data", "symbols.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");

const portals = [
  ["symbol-see", "see-door", "#art/visual"],
  ["symbol-hear", "hear-door", "#art/music"],
  ["symbol-read", "read-door", "#art/words"],
  ["symbol-meet", "meet", "#world"],
  ["symbol-go", "go-door", "#world"],
  ["symbol-connect", "connect-door", "#trace"]
];

// Doubled-doors pass: portal glyphs stay in the registry/sprite, but the
// competing hero verb doors no longer render in the hero.
for (const [id, glyph, route] of portals) {
  assert(symbolsSource.includes('id:"' + id + '"'));
  assert(!index.includes('data-symbol-id="' + id + '"'), id + " hero door removed");
  assert(app.includes('"' + route.replace("#","") + '"') || app.includes("'" + route + "'"));
}

for (const retired of ["symbol-oju","symbol-maya-speech","symbol-thoth","symbol-vitruvian-man","symbol-stargate","symbol-orion"]) {
  assert(!index.includes('data-symbol-id="' + retired + '"'));
  assert(!symbolsSource.includes('id:"' + retired + '"'));
}

assert(!index.includes("Vitruvian"));
assert(!index.includes("Stargate"));
assert(!index.includes("Orion"));
assert(!index.includes('aria-label="Open Music"'));
assert(!index.includes('aria-label="Open Words"'));
assert(!index.includes('aria-label="Open Visual"'));
assert(!index.includes('aria-label="Open Glass Eye"'));
assert(app.includes("function symbolPortalRoute(symbolId)"));
assert(app.includes('symbol.status === "portal"'));
assert(app.includes('getRecordSymbols(record)'));

// Hero door sinister glyphs use their own ids so category/type/motif
// symbols (people hooded figures, connection thorned eye, art claw,
// music/words/camera/path) stay exactly as approved on other surfaces.
const sprite = fs.readFileSync(path.join(root, "assets", "escie-symbols.svg"), "utf8");
for (const glyph of ["see-door","hear-door","read-door","meet","go-door","connect-door","people","connection","art","music","words","camera","path"]) {
  assert(sprite.includes('<symbol id="' + glyph + '" viewBox="0 0 32 32"'), "missing symbol: " + glyph);
}
assert(!index.includes('data-symbol-id="symbol-meet" data-symbol-portal="true"><svg class="escie-symbol-glyph" viewBox="0 0 32 32" focusable="false" aria-hidden="true"><use href="./assets/escie-symbols.svg#people"'));
const heroCss = fs.readFileSync(path.join(root, "hero-polish.css"), "utf8");
assert(/\.hero-symbol-door\{[^}]*min-height:48px/.test(heroCss), "hero door tap target must stay at least 44px");
assert(index.includes("Still in the lab") || app.includes("Still in the lab"));


// Structural glyphs sinister set (27): gold/blue, no masonry, duplicates split.
const structural = ['glass-eye', 'world', 'index', 'theme', 'montreal-mark', 'home', 'now', 'path', 'gravity', 'unknown', 'music', 'words', 'visual', 'project', 'case-files', 'trace', 'web', 'aperture', 'escie', 'fragment', 'camera', 'daisy', 'child-shoe', 'nightlight', 'key', 'empty-chair', 'vhs'];
const symbolBody = (id) => {
  const m = sprite.match(new RegExp('<symbol id="' + id + '" viewBox="0 0 32 32"[\\s\\S]*?</symbol>'));
  assert(m, "missing structural symbol: " + id);
  return m[0];
};
for (const id of structural) {
  const body = symbolBody(id);
  assert(body.includes("#e0aa3e"), id + " must carry gold");
  assert(body.includes("#2e63d8") || body.includes("#12275e"), id + " must carry blue");
  assert(!body.includes("#b07fff"), id + " must not carry ultraviolet");
}
assert.notStrictEqual(symbolBody("project"), symbolBody("case-files"), "project/case-files duplicate split");
assert.notStrictEqual(symbolBody("path"), symbolBody("trace"), "path/trace duplicate split");
// Preserved sets stay present.
for (const glyph of ["people","place","moment","object","art","body","archives","connection","see-door","hear-door","read-door","meet","go-door","connect-door","arrow-right","arrow-left","globe-montreal","globe-place","globe-selected","globe-visited"]) {
  assert(sprite.includes('<symbol id="' + glyph + '" viewBox="0 0 32 32"'), "preserved symbol missing: " + glyph);
}
assert(index.includes("Pirata") || fs.readFileSync(path.join(root, "style.css"), "utf8").includes("Pirata"), "Pirata identity stays");

console.log("symbol portals: PASS");
