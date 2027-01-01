const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pub = path.join(__dirname, '..', 'public');
const read = f => fs.readFileSync(path.join(pub, f), 'utf8');
const html = read('index.html');
const app = read('app.js');

// load the data files the way the page does, into a window of their own
const win = {};
vm.runInNewContext(read('data.js') + read('desc.js') + read('regimes.js'), { window: win });
const D = win.D, DESC = win.DESC;

test('the version on the page is the version in package.json', () => {
  const { version } = require('../package.json');
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.ok(html.includes(`id="ver">v${version}<`), `index.html should show v${version}`);
});

test('every tab has its pane, and every link to a tab names a real tab', () => {
  const tabs = [...app.match(/const TABS = \[(.*)\];/)[1].matchAll(/\['(\w+)', '/g)].map(m => m[1]);
  assert.ok(tabs.length >= 13);
  for (const k of tabs) assert.ok(html.includes(`id="p-${k}"`), `pane p-${k}`);
  for (const [, k] of app.matchAll(/TL\('(\w+)'\)/g)) assert.ok(tabs.includes(k), `TL('${k}')`);
});

test('the page loads only its own scripts, in order, and logic.js before app.js', () => {
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  assert.deepEqual(scripts, ['data.js', 'desc.js', 'regimes.js', 'pics.js', 'sparks.js', 'points.js', 'icons.js', 'storypics.js', 'story.js', 'missions.js', 'zh.js', 'ja.js', 'logic.js', 'app.js']);
  assert.ok(!/<script>/.test(html), 'no inline script (the Content-Security-Policy forbids it)');
  for (const s of scripts) assert.ok(fs.existsSync(path.join(pub, s)), s);
});

test('every item has its description, and every item marked with an icon has its picture', () => {
  const ids = Object.keys(D.items);
  assert.ok(ids.length > 1000);
  for (const id of ids) assert.ok(DESC[id], `description for ${id}`);
  for (const [id, d] of Object.entries(D.items)) if (d.ic) assert.ok(fs.existsSync(path.join(pub, 'img', 'items', `${id}.png`)), `icon ${id}`);
});

test('the item chips the page names exist in the data', () => {
  for (const [, id] of app.matchAll(/itemChip\((\d+)\)/g)) assert.ok(D.items[id], `item ${id}`);
});

test('the security headers forbid inline scripts', () => {
  const headers = read('_headers');
  assert.match(headers, /Content-Security-Policy: [^\n]*script-src 'self';/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
});

test('the strength ranking covers every Trust on the page exactly once', () => {
  const block = (from, to) => app.slice(app.indexOf(from), app.indexOf(to));
  const names = (text, re) => [...text.matchAll(re)].map(m => m[1]);
  const ranked = names(block('const STRENGTH = [', 'const RANK = '), /\[\s*'([^']+)',\s*["']/g);
  const trusts = names(block('const TRUSTS = [', 'const CIPHERS = ['), /^\s*\['([^']+)', '/gm);
  const ciphers = names(block('const CIPHERS = [', 'const TIER = '), /^\s*\['([^']+)', '/gm);
  assert.equal(trusts.length + ciphers.length, 35);
  assert.equal(new Set(ranked).size, ranked.length, 'no Trust ranked twice');
  assert.deepEqual([...ranked].sort(), [...trusts, ...ciphers].sort());
  assert.deepEqual(Object.keys(require('../public/logic.js').TRUST_NEEDS).sort(), [...trusts].sort(), 'every quest Trust says what it needs');
});

test('the page links its icons and manifest, and every icon file exists', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const pub = path.join(__dirname, '..', 'public');
  for (const href of ['icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'manifest.webmanifest']) {
    assert.ok(html.includes(`href="${href}"`), `index.html should link ${href}`);
    assert.ok(fs.existsSync(path.join(pub, href)), `${href} should exist`);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(pub, 'manifest.webmanifest'), 'utf8'));
  assert.ok(manifest.icons.length >= 3);
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(pub, icon.src)), `${icon.src} should exist`);
});

test('every Trust, every trial job and every mount has its picture on disk', () => {
  const w = {};
  vm.runInNewContext(read('pics.js'), { window: w });
  assert.equal(Object.keys(w.PICS.trust).length, 37);
  assert.equal(Object.keys(w.PICS.job).length, 11);
  assert.equal(Object.keys(w.PICS.mount).length, 14);
  for (const kind of ['trust', 'job', 'mount']) for (const [name, [file]] of Object.entries(w.PICS[kind])) assert.ok(fs.existsSync(path.join(pub, file)), `${kind} ${name}: ${file}`);
});

test('everything Isakoth trades has a name, a text and its picture', () => {
  const w = {};
  vm.runInNewContext(read('sparks.js'), { window: w });
  const { menu, items, desc } = w.SHOP;
  assert.ok(menu.length > 500);
  for (const [, id, cost] of menu) {
    const d = D.items[id] || items[id];
    assert.ok(d && d.en && cost > 0, `item ${id}`);
    assert.ok(DESC[id] || desc[id], `description for ${id}`);
    if (d.ic) assert.ok(fs.existsSync(path.join(pub, 'img', 'items', `${id}.png`)), `icon ${id}`);
  }
  const cost = new Map(menu.map(r => [r[1], r[2]]));
  for (const [id, c] of D.sparks) assert.equal(cost.get(id), c, `the Gear tab and the Isakoth tab agree on ${id}`);
});

test('the Isakoth half of the Eminence tab offers each job only what it can wear on the trial', () => {
  const { openPage } = require('./fake-page.js');
  const p = openPage({ hash: '#sparks' });
  const pane = p.$('sparksPane'), pick = data => pane.fire('click', { target: { closest: () => ({ dataset: data }) } });
  const AB = ['WAR', 'MNK', 'WHM', 'BLM', 'RDM', 'THF', 'PLD', 'DRK', 'BST', 'BRD', 'RNG'];
  for (const [job, short] of AB.entries()) {
    pick({ j: String(job) });
    const table = pane.innerHTML.split('id="sp-buy"')[1].match(/<tbody>([\s\S]*?)<\/tbody>/)[1];
    const ids = [...table.matchAll(/data-item="(\d+)"/g)].map(m => +m[1]);
    assert.ok(ids.length > 20, `${short} has picks`);
    for (const id of ids) {
      const d = D.items[id];
      assert.ok(d && d.lv <= 75 && d.jobs & (1 << job), `${short} can wear ${d && d.en}`);
    }
  }
});

test('Isakoth is part of the Eminence tab, and its old address still opens it', () => {
  const { openPage } = require('./fake-page.js');
  const p = openPage({ hash: '#sparks' });
  assert.equal(p.$('p-roe').hidden, false);
  assert.ok(!p.$('tabs').innerHTML.includes('t-sparks'), 'no tab of its own');
  for (const id of ['roe-best', 'sp-earn', 'sp-buy', 'sp-gil', 'sp-all']) {
    assert.ok(p.$('roePane').innerHTML.includes(`data-jump="${id}"`), `a button to ${id}`);
    assert.ok((p.$('roePane').innerHTML + p.$('sparksPane').innerHTML).includes(`id="${id}"`), id);
  }
});

test('the Points tab lists Bastok gear by rank, and only what your job can wear unless asked', () => {
  const { openPage } = require('./fake-page.js');
  const w = {};
  vm.runInNewContext(read('sparks.js') + read('points.js'), { window: w });
  const { cp, guilds } = w.POINTS;
  const items = { ...w.SHOP.items, ...w.POINTS.items }, desc = { ...w.SHOP.desc, ...w.POINTS.desc };
  for (const id of [...cp.map(r => r[3]), ...Object.values(guilds).flat()]) {
    const d = D.items[id] || items[id];
    assert.ok(d && d.en, `item ${id}`);
    assert.ok(DESC[id] || desc[id], `description for ${id}`);
    if (d.ic) assert.ok(fs.existsSync(path.join(pub, 'img', 'items', `${id}.png`)), `icon ${id}`);
  }
  const p = openPage({ hash: '#points', storage: { 'ffxi-trial:job:v1': '2', 'ffxi-trial:me:v1': JSON.stringify({ rank: 3 }) } });
  const pane = p.$('pointsPane');
  for (const id of ['pt-cp', 'pt-gp', 'pt-seal', 'pt-tab', 'pt-no']) assert.ok(pane.innerHTML.includes(`id="${id}"`), id);
  const gear = html => [...html.split('id="cpGear">')[1].split('id="pt-gp"')[0].matchAll(/data-item="(\d+)"/g)].map(m => +m[1]);
  const mine = gear(pane.innerHTML);
  assert.ok(mine.length > 5);
  for (const id of mine) assert.ok((D.items[id] || items[id]).jobs & (1 << 2), `a White Mage can wear ${(D.items[id] || items[id]).en}`);
  pane.fire('change', { target: { id: 'cpMine', checked: false } });
  assert.equal([...p.$('cpGear').innerHTML.matchAll(/data-item="(\d+)"/g)].length, cp.filter(r => r[0]).length);
});

test('steps that send you somewhere are drawn as numbered boxes, and every Trust on a card says how to get it', () => {
  const { openPage } = require('./fake-page.js');
  const p = openPage({ hash: '#trust', storage: { 'ffxi-trial:me:v1': JSON.stringify({ all: true }) } });
  const step = (pane, id) => p.$(pane).innerHTML.split(`data-step="${id}"`)[1].split('data-step="')[0];
  for (const id of ['tr:bastok', 'tr:roe', 'tr:login', 'tr:nations', 'tr:r3', 'tr:r6', 'tr:nine']) assert.ok(step('trustPane', id).includes('<article class="nat'), id);
  const cards = p.$('trustPane').innerHTML.match(/<article class="nat[\s\S]*?<\/article>/g);
  assert.equal(cards.length, 17 + 16, 'every step Trust, then the list of all sixteen');
  for (const c of cards) assert.match(c, /<ol class="talk"><li><b>/);
  for (const id of ['set:roe', 'set:trust', 'set:three', 'set:sub']) assert.ok(step('setup', id).includes('class="talk"'), id);
  for (const k of [1, 4, 5, 7, 8, 10]) assert.ok(step('tutorial', `tut:${k}`).includes('class="talk"'), `tutorial ${k}`);
  for (const id of ['ixion', 'buffalo', 'pell', 'pass', 'licence', 'raptor', 'register']) assert.ok(step('mountPane', `mt:${id}`).includes('class="talk"'), id);
  for (const m of ['1-1', '1-2', '1-3', '1-4']) assert.ok(step('rovPane', `rov:${m}`).includes('class="talk"'), m);
  assert.equal(p.$('quests').innerHTML.match(/class="talk"/g).length, 5);
});
