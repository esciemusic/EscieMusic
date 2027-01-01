const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

test("accordion keeps the opened section in place under the top bar", () => {
  const html = read("index.html");
  assert.match(html, /function scrollSectionIntoPlace/);
  assert.match(html, /setOpen\(!section\.classList\.contains\("section-open"\)\);scrollSectionIntoPlace\(section\)/);
  assert.match(html, /suppressAccordionScroll=!shouldScroll/);
  const css = read("visual-language-reset.css");
  assert.match(css, /main>\.site-section,\.chess-section\{scroll-margin-top:72px\}/);
});

test("skull children stay until a tap, never on a timer, and clear the index", () => {
  const skull = read("parent-skull.js");
  assert.doesNotMatch(skull, /armAutoClose|setTimeout\(function\(\)\{if\(!expanded\(\)\)setOpen\(false\)/);
  const css = read("visual-language-reset.css");
  assert.match(css, /body\.menu-open \.parent-skull/);
  assert.match(css, /\.parent-skull\{z-index:95\}/);
  assert.match(css, /body\.parent-skull-open \.parent-skull-hint\{opacity:0;visibility:hidden\}/);
});

test("language source is canonical English across EN FR ES EN", () => {
  const lang = read("language.js");
  assert.match(lang, /\["en","fr","es"\]\.some\(\(code\) => textNode\.nodeValue === escieTranslateText\(source, escieTranslationTable\(code\)\)\)/);
  assert.match(lang, /"AUDIO · VIDEO":"AUDIO · VIDÉO"/);
  assert.match(lang, /"INDEX":"ÍNDICE"/);
});

test("globe labels are not clipped by the sphere", () => {
  assert.match(read("entry-globe.css"), /\.entry-world-globe \.world-globe\{overflow:visible\}/);
});

test("world and trace dedupe and carry no zero counts", () => {
  const world = read("world-engine.js");
  assert.match(world, /seenTitles/);
  assert.doesNotMatch(world, /PUBLIC RECORDS|NETWORK DENSITY|direct connections/);
  const app = read("app.js");
  assert.match(app, /Nothing is connected here yet\. Still in the lab\./);
  assert.doesNotMatch(app, /CONNECTION'\+|NO CONNECTIONS YET/);
});

test("index children hide until opened and art payoff is compact", () => {
  const css = read("visual-language-reset.css");
  assert.match(css, /\.index-map-links\[hidden\],\.index-map-description\[hidden\]\{display:none!important\}/);
  assert.match(css, /\.art-tab-image\{height:108px/);
  assert.match(css, /\.art-carousel-tab\{flex:1 1 0/);
});
