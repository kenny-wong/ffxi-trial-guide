// Take the Chinese or Japanese page through many characters, dates and controls, so every piece of page text is asked for once.
const { openPage, element } = require('./fake-page.js');

const LEVELS = [1, 2, 9, 10, 11, 15, 17, 18, 19, 20, 21, 25, 29, 30, 40, 45, 49, 50, 51, 55, 60, 65, 70, 74, 75];
const DATES = [[2026, 11, 14, 4], [2026, 11, 20, 20], [2026, 11, 26, 12], [2027, 0, 5, 12], [2027, 0, 15, 12], [2027, 1, 20, 12]].map(a => Date.UTC(...a));
const values = (p, id) => [...p.$(id).innerHTML.matchAll(/<option value="([^"]*)"/g)].map(m => m[1]);

function walk(lang, seen = () => {}) {
  const missing = new Set(), ids = new Set();
  const open = opts => {
    const p = openPage({ ...opts, storage: { 'ffxi-trial:page:v1': lang, ...opts.storage } });
    const end = () => { for (const k of p.win.TEXT_MISS) missing.add(k) };
    const note = () => {
      const h = p.html();
      seen(h);
      for (const [, id] of h.matchAll(/data-step="([^"]+)"/g)) ids.add(id);
    };
    return { ...p, end, note };
  };
  const me = m => JSON.stringify({ sub: -1, subLv: 0, rank: 1, jobs: [], trusts: [], rings: [], done: [], ...m });
  const character = (job, level, m, jpOn = true) => ({
    storage: { 'ffxi-trial:job:v1': String(job), 'ffxi-trial:level:v1': String(level), 'ffxi-trial:me:v1': me(m), 'ffxi-trial:lang:v1': jpOn ? 'ja' : 'en' }
  });

  // every job at every level that changes something
  for (let job = 0; job < 11; job++) for (const [i, level] of LEVELS.entries()) {
    const p = open({ ...character(job, level, { all: true, rank: 1 + i % 10, sub: i % 3 ? (job + 1) % 11 : -1, subLv: Math.floor(level / 2) }, i % 2 === 0), now: DATES[(job + i) % DATES.length] });
    p.note(); p.end();
  }

  // a character who has done everything there is to tick, and one with everything but the licence
  const all = openPage({ storage: { 'ffxi-trial:page:v1': lang } });
  const TRUSTS = [...all.html().matchAll(/data-trust="([^"]+)"/g)].map(m => m[1]);
  const every = [...ids];
  for (const level of [1, 20, 50, 75]) for (const now of DATES) for (const trusts of [[], ['Valaineral', 'Joachim'], TRUSTS]) {
    const done = trusts.length === TRUSTS.length ? every : every.filter((_, k) => k % 2);
    const rings = trusts.length ? ['jubilee', 'echad', 'caliber', 'emperor'] : ['chariot'];
    const p = open({ ...character(4, level, { done, trusts, rings, sub: 0, subLv: 37, rank: 10, jobs: Array(11).fill(level) }), now });
    p.note(); p.end();
  }

  // the controls of each tab, the character panel, the chart and the hover boxes
  for (const level of [1, 12, 30, 52, 75]) for (let job = 0; job < 11; job++) {
    const p = open({ ...character(job, level, { sub: (job + 3) % 11, subLv: 10 }), now: DATES[2] });
    const change = (id, value, type = 'change') => p.$(id).fire(type, { target: { value: String(value) } });
    for (const slot of values(p, 'gSlot')) { change('gSlot', slot); p.note() }
    change('gSlot', 'wpn');
    for (const wt of ['all', 'main']) { change('gWt', wt); p.note() }
    for (const src of ['shop', 'sparks', 'craft', 'all']) { change('gSrc', src); p.note() }
    for (const craft of ['Wood', 'Smith', 'Gold', 'Cloth', 'Leather', 'Bone', 'Alchemy', 'Cooking', 'Fishing']) { change('cCraft', craft); p.note() }
    change('cLv', 60, 'input'); p.note(); change('cLv', 1, 'input'); p.note();
    for (let band = 0; band < 8; band++) { p.$('bandChips').fire('click', { target: { closest: () => ({ dataset: { b: String(band) } }) } }); p.note() }
    for (let j = 0; j < 11; j++) { p.$('jobPane').fire('click', { target: { closest: () => ({ dataset: { j: String(j) } }) } }); p.note() }
    change('gJob', (job + 5) % 11); p.note();
    const pane = data => { p.$('sparksPane').fire('click', { target: { closest: () => ({ dataset: data }) } }); p.note() };
    const box = (id, value, type = 'change') => { p.$('sparksPane').fire(type, { target: { id, value: String(value), checked: true } }); p.note() };
    for (let j = 0; j < 11; j++) pane({ j: String(j) });
    for (const menu of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 0]) pane({ menu: String(menu) });
    for (const sort of ['ratio', 'gil', 'cost', 'menu']) box('spSort', sort);
    box('spMine', 1); box('spFind', 'shield', 'input'); box('spFind', 'zzzz', 'input');
    for (const mine of [false, true]) { p.$('pointsPane').fire('change', { target: { id: 'cpMine', checked: mine } }); p.note() }
    for (const gil of [0, 55000, 100000]) box('spGil', gil, 'input');
    p.$('me').hidden = true;
    p.$('meBtn').fire('click', {}); p.note();
    p.$('me').fire('click', { target: element('meReset') });
    for (const x of [40, 400, 790]) p.$('climb').fire('pointermove', { clientX: x, clientY: 100 });
    p.note();
    for (const q of ['licence', 'sword', 'zz']) { p.$('termsPane').fire('input', { target: { id: 'termFind', value: q, selectionStart: 0 } }); p.note() }
    for (const [, id] of p.html().matchAll(/data-item="(\d+)"/g)) p.doc.fire('pointerover', { target: { closest: () => ({ dataset: { item: id }, getBoundingClientRect: () => ({ left: 0, top: 0, bottom: 0 }) }) } });
    p.note(); p.end();
  }

  return [...missing];
}

module.exports = { walk };
