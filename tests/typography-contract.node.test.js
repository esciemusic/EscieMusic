const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const typography = fs.readFileSync('typography.css', 'utf8');
const style = fs.readFileSync('style.css', 'utf8');

test('ESCIE typography uses the authored local font files', () => {
  assert.match(typography, /fonts\/release\/ESCIE\.woff2/);
  assert.match(typography, /fonts\/release\/ESCIE-SIGNAL\.woff2/);
  assert.match(typography, /fonts\/release\/ESCIE-SCRIPT\.woff2/);
  assert.match(typography, /font-family:"ESCIE"/);
  assert.match(typography, /font-family:"ESCIE SIGNAL"/);
  assert.match(typography, /font-family:"ESCIE SCRIPT"/);
});

test('production typography has an authored body face and no Arial-first body override', () => {
  assert.match(typography, /--escie-font-body:"ESCIE SIGNAL"/);
  assert.match(typography, /body[\s\S]*font-family:var\(--escie-font-body\)/);
  assert.doesNotMatch(style, /body\s*\{[\s\S]{0,1200}font-family:\s*Arial/);
});

test('display, signal, body, and script roles are explicitly mapped', () => {
  assert.match(typography, /entry-inner h1[\s\S]*font-family:var\(--escie-font-escie\)/);
  assert.match(typography, /index-navigation[\s\S]*font-family:var\(--escie-font-signal\)/);
  assert.match(typography, /section-lede[\s\S]*font-family:var\(--escie-font-body\)/);
  assert.match(typography, /font-script[\s\S]*font-family:var\(--escie-font-script\)/);
});

test('typography disables synthetic font construction', () => {
  assert.match(typography, /font-synthesis:none/);
});
