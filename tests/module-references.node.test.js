const fs = require("fs");

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script\s+src="([^"]+)"[^>]*><\/script>/g)].map((match) => match[1].split("?")[0]);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const appIndex = scripts.indexOf("app.js");
assert(appIndex >= 0, "app.js must be loaded");
// Hidden-lane data + street graph lazy-load via performance-loader.js
// (option B): providers must exist there, not eagerly in index.html.
// app.js guards every read of these globals until they arrive.
const loader = fs.readFileSync("performance-loader.js", "utf8");
const lazyScripts = [...loader.matchAll(/"([a-z0-9/_-]+\.js)"/gi)].map((m) => m[1]);
for (const src of ["data/clothing.js", "data/merch.js", "data/games.js", "data/world-city.js"]) {
  assert(!scripts.includes(src), src + " must not load eagerly");
  assert(lazyScripts.includes(src), src + " must lazy-load via performance loader");
  assert(fs.existsSync(src), src + " data must be preserved");
}

// Held-section scripts load only in local preview (held-gate.js);
// their globals are guarded reads on the public host, like lazy ones.
const gatedScripts = [...html.matchAll(/writeHeldScripts\(\[([^\]]+)\]\)/g)]
  .flatMap((m) => [...m[1].matchAll(/"([^"]+\.js)(?:\?[^"]*)?"/g)].map((x) => x[1]));
for (const src of gatedScripts) {
  assert(!scripts.includes(src), src + " must not load eagerly on the public host");
  assert(fs.existsSync(src), src + " held infrastructure must be preserved");
}

const providers = new Map();

[...html.matchAll(/(?:window|root)\.(ESCIE_[A-Z0-9_]+)\s*=/g)].forEach((match) => {
  providers.set(match[1], { src: "index.html:inline", index: -1 });
});

const lazyProviders = new Set();
gatedScripts.concat(lazyScripts).forEach((src) => {
  if (!fs.existsSync(src)) return;
  const content = fs.readFileSync(src, "utf8");
  [...content.matchAll(/(?:window|root)\.(ESCIE_[A-Z0-9_]+)\s*=/g)].forEach((m) => lazyProviders.add(m[1]));
});

scripts.forEach((src, index) => {
  const content = fs.readFileSync(src, "utf8");
  const exports = [
    ...[...content.matchAll(/(?:window|root)\.(ESCIE_[A-Z0-9_]+)\s*=/g)].map((match) => match[1]),
    ...[...content.matchAll(/(?:^|\n)\s*(?:function\s+|(?:const|let|var)\s+)(normalizeEscieSocial|auditEscieSocial|normalizeEscieVisuals|auditEscieVisuals)\b/g)].map((match) => match[1])
  ];

  exports.forEach((name) => {
    if (!providers.has(name)) {
      providers.set(name, { src, index });
    }
  });
});

// Lazy image payloads: app.js declares data-lazy-image-file and loads the
// script on demand; the payload file must exist and define its global.
const appForLazy = fs.readFileSync("app.js", "utf8");
[...appForLazy.matchAll(/data-lazy-image-file="([^"]+)"/g)].forEach((match) => {
  const src = match[1];
  assert(fs.existsSync(src), "lazy image payload missing: " + src);
  const content = fs.readFileSync(src, "utf8");
  [...content.matchAll(/(?:window|root)\.(ESCIE_[A-Z0-9_]+)\s*=/g)].forEach((m) => {
    if (!providers.has(m[1])) providers.set(m[1], { src, index: -1 });
  });
});

const app = fs.readFileSync("app.js", "utf8");
const referenced = new Set([
  ...[...app.matchAll(/getGlobal\("([^"]+)"/g)].map((match) => match[1]),
  ...[...app.matchAll(/window\.(ESCIE_[A-Z0-9_]+)/g)].map((match) => match[1])
]);

const internal = new Set([
  "ESCIE_RUNTIME",
  "ESCIE_TEST_RUNNER"
]);

const missing = [];
const late = [];

referenced.forEach((name) => {
  if (internal.has(name)) return;

  const provider = providers.get(name);

  if (!provider && lazyProviders.has(name)) return; // lazy, guarded reads

  if (!provider) {
    missing.push(name);
    return;
  }

  if (name === "ESCIE_GAME_REGISTRY" && provider.index >= appIndex) {
    late.push(name + " <- " + provider.src);
    return;
  }

  if (provider.index >= appIndex) {
    late.push(name + " <- " + provider.src);
  }
});

assert(missing.length === 0, "app.js references globals with no loaded provider: " + missing.join(", "));
assert(late.length === 0, "app.js references globals loaded after app.js: " + late.join(", "));

console.log("ESCIE app module-reference contracts OK");
