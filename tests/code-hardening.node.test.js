// Code-hardening guards (slice 5): held-script loading, sanitizer,
// share card, preview sinks, and the manual workflow packet staying
// in sync with what CI actually wires. Neutral labels only.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const gate = require("../held-gate.js");
const sanitize = require("../security/sanitize.js");

test("held scripts load by DOM insertion, never document.write", () => {
  const source = read("held-gate.js");
  assert.doesNotMatch(source, /\.document\.write\s*\(/);
  assert.match(source, /createElement\("script"\)/);
  // async=false keeps held scripts in the in-order execution queue
  // with the deferred public scripts around the call site.
  assert.match(source, /script\.async = false/);
  // In Node there is no local preview, so nothing is inserted.
  assert.equal(gate.writeHeldScripts(["data/people.js"]), false);
});

test("held script paths are same-origin relative .js only", () => {
  for (const ok of ["data/people.js", "data/locations.js?v=world1",
                    "world-engine.js?v=world1", "entry-globe.js"]) {
    assert.equal(gate.isSafeHeldSrc(ok), true, ok);
  }
  for (const bad of ["../secret.js", "data/../../secret.js",
                     "/absolute.js", "//evil.example/x.js",
                     "https://evil.example/x.js", "data/x.js?next=1",
                     "data/x.css", "data/x.js ", "", null, 42]) {
    assert.equal(gate.isSafeHeldSrc(bad), false, String(bad));
  }
});

test("sanitizer escapes text and rejects unsafe URLs", () => {
  assert.equal(sanitize.escapeHTML(null), "");
  assert.equal(sanitize.escapeHTML(undefined), "");
  assert.equal(sanitize.escapeHTML('<a href="x">'), "&lt;a href=&quot;x&quot;&gt;");
  assert.equal(sanitize.safeUrl("javascript:alert(1)"), "");
  assert.equal(sanitize.safeUrl("data:text/html,<script>"), "");
  assert.equal(sanitize.safeUrl("//evil.example/x"), "");
  assert.equal(sanitize.safeUrl("https://example.com/x"), "https://example.com/x");
  assert.equal(sanitize.safeUrl("assets/escie-emblem.svg"), "assets/escie-emblem.svg");
  assert.equal(sanitize.safeUrl("#art/music"), "#art/music");
  assert.equal(sanitize.safeUrl(""), "");
});

test("share card never claims a large raster card for an SVG image", () => {
  const meta = read("share-meta.js");
  // The upgrade is keyed to the actually-referenced og:image type.
  assert.match(meta, /summary_large_image/);
  assert.match(meta, /png\|jpe\?g/);
  assert.match(meta, /raster \? "summary_large_image" : "summary"/);
  // No reference to a share image that is not in the repo.
  assert.doesNotMatch(meta, /escie-share-card/);
  const index = read("index.html");
  const og = index.match(/property="og:image" content="[^"]*\/([^"/]+)"/);
  assert.ok(og, "og:image present");
  assert.ok(fs.existsSync(path.join(root, "assets", og[1])),
    "referenced og:image exists in repo: " + og[1]);
  if (/\.svg$/i.test(og[1])) {
    assert.match(index, /name="twitter:card" content="summary"/,
      "SVG share image keeps the summary card");
  }
});

test("preview fixtures escape titles; banner is built as DOM text", () => {
  const preview = read("preview-mode.js");
  assert.match(preview, /escText\(title\)/);
  assert.match(preview, /bannerExit\.href = loc\.pathname/);
  assert.doesNotMatch(preview, /banner\.innerHTML/);
  assert.doesNotMatch(preview, /loc\.pathname \+ '">Exit preview/);
});

// Allowed innerHTML sinks, by file. Static-literal markup and
// escaped interpolation only; visitor/approved-row fields must go
// through an escaper. Raising a count here needs the same review.
const INNER_HTML_BUDGET = {
  "held-gate.js": 0,
  "share-meta.js": 0,
  "security/sanitize.js": 0,
  "data/social.js": 0,
  "preview-mode.js": 1 // fixture shell; title escaped, body is a static literal
};

test("innerHTML stays inside the allowed-sink budget", () => {
  for (const [file, budget] of Object.entries(INNER_HTML_BUDGET)) {
    const count = (read(file).match(/\.innerHTML\s*=/g) || []).length;
    assert.ok(count <= budget, file + " innerHTML sinks: " + count + " > " + budget);
    assert.doesNotMatch(read(file), /\beval\s*\(|new Function\s*\(/,
      file + " must not eval");
  }
});

test("approved visitor rows render escaped, media https-only", () => {
  const app = read("app.js");
  assert.match(app, /esc\(row\.display_name/);
  assert.match(app, /esc\(row\.body\)/);
  assert.match(app, /esc\(row\.location_label\)/);
  assert.match(app, /safeMedia=\/\^https:/);
  // Submission status is text, never markup.
  assert.match(app, /status\.textContent=p\.received/);
});

test("manual packet lists every test CI does not wire yet", () => {
  const packet = read("docs/manual-hardening-packet.md");
  assert.match(packet, /NOT FIXED until pasted/);
  assert.match(packet, /path: _site/);
  const contracts = read(".github/workflows/contracts.yml");
  const wired = new Set(
    [...contracts.matchAll(/"([^"]+\.node\.test\.js)"/g)].map((m) => m[1]));
  const all = fs.readdirSync(path.join(root, "tests"))
    .filter((name) => name.endsWith(".node.test.js"));
  const unwired = all.filter((name) => !wired.has(name));
  for (const name of unwired) {
    assert.ok(packet.includes('"' + name + '"'),
      "packet must list unwired test " + name);
  }
});
