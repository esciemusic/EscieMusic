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

console.log("visual atmosphere contract: PASS");
