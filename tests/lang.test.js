const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { openPage } = require('./fake-page.js');

const read = f => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8').replace(/\r\n/g, '\n');
const app = read('app.js');
const win = {};
vm.runInNewContext(read('zh.js') + read('ja.js'), { window: win });
const BOOKS = { Chinese: win.ZH, Japanese: win.JA };
const places = s => (s.match(/\{\d+\}/g) || []).sort().join();

test('every text written as tx`...` or tw(\'...\') has its Chinese and its Japanese', () => {
  const missing = [], check = key => { if (key !== '...') for (const [name, book] of Object.entries(BOOKS)) if (book.text[key] === undefined) missing.push(`${name}: ${key}`) };
  // the text between tx` and its closing backtick, with each ${...} (which may hold more backticks) as {n}
  for (let at = app.indexOf('tx`'); at >= 0; at = app.indexOf('tx`', at + 1)) {
    let i = at + 3, key = '', n = 0;
    for (; i < app.length && app[i] !== '`'; i++) {
      if (app[i] === '$' && app[i + 1] === '{') {
        let depth = 1;
        for (i += 2; depth; i++) depth += app[i] === '{' ? 1 : app[i] === '}' ? -1 : 0;
        key += `{${n++}}`;
        i--;
      } else if (app[i] === '\\') key += app[++i];
      else key += app[i];
    }
    check(key);
  }
  for (const [, quote, s] of app.matchAll(/\btw\((['"])((?:\\.|(?!\1).)*)\1\)/g)) {
    const key = s.replace(/\\(.)/g, '$1');
    check(key);
  }
  assert.deepEqual(missing, []);
});

test('a translated text keeps the values and tags of the English one, and both languages hold the same texts', () => {
  const tags = s => (s.match(/<\/?(a|b|code|small|br)\b/g) || []).sort().join();
  for (const book of Object.values(BOOKS)) for (const [en, text] of Object.entries(book.text)) {
    assert.ok(text, en);
    assert.equal([...new Set(places(text).split(','))].join(), [...new Set(places(en).split(','))].join(), en);
    assert.equal(tags(text), tags(en), en);
  }
  assert.deepEqual(Object.keys(win.JA.text).sort(), Object.keys(win.ZH.text).sort());
});

test('the page starts in English; 繁中 turns it Chinese with Japanese names beside, and back', () => {
  const p = openPage();
  assert.equal(p.doc.documentElement.lang, 'en');
  assert.ok(p.$('nowPane').innerHTML.includes('What to do now'));
  const press = lang => p.$('page').fire('click', { target: { closest: () => ({ dataset: { page: lang } }) } });
  press('zh');
  assert.equal(p.doc.documentElement.lang, 'zh-Hant');
  assert.equal(p.kept.get('ffxi-trial:page:v1'), 'zh');
  assert.ok(p.$('nowPane').innerHTML.includes('現在要做'));
  assert.ok(p.$('nowPane').innerHTML.includes('<span class="en" lang="ja">シーフ</span>'), 'Japanese beside the Chinese job');
  assert.ok(p.statics.some(el => el.innerHTML.includes('免費試玩版容許甚麼')));
  press('en');
  assert.ok(p.$('nowPane').innerHTML.includes('What to do now'));
  assert.ok(p.statics.some(el => el.innerHTML === 'What the free trial allows'));
});

test('a link can ask for Chinese, and a word that is the same in Japanese shows once', () => {
  const p = openPage({ search: '?lang=zh', storage: { 'ffxi-trial:job:v1': '2' } });
  assert.ok(p.$('nowPane').innerHTML.includes('白魔道士'));
  assert.ok(!p.$('nowPane').innerHTML.includes('lang="ja">白魔道士<'));
});

test('the Mounts tab says when to get the licence and the raptor', () => {
  const p = openPage({ hash: '#mounts' });
  const html = p.$('mountPane').innerHTML;
  assert.match(html, /licence and raptor at level 20/);
  for (const step of ['ixion', 'buffalo', 'pell', 'grass', 'pass', 'licence', 'raptor', 'register']) assert.ok(html.includes(`data-step="mt:${step}"`), step);
});

test('every mount has a picture card, and no card name carries the item ♪', () => {
  for (const search of ['', '?lang=zh', '?lang=ja']) {
    const html = openPage({ hash: '#mounts', search }).$('mountPane').innerHTML;
    const cards = [...html.matchAll(/<article class="mt( no)?"><img class="mtpic( cut)?" src="img\/mount\/[a-z-]+\.webp"[^>]*><div><h3>(.*?)<\/h3>/g)];
    assert.equal(cards.length, 14);
    assert.equal(cards.filter(c => c[1]).length, 4, 'four the trial cannot get');
    for (const c of cards) assert.ok(!c[3].includes('♪'), c[3]);
  }
});

test('every quest Trust card lists what it needs, marked against My character', () => {
  const cards = me => openPage({ hash: '#trust', storage: { 'ffxi-trial:me:v1': JSON.stringify(me) } }).$('trustPane').innerHTML;
  const low = cards({ rank: 2 });
  assert.match(low, /<p class="state locked">Not yet\. Needs:<\/p><ul class="needs"><li class="no">/);
  assert.match(low, /<li class="no">Rank 3 in any nation \(finish Mission 2-3\)/);
  assert.match(low, /<li class="no">Rank 6 in any nation \(finish Mission 5-2\)/);
  const high = cards({ rank: 6, trusts: ['Excenmille'] });
  assert.match(high, /✓ You have it/);
  assert.ok(!high.includes('<li class="no">Rank '), 'no rank is missing at Rank 6');
});


test('日本語 turns the whole page Japanese: the game names alone, no button for them, and a link can ask for it', () => {
  const p = openPage({ search: '?lang=ja' });
  assert.equal(p.doc.documentElement.lang, 'ja');
  assert.equal(p.kept.get('ffxi-trial:page:v1'), 'ja');
  assert.ok(p.$('nowPane').innerHTML.includes('今やること'));
  assert.ok(p.$('nowPane').innerHTML.includes('シーフ') && !p.$('nowPane').innerHTML.includes('class="en"'));
  assert.ok(p.$('lang').hidden && p.$('lang2').hidden);
  assert.ok(p.statics.some(el => el.innerHTML.includes('トライアル')));
  assert.match(p.$('termsPane').innerHTML, /<th>日本語<\/th><th>英語<\/th><th>意味<\/th><\/tr>/);
  const kana = p.$('tabs').innerHTML.match(/<span>[^<]+<\/span>/g);
  for (const x of kana) assert.match(x, /[ぁ-んァ-ヶ一-鿿]/);
});

test('the English page is English, menu included; its button only adds the Japanese beside each game name', () => {
  const japanese = /[ぁ-んァ-ヶ一-鿿]/;
  const off = openPage();
  for (const id of ['tabs', 'banner', 'nowPane', 'storyPane', 'setup', 'trustPane', 'pointsPane', 'rovPane', 'mountPane', 'jobPane', 'meBtn', 'campGrid', 'recList']) assert.ok(!japanese.test(off.$(id).innerHTML), id);
  const on = openPage({ storage: { 'ffxi-trial:lang:v1': 'ja' } });
  for (const id of ['tabs', 'banner', 'navBtn']) assert.equal(on.$(id).innerHTML, off.$(id).innerHTML, id);
  assert.equal(on.doc.documentElement.lang, 'en');
  assert.ok(on.$('nowPane').innerHTML.includes('Thief<span class="en" lang="ja">シーフ</span>'));
  assert.ok(on.$('storyPane').innerHTML.includes('Lion<span class="en" lang="ja">ライオン</span>'));
  on.$('lang').fire('click', {});
  assert.ok(!japanese.test(on.$('nowPane').innerHTML));
  assert.equal(on.kept.get('ffxi-trial:lang:v1'), 'en');
});
