const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.resolve(__dirname, "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "hero-polish.css"), "utf8");

assert(index.includes('href="hero-polish.css?v=doors1"'), "index must load the cache-busted hero polish layer");
assert(css.includes(".entry-section .entry-inner h1"), "hero identity must have an explicit hierarchy rule");
assert(css.includes(".entry-section .hero-tagline"), "hero tagline must have an explicit hierarchy rule");
assert(css.includes(".entry-section .hero-location"), "hero location must have an explicit hierarchy rule");
assert(css.includes(".entry-section .entry-world-globe"), "held globe infra must keep its hero hierarchy rule");
assert(!index.includes("hero-symbol-door"), "competing hero verb doors removed");
assert(css.includes("min-height:44px"), "hero doors must preserve reachable touch targets");
assert(css.includes("prefers-reduced-motion"), "hero polish must respect reduced motion");
assert(css.includes("var(--escie-font-escie)"), "hero display must use authored ESCIE typography");
assert(css.includes("var(--escie-font-signal)"), "hero signal text must use authored ESCIE typography");

// Blended skyline horizon band above the Fate tabs (approved 2026-12-29):
// cover crop at a legible height, edges melt, no rectangular block.
const loader = fs.readFileSync(path.join(root, "performance-loader.js"), "utf8");
const language = fs.readFileSync(path.join(root, "language.js"), "utf8");
assert(css.includes("height:clamp(148px,40vw,168px)"), "skyline band must keep its approved mobile height");
assert(css.includes("object-fit:cover"), "skyline layers must cover the horizon band");
assert(css.includes("object-position:57% bottom"), "skyline crop must hold downtown + bridge on phone");
assert(css.includes("#000 38%") && css.includes("#000 66%") && css.includes("#000 14%"), "skyline mask must melt top/bottom/sides (38/66/14)");
assert(css.includes("mask-composite:intersect"), "skyline mask must intersect vertical and side fades");
assert(css.includes(".entry-section .hero-skyline-map{width:min(100%,1040px);max-width:100%}"), "skyline map must not overflow its padded container");
assert(index.includes('class="hero-skyline-link" href="#escie" aria-label="ESCIE — Montréal"'), "full skyline band must tap through to ART while WORLD is held");
assert(index.includes('class="entry-world-globe" hidden aria-hidden="true"'), "globe held hidden with the WORLD");
assert(index.indexOf("hero-skyline-map") < index.indexOf("hero-fates"), "skyline band sits above the Fate tabs");
assert(index.indexOf("hero-fates") < index.indexOf('id="entry-social"'), "Fate tabs sit above the icons-only social row");

// Three Fates tabs replace the LISTEN / BOOK buttons.
const fates = index.slice(index.indexOf('class="hero-paths hero-fates"'), index.indexOf('id="entry-social"'));
assert((fates.match(/class="hero-path hero-fate/g) || []).length === 3, "exactly three Fate tabs");
assert(fates.includes('href="#art/visual" aria-label="Watch"') && fates.includes(">WATCH</span>"), "WATCH tab routes to visual art");
assert(fates.includes('href="#art/music" aria-label="Listen"') && fates.includes(">LISTEN</span>"), "LISTEN tab routes to music");
assert(fates.includes('href="mailto:escie.mgmt@gmail.com?subject=ESCIE%20booking%20%2F%20contact" aria-label="Booking"') && fates.includes(">BOOKING</span>"), "BOOKING tab keeps the booking mailto");
assert(!fates.includes("BOOK / CONTACT"), "old BOOK / CONTACT button is gone from the hero");
for (const fate of ["watch", "listen", "booking"]) {
  assert(fates.includes('data-fate="' + fate + '"'), fate + " tab art hook present");
}
assert((fates.match(/loading="lazy"/g) || []).length === 3, "Fate art loads lazily");
assert(css.includes("grid-template-columns:repeat(3,1fr)"), "Fate tabs form one row of three");
assert(css.includes(".entry-section .hero-fate-label") && css.includes("font-size:18px"), "Fate labels keep the 18px Pirata floor");
assert(css.includes("min-height:44px") && css.includes("min-width:44px"), "Fate tabs keep 44px tap targets");

// Embedded WebP payload: lazy via performance-loader, never eager in index.
assert(fs.existsSync(path.join(root, "assets/fates/hero-fates.js")), "embedded Fate payload exists");
const payload = fs.readFileSync(path.join(root, "assets/fates/hero-fates.js"), "utf8");
for (const fate of ["watch", "listen", "booking"]) {
  assert(payload.includes("window.ESCIE_FATES." + fate + ' = "data:image/webp;base64,"'), fate + " art embedded as WebP");
}
assert(loader.includes('load("assets/fates/hero-fates.js?v=fates1")'), "Fate payload lazy-loads cache-busted");
assert(!index.includes("hero-fates.js"), "Fate payload must not block first paint from index");

// Cache-bust chain + translations for the new hero copy.
assert(index.includes('src="language.js?v=world1"'), "language.js cache-busted with the hero chain");
assert(index.includes('src="performance-loader.js?v=perf1"'), "performance-loader cache-busted with the hero chain");
assert(index.includes('src="skyline-atmosphere.js?v=perf1"'), "skyline atmosphere cache-busted with the hero chain");
for (const copy of ['"WATCH":"REGARDER"', '"BOOKING":"RÉSERVER"', '"WATCH":"MIRAR"', '"BOOKING":"RESERVAR"',
                    '"Watch, listen and booking":"Regarder, écouter et réserver"',
                    '"Watch, listen and booking":"Mirar, escuchar y reservar"']) {
  assert(language.includes(copy), "hero translation present: " + copy);
}

console.log("Hero hierarchy contract: PASS");
