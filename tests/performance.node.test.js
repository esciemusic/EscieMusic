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
  assert(loaderPerf.includes('"' + src + '"'), src + " must lazy-load via performance loader");
}
assert(indexPerf.includes('<script src="performance-loader.js" defer></script>'), "performance loader must load");
assert(loaderPerf.includes("IntersectionObserver"), "lazy sections must observe proximity");
assert(loaderPerf.includes("requestIdleCallback"), "background must load on idle");
for (const css of ["trace.css","glass-eye-polish.css","page-rhythm.css"]) {
  assert(indexPerf.includes('rel="preload" as="style" href="' + css + '"'), css + " must not block rendering");
}
const eagerScripts = [...indexPerf.matchAll(/<script\s+src="([^"]+)"[^>]*><\/script>/g)].map((m) => m[1]);
let eagerBytes = Buffer.byteLength(indexPerf, "utf8");
for (const src of eagerScripts) eagerBytes += fsPerf.statSync(src).size;
for (const m of indexPerf.matchAll(/<link rel="stylesheet" href="([^"]+\.css)">/g)) eagerBytes += fsPerf.statSync(m[1]).size;
assert(eagerBytes < 1300000, "eager first-viewport payload budget exceeded: " + eagerBytes);
for (const set of ["icons-category-hero.js","icons-structural.js","icons-arrows.js","globe-medallions.js"]) {
  assert(fsPerf.statSync(set).size < 140000, set + " medallion payload must stay resized");
}
assert(indexPerf.includes("Still in the lab"), "Still in the lab intact");
assert(indexPerf.includes("Pirata+One"), "Pirata intact");
console.log("performance C guards: PASS eagerBytes=" + eagerBytes);

process.on("exit",code=>{if(code===0)console.log("::notice title=PASS performance::ok");});
