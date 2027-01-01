const test = require('node:test');
const assert = require('node:assert/strict');
const { stepStates, levelRow, parseMe, setRing, nextWindow, daysLeft, jobExp, trustState, TRUST_NEEDS, timedChallenges, sellPlan } = require('../public/logic.js');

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
  const fresh = { sub: -1, subLv: 0, rank: 1, jobs: Array(11).fill(0), trusts: [], rings: [], done: [], all: false };
  for (const text of [null, '', 'not json', '[]', '42', 'null']) assert.deepEqual(parseMe(text), fresh);
});

test('a saved character: values are kept within the game\'s limits', () => {
  const me = parseMe(JSON.stringify({ sub: 4, subLv: 99, rank: 14, trusts: ['Naji', 'Naji', 7, 'Tenzen'], done: ['tut:1', null], all: true }));
  assert.deepEqual(me, { sub: 4, subLv: 75, rank: 10, jobs: Array(11).fill(0), trusts: ['Naji', 'Tenzen'], rings: [], done: ['tut:1'], all: true });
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
  assert.deepEqual(setRing(['echad', 'empress'], 'jubilee', true), ['jubilee', 'echad', 'empress']);
  assert.deepEqual(parseMe(JSON.stringify({ rings: ['empress', 'chariot', 'echad', 'allied', 3] })).rings, ['echad', 'chariot']);
});

test('job levels: eleven, kept between 0 and 75', () => {
  assert.deepEqual(parseMe(JSON.stringify({ jobs: [23, 99, -4, 'x', 11.6] })).jobs, [23, 75, 0, 0, 12, 0, 0, 0, 0, 0, 0]);
});

test('weekly windows: the next one, or the one open now', () => {
  const W = [[0, 11, 4], [2, 3, 4], [3, 19, 4]];       // Sunday 11:00, Tuesday 03:00, Wednesday 19:00 UTC, 4 hours
  const t = (s) => Date.parse(s);
  // Sunday 13 December 2026, 10:00 UTC: the Sunday window starts in an hour
  assert.deepEqual(nextWindow(t('2026-12-13T10:00:00Z'), W), { start: t('2026-12-13T11:00:00Z'), end: t('2026-12-13T15:00:00Z'), active: false });
  // 12:30 UTC the same day: open now
  assert.equal(nextWindow(t('2026-12-13T12:30:00Z'), W).active, true);
  // Saturday night: next is the coming Sunday
  assert.equal(nextWindow(t('2026-12-19T23:00:00Z'), W).start, t('2026-12-20T11:00:00Z'));
  // Wednesday 23:30 UTC, after that day's window: next is Sunday
  assert.equal(nextWindow(t('2026-12-16T23:30:00Z'), W).start, t('2026-12-20T11:00:00Z'));
});

test('weekly moments (0 hours): always the next one ahead', () => {
  const R = [[0, 15, 0]];
  assert.equal(nextWindow(Date.parse('2026-12-13T15:00:00Z'), R).start, Date.parse('2026-12-20T15:00:00Z'));
  assert.equal(nextWindow(Date.parse('2026-12-13T14:59:00Z'), R).start, Date.parse('2026-12-13T15:00:00Z'));
});

test('days left count a part day, and stop at 0', () => {
  assert.equal(daysLeft(0, 864e5), 1);
  assert.equal(daysLeft(0, 864e5 + 1), 2);
  assert.equal(daysLeft(5, 0), 0);
});

test('EXP earned: the EXP to reach each job\'s level', () => {
  const cum = [0, 500, 1250, 2250];                      // levels 1 to 4
  const r = jobExp([4, 0, 2], cum);
  assert.deepEqual(r.rows.map(x => x.exp), [2250, 0, 500]);
  assert.equal(r.total, 2750);
  assert.equal(r.top, 2250);
  assert.equal(r.max, 6750);
});

test('a quest Trust is locked until its rank and earlier Trust are there', () => {
  const me = { rank: 2, trusts: ['Excenmille'] };
  assert.equal(trustState('Curilla', me, 20).state, 'locked');
  assert.deepEqual(trustState('Curilla', me, 20).needs.map(n => n.ok), [true, false]);
  assert.equal(trustState('Curilla', { ...me, rank: 3 }, 20).state, 'now');
  assert.equal(trustState('Trion', { ...me, rank: 3 }, 20).state, 'locked');
  assert.equal(trustState('Excenmille', me, 20).state, 'have');
});

test('a condition the page cannot check does not lock a Trust', () => {
  const s = trustState('Nanaa Mihgo', { rank: 3, trusts: ['Kupipi'] }, 30);
  assert.equal(s.state, 'now');
  assert.equal(s.needs.at(-1).ok, null);
});

test('every Trust a need names has needs of its own', () => {
  for (const needs of Object.values(TRUST_NEEDS)) for (const [kind, v] of needs) if (kind === 'trust') assert.ok(TRUST_NEEDS[v], v);
});


test('the timed challenges follow the weekly table, and agree with the Gain Experience times', () => {
  const week = timedChallenges(Date.UTC(2027, 0, 3, 7), 42);   // a Sunday, 07:00 UTC
  assert.equal(week[0].name, 'Vanquish Arcana');
  assert.equal(week[5].name, 'Spoils (Seals)');
  assert.equal(week[11].name, 'Gain Experience');   // Monday's sixth slot is Tuesday 03:00 UTC
  assert.deepEqual(week.filter(c => c.name === 'Gain Experience').map(c => [new Date(c.start).getUTCDay(), new Date(c.start).getUTCHours()]), [[0, 11], [2, 3], [3, 19]]);
  const [now, next] = timedChallenges(Date.UTC(2027, 0, 3, 6, 59), 2);   // still Saturday's last slot
  assert.equal(now.end, Date.UTC(2027, 0, 3, 7));
  assert.equal(next.name, 'Vanquish Arcana');
  assert.equal(new Set(week.map(c => c.name)).size, 14);
});

test('the wallet plan takes the dearest piece that fits until under 1,000 gil is left', () => {
  const plan = sellPlan(100000, [{id: 1, sell: 1093}, {id: 2, sell: 27550}, {id: 3, sell: 16250}]);
  assert.deepEqual(plan.map(p => [p.id, p.qty]), [[2, 3], [3, 1], [1, 1]]);
  assert.deepEqual(sellPlan(900, [{id: 1, sell: 100}]), []);
});

test('a login cipher needs Trust: Bastok first', () => {
  assert.equal(trustState('Shantotto II', { rank: 1, trusts: [] }, 30).state, 'locked');
  assert.equal(trustState('Shantotto II', { rank: 1, trusts: ['Naji'] }, 30).state, 'now');
});
