// Hidden lane (2026-12-28): option B lazy-load, held districts off the
// strip, share-target guard, ART/NOW night grade. Data preserved; the
// files stay publicly fetchable at their URLs (B is not privacy).
const fs = require("node:fs");
const test = require("node:test");
const assert = require("node:assert/strict");

const index = fs.readFileSync("index.html", "utf8");
const loader = fs.readFileSync("performance-loader.js", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const world = fs.readFileSync("world-engine.js", "utf8");

test("clothing/merch/games/world-city are not eager, data preserved", () => {
  for (const src of ["data/clothing.js", "data/merch.js", "data/games.js", "data/world-city.js"]) {
    assert(!index.includes('<script src="' + src + '"'), src + " eager");
    assert(loader.includes('"' + src + '"'), src + " not in lazy loader");
    assert(fs.statSync(src).size > 0, src + " data must be preserved");
  }
  // Hidden data only loads when a container exists / on explicit call.
  assert(loader.includes("ESCIE_LOAD_HIDDEN_DATA"));
  assert(loader.includes("#clothing-container,#merch-container"));
  assert(app.includes("escie:hidden-data-loaded"), "app re-renders on arrival");
  // Street graph loads near #world / deep link and re-resolves hash.
  assert(loader.includes("escie:world-city-loaded"));
  assert(world.includes("escie:world-city-loaded"));
  // Renderers still guard missing globals/containers (no fake release).
  assert(app.includes('getGlobal("ESCIE_CLOTHING",[])'));
  assert(app.includes('getGlobal("ESCIE_MERCH",{})'));
});

test("held districts hidden from strip, data kept", () => {
  assert(app.includes('OPEN_DISTRICTS=["PARC-EXTENSION","MILE END","ROSEMONT"]'));
  const city = fs.readFileSync("data/world-city.js", "utf8");
  for (const held of ["PLATEAU", "DOWNTOWN", "OLD MONTREAL", "SAINT-HENRI", "VERDUN"]) {
    assert(city.includes('"' + held + '"'), held + " data must be kept");
  }
  assert(!/OPEN_DISTRICTS=\[[^\]]*(PLATEAU|OLD MONTREAL|SAINT-HENRI|VERDUN)/.test(app));
});

test("share metadata targets exist (SVG kept; PNG is a manual blocker)", () => {
  // PNG share card needs a manual upload (draft PR #83, stale base);
  // until then SVG metadata stays and every target must resolve.
  const targets = [...index.matchAll(/(?:og:image|twitter:image)" content="https:\/\/esciemusic\.github\.io\/EscieMusic\/([^"]+)"/g)]
    .map((m) => m[1]);
  assert(targets.length >= 2, "og + twitter image present");
  for (const target of targets) {
    assert(fs.existsSync(target), "share target missing: " + target);
    assert(fs.statSync(target).size > 0, "share target empty: " + target);
  }
  assert(index.includes('property="og:image:type" content="image/svg+xml"'));
  assert(index.includes('property="og:image:width" content="512"'));
  assert(index.includes('property="og:image:height" content="512"'));
  const svg = fs.readFileSync("assets/escie-emblem.svg", "utf8");
  assert(svg.includes('viewBox="0 0 512 512"'), "declared size matches asset");
});

test("ART Music + NOW clock night grade filters present", () => {
  const style = fs.readFileSync("style.css", "utf8");
  const atmosphere = fs.readFileSync("atmosphere.css", "utf8");
  assert(/\.art-tab-image\[data-art-image="music"\] img\{filter:brightness\(\.72\)/.test(style));
  assert(/\.now-clock-face\{[^}]*filter:brightness\(\.8\)/.test(atmosphere));
});
