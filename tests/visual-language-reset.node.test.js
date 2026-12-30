const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "visual-language-reset.css"), "utf8");
const svg = fs.readFileSync(path.join(root, "assets", "escie-symbols.svg"), "utf8");
const map = JSON.parse(fs.readFileSync(path.join(root, "fonts", "glyphs", "glyph-map.json"), "utf8"));
const registry = fs.readFileSync(path.join(root, "data", "symbols.js"), "utf8");

const expected = [
  ["SEE", "camera"],
  ["HEAR", "music"],
  ["READ", "words"],
  ["MEET", "people"],
  ["GO", "path"],
  ["CONNECT", "connection"]
];

// Doubled-doors pass: the competing hero verb doors are removed; the
// portal glyph registry below stays as the symbol language record.
for (const [verb] of expected) {
  assert(!index.includes("<span>" + verb + "</span>"), verb + " verb door must not return to the hero");
}
assert(!index.includes("hero-symbol-door"), "hero verb door row removed");

for (const legacy of ["symbol-oju","symbol-maya-speech","symbol-thoth","symbol-vitruvian-man","symbol-stargate","symbol-orion"]) {
  assert(!index.includes('data-symbol-id="' + legacy + '"'), "legacy futuristic portal must not remain in hero: " + legacy);
}

assert(!svg.includes("upload.wikimedia.org"), "public glyph system must not depend on an external artwork URL");
assert(!svg.includes('id="vitruvian-man"'), "retired source-artwork portal must not remain in public fallback glyphs");

for (const retired of ["symbol-oju","symbol-maya-speech","symbol-thoth","symbol-vitruvian-man","symbol-stargate","symbol-orion"]) {
  assert(!registry.includes('id:"' + retired + '"'), "retired portal remains in public symbol registry: " + retired);
}

assert.deepStrictEqual(
  map.portals.map(item => item.id),
  ["symbol-see","symbol-hear","symbol-read","symbol-meet","symbol-go","symbol-connect"],
  "portal glyph registry must use one grounded ESCIE visual language"
);

assert.match(css, /--escie-signal-blue:[^;]+/);
assert.match(css, /--escie-signal-purple:[^;]+/);
assert.match(css, /filter:none/);
assert.match(css, /box-shadow:none/);
assert.match(css, /background:transparent/);
assert.match(css, /hero-symbol-door/);
assert.match(css, /prefers-reduced-motion/);

console.log("ESCIE VISUAL LANGUAGE RESET CONTRACT: PASS");
