const perf=require("../core/performance.js");
const manifest=require("../data/file-manifest.js");
function assert(v,m){if(!v)throw new Error(m);}
assert(perf.validate().ok,"Performance budget must validate");
assert(manifest.contracts.includes("core/performance.js"),"performance runtime must be registered");
assert(perf.budgets.GAME_FRAME_MS<=16.7,"game frame budget must target 60fps");
assert(perf.budgets.GAME_ENVIRONMENT_MS>=50,"environment work must be throttled below frame frequency");
console.log("ESCIE performance contract OK");

// Performance C (2026-12-28): heavy embedded-image scripts lazy-load near
// their section; first-viewport budget is guarded, visuals unchanged.
const fsPerf = require("node:fs");
const indexPerf = fsPerf.readFileSync("index.html", "utf8");
const loaderPerf = fsPerf.readFileSync("performance-loader.js", "utf8");
const lazyScripts = ["site-background.js","now-clock.js","section-art.js","section-world.js","section-trace.js","section-archives.js","section-casefiles.js","section-glasseye.js","section-escie.js","globe-photo.js"];
for (const src of lazyScripts) {
  assert(!indexPerf.includes('<script src="' + src + '"'), src + " must not load eagerly");
  assert(loaderPerf.includes('"' + src + '"') || loaderPerf.includes('"' + src + '?v='), src + " must lazy-load via performance loader");
}
assert(/<script src="performance-loader\.js(\?v=[^"]+)?" defer><\/script>/.test(indexPerf), "performance loader must load");
assert(loaderPerf.includes("IntersectionObserver"), "lazy sections must observe proximity");
assert(loaderPerf.includes("requestIdleCallback"), "background must load on idle");
for (const css of ["trace.css","glass-eye-polish.css","page-rhythm.css"]) {
  assert(indexPerf.includes('rel="preload" as="style" href="' + css + '"'), css + " must not block rendering");
}
const eagerScripts = [...indexPerf.matchAll(/<script\s+src="([^"]+)"[^>]*><\/script>/g)].map((m) => m[1].split("?")[0]);
let eagerBytes = Buffer.byteLength(indexPerf, "utf8");
for (const src of eagerScripts) eagerBytes += fsPerf.statSync(src).size;
for (const m of indexPerf.matchAll(/<link rel="stylesheet" href="([^"]+\.css)(\?v=[^"]+)?">/g)) eagerBytes += fsPerf.statSync(m[1]).size;
assert(eagerBytes < 1300000, "eager first-viewport payload budget exceeded: " + eagerBytes);
for (const set of ["icons-category-hero.js","icons-structural.js","icons-arrows.js","globe-medallions.js"]) {
  assert(fsPerf.statSync(set).size < 140000, set + " medallion payload must stay resized");
}
assert(indexPerf.includes("Still in the lab"), "Still in the lab intact");
assert(indexPerf.includes("Pirata+One"), "Pirata intact");
assert(loaderPerf.includes("?r=1") && loaderPerf.includes("&r=1"), "lazy loader retries once cache-busted");
const skylinePerf = fsPerf.readFileSync("skyline-atmosphere.js", "utf8");
assert(skylinePerf.includes("?r=1"), "skyline layer retries once cache-busted");
for (const big of ["language.js?v=fix10", "app.js?v=fix10"]) {
  assert(indexPerf.includes('<link rel="preload" as="script" href="' + big + '">'), big + " preloads ahead of the deferred chain");
  assert(indexPerf.includes('<script src="' + big + '" defer></script>'), big + " preload matches its script tag exactly");
}
// Held engine: never preloaded or tagged on the public host; it loads
// only through the local-preview gate, in its original position.
assert(!indexPerf.includes('<link rel="preload" as="script" href="world-engine.js'), "held engine must not preload publicly");
assert(!indexPerf.includes('<script src="world-engine.js'), "held engine must not load eagerly");
assert(indexPerf.includes('writeHeldScripts(["world-engine.js?v=world1"])'), "held engine loads via the local-preview gate");
console.log("performance C guards: PASS eagerBytes=" + eagerBytes);
