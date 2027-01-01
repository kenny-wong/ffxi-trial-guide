const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { openPage } = require('./fake-page.js');

const pub = path.join(__dirname, '..', 'public');
const read = f => fs.readFileSync(path.join(pub, f), 'utf8');
const win = {};
vm.runInNewContext(read('story.js') + read('missions.js') + read('storypics.js') + read('icons.js'), { window: win });
const { STORY, MISSIONS, STORYPICS, ICONS } = win;
// every [English, Chinese, Japanese] text of a chapter
const texts = c => [c.name, c.line, ...c.beats.flatMap(b => [b[1], b[2]]), ...c.cast.map(p => p[1]), ...(c.end || []).slice(1)];
const names = s => (s.match(/\{[^}]+\}/g) || []).map(x => x.slice(1, -1));
const pane = opts => openPage({ hash: '#story', ...opts }).$('storyPane').innerHTML;

test('every story text is written in all three languages and names the same people and places', () => {
  for (const c of STORY.chapters) for (const t of texts(c)) {
    assert.equal(t.length, 3, `${c.id}: ${t[0]}`);
    assert.ok(t[0] && /[一-鿿]/.test(t[1]), `Chinese for: ${t[0]}`);
    assert.match(t[2], /[ぁ-んァ-ヶ]/, `Japanese for: ${t[0]}`);
    for (const other of [t[1], t[2]]) {
      const en = new Set(names(t[0])), own = new Set(names(other));
      for (const x of [...en, ...own]) assert.ok(STORY.names[x], `${c.id}: {${x}} is in names`);
      for (const x of en) assert.ok(own.has(x), `${c.id}: {${x}} is missing in: ${other}`);
    }
  }
});

test('the chapters run from the first game to the last story, each with pictures, people and a folded ending', () => {
  const years = Array.from(STORY.chapters.filter(c => c.year), c => +c.year.slice(0, 4));
  for (const c of STORY.chapters) assert.ok(c.beats.length >= 5 && c.beats.every(b => b.length === 3) && (!c.end || c.end.length >= 3), `${c.id} is told step by step`);
  assert.equal(years[0], 2002);
  assert.equal(years.at(-1), 2020);
  assert.deepEqual(years, [...years].sort((a, b) => a - b));
  const html = pane();
  for (const c of STORY.chapters) {
    for (const k of [c.scene, ...c.figs, ...c.beats.map(b => b[0]), ...c.cast.map(p => p[0]), ...(c.end ? [c.end[0]] : [])]) assert.ok(STORYPICS[k], `${c.id}: picture ${k}`);
    for (const [who] of c.cast) assert.ok(STORY.names[who], `${c.id}: name ${who}`);
    assert.ok(html.includes(`id="st-${c.id}"`) && html.includes(`data-jump="st-${c.id}"`), c.id);
  }
  assert.equal(html.match(/<details class="s-end">/g).length, STORY.chapters.length - 1);
  assert.equal(pane({ storage: { 'ffxi-trial:endings:v1': '1' } }).match(/<details class="s-end" open>/g).length, STORY.chapters.length - 1);
  assert.ok(!/\{|undefined/.test(html));
});

test('the Chinese story shows Japanese names beside, and the English one only when asked', () => {
  const zh = pane({ search: '?lang=zh' });
  assert.ok(zh.includes('Lion<span class="en" lang="ja">ライオン</span>'));
  assert.ok(zh.includes('<span lang="ja">ジラートの幻影</span>'));
  assert.ok(!/[぀-ヿ]/.test(pane().replace(/<span class="en" lang="ja">.*?<\/span>/g, '')));
  assert.ok(!/\{|undefined/.test(zh));
  const ja = pane({ search: '?lang=ja' });
  assert.ok(ja.includes('<h2>闇の王の復活</h2>') && ja.includes('ライオン') && !/\{|undefined|class="en" lang="ja"/.test(ja));
});

test('every story picture is on disk and used, and every tab has an icon, a banner and a place in the menu', () => {
  const used = new Set(STORY.chapters.flatMap(c => [c.scene, ...c.figs, ...c.beats.map(b => b[0]), ...c.cast.map(p => p[0]), ...(c.end ? [c.end[0]] : [])]));
  for (const x of MISSIONS.nations) for (const m of x.list) used.add(m.pic);
  assert.deepEqual(Object.keys(STORYPICS).filter(k => !used.has(k)), []);
  for (const [file, w, h] of Object.values(STORYPICS)) assert.ok(w && h && fs.existsSync(path.join(pub, file)), file);
  const app = read('app.js');
  const tabs = [...app.match(/const TABS = \[(.*)\];/)[1].matchAll(/\['(\w+)', '/g)].map(m => m[1]);
  const menu = openPage().$('tabs').innerHTML;
  for (const k of tabs) {
    assert.ok(ICONS[k], `icon ${k}`);
    assert.ok(fs.existsSync(path.join(pub, 'img', 'banner', `${k}.webp`)), `banner ${k}`);
    assert.equal(menu.split(`id="t-${k}"`).length, 2, `${k} is once in the menu`);
    assert.ok(openPage({ hash: `#${k}` }).$('banner').innerHTML.includes(`img/banner/${k}.webp`), k);
  }
  for (const [, k] of app.matchAll(/\bic\('(\w+)'\)/g)) assert.ok(ICONS[k], `icon ${k}`);
});

test('the menu button opens the menu and choosing a tab closes it', () => {
  const p = openPage();
  assert.equal(p.$('side').dataset.open, '');
  p.$('navBtn').fire('click', {});
  assert.equal(p.$('side').dataset.open, '1');
  p.$('tabs').fire('click', { target: { closest: () => ({ id: 't-story' }) } });
  assert.equal(p.$('side').dataset.open, '');
  assert.equal(p.$('p-story').hidden, false);
  assert.equal(p.$('p-now').hidden, true);
});

test('the menu and the story use class names of their own, so they cannot restyle the step lists or the glossary', () => {
  const css = read('style.css');
  const added = css.slice(css.indexOf('/* the top bar, the menu beside'));
  assert.ok(added.includes('.sidenav{') && added.includes('.s-jt{'));
  for (const k of ['side', 'jt', 'lv', 'pv', 'sd', 'b', 'q', 'c', 'now', 'done', 'later', 'path', 'talk']) assert.ok(!new RegExp(`(^|[},])\\s*\\.${k}[{\\[,:]`, 'm').test(added), `.${k}`);
});
