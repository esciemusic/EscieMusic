const fs = require("fs");
const assert = require("assert");
const html = fs.readFileSync("index.html", "utf8");

// Doubled-doors pass: Fates + skyline + icons are the hero doors; the old
// competing verb row is gone so one destination has one hero door.
assert(!html.includes("hero-symbol-door"), "competing hero verb doors removed");
for (const verb of ["SEE", "HEAR", "READ", "MEET", "CONNECT"]) {
  assert(!html.includes("<span>" + verb + "</span>"), verb + " verb door removed");
}
assert.match(html, /class="hero-skyline-link" href="#world-node=world-montreal"/, "skyline is the Montréal door");
assert.match(html, /<p id="entry-location" class="hero-location">MONTRÉAL, QUÉBEC, CANADA<\/p>/, "location line is text only");
assert.match(html, /class="hero-scroll-cue" href="#world"/, "scroll cue lands on a populated room");
assert.match(html, /id="hero-now-node"[^>]*hidden/, "NOW node hidden until first entry");
console.log("ESCIE HERO DOORS CONTRACT: PASS");
