const test = require('node:test');
const assert = require('node:assert/strict');
const { walk } = require('./walk.js');

// one file for each language, so the test runner walks them side by side
test('the whole Japanese page, through many characters and dates: no missing text, no tags inside attributes', { timeout: 300000 }, () => {
  const broken = new Set();
  const missing = walk('ja', html => { for (const [, attr] of html.matchAll(/ ((?:data-[a-z]+|aria-label|placeholder|value)="[^"]*<[^"]{0,30})/g)) broken.add(attr) });
  assert.deepEqual(missing, []);
  assert.deepEqual([...broken], []);
});
