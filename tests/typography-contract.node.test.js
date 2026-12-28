const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const typography = fs.readFileSync('typography.css', 'utf8');
const style = fs.readFileSync('style.css', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');

test('public typography uses three deliberate, legible font families', () => {
  assert.match(typography, /"Pirata One"/);
  assert.match(typography, /"Orbitron"/);
  assert.doesNotMatch(typography, /Pinyon Script|DM Serif Display/);
  assert.match(typography, /"IBM Plex Mono"/);
  assert.match(typography, /"Source Sans 3"/);
  assert.doesNotMatch(typography, /ESCIE SIGNAL|ESCIE SCRIPT/);
  assert.doesNotMatch(typography, /fonts\/release\/ESCIE/);
});

test('public shell loads the three selected web fonts before the typography layer', () => {
  assert.match(index, /fonts\.googleapis\.com\/css2\?family=Pirata\+One/);
  assert.match(index, /family=Orbitron/);
  assert.doesNotMatch(index, /family=Pinyon\+Script/);
  assert.match(index, /family=IBM\+Plex\+Mono/);
  assert.match(index, /family=Source\+Sans\+3/);
  assert.match(index, /href="typography\.css"/);
  assert.match(index, /rel="preconnect" href="https:\/\/fonts\.googleapis\.com"/);
});

test('production typography has a readable body face and no Arial-first body override', () => {
  assert.match(typography, /--escie-font-body:"Source Sans 3"/);
  assert.match(typography, /body[\s\S]*font-family:var\(--escie-font-body\)/);
  assert.doesNotMatch(style, /body\s*\{[\s\S]{0,1200}font-family:\s*Arial/);
});

test('display, signal, and body roles are explicitly mapped', () => {
  assert.match(typography, /entry-inner h1[\s\S]*font-family:var\(--escie-font-display\)/);
  assert.match(typography, /index-navigation[\s\S]*font-family:var\(--escie-font-signal\)/);
  assert.match(typography, /section-lede[\s\S]*font-family:var\(--escie-font-body\)/);
});

test('typography disables synthetic font construction', () => {
  assert.match(typography, /font-synthesis:none/);
});

test('locked 2026-12-27: Pirata is identity and signal, Orbitron is tiny only', () => {
  assert.match(typography, /--escie-font-display:"Pirata One"/);
  assert.match(typography, /--escie-font-signal:"Pirata One"/);
  assert.match(typography, /--escie-font-tiny:"Orbitron"/);
  assert.match(typography, /--escie-font-mono:"IBM Plex Mono"/);
  assert.doesNotMatch(typography, /--escie-font-signal:"Orbitron"/);
  assert.doesNotMatch(typography, /--escie-font-mono:var\(--escie-font-signal\)/);
});

test('no Pirata signal text is declared below the 14px legibility floor', () => {
  const cssFiles = fs.readdirSync('.').filter((name) => name.endsWith('.css'));
  const offenders = [];
  for (const file of cssFiles) {
    const css = fs.readFileSync(file, 'utf8');
    for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const [, selector, body] = match;
      if (!body.includes('var(--escie-font-signal')) continue;
      const size = body.match(/font(?:-size)?:([^;]+)/);
      if (!size) continue;
      const clamp = size[1].match(/clamp\(([\d.]+)(px|rem),/);
      const plain = size[1].match(/([\d.]+)(px|rem)\b/);
      const found = clamp || plain;
      if (!found) continue;
      const px = parseFloat(found[1]) * (found[2] === 'rem' ? 16 : 1);
      if (px < 14) offenders.push(`${file}: ${selector.trim().slice(-80)} at ${px}px`);
    }
  }
  assert.deepEqual(offenders, []);
});

test('tiny face carries the micro labels and the 404 keeps the locked voices', () => {
  assert.match(typography, /\.eyebrow,[\s\S]*?font-family:var\(--escie-font-tiny\)/);
  const notFound = fs.readFileSync('404.html', 'utf8');
  assert.match(notFound, /family=Pirata\+One/);
  assert.match(notFound, /h1\{[^}]*"Pirata One"/);
  assert.match(notFound, /\.code\{[^}]*"Orbitron"/);
});

process.on("exit",code=>{if(code===0)console.log("::notice title=CHECK typography-contract::ok");});
