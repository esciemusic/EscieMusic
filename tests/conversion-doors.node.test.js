const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

// Conversion without content: every empty landing and skull child keeps
// a real door out (follow / notify by mail), press uses cleared facts
// only, and booking copy never claims success it did not get.
test("empty landings offer follow and notify-by-mail, no fake capture", () => {
  const app = read("app.js");
  assert.match(app, /function followDoorMarkup\(\)/);
  assert.match(app, /instagram\.com\/officialescie/);
  assert.match(app, /data-notify-door/);
  assert.match(app, /mailto:escie\.mgmt@gmail\.com\?subject=ESCIE%20notify%20me/);
});

test("press door carries cleared facts only", () => {
  const app = read("app.js");
  assert.match(app, /data-press-door/);
  assert.match(app, /PRESS \/ BOOKING/);
  assert.match(app, /Montréal rapper, FR\/EN\. A good person\. I\\'m just not nice\./);
  assert.match(app, /mailto:escie\.mgmt@gmail\.com\?subject=ESCIE%20press%20%2F%20booking/);
  assert.match(app, /@officialescie/);
});

test("booking copy reports failure honestly", () => {
  const app = read("app.js");
  assert.match(app, /COPY FAILED/);
  assert.doesNotMatch(app, /writeText\("escie\.mgmt@gmail\.com"\)\.then\(done, done\)/);
});

test("skull children keep a follow door out of the silence", () => {
  for (const f of ["player-node.js", "video-node.js"]) {
    const src = read(f);
    assert.match(src, /class="skull-door-out" href="https:\/\/www\.instagram\.com\/officialescie"/, f);
  }
  assert.match(read("hero-polish.css"), /\.skull-door-out\{/);
});

test("new conversion copy exists in FR and ES", () => {
  const lang = read("language.js");
  for (const s of ["ME PRÉVENIR", "PRESSE / RÉSERVATION", "AVÍSAME", "PRENSA / RESERVAS"]) {
    assert.ok(lang.includes(s), s);
  }
});
