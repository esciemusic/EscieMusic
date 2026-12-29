const assert = require("node:assert/strict");
const fs = require("node:fs");

const atmosphere = fs.readFileSync("atmosphere.css", "utf8");
const index = fs.readFileSync("index.html", "utf8");
const worldIndex = fs.readFileSync("world/index.html", "utf8");

assert.match(atmosphere, /--escie-atmo-blue:#2f80ff/, "canonical atmosphere blue must exist");
assert.match(atmosphere, /--escie-atmo-purple:#6f3faf/, "canonical atmosphere purple must exist");
assert.match(atmosphere, /--escie-atmo-gradient:/, "shared atmosphere gradient must exist");
assert.match(atmosphere, /body\[data-time="dawn"\] \.sky/, "dawn must use the shared atmosphere family");
assert.match(atmosphere, /body\[data-time="day"\] \.sky/, "day must use the shared atmosphere family");
assert.match(atmosphere, /body\[data-time="golden"\] \.sky/, "golden must use the shared atmosphere family");
assert.match(atmosphere, /body\[data-time="dusk"\] \.sky/, "dusk must use the shared atmosphere family");
assert.match(atmosphere, /body\[data-time="night"\] \.sky/, "night must use the shared atmosphere family");
assert.match(atmosphere, /entry-world-globe \.world-globe/, "entry globe must inherit the atmosphere");
assert.match(atmosphere, /body\.escie-world-page \.world-shell/, "World must inherit the atmosphere");
assert.match(atmosphere, /#glass-eye/, "Glass Eye must inherit the atmosphere");
assert.ok(index.search(/<link rel="stylesheet" href="atmosphere\.css(\?v=[^"]+)?">/) > index.indexOf('<link rel="stylesheet" href="entry-globe.css">'), "main atmosphere stylesheet must load after visual layers");
assert.ok(worldIndex.indexOf('<link rel="stylesheet" href="../atmosphere.css">') > worldIndex.indexOf('<link rel="stylesheet" href="game-shell.css">'), "World atmosphere stylesheet must load after World visual layers");


// Skull-moon site background (2026-12-28): approved background B wired in.
const siteBackground = fs.readFileSync("site-background.js", "utf8");
assert.match(siteBackground, /skull moon over ghost Montreal skyline/, "skull-moon background present");
assert.match(siteBackground, /data:image\/webp;base64,/, "background embedded as WebP");
assert.match(siteBackground, /--escie-bg/, "background sets the shared variable");
assert.ok(Buffer.byteLength(siteBackground, "utf8") < 90000, "background script stays under size cap");
assert.ok(/<script src="performance-loader\.js(\?v=[^"]+)?" defer><\/script>/.test(index), "background loads lazily via performance loader");
assert.ok(!index.includes('<script src="site-background.js"'), "background image script must not block first paint");
assert.match(atmosphere, /linear-gradient\(180deg,rgba\(3,3,6,\.26\),rgba\(3,3,6,\.16\) 45%,rgba\(3,3,6,\.38\)\)/, "D-polish overlay ceiling kept so the background shows");
assert.match(atmosphere, /var\(--escie-bg,none\) center top\/cover no-repeat/, "moon anchored top, cover");
assert.ok(index.includes("Still in the lab"), "Still in the lab intact");
assert.ok(index.includes("Pirata+One"), "Pirata intact");
const sealedBackground = new RegExp(["QlwuQVwuTQ==","XGJCQU1cYg==","QlkgQU5ZIE1FQU5T","U0FOQSBTQU5B","UFVNUFk="].map(x => Buffer.from(x, "base64").toString("utf8")).join("|"), "i");
for (const [name, src] of [["index.html", index], ["atmosphere.css", atmosphere], ["site-background.js", siteBackground]]) {
  assert(!sealedBackground.test(src), name + " must not expose the sealed project");
}

console.log("visual atmosphere contract: PASS");

// Mobile break fix A (2026-12-28): medallion cap, Glass, WORLD atlas, player.
const aestheticFix = fs.readFileSync("aesthetic.css", "utf8");
assert.match(aestheticFix, /\.section-visual \.escie-realistic-icon\{width:72px;height:72px;max-width:72px/, "section medallions capped at 72px");
assert.match(aestheticFix, /\.glass-eye-section \.glass-aperture \.escie-realistic-icon\{width:auto;height:100%/, "glass aperture medallion cannot overlap headline");
assert.match(aestheticFix, /\.glass-eye-section \.glass-core-line\{display:none\}/, "duplicate Glass lede hidden");
assert.match(aestheticFix, /input\[type="file"\]::file-selector-button\{min-height:44px/, "file button styled, 44px");
assert.match(aestheticFix, /\.world-atlas-field\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/, "world atlas mobile grid, no overlap");
assert.match(aestheticFix, /\.world-atlas-home\{position:relative;left:auto;top:auto;transform:none;grid-column:1\/-1/, "atlas home in flow on mobile");
const resetCss = fs.readFileSync("visual-language-reset.css", "utf8");
assert.match(resetCss, /body\{padding-bottom:calc\(96px \+ env\(safe-area-inset-bottom\)\)\}/, "player occlusion padding with safe area");
assert.match(resetCss, /\.section-visual:has\(\.section-photo\) > :not\(\.section-photo\)\{display:none!important\}/, "medallions off section photos, no ARCHIVES double");
assert.match(resetCss, /\.glass-aperture\{width:64px;height:64px/, "Glass medallion shrunk off the headline");
const playerNode = fs.readFileSync("player-node.js", "utf8");
assert.match(playerNode, /innerHeight-SKULL_H-46/, "player default sits above bottom content");
console.log("mobile break fix A guards: PASS");
