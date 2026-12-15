const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const symbolsSource = fs.readFileSync(path.join(root, "data", "symbols.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");

const portals = [
  ["symbol-see", "camera", "#art/visual"],
  ["symbol-hear", "music", "#art/music"],
  ["symbol-read", "words", "#art/words"],
  ["symbol-meet", "people", "#world"],
  ["symbol-go", "path", "#world"],
  ["symbol-connect", "connection", "#trace"]
];

for (const [id, glyph, route] of portals) {
  assert(symbolsSource.includes('id:"' + id + '"'));
  assert(index.includes('data-symbol-id="' + id + '"'));
  assert(index.includes('escie-symbols.svg#' + glyph));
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

console.log("symbol portals: PASS");
