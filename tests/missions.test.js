const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { openPage } = require('./fake-page.js');

const read = f => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
const win = {};
vm.runInNewContext(read('data.js') + read('story.js') + read('missions.js') + read('storypics.js'), { window: win });
const { D, STORY, MISSIONS, STORYPICS } = win;
const all = MISSIONS.nations.flatMap(x => Array.from(x.list, m => ({ ...m, id: `${x.id} ${m.n}` })));
const names = s => (s.match(/\{[^}]+\}/g) || []).map(x => x.slice(1, -1));
const places = s => (s.match(/[A-P]-\d{1,2}/g) || []).sort().join();
const zones = new Set(Object.values(D.zones).map(z => z.en));
const ORDER = ['1-1', '1-2', '1-3', '2-1', '2-2', '2-3', '3-1', '3-2', '3-3', '4-1', '5-1', '5-2', '6-1', '6-2', '7-1', '7-2', '8-1', '8-2', '9-1', '9-2'];
const me = rank => JSON.stringify({ sub: -1, subLv: 0, rank, jobs: [], trusts: [], rings: [], done: [] });
const open = (storage = {}, search = '') => openPage({ hash: '#missions', search, storage });
const pane = (...a) => open(...a).$('missionsPane').innerHTML;

test('each nation has its 20 missions in order, with the two that can be skipped and the ranks they give', () => {
  assert.deepEqual(Array.from(MISSIONS.nations, x => x.id), ['bastok', 'sandoria', 'windurst']);
  for (const x of MISSIONS.nations) {
    assert.deepEqual(Array.from(x.list, m => m.n), ORDER, x.id);
    assert.deepEqual(Array.from(x.list.filter(m => m.opt), m => m.n), ['2-2', '3-2'], x.id);
    assert.deepEqual(Array.from(x.list.filter(m => m.rank), m => `${m.n}:${m.rank}`), ['1-3:2', '2-3:3', '3-3:4', '4-1:5', '5-2:6', '6-2:7', '7-2:8', '8-2:9', '9-2:10'], x.id);
  }
});

test('every mission has a recommended level the trial can reach, steps, a story and a picture', () => {
  for (const m of all) {
    assert.ok(m.lv.length === 1 || m.lv.length === 2 && m.lv[0] < m.lv[1], m.id);
    assert.ok(m.lv[0] >= 1 && m.lv.at(-1) <= 75, m.id);
    assert.ok(m.steps.length >= 2 && m.story.length >= 1 && m.why, m.id);
    assert.ok(STORYPICS[m.pic], `${m.id}: ${m.pic}`);
  }
  // the 60 to 65 cap quest wants 4-1 started before level 56
  for (const m of all) if (m.n === '4-1') assert.ok(m.lv.at(-1) < 56, m.id);
});

test('every mission text is in all three languages, with the same names and map positions', () => {
  for (const m of all) for (const t of [m.name, m.why, ...m.steps, ...m.story, ...(m.end || [])]) {
    assert.equal(t.length, 3, `${m.id}: ${t[0]}`);
    assert.ok(!/[぀-ヿ]/.test(t[0] + t[1]), `${m.id}: no Japanese in: ${t[0]}`);
    if (t !== m.name) assert.ok(/[一-鿿]/.test(t[1]) && /[ぁ-んァ-ヶ]/.test(t[2]), `${m.id}: ${t[0]}`);
    for (const x of names(t[0])) assert.ok(STORY.names[x] || MISSIONS.names[x] || zones.has(x), `${m.id}: {${x}} has its Japanese`);
    for (const other of [t[1], t[2]]) {
      assert.deepEqual([...new Set(names(other))].sort(), [...new Set(names(t[0]))].sort(), `${m.id}: ${other}`);
      assert.equal(places(other), places(t[0]), `${m.id}: ${other}`);
    }
  }
});

test('the tab shows one nation at a time, marks Bastok by My character, and remembers the nation', () => {
  const p = open({ 'ffxi-trial:me:v1': me(3), 'ffxi-trial:level:v1': '30' });
  let html = p.$('missionsPane').innerHTML;
  assert.equal(html.match(/<details class="ms-m"/g).length, 20);
  assert.equal(html.split('<i class="ok">Done</i>').length - 1, 6);   // ranks 1 and 2
  assert.match(html, /class="ms-r here"><h2>Rank 3<i>You are here/);
  assert.equal(html.match(/<span class="ms-l ok">/g).length, all.filter(m => m.id.startsWith('bastok') && m.lv[0] <= 30).length);
  p.$('missionsPane').fire('click', { target: { closest: () => ({ dataset: { nation: 'windurst' } }) } });
  html = p.$('missionsPane').innerHTML;
  assert.equal(p.kept.get('ffxi-trial:nation:v1'), 'windurst');
  assert.ok(html.includes('The Horutoto Ruins Experiment') && !html.includes('You are here') && !html.includes('>Done<'));
  assert.ok(pane({ 'ffxi-trial:nation:v1': 'sandoria' }).includes('Smash the Orcish Scouts'));
});

test('missions open together or one by one, and endings stay folded until asked for', () => {
  const p = open(), html = () => p.$('missionsPane').innerHTML;
  assert.ok(!html().includes('open>'));
  p.$('missionsPane').fire('toggle', { target: { open: true, dataset: { ms: 'bastok:2-3' } } });
  p.$('missionsPane').fire('click', { target: { closest: () => ({ dataset: { nation: 'bastok' } }) } });
  assert.match(html(), /data-ms="bastok:2-3" open>/);
  p.$('missionsPane').fire('change', { target: { id: 'msAll', checked: true } });
  assert.equal(html().match(/data-ms="[^"]+" open>/g).length, 20);
  assert.ok(html().includes('<details class="ms-e">'));
  p.$('missionsPane').fire('change', { target: { id: 'msEnd', checked: true } });
  assert.equal(html().match(/<details class="ms-e" open>/g).length, 2);
  assert.ok(p.$('storyPane').innerHTML.includes('<details class="s-end" open>'), 'the same switch as the Story tab');
});

test('the tab reads in each language, with Japanese names only where asked for', () => {
  for (const x of ['bastok', 'sandoria', 'windurst']) {
    const at = { 'ffxi-trial:nation:v1': x };
    for (const search of ['', '?lang=zh', '?lang=ja']) assert.ok(!/\{|undefined/.test(pane(at, search)), `${x} ${search}`);
    assert.ok(!/[぀-ヿ]/.test(pane(at)), x);
  }
  assert.ok(pane({}, '?lang=zh').includes('<small lang="ja">終わらぬ戦い</small>'));
  assert.ok(pane({}, '?lang=ja').includes('<strong>終わらぬ戦い</strong>'));
});
