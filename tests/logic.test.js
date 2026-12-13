const test = require('node:test');
const assert = require('node:assert/strict');
const { stepStates, levelRow, parseMe, setRing } = require('../public/logic.js');

test('steps: done, can-do-now and not-yet', () => {
  assert.deepEqual(stepStates([{ done: true }, {}, { need: false }, {}]), ['done', 'now', 'later', 'now']);
});

test('steps in a sequence: only the first open one is now', () => {
  assert.deepEqual(stepStates([{ done: true }, {}, {}, { done: true }, {}], true), ['done', 'now', 'later', 'done', 'later']);
});

test('steps: a step you can\'t do yet does not use up the sequence\'s now', () => {
  assert.deepEqual(stepStates([{ need: false }, {}, {}], true), ['later', 'now', 'later']);
});

test('steps: notes stay info, missed steps show their reason', () => {
  assert.deepEqual(stepStates([{ info: true, done: true }, { skip: 'Missed' }, { skip: 'Missed', done: true }]), ['info', 'skip', 'done']);
});

test('a level path row is done past it, now in it, later before it', () => {
  const st = (a, b, l) => stepStates([levelRow(a, b, l)])[0];
  assert.equal(st(5, 13, 14), 'done');
  assert.equal(st(5, 13, 5), 'now');
  assert.equal(st(5, 13, 13), 'now');
  assert.equal(st(5, 13, 4), 'later');
  assert.equal(st(0, -1, 30), 'info');
});

test('a saved character: missing or broken text gives a new character', () => {
  const fresh = { sub: -1, subLv: 0, rank: 1, trusts: [], rings: [], done: [], all: false };
  for (const text of [null, '', 'not json', '[]', '42', 'null']) assert.deepEqual(parseMe(text), fresh);
});

test('a saved character: values are kept within the game\'s limits', () => {
  const me = parseMe(JSON.stringify({ sub: 4, subLv: 99, rank: 14, trusts: ['Naji', 'Naji', 7, 'Tenzen'], done: ['tut:1', null], all: true }));
  assert.deepEqual(me, { sub: 4, subLv: 75, rank: 10, trusts: ['Naji', 'Tenzen'], rings: [], done: ['tut:1'], all: true });
  assert.equal(parseMe(JSON.stringify({ sub: 11 })).sub, -1);
  assert.equal(parseMe(JSON.stringify({ sub: 2.5 })).sub, -1);
  assert.equal(parseMe(JSON.stringify({ rank: 0 })).rank, 1);
  assert.equal(parseMe(JSON.stringify({ all: 'yes' })).all, false);
});

test('EXP rings: tick and untick, kept in a fixed order', () => {
  assert.deepEqual(setRing([], 'caliber', true), ['caliber']);
  assert.deepEqual(setRing(['caliber'], 'echad', true), ['echad', 'caliber']);
  assert.deepEqual(setRing(['echad', 'caliber'], 'echad', false), ['caliber']);
  assert.deepEqual(setRing(['echad'], 'echad', true), ['echad']);
});

test('EXP rings: you can own only one of the three bands', () => {
  assert.deepEqual(setRing(['echad', 'empress'], 'chariot', true), ['echad', 'chariot']);
  assert.deepEqual(setRing(['chariot'], 'emperor', true), ['emperor']);
  assert.deepEqual(setRing(['empress'], 'chariot', false), ['empress']);
});

test('EXP rings: unknown names are dropped, and a saved list keeps one band', () => {
  assert.deepEqual(setRing(['echad'], 'allied', true), ['echad']);
  assert.deepEqual(parseMe(JSON.stringify({ rings: ['empress', 'chariot', 'echad', 'allied', 3] })).rings, ['echad', 'chariot']);
});
