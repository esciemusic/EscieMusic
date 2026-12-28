const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

const registry = fs.readFileSync(path.join(root, "data", "symbols.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const svg = fs.readFileSync(path.join(root, "assets", "escie-symbols.svg"), "utf8");
const aesthetic = fs.readFileSync(path.join(root, "aesthetic.css"), "utf8");

const canonical = [
  "art","music","words","visual","project","people","place","moment","object",
  "fragment","proof","body","archives","case-files","connection","trace","web",
  "aperture","escie","montreal-mark"
];

canonical.forEach(glyph => {
  assert(svg.includes('id="' + glyph + '"'), "missing canonical SVG glyph: " + glyph);
});

[
  "symbol-art","symbol-music","symbol-words","symbol-visual","symbol-project",
  "symbol-people","symbol-place","symbol-moment","symbol-object","symbol-fragment",
  "symbol-proof","symbol-body","symbol-archives","symbol-case-files",
  "symbol-connection","symbol-trace","symbol-web","symbol-aperture","symbol-escie"
].forEach(id => {
  assert(registry.includes('id:"' + id + '"'), "missing canonical registry entry: " + id);
});

assert.match(app,/Record identity uses the same canonical type marks as World/);
assert.match(app,/music:\s*"symbol-music"/);
assert.match(app,/writing:\s*"symbol-words"/);
assert.match(app,/visual:\s*"symbol-visual"/);
assert.match(app,/person:\s*"symbol-people"/);
assert.match(app,/place:\s*"symbol-place"/);
assert.match(app,/moment:\s*"symbol-moment"/);
assert.match(app,/object:\s*"symbol-object"/);
assert.match(app,/fragment:\s*"symbol-fragment"/);
assert.match(app,/proof:\s*"symbol-proof"/);
assert.match(app,/archive:\s*"symbol-archives"/);
assert.match(app,/investigation:\s*"symbol-case-files"/);

["montreal-mark","now","case-files","aperture","globe-montreal","globe-place","globe-selected"].forEach(glyph => assert.match(index,new RegExp("escie-symbols\\.svg#"+glyph)));
assert.match(app,/glyph:"web"|symbol-trace|symbol-web/);
assert.match(index,/class="entry-globe-point home"[^>]*data-node-symbol="globe-montreal"/);
assert.doesNotMatch(index,/escie-symbols\.svg#world/);
assert.match(index,/class="site-logo-glyph" src="\.\/assets\/escie-emblem\.svg"/);

assert.match(aesthetic,/\.section-drop-meaning/);
assert.match(aesthetic,/\.symbol-montreal-mark/);
assert.match(aesthetic,/\.symbol-music/);
assert.match(aesthetic,/\.symbol-case-files/);
assert.match(aesthetic,/\.symbol-aperture/);


// Dead-icon cleanup (2026-12-28): five unused symbols removed, decisions kept.
for (const dead of ["music-note","feather","photo-negative","film-reel","moon"]) {
  assert(!svg.includes('id="' + dead + '"'), "dead symbol removed: " + dead);
}
// Arrow set completeness and live marks stay.
for (const kept of ["arrow-up","arrow-expand","person","montreal-mark","people","connection"]) {
  assert(svg.includes('id="' + kept + '"'), "kept symbol: " + kept);
}
// Every registry glyph still resolves in the sprite.
for (const match of registry.matchAll(/glyph:"([^"]+)"/g)) {
  assert(svg.includes('id="' + match[1] + '"'), "registry glyph resolves: " + match[1]);
}
// Room mark consolidated to one base definition plus rotate variant.
assert.strictEqual((aesthetic.match(/^\.world-room-mark\{/gm) || []).length, 1, "single .world-room-mark definition");
assert(aesthetic.includes(".world-place-object .world-room-mark{transform:rotate(45deg)}"), "room-mark rotate variant kept");
assert(aesthetic.includes(".world-room-mark:after{"), "room-mark centre dot kept");
// Player, emblem, Pirata, honest empty state preserved.
assert(index.includes("Still in the lab"), "Still in the lab intact");
assert(index.includes("Pirata+One"), "Pirata intact");
assert(index.includes("assets/escie-emblem.svg"), "claw E emblem intact");
// Sealed material stays unnamed in icon surfaces.
const sealedCleanup = new RegExp(["QlwuQVwuTQ==","XGJCQU1cYg==","QlkgQU5ZIE1FQU5T","U0FOQSBTQU5B","UFVNUFk="].map(x => Buffer.from(x, "base64").toString("utf8")).join("|"), "i");
for (const [name, src] of [["index.html", index], ["aesthetic.css", aesthetic], ["escie-symbols.svg", svg], ["data/symbols.js", registry]]) {
  assert(!sealedCleanup.test(src), name + " must not expose the sealed project");
}


// Realistic medallion icons (2026-12-28): all 51 approved medallions wired by
// sprite id (fragment is one id serving category + type, so 50 unique ids),
// split into three lazy sets; SVG sprite stays as fallback, nothing on first paint.
const realisticSets = {
  "icons-category-hero.js": ["people","place","moment","object","art","fragment","proof","body","archives","connection","see-door","hear-door","read-door","meet","go-door","connect-door"],
  "icons-structural.js": ["glass-eye","world","index","theme","montreal-mark","home","now","path","gravity","unknown","music","words","visual","project","case-files","trace","web","aperture","escie","camera","daisy","child-shoe","nightlight","key","empty-chair","vhs"],
  "icons-arrows.js": ["arrow-right","arrow-left","arrow-up","arrow-down","arrow-external","arrow-back","arrow-expand","arrow-nested"]
};
const enhancer = fs.readFileSync(path.join(root, "realistic-icons.js"), "utf8");
const medallionPayloads = [];
let approvedEntries = 0;
for (const [file, ids] of Object.entries(realisticSets)) {
  const src = fs.readFileSync(path.join(root, file), "utf8");
  assert(src.length < 260000, file + " stays a bounded lazy set");
  assert(!index.includes('src="' + file + '"'), file + " not on first paint");
  assert(enhancer.includes('"' + file + '"'), "enhancer lazy-loads " + file);
  for (const id of ids) {
    approvedEntries += 1;
    assert(svg.includes('id="' + id + '"'), "sprite fallback kept for " + id);
    assert(src.includes('m["' + id + '"]="data:image/webp;base64,'), "medallion embedded for " + id);
    medallionPayloads.push(src.split('m["' + id + '"]="data:image/webp;base64,')[1].slice(0, 200));
  }
  assert(!sealedCleanup.test(src), file + " must not expose the sealed project");
}
assert.strictEqual(approvedEntries + 1, 51, "51 approved medallions (fragment id shared)");
assert.strictEqual(new Set(medallionPayloads).size, medallionPayloads.length, "every medallion distinct");
assert(index.includes('src="realistic-icons.js" defer'), "enhancer deferred");
assert(enhancer.includes("IntersectionObserver"), "sets load near use");
assert(enhancer.includes("MutationObserver"), "dynamic world/app icons enhanced");
assert(enhancer.includes('img.alt = ""') && enhancer.includes('aria-hidden'), "medallions decorative, aria preserved");
assert(enhancer.includes("has-realistic-icon"), "swap only after medallion loads");
assert(!enhancer.includes("globe-"), "globe medallions untouched");
assert(aesthetic.includes(".escie-realistic-icon{border-radius:50%"), "medallion styled round");
assert(aesthetic.includes("svg.has-realistic-icon{display:none!important}"), "glyph hidden once medallion live");
assert(!sealedCleanup.test(enhancer), "enhancer must not expose the sealed project");
// Player and globe lanes preserved.
assert(index.includes("player-node.js"), "skull player intact");
assert(index.includes("data-globe-medallion"), "globe medallions intact");

console.log("ESCIE symbol consistency: PASS");

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS symbol-consistency::ok");});
