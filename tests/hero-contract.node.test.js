const fs = require("fs");
const assert = require("assert");
const html = fs.readFileSync("index.html", "utf8");

// Doubled-doors pass: Fates + skyline + icons are the hero doors; the old
// competing verb row is gone so one destination has one hero door.
assert(!html.includes("hero-symbol-door"), "competing hero verb doors removed");
for (const verb of ["SEE", "HEAR", "READ", "MEET", "CONNECT"]) {
  assert(!html.includes("<span>" + verb + "</span>"), verb + " verb door removed");
}
assert.match(html, /class="hero-skyline-link" href="#escie"/, "skyline lands on ART while WORLD is held");
assert.doesNotMatch(html, /href="#world-node=/, "no visible door into the held WORLD");
assert.match(html, /<p id="entry-location" class="hero-location">MONTRÉAL, QUÉBEC, CANADA<\/p>/, "location line is text only");
assert.match(html, /class="hero-scroll-cue" href="#art" aria-label="Scroll to ART"/, "scroll cue lands on a visible room, not held WORLD");
assert.match(html, /class="entry-world-globe" hidden aria-hidden="true"/, "globe held hidden with the WORLD");
assert.match(html, /id="hero-now-node"[^>]*hidden/, "NOW node hidden until first entry");
console.log("ESCIE HERO DOORS CONTRACT: PASS");
