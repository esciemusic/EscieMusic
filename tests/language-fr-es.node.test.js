/* FR/ES guard: substring mangling, deep copy, THE WORLD, empty voice, jargon, date. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const language = fs.readFileSync("language.js", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const index = fs.readFileSync("index.html", "utf8");
const world = fs.readFileSync("world-engine.js", "utf8");
const clock = fs.readFileSync("now-clock.js", "utf8");

const ctx = { console, document: { documentElement: {} }, localStorage: { setItem() {} } };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(language, ctx);
const tr = (s, l) => ctx.escieTranslateText(s, ctx.escieTranslationTable(l));

test("phrase fallback is word-boundary, longest-first, single pass", () => {
  assert(!language.includes("split(phrase)"), "substring split/join fallback must be gone");
  assert(language.includes("(?<![") && language.includes("p{L}"), "word-boundary lookaround present");
  assert.equal(tr("START HERE", "es"), "EMPEZAR AQUÍ", "ART inside START must not mangle");
  assert.equal(tr("START HERE", "fr"), "COMMENCER ICI");
  assert.equal(tr("STARTING", "es"), "STARTING", "no phrase matches inside a larger word");
  assert.equal(tr("THE GLASS EYE", "fr"), "L’ŒIL DE VERRE", "longest phrase wins, no stray THE");
  assert.equal(tr("THE GLASS EYE", "es"), "EL OJO DE VIDRIO");
  assert.equal(tr("ATLAS // THE WORLD", "fr"), "ATLAS // LE MONDE");
  assert.equal(tr("Open THE WORLD — THE SHARED WORLD", "fr"), "Ouvrir LE MONDE — LE MONDE PARTAGÉ");
  assert.equal(tr("5 CONNECTIONS · 3 NODES", "fr"), "5 CONNEXIONS · 3 POINTS");
});

test("THE WORLD is one name in heading, aria and index, every language", () => {
  assert(index.includes('<h2 id="world-heading">THE WORLD</h2>'));
  assert.equal(tr("Open THE WORLD", "en"), "Open THE WORLD");
  assert.equal(tr("Open THE WORLD", "fr"), "Ouvrir LE MONDE");
  assert.equal(tr("Open THE WORLD", "es"), "Abrir EL MUNDO");
  assert.equal(tr("The World", "fr"), "Le monde");
  assert.equal(tr("The World", "es"), "El mundo");
  assert.equal(tr("Three-dimensional globe representing THE WORLD", "fr"),
    "Globe tridimensionnel représentant LE MONDE");
  for (const l of ["en", "fr", "es"]) {
    assert(!/MY WORLD|MON MONDE|MI MUNDO/.test(tr("Open THE WORLD", l)), l);
  }
});

test("deep copy translates in FR and ES: atlas, TRACE, CASE, GLASS, kickers, hero doors", () => {
  const deep = [
    "HOME IS A CENTER, NOT AN EDGE.",
    "The globe is the first view. This is what its signal becomes when you enter it: a living set of places, people, moments and things connected around what you chose to notice.",
    "FOLLOW THE THREAD.", "THE SPACE BETWEEN THINGS. START WITH ONE RECORD. FOLLOW WHERE IT LEADS.",
    "QUESTIONS BEFORE ANSWERS.",
    "This is the place for questions that matter. A case can gather evidence, contradictions, sources, context and unresolved material without forcing a conclusion.",
    "What you notice, hear and follow belongs to your journey here.",
    "LEAVE SOMETHING BEHIND.", "THE PRESENT", "THE SHARED WORLD", "PRESERVED MEMORY",
    "SEE", "HEAR", "READ", "MEET", "GO", "CONNECT", "START HERE", "WHAT’S HERE",
    "UNDER THIS SKY", "NIGHT SKY · STARS · FULL MOON", "Monday, December 28",
  ];
  for (const s of deep) for (const l of ["fr", "es"]) {
    assert.notEqual(tr(s, l), s, `${l} deep copy missing: ${s}`);
  }
  const tables = ctx.ESCIE_DEEP_TRANSLATIONS;
  assert.deepEqual(Object.keys(tables.fr).sort(), Object.keys(tables.en).sort(), "deep FR parity");
  assert.deepEqual(Object.keys(tables.es).sort(), Object.keys(tables.en).sort(), "deep ES parity");
});

test("empty states speak with one voice and NOW does not double it", () => {
  const empties = [
    "Nothing is here yet.", "Nothing has been opened yet.",
    "NO PUBLIC THREADS HAVE BEEN ESTABLISHED HERE YET.",
    "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.",
    "NO APPROVED CONTRIBUTIONS YET.", "THE WORK IS BEING PREPARED.",
  ];
  for (const s of empties) {
    assert.equal(tr(s, "en").toLowerCase(), "still in the lab.", s);
    assert.equal(tr(s, "fr").toLowerCase(), "toujours dans le labo.", s);
    assert.equal(tr(s, "es").toLowerCase(), "sigue en el laboratorio.", s);
  }
  const now = app.slice(app.indexOf('data-empty-state="now-quiet"'), app.indexOf('data-empty-state="now-quiet"') + 400);
  assert.equal((now.match(/STILL IN THE LAB/g) || []).length, 1, "NOW empty state once");
  assert(!now.includes("Nothing is here yet."), "NOW duplicate empty line removed");
});

test("dashboard jargon is plain in the language files, English included", () => {
  for (const l of ["en", "fr", "es"]) {
    assert(!/NETWORK DENSITY|NODE|METADATA|NON-CANONICAL|SIGNAL FIELD|LEDGER/.test(tr("NETWORK DENSITY · 1.4", l)), l);
    assert(!/NODE/.test(tr("SELECT A NODE TO ENTER IT", l)), l);
    assert(!/NODE/.test(tr("ANY CONNECTED NODE", l)), l);
    assert(!/NON-CANONICAL/.test(tr("LOCAL · PRIVATE · NON-CANONICAL", l)), l);
    assert(!/METADATA/.test(tr("DISCOVER BY METADATA", l)), l);
  }
});

test("date line follows the chosen language; options and globe labels translate", () => {
  for (const src of [world, clock]) {
    assert(src.includes('fr:"fr-CA"') && src.includes('es:"es"'), "date locale by language");
  }
  assert(world.includes("ESCIE_WORLD_CLOCK_REFRESH"), "world date refreshes on language switch");
  assert(language.includes("ESCIE_WORLD_CLOCK_REFRESH"), "language switch refreshes world date");
  assert(!/"SCRIPT","STYLE","NOSCRIPT","TEXTAREA","INPUT","SELECT","OPTION"/.test(language),
    "OPTION copy (TRACE selects) must translate");
  assert(language.includes("[data-node-label]"), "hero globe point labels translate");
  assert.equal(tr("HOME · MONTRÉAL", "fr"), "ACCUEIL · MONTRÉAL");
  assert.equal(tr("ANY CONNECTED NODE", "es"), "TODO LO CONECTADO");
});

test("world table ES parity and dynamic Glass Eye copy translate", () => {
  for (const s of ["THE WORLD AS IT IS LIVED.","Explore the world. Follow what you find. Decide what you believe.","PLAY THE SIGNAL","COMMENT","THEORY","FINDING","MENTION"]) {
    for (const l of ["fr","es"]) assert.notEqual(tr(s,l), s, `${l} missing: ${s}`);
  }
});
