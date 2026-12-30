"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");

test("share and SEO metadata stay canonical and complete", () => {
  const index = read("index.html");
  assert.match(index, /rel="canonical" href="https:\/\/esciemusic\.github\.io\/EscieMusic\/"/);
  assert.match(index, /property="og:url" content="https:\/\/esciemusic\.github\.io\/EscieMusic\/"/);
  assert.match(index, /property="og:image" content="https:\/\/esciemusic\.github\.io\/EscieMusic\/assets\/escie-emblem\.svg"/);
  assert.match(index, /property="og:image:secure_url"/);
  assert.match(index, /property="og:locale" content="en_CA"/);
  assert.match(index, /property="og:locale:alternate" content="fr_CA"/);
  assert.match(index, /property="og:locale:alternate" content="es"/);
  assert.match(index, /name="twitter:card"/);
  assert.match(index, /name="robots" content="index, follow/);
  assert.match(index, /rel="sitemap" type="application\/xml" href="https:\/\/esciemusic\.github\.io\/EscieMusic\/sitemap\.xml"/);
});

test("PWA basics: manifest linked, valid, scoped to the site subpath", () => {
  const index = read("index.html");
  assert.match(index, /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(index, /name="theme-color" content="#050505"/);
  assert.match(index, /name="mobile-web-app-capable" content="yes"/);
  assert.match(index, /name="apple-mobile-web-app-title" content="ESCIE"/);
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.short_name, "ESCIE");
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.theme_color, "#050505");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 1);
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(path.join(root, icon.src)), `manifest icon exists: ${icon.src}`);
  }
});

test("description follows the chosen language in EN, FR and ES", () => {
  const index = read("index.html");
  assert.match(index, /src="share-meta\.js\?v=share1" defer/);
  const meta = read("share-meta.js");
  assert.match(meta, /rapper and artist from Montréal/);
  assert.match(meta, /rappeur et artiste de Montréal/);
  assert.match(meta, /rapero y artista de Montréal/);
  assert.match(meta, /og:description/);
  assert.match(meta, /twitter:description/);
});

test("sitemap, robots and 404 keep their public contract", () => {
  const sitemap = read("sitemap.xml");
  assert.match(sitemap, /<loc>https:\/\/esciemusic\.github\.io\/EscieMusic\/<\/loc>/);
  const robots = read("robots.txt");
  assert.match(robots, /Sitemap: https:\/\/esciemusic\.github\.io\/EscieMusic\/sitemap\.xml/);
  const notFound = read("404.html");
  assert.match(notFound, /name="robots" content="noindex, follow"/);
  assert.match(notFound, /href="\/EscieMusic\/"/);
  assert.match(notFound, /mailto:escie\.mgmt@gmail\.com\?subject=ESCIE%20booking/);
});
