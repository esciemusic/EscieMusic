const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

// Slice 1 guards: official signal links, fresh deep links, visible
// copy/mailto feedback, and a document title that follows FR/ES.
// Plain-text assertions only; no sealed names, no personal data.

test("Audiomack and SoundCloud point at the confirmed handles everywhere", () => {
  const social = read("data/social.js");
  assert.match(social, /id:"audiomack"[^}]*url:"https:\/\/audiomack\.com\/esciemgmt"[^}]*status:"active"/);
  assert.match(social, /id:"soundcloud"[^}]*url:"https:\/\/soundcloud\.com\/escie-232784638"[^}]*status:"active"/);
  // No other handle may ride on those two hosts in the public shell.
  for (const f of ["data/social.js", "app.js", "navigation.js", "section-escie.js", "index.html"]) {
    const src = read(f);
    assert.doesNotMatch(src, /audiomack\.com\/(?!esciemgmt["\s<]|embed\/)/, f + " audiomack handle");
    assert.doesNotMatch(src, /soundcloud\.com\/(?!escie-232784638["\s<])/, f + " soundcloud handle");
  }
});

test("fresh deep links resolve to their public section before registration", () => {
  const router = read("ui/router.js");
  // escie/about (and booking/contact) open ESCIE; art/music and
  // art/visual open ART, without waiting for route registration.
  assert.match(router, /escie\\\/\(about\|booking\|contact\)/);
  assert.match(router, /return "escie"/);
  assert.match(router, /art\\\/\(music\|visual\)/);
  assert.match(router, /return "art"/);
  // Held art categories still require the registered route.
  assert.match(router, /art\\\/\(words\|projects\)[\s\S]*?routes\.has\("art"\)/);
  const app = read("app.js");
  assert.match(app, /knownRoute = resolved \|\| isDeepWorldRoute \|\| \/\^\(art\|escie\)\\\//);
  assert.match(app, /isDeepSectionRoute/);
  assert.match(app, /accordion\.open\(activeRoute, false\)/);
  // The Index ABOUT door uses the deep link it must keep working.
  assert.match(read("navigation.js"), /label:"ABOUT ESCIE",target:"#escie\/about"/);
});

test("COPY email changes its visible label to COPIED", () => {
  const app = read("app.js");
  assert.match(app, /copyButton\.textContent = ok \? "COPIED" : "COPY FAILED"/);
  assert.match(app, /copyButton\.classList\.toggle\("is-copied"/);
  assert.match(app, /fallbackCopy/);
  assert.match(read("hero-polish.css"), /\.footer-booking-copy\.is-copied\{/);
});

test("booking and NOTIFY mailto taps show in-page confirmation", () => {
  const app = read("app.js");
  assert.match(app, /function bindMailtoFeedback\(\)/);
  assert.match(app, /closest\('a\[href\^="mailto:"\]'\)/);
  assert.match(app, /OPENING YOUR MAIL APP — escie\.mgmt@gmail\.com/);
  assert.match(app, /notice\.classList\.add\("is-visible"\)/);
  assert.doesNotMatch(app, /mailto[^;]*preventDefault/);
  assert.match(read("hero-polish.css"), /\.mailto-feedback\.is-visible\{/);
  // The follow/notify door and booking doors stay mailto.
  assert.match(app, /data-notify-door/);
});

test("document title and mailto confirmation translate in FR and ES", () => {
  const language = read("language.js");
  assert.match(language, /document\.title = translatedTitle/);
  for (const s of [
    "ESCIE — le Père / l’Homme / le Monstre",
    "ESCIE — el Padre / el Hombre / el Monstruo",
    "OUVERTURE DE VOTRE COURRIEL — escie.mgmt@gmail.com",
    "ABRIENDO TU CORREO — escie.mgmt@gmail.com",
  ]) {
    assert.ok(language.includes(s), s);
  }
});
