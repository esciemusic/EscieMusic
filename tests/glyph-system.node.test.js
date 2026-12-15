const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const map = JSON.parse(fs.readFileSync(path.join(root, "fonts", "glyphs", "glyph-map.json"), "utf8"));
const registry = fs.readFileSync(path.join(root, "data", "symbols.js"), "utf8");
const docs = fs.readFileSync(path.join(root, "fonts", "glyphs", "README.md"), "utf8");
const svg = fs.readFileSync(path.join(root, "assets", "escie-symbols.svg"), "utf8");
const spec = fs.readFileSync(path.join(root, "fonts", "glyphs", "DESIGN-SPEC.md"), "utf8");

assert.strictEqual(map.family, "ESCIE GLYPH");
assert.strictEqual(map.semanticAuthority, "data/symbols.js");
assert.strictEqual(map.fallback, "assets/escie-symbols.svg");

const portalIds = ["symbol-see","symbol-hear","symbol-read","symbol-meet","symbol-go","symbol-connect"];
assert.deepStrictEqual(map.portals.map(item => item.id), portalIds);
map.portals.forEach(item => {
  assert(portalIds.includes(item.id));
  assert.strictEqual(item.class, "original");
  assert.strictEqual(item.codepoint, null);
});

for (const id of portalIds) assert(registry.includes('id:"' + id + '"'));
for (const glyph of ["camera","music","words","people","path","connection"]) {
  assert(svg.includes('id="' + glyph + '"'), "missing grounded fallback glyph: " + glyph);
}

assert(!svg.includes("upload.wikimedia.org"));
assert(!svg.includes('id="vitruvian-man"'));
assert(docs.includes("Grounded ESCIE"));
assert(docs.includes("CAMERA | SEE"));
assert(docs.includes("CONNECTION | CONNECT"));
assert(spec.includes("## Six portal marks"));
assert(spec.includes("### PATH — GO"));
assert(spec.includes("### CONNECTION — CONNECT"));

console.log("ESCIE glyph system: PASS");
