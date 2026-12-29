const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const svg = fs.readFileSync(path.join(root, "assets", "escie-symbols.svg"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "entry-globe.css"), "utf8");
const js = fs.readFileSync(path.join(root, "entry-globe.js"), "utf8");
const aesthetic = fs.readFileSync(path.join(root, "aesthetic.css"), "utf8");
const medallions = fs.readFileSync(path.join(root, "globe-medallions.js"), "utf8");

// Masonic globe point symbols present, gold and blue.
for (const id of ["globe-montreal", "globe-place", "globe-selected", "globe-visited"]) {
  assert(svg.includes('id="' + id + '" viewBox="0 0 32 32"'), "missing globe symbol " + id);
}
assert(svg.includes("#e0aa3e") && svg.includes("#2e63d8"), "gold and blue present");

// Montreal pyramid eye, other doors square-and-compasses, keystone selected layer.
assert(index.includes('data-node-symbol="globe-montreal"'), "Montreal point uses pyramid eye");
assert.strictEqual((index.match(/data-node-symbol="globe-place"/g) || []).length, 3, "three place points");
assert.strictEqual((index.match(/escie-symbols\.svg#globe-selected/g) || []).length, 4, "selected keystone on every point");
for (const label of ["PLACES", "TRACE", "ART", "GLASS EYE"]) {
  assert(index.includes('data-node-label="' + label + '"'), "stable label " + label);
}
assert(aesthetic.includes("content:attr(data-node-label)"), "label renders from data-node-label");

// True 32px glyph and 44px tap despite projection scale.
assert(css.includes("width:calc(44px / var(--point-scale,1))"), "44px tap target");
assert(css.includes("width:calc(32px / var(--point-scale,1))"), "32px glyph");
assert(css.includes(".entry-globe-point:hover .entry-globe-point-selected"), "selected on hover");
assert(css.includes(".entry-globe-point:focus-visible .entry-globe-point-selected"), "selected on focus");

// Visited pillars persist; rotation and reduced motion preserved.
assert(js.includes("escie-globe-visited"), "visited state persists");
assert(js.includes("#globe-visited"), "visited swaps to pillars");
assert(js.includes("prefers-reduced-motion: reduce"), "reduced motion preserved");
assert(js.includes("startAutomatic"), "rotation preserved");
assert(css.includes("@media(prefers-reduced-motion:reduce)"), "reduced-motion css preserved");

// Category, hero, arrows, skull untouched; honest empty state and Pirata intact.
for (const id of ["people", "connection", "see-door", "meet", "arrow-right", "arrow-back"]) {
  assert(svg.includes('id="' + id + '"'), "preserved symbol " + id);
}
assert(index.includes("Still in the lab"), "Still in the lab intact");

// Sealed material stays unnamed in globe surfaces.
const sealed = new RegExp(["QlwuQVwuTQ==", "XGJCQU1cYg==", "QlkgQU5ZIE1FQU5T", "U0FOQSBTQU5B", "UFVNUFk="].map(s => Buffer.from(s, "base64").toString("utf8")).join("|"), "i");
for (const [name, src] of [["index.html", index], ["entry-globe.css", css], ["entry-globe.js", js], ["escie-symbols.svg", svg]]) {
  assert(!sealed.test(src), name + " must not expose the sealed project");
}
// Realistic masonic medallions: one distinct lazy image per destination.
const medallionKeys = ["montreal", "music", "archives", "glass"];
for (const key of medallionKeys) {
  assert(index.includes('data-globe-medallion="' + key + '"'), "medallion point " + key);
  assert(medallions.includes(key + ':"data:image/webp;base64,"'), "embedded medallion " + key);
}
assert.strictEqual((index.match(/entry-globe-point-medallion/g) || []).length, 4, "four medallion images");
const payloads = medallionKeys.map(k => medallions.split(k + ':"data:image/webp;base64,')[1].slice(0, 200));
assert.strictEqual(new Set(payloads).size, 4, "medallions distinct per destination");
assert(!index.includes("globe-medallions.js"), "medallions not on first paint");
assert(js.includes('s.src="globe-medallions.js"'), "medallions lazy-loaded");
assert(js.includes("has-medallion"), "medallion swap state");
assert(css.includes(".entry-globe-point-medallion{position:absolute"), "medallion styled");
assert(css.includes("width:calc(32px / var(--point-scale,1));height:calc(32px / var(--point-scale,1));transform:translate3d(-50%,-50%,0);border-radius:50%"), "medallion 32px glyph");
assert(css.includes(".entry-globe-point.is-visited.has-medallion"), "visited ring preserved");
assert(index.includes("Pirata") || aesthetic.includes("Pirata") || index.includes("pirata"), "Pirata intact");
for (const [name, src] of [["globe-medallions.js", medallions]]) {
  assert(!sealed.test(src), name + " must not expose the sealed project");
}
console.log("globe-points guards pass");

assert.strictEqual((index.match(/entry-globe-point-label/g)||[]).length,4,"visible phone label on every medallion");
