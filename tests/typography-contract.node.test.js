const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const typography = fs.readFileSync('typography.css', 'utf8');
const style = fs.readFileSync('style.css', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');

test('public typography uses three deliberate, legible font families', () => {
  assert.match(typography, /"Pirata One"/);
  assert.match(typography, /"Orbitron"/);
  assert.match(typography, /"Pinyon Script"/);
  assert.match(typography, /"IBM Plex Mono"/);
  assert.match(typography, /"Source Sans 3"/);
  assert.doesNotMatch(typography, /ESCIE SIGNAL|ESCIE SCRIPT/);
  assert.doesNotMatch(typography, /fonts\/release\/ESCIE/);
});

test('public shell loads the three selected web fonts before the typography layer', () => {
  assert.match(index, /fonts\.googleapis\.com\/css2\?family=Pirata\+One/);
  assert.match(index, /family=Orbitron/);
  assert.match(index, /family=Pinyon\+Script/);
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
