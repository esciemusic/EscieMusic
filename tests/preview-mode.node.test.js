const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const preview = require("../preview-mode.js");

const loc = (protocol, hostname, search) => ({ protocol, hostname, search });

test("preview activates only on localhost / 127.0.0.1 / file with ?preview=full", () => {
  assert.equal(preview.isLocalPreview(loc("http:", "localhost", "?preview=full")), true);
  assert.equal(preview.isLocalPreview(loc("http:", "127.0.0.1", "?preview=full")), true);
  assert.equal(preview.isLocalPreview(loc("http:", "[::1]", "?preview=full")), true);
  assert.equal(preview.isLocalPreview(loc("file:", "", "?preview=full")), true);
  assert.equal(preview.isLocalPreview(loc("http:", "localhost", "")), false);
  assert.equal(preview.isLocalPreview(loc("http:", "localhost", "?preview=partial")), false);
  assert.equal(preview.isLocalPreview(loc("file:", "", "")), false);
});

test("public hostname ignores and strips the preview param, fail-closed", () => {
  const pub = loc("https:", "esciemusic.github.io", "?preview=full");
  assert.equal(preview.isLocalPreview(pub), false);
  assert.equal(preview.shouldStripPreview(pub), true);
  assert.equal(preview.isLocalPreview(loc("https:", "localhost.evil.example", "?preview=full")), false);
  assert.equal(preview.isLocalPreview(loc("https:", "evil-localhost.example", "?preview=full")), false);
  assert.equal(preview.shouldStripPreview(loc("http:", "localhost", "?preview=full")), false);
  assert.equal(preview.shouldStripPreview(loc("https:", "esciemusic.github.io", "")), false);
});

test("static public HTML keeps every unapproved section hidden", () => {
  const html = read("index.html");
  for (const id of ["world", "trace", "archives", "investigation", "glass-eye"]) {
    assert.match(html, new RegExp('<section id="' + id + '"[^>]*hidden'), id + " hidden in shipped HTML");
  }
  assert.match(html, /id="art-tab-words"[^>]*hidden/);
  assert.match(html, /id="art-tab-projects"[^>]*hidden/);
  assert.doesNotMatch(html, /PREVIEW FAKE/);
  assert.doesNotMatch(html, /data-preview-fixture/);
});

test("fake drop is preview-only: never in shipped release data", () => {
  const runtime = read("data/release-runtime.js");
  assert.doesNotMatch(runtime, /PREVIEW FAKE|preview-fake/);
  const source = read("preview-mode.js");
  // Guard runs before any fixture/drop code, and fixtures are labelled.
  assert.ok(source.indexOf("if (!isLocalPreview(loc))") < source.indexOf("FAKE_DROP"),
    "localhost guard precedes fake drop definition");
  assert.match(source, /PREVIEW FAKE — NOT PUBLIC, NOT A RELEASE/);
  assert.match(source, /PREVIEW — LOCAL ONLY/);
});

test("preview script is wired before the skull players it feeds", () => {
  const html = read("index.html");
  const at = (needle) => html.indexOf(needle);
  assert.ok(at("drop-projection.js") < at("preview-mode.js"), "after drop projection");
  assert.ok(at("preview-mode.js") < at("player-node.js"), "before audio skull");
  assert.ok(at("preview-mode.js") < at("video-node.js"), "before video skull");
  assert.match(html, /preview-mode\.css/);
});

test("preview source carries no sealed or private material markers", () => {
  // Deliberately generic: this test must not embed the private lines
  // it guards against. Exact-phrase absence is checked locally
  // against the private blueprint before shipping.
  const source = read("preview-mode.js") + read("preview-mode.css");
  assert.doesNotMatch(source, /sealed (album|track)|unreleased (album|track) title/i);
  assert.doesNotMatch(source, /bandana (means|meaning is|stands for)/i);
  assert.match(source, /Hint only/);
});
