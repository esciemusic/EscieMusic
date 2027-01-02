const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

// Slice 3: skull players stay inside the viewport, close is always
// reachable, and the empty state is honest (lab + notify, no fake
// player chrome or times) until an approved drop exists.
test("both skulls offer notify-by-mail in the lab state", () => {
  for (const f of ["player-node.js", "video-node.js"]) {
    const src = read(f);
    assert.match(src, /class="skull-notify" href="mailto:escie\.mgmt@gmail\.com\?subject=ESCIE%20notify%20me"/, f);
    assert.match(src, /class="skull-lab-msg">Still in the lab</, f);
    assert.match(src, /classList\.remove\("is-lab"\)/, f);
  }
});

test("audio panel is capped, closable, and hides fake lab chrome", () => {
  const css = read("visual-language-reset.css");
  assert.match(css, /\.player-node:not\(\.closed\)\{[^}]*max-height:calc\(100dvh - 24px\)/);
  assert.match(css, /\.player-node:not\(\.closed\) \.player-close-x\{[^}]*position:sticky/);
  assert.match(css, /\.player-node\.is-lab \.player-controls/);
  assert.match(css, /\.player-node\.is-lab \.player-times/);
  assert.match(read("player-node.js"), /data-a="close" aria-label="Close player"/);
});

test("video panel reserves room below the stage so close stays on screen", () => {
  const css = read("visual-language-reset.css");
  assert.match(css, /\.video-node\.expanded\{[^}]*max-height:calc\(100dvh - 24px\)[^}]*padding:8px 8px 176px/);
  assert.match(css, /\.video-node\.expanded \.video-jaw-controls\{top:calc\(100% \+ 42px\)/);
  assert.match(css, /\.video-node\.is-lab \[data-v="play"\]/);
  assert.doesNotMatch(css.slice(css.indexOf("Slice 3 skull players")), /top:calc\(111\.1%/);
});

test("parent pair folds on outside tap and stays clamped", () => {
  const src = read("parent-skull.js");
  assert.match(src, /closest\("\.parent-skull,\.player-node,\.video-node"\)/);
  assert.match(src, /minY=open\?236:64/);
});
