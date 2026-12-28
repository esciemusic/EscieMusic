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
assert.ok(index.indexOf('<link rel="stylesheet" href="atmosphere.css">') > index.indexOf('<link rel="stylesheet" href="entry-globe.css">'), "main atmosphere stylesheet must load after visual layers");
assert.ok(worldIndex.indexOf('<link rel="stylesheet" href="../atmosphere.css">') > worldIndex.indexOf('<link rel="stylesheet" href="game-shell.css">'), "World atmosphere stylesheet must load after World visual layers");


// Skull-moon site background (2026-12-28): approved background B wired in.
const siteBackground = fs.readFileSync("site-background.js", "utf8");
assert.match(siteBackground, /skull moon over ghost Montreal skyline/, "skull-moon background present");
assert.match(siteBackground, /data:image\/webp;base64,/, "background embedded as WebP");
assert.match(siteBackground, /--escie-bg/, "background sets the shared variable");
assert.ok(Buffer.byteLength(siteBackground, "utf8") < 90000, "background script stays under size cap");
assert.ok(index.includes('<script src="site-background.js" defer></script>'), "background script loads on home");
assert.match(atmosphere, /linear-gradient\(180deg,rgba\(3,3,6,\.48\),rgba\(3,3,6,\.34\) 45%,rgba\(3,3,6,\.62\)\)/, "readability overlay kept");
assert.match(atmosphere, /var\(--escie-bg,none\) center top\/cover no-repeat/, "moon anchored top, cover");
assert.ok(index.includes("Still in the lab"), "Still in the lab intact");
assert.ok(index.includes("Pirata+One"), "Pirata intact");
const sealedBackground = new RegExp(["QlwuQVwuTQ==","XGJCQU1cYg==","QlkgQU5ZIE1FQU5T","U0FOQSBTQU5B","UFVNUFk="].map(x => Buffer.from(x, "base64").toString("utf8")).join("|"), "i");
for (const [name, src] of [["index.html", index], ["atmosphere.css", atmosphere], ["site-background.js", siteBackground]]) {
  assert(!sealedBackground.test(src), name + " must not expose the sealed project");
}

console.log("visual atmosphere contract: PASS");
