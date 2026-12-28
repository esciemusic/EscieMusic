const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const player = fs.readFileSync(path.join(root, "player-node.js"), "utf8");
const skull = fs.readFileSync(path.join(root, "player-skull.js"), "utf8");
const css = fs.readFileSync(path.join(root, "atmosphere.css"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

// Skull image is lazy: not in first paint, loaded by the player itself.
assert(!index.includes("player-skull.js"), "skull image must not load in first paint");
assert(player.includes('s.src="player-skull.js"'), "player lazy-loads the skull image");
assert(skull.includes("data:image/webp;base64,"), "skull is an embedded WebP");
assert(skull.length < 260000, "skull image stays under the lazy size cap");

// Controls on the plinth, eyes purely visual.
for (const label of ["Close player", "Previous track", "Next track", "Expand player"]) {
  assert(player.includes('aria-label="' + label + '"'), label + " control present");
}
assert(player.includes('aria-pressed'), "play toggle exposes pressed state");
assert(player.includes('class="player-eye left" aria-hidden="true"'), "left eye is visual only");
assert(player.includes('class="player-eye right" aria-hidden="true"'), "right eye is visual only");
assert(!/⏮|⏭|⏸/.test(player), "no unicode emoji controls remain");

// Track slab honest: Still in the lab, no fake progress.
assert(player.includes("Still in the lab"), "empty track state stays honest");
assert(player.includes("player-slab"), "track list slab present");
assert(css.includes(".player-teeth i{display:block;height:100%;width:0"), "teeth progress starts at zero");
assert(css.includes(".player-node .player-bar i{width:0}"), "no fake starting progress");

// Eye sky: slow animation, paused offscreen/hidden, reduced motion off.
assert(css.includes("player-eye-drift"), "eye smoke drift animation present");
assert(css.includes(".player-node.eyes-paused .player-eye-layer{animation-play-state:paused}"), "eyes pause offscreen");
assert(player.includes("IntersectionObserver"), "offscreen pause wired");
assert(player.includes("visibilitychange"), "hidden-tab pause wired");
assert(css.includes("@media (prefers-reduced-motion:reduce){.player-eye-layer{animation:none!important}}"), "reduced motion stops eye sky");

// Tap targets at least 44px.
assert(css.includes(".player-plinth button{min-width:44px;min-height:44px"), "plinth tap targets at least 44px");
assert(css.includes(".player-track{display:flex;gap:10px;align-items:center;width:100%;min-height:44px"), "track rows at least 44px");

// Sealed material stays unnamed in player surfaces.
const sealed = new RegExp(["QlwuQVwuTQ==", "XGJCQU1cYg==", "QlkgQU5ZIE1FQU5T", "U0FOQSBTQU5B", "UFVNUFk="].map(s => Buffer.from(s, "base64").toString("utf8")).join("|"), "i");
for (const [name, src] of [["player-node.js", player], ["player-skull.js", skull], ["atmosphere.css", css]]) {
  assert(!sealed.test(src), name + " must not expose the sealed project");
}
console.log("skull-player guards pass");
